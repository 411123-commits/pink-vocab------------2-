"""Pink Vocab 粉嫩英文單字測驗室 - Python 主程式（零外部套件相依）

執行方式：
    python3 python_version/app.py
開啟瀏覽器前往：
    http://127.0.0.1:8000
"""

from __future__ import annotations

import json
import random
import time
from datetime import datetime, timezone
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any

from vocab_bank import BUILT_IN_TEXTBOOK_BANK

BASE_DIR = Path(__file__).resolve().parent
DATA_FILE = BASE_DIR / "pink_vocab_data.json"
HOST = "127.0.0.1"
PORT = 8000


def load_store() -> dict[str, Any]:
    if DATA_FILE.exists():
        try:
            data = json.loads(DATA_FILE.read_text(encoding="utf-8"))
            if isinstance(data, dict):
                return {
                    "vocab_bank": list(data.get("vocab_bank", [])),
                    "quiz_history": list(data.get("quiz_history", [])),
                    "wrong_bank": list(data.get("wrong_bank", [])),
                }
        except (json.JSONDecodeError, OSError):
            pass

    initial = {
        "vocab_bank": [dict(item) for item in BUILT_IN_TEXTBOOK_BANK],
        "quiz_history": [],
        "wrong_bank": [],
    }
    save_store(initial)
    return initial


def save_store(data: dict[str, Any]) -> None:
    DATA_FILE.write_text(
        json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8"
    )


def compute_coverage(items: list[dict[str, Any]]) -> dict[str, Any]:
    by_lesson = {
        "L7": {"word": 0, "phrase": 0, "total": 0},
        "L8": {"word": 0, "phrase": 0, "total": 0},
        "L9": {"word": 0, "phrase": 0, "total": 0},
    }
    distinct_chinese: set[str] = set()

    for item in items:
        lesson = item.get("lesson")
        item_type = item.get("type")
        if lesson in by_lesson and item_type in ("word", "phrase"):
            by_lesson[lesson][item_type] += 1
            by_lesson[lesson]["total"] += 1
        ch = str(item.get("chinese", "")).strip()
        if ch:
            distinct_chinese.add(ch)

    missing_buckets = []
    for lesson in ("L7", "L8", "L9"):
        for t, name in (("word", "單字"), ("phrase", "片語")):
            if by_lesson[lesson][t] == 0:
                missing_buckets.append(
                    {"lesson": lesson, "type": t, "label": f"{lesson} 課本{name}"}
                )

    total_words = sum(by_lesson[l]["word"] for l in ("L7", "L8", "L9"))
    total_phrases = sum(by_lesson[l]["phrase"] for l in ("L7", "L8", "L9"))

    return {
        "byLesson": by_lesson,
        "totalWords": total_words,
        "totalPhrases": total_phrases,
        "totalAll": total_words + total_phrases,
        "distinctChineseCount": len(distinct_chinese),
        "missingBuckets": missing_buckets,
        "isComplete": len(missing_buckets) == 0,
    }


def filter_quiz_pool(
    items: list[dict[str, Any]], scope: str, quiz_type: str
) -> list[dict[str, Any]]:
    result = []
    for item in items:
        lesson_ok = scope == "ALL" or item.get("lesson") == scope
        type_ok = quiz_type == "mixed" or item.get("type") == quiz_type
        if lesson_ok and type_ok:
            result.append(item)
    return result


def build_quiz_questions(
    pool: list[dict[str, Any]],
    all_items: list[dict[str, Any]],
    requested_count: int | str,
) -> tuple[list[dict[str, Any]], str | None]:
    unique_map: dict[str, dict[str, Any]] = {}
    for item in pool:
        item_id = str(item.get("id", ""))
        if item_id and item_id not in unique_map:
            unique_map[item_id] = item

    deduped = list(unique_map.values())
    if not deduped:
        return [], "所選範圍目前沒有題目資料，請先至「單字庫」新增教材資料。"

    all_distinct = {
        str(i.get("chinese", "")).strip()
        for i in all_items
        if str(i.get("chinese", "")).strip()
    }
    if len(all_distinct) < 4:
        return (
            [],
            f"四選一測驗至少需要 4 筆不同中文意思（目前共 {len(all_distinct)} 筆）。",
        )

    shuffled_pool = list(deduped)
    random.shuffle(shuffled_pool)

    if requested_count == "ALL":
        selected = shuffled_pool
    else:
        limit = max(1, min(int(requested_count), len(shuffled_pool)))
        selected = shuffled_pool[:limit]

    questions: list[dict[str, Any]] = []
    for item in selected:
        correct_meaning = str(item.get("chinese", "")).strip()
        same_type: list[str] = []
        other_type: list[str] = []
        seen_same: set[str] = set()
        seen_other: set[str] = set()

        for cand in all_items:
            meaning = str(cand.get("chinese", "")).strip()
            if not meaning or meaning == correct_meaning:
                continue
            if cand.get("type") == item.get("type"):
                if meaning not in seen_same:
                    seen_same.add(meaning)
                    same_type.append(meaning)
            else:
                if meaning not in seen_other:
                    seen_other.add(meaning)
                    other_type.append(meaning)

        random.shuffle(same_type)
        other_filtered = [m for m in other_type if m not in seen_same]
        random.shuffle(other_filtered)

        distractors = (same_type + other_filtered)[:3]
        if len(distractors) < 3:
            return [], "可用於干擾選項的中文意思不足 3 筆，無法建立四選一測驗。"

        options = [correct_meaning, *distractors]
        random.shuffle(options)
        correct_index = options.index(correct_meaning)

        questions.append(
            {
                "item": item,
                "options": options,
                "correctIndex": correct_index,
            }
        )

    return questions, None


HTML_PAGE = """<!doctype html>
<html lang="zh-Hant">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Pink Vocab｜粉嫩英文單字測驗室（Python 版）</title>
  <style>
    :root {
      --cream: #FFFBF8;
      --blush: #FDEAF0;
      --pink: #D94E82;
      --pink-hover: #C23C6F;
      --lavender: #F2ECFA;
      --lavender-text: #7A54B2;
      --ink: #382834;
      --muted: #745F6E;
      --border: #F3DCE6;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: "Plus Jakarta Sans", "Noto Sans TC", system-ui, sans-serif;
      background: var(--cream);
      color: var(--ink);
    }
    header {
      position: sticky; top: 0; z-index: 20;
      background: rgba(255, 251, 248, 0.95);
      border-bottom: 1px solid var(--border);
    }
    .nav-wrap {
      max-width: 1080px; margin: 0 auto; padding: 14px 20px;
      display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap;
    }
    .brand {
      font-size: 20px; font-weight: 700; color: var(--ink);
      background: none; border: none; cursor: pointer; padding: 0;
    }
    .nav-links { display: flex; gap: 14px; flex-wrap: wrap; }
    .nav-btn {
      background: none; border: none; border-bottom: 2px solid transparent;
      color: var(--muted); font-size: 14px; font-weight: 600; padding: 4px 2px; cursor: pointer;
    }
    .nav-btn.active { color: var(--pink); border-bottom-color: var(--pink); }
    .btn {
      border: 1px solid transparent; border-radius: 14px; padding: 10px 18px;
      font-size: 14px; font-weight: 600; cursor: pointer; transition: transform 0.12s ease;
    }
    .btn:active { transform: scale(0.97); }
    .btn-primary { background: var(--pink); color: #fff; }
    .btn-primary:hover { background: var(--pink-hover); }
    .btn-soft { background: var(--blush); color: #B83265; border-color: #F4C8DA; }
    .btn-lavender { background: var(--lavender); color: var(--lavender-text); border-color: #E2D5F3; }
    .btn-outline { background: #fff; color: var(--ink); border-color: var(--border); }
    .btn:disabled { opacity: 0.45; cursor: not-allowed; }
    main { max-width: 1080px; margin: 0 auto; padding: 28px 20px 60px; }
    .card {
      background: #fff; border: 1px solid var(--border); border-radius: 22px;
      padding: 24px; box-shadow: 0 2px 10px rgba(217, 78, 130, 0.04);
    }
    .hero {
      background: linear-gradient(135deg, #FFF5F8, #FFFFFF, #F5EFFB);
      border-radius: 28px; padding: 36px 28px; margin-bottom: 24px;
    }
    .grid-3 { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 16px; }
    .grid-2 { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 16px; }
    .muted { color: var(--muted); font-size: 14px; }
    .word-title { font-size: 36px; font-weight: 700; margin: 12px 0; }
    .option-btn {
      width: 100%; text-align: left; padding: 15px 18px; margin-bottom: 10px;
      border-radius: 16px; border: 1px solid #EED6E2; background: var(--cream);
      font-size: 15px; font-weight: 500; cursor: pointer; display: flex; justify-content: space-between;
    }
    .option-btn.correct { background: #EDF9F2; border-color: #389B63; color: #1F5D3A; }
    .option-btn.wrong { background: #FDEAF0; border-color: #D94E82; color: #9E2452; }
    .progress-track { height: 10px; background: var(--blush); border-radius: 999px; overflow: hidden; }
    .progress-fill { height: 100%; background: var(--pink); transition: width 0.2s ease; }
    input, select, textarea {
      width: 100%; padding: 10px 12px; border-radius: 12px; border: 1px solid #ECCAD8;
      background: var(--cream); font-size: 14px; color: var(--ink); margin-bottom: 10px;
    }
    .row { border-bottom: 1px solid #F6E4EC; padding: 12px 0; display: flex; justify-content: space-between; gap: 12px; align-items: center; flex-wrap: wrap; }
  </style>
</head>
<body>
  <header>
    <div class="nav-wrap">
      <button class="brand" onclick="go('home')">Pink Vocab ♡</button>
      <div class="nav-links" id="nav-links"></div>
      <button class="btn btn-primary" onclick="go('quiz-setup')">開始測驗</button>
    </div>
  </header>
  <main id="app"></main>

  <script>
    const state = {
      page: 'home',
      vocabBank: [],
      quizHistory: [],
      wrongBank: [],
      coverage: null,
      quizSetup: { scope: 'ALL', quizType: 'mixed', count: 10 },
      quiz: { questions: [], index: 0, selected: null, correct: 0, wrongItems: [], perLesson: { L7: { total: 0, correct: 0 }, L8: { total: 0, correct: 0 }, L9: { total: 0, correct: 0 } }, isWrongReview: false },
      latestResult: null,
      review: { mode: 'word', lesson: 'ALL', index: 0, showChinese: true },
      bankFilter: { lesson: 'ALL', type: 'ALL', q: '' }
    };

    function el(tag, attrs = {}, children = []) {
      const node = document.createElement(tag);
      for (const [k, v] of Object.entries(attrs)) {
        if (k === 'class') node.className = v;
        else if (k === 'text') node.textContent = v;
        else if (k.startsWith('on')) node.addEventListener(k.slice(2).toLowerCase(), v);
        else if (v !== false && v !== null && v !== undefined) node.setAttribute(k, v);
      }
      for (const child of children) {
        if (typeof child === 'string') node.appendChild(document.createTextNode(child));
        else if (child) node.appendChild(child);
      }
      return node;
    }

    function speakText(text, rate = 0.92) {
      if (!('speechSynthesis' in window)) return;
      const clean = String(text).replace(/\\.{2,}|…/g, ' ').replace(/\\s+/g, ' ').trim();
      if (!clean) return;
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(clean);
      u.lang = 'en-US';
      u.rate = rate;
      window.speechSynthesis.speak(u);
    }

    async function api(path, body = null) {
      const res = await fetch(path, body ? {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      } : {});
      return res.json();
    }

    async function refreshState() {
      const data = await api('/api/state');
      state.vocabBank = data.vocab_bank || [];
      state.quizHistory = data.quiz_history || [];
      state.wrongBank = data.wrong_bank || [];
      state.coverage = data.coverage;
      render();
    }

    function go(page) {
      if (page === 'review-word') { state.review.mode = 'word'; state.review.index = 0; state.page = 'review'; }
      else if (page === 'review-phrase') { state.review.mode = 'phrase'; state.review.index = 0; state.page = 'review'; }
      else state.page = page;
      render();
    }

    function renderNav() {
      const nav = document.getElementById('nav-links');
      nav.innerHTML = '';
      const links = [
        ['home', '首頁'],
        ['review-word', '單字練習'],
        ['review-phrase', '片語練習'],
        ['vocab-bank', '單字庫'],
        ['wrong-review', '錯題複習'],
        ['achievements', '學習成果']
      ];
      for (const [key, label] of links) {
        const active = state.page === key || (state.page === 'review' && ((key === 'review-word' && state.review.mode === 'word') || (key === 'review-phrase' && state.review.mode === 'phrase')));
        nav.appendChild(el('button', {
          class: 'nav-btn' + (active ? ' active' : ''),
          text: label,
          onclick: () => go(key)
        }));
      }
    }

    function pageHeader(title, desc) {
      return el('div', { style: 'margin-bottom:20px;' }, [
        el('button', { class: 'btn btn-outline', text: '← 返回首頁', onclick: () => go('home'), style: 'margin-bottom:12px;' }),
        el('h1', { text: title, style: 'margin:0 0 6px; font-size:26px;' }),
        el('p', { class: 'muted', text: desc, style: 'margin:0;' })
      ]);
    }

    function renderHome(root) {
      const cov = state.coverage || { totalAll: 0, totalWords: 0, totalPhrases: 0, byLesson: { L7: { word: 0, phrase: 0 }, L8: { word: 0, phrase: 0 }, L9: { word: 0, phrase: 0 } }, isComplete: false };
      root.appendChild(el('div', { class: 'card hero' }, [
        el('div', { class: 'muted', text: '粉嫩英文單字測驗室 · 龍騰英文第三冊 L7～L9（Python 後端驅動版）' }),
        el('h1', { text: 'Pink Vocab ♡', style: 'font-size:40px; margin:8px 0;' }),
        el('div', { text: "Let's Learn English Together", style: 'font-size:20px; font-weight:700; color:#D94E82; margin-bottom:8px;' }),
        el('p', { class: 'muted', text: '每天練習一點點，讓英文單字越來越熟悉！' }),
        el('div', { style: 'display:flex; gap:10px; flex-wrap:wrap; margin-top:16px;' }, [
          el('button', { class: 'btn btn-primary', text: '開始測驗', onclick: () => go('quiz-setup') }),
          el('button', { class: 'btn btn-soft', text: '單字練習', onclick: () => go('review-word') }),
          el('button', { class: 'btn btn-lavender', text: '片語練習', onclick: () => go('review-phrase') }),
          el('button', { class: 'btn btn-outline', text: '單字庫管理', onclick: () => go('vocab-bank') }),
          el('button', { class: 'btn btn-outline', text: '學習成果', onclick: () => go('achievements') })
        ])
      ]));

      if (!cov.isComplete) {
        root.appendChild(el('div', { class: 'card', style: 'margin-bottom:20px; background:#FFF6F9; border-color:#F4C8DA;' }, [
          el('strong', { text: '尚未建立完整題庫', style: 'color:#B83265;' }),
          el('p', { class: 'muted', text: '請前往單字庫補充尚未建立的課次資料。' })
        ]));
      }

      const cards = el('div', { class: 'grid-3' });
      for (const lesson of ['L7', 'L8', 'L9']) {
        const c = cov.byLesson[lesson] || { word: 0, phrase: 0 };
        cards.appendChild(el('div', { class: 'card' }, [
          el('h3', { text: lesson + ' 題庫統計', style: 'margin:0 0 10px;' }),
          el('p', { text: `課本單字：${c.word} 題` }),
          el('p', { text: `課本片語：${c.phrase} 題`, style: 'margin:0;' })
        ]));
      }
      root.appendChild(cards);
    }

    function renderQuizSetup(root) {
      root.appendChild(pageHeader('測驗設定', '選擇課次範圍、測驗類型與題數，由 Python 引擎隨機抽題。'));
      const pool = state.vocabBank.filter(i =>
        (state.quizSetup.scope === 'ALL' || i.lesson === state.quizSetup.scope) &&
        (state.quizSetup.quizType === 'mixed' || i.type === state.quizSetup.quizType)
      );
      const card = el('div', { class: 'card' });

      card.appendChild(el('h3', { text: '1. 選擇課次' }));
      const scopeRow = el('div', { style: 'display:flex; gap:8px; flex-wrap:wrap; margin-bottom:16px;' });
      for (const [val, label] of [['L7', 'L7'], ['L8', 'L8'], ['L9', 'L9'], ['ALL', 'L7～L9 全部']]) {
        scopeRow.appendChild(el('button', {
          class: 'btn ' + (state.quizSetup.scope === val ? 'btn-primary' : 'btn-outline'),
          text: label,
          onclick: () => { state.quizSetup.scope = val; render(); }
        }));
      }
      card.appendChild(scopeRow);

      card.appendChild(el('h3', { text: '2. 選擇類型' }));
      const typeRow = el('div', { style: 'display:flex; gap:8px; flex-wrap:wrap; margin-bottom:16px;' });
      for (const [val, label] of [['word', '只考單字'], ['phrase', '只考片語'], ['mixed', '單字與片語混合']]) {
        typeRow.appendChild(el('button', {
          class: 'btn ' + (state.quizSetup.quizType === val ? 'btn-lavender' : 'btn-outline'),
          text: label,
          onclick: () => { state.quizSetup.quizType = val; render(); }
        }));
      }
      card.appendChild(typeRow);

      card.appendChild(el('h3', { text: `3. 選擇題數（符合條件共 ${pool.length} 題）` }));
      const cntRow = el('div', { style: 'display:flex; gap:8px; flex-wrap:wrap; margin-bottom:20px;' });
      for (const [val, label] of [[10, '10 題'], [20, '20 題'], [30, '30 題'], ['ALL', `全部 (${pool.length})`]]) {
        const disabled = pool.length === 0 || (typeof val === 'number' && pool.length < val);
        cntRow.appendChild(el('button', {
          class: 'btn ' + (state.quizSetup.count === val && !disabled ? 'btn-soft' : 'btn-outline'),
          text: label,
          disabled,
          onclick: () => { state.quizSetup.count = val; render(); }
        }));
      }
      card.appendChild(cntRow);

      const errBox = el('p', { style: 'color:#B83265; font-size:13px; margin-top:8px;' });
      card.appendChild(el('button', {
        class: 'btn btn-primary',
        text: '開始測驗',
        disabled: pool.length === 0,
        onclick: async () => {
          errBox.textContent = '';
          const res = await api('/api/quiz/generate', {
            scope: state.quizSetup.scope,
            quizType: state.quizSetup.quizType,
            count: state.quizSetup.count
          });
          if (res.error) { errBox.textContent = res.error; return; }
          state.quiz = {
            questions: res.questions,
            index: 0,
            selected: null,
            correct: 0,
            wrongItems: [],
            perLesson: { L7: { total: 0, correct: 0 }, L8: { total: 0, correct: 0 }, L9: { total: 0, correct: 0 } },
            isWrongReview: false
          };
          go('quiz-play');
        }
      }));
      card.appendChild(errBox);
      root.appendChild(card);
    }

    function renderQuizPlay(root) {
      const qz = state.quiz;
      const cur = qz.questions[qz.index];
      if (!cur) return go('home');
      const hasAns = qz.selected !== null;
      const pct = Math.round(((qz.index + (hasAns ? 1 : 0)) / qz.questions.length) * 100);

      root.appendChild(pageHeader(qz.isWrongReview ? '錯題複習測驗' : '單字與片語測驗', `第 ${qz.index + 1} / ${qz.questions.length} 題 · 目前答對 ${qz.correct} 題`));
      root.appendChild(el('div', { class: 'card', style: 'margin-bottom:16px;' }, [
        el('div', { class: 'progress-track' }, [el('div', { class: 'progress-fill', style: `width:${pct}%` })])
      ]));

      const card = el('div', { class: 'card', style: 'text-align:center;' }, [
        el('div', { class: 'muted', text: `${cur.item.lesson} · ${cur.item.type === 'word' ? '課本單字' : '課本片語'}` }),
        el('div', { class: 'word-title', text: cur.item.english }),
        el('button', { class: 'btn btn-soft', text: '🔊 聽發音', style: 'margin-bottom:20px;', onclick: () => speakText(cur.item.english) })
      ]);

      const labels = ['A', 'B', 'C', 'D'];
      cur.options.forEach((opt, idx) => {
        let cls = 'option-btn';
        if (hasAns) {
          if (idx === cur.correctIndex) cls += ' correct';
          else if (idx === qz.selected) cls += ' wrong';
        }
        card.appendChild(el('button', {
          class: cls,
          disabled: hasAns,
          text: `${labels[idx]}. ${opt}`,
          onclick: () => {
            if (qz.selected !== null) return;
            qz.selected = idx;
            const ok = idx === cur.correctIndex;
            const l = cur.item.lesson;
            qz.perLesson[l].total += 1;
            if (ok) {
              qz.perLesson[l].correct += 1;
              qz.correct += 1;
            } else {
              qz.wrongItems.push({
                itemId: cur.item.id,
                lesson: cur.item.lesson,
                type: cur.item.type,
                english: cur.item.english,
                correctChinese: cur.item.chinese,
                selectedChinese: opt,
                partOfSpeech: cur.item.partOfSpeech || ''
              });
            }
            render();
          }
        }));
      });

      if (hasAns) {
        const ok = qz.selected === cur.correctIndex;
        card.appendChild(el('p', {
          text: ok ? '✓ 答對了！' : `✗ 答錯了，正確答案為：${cur.item.chinese}`,
          style: `font-weight:700; color:${ok ? '#267349' : '#B83265'};`
        }));
        card.appendChild(el('button', {
          class: 'btn btn-primary',
          text: qz.index === qz.questions.length - 1 ? '查看測驗結果' : '下一題 →',
          onclick: async () => {
            if (qz.index < qz.questions.length - 1) {
              qz.index += 1;
              qz.selected = null;
              render();
            } else {
              const total = qz.questions.length;
              const record = await api('/api/quiz/submit', {
                scope: state.quizSetup.scope,
                quizType: qz.isWrongReview ? 'mixed' : state.quizSetup.quizType,
                totalCount: total,
                correctCount: qz.correct,
                wrongCount: total - qz.correct,
                isWrongReview: qz.isWrongReview,
                perLessonStats: qz.perLesson,
                wrongItems: qz.wrongItems
              });
              state.latestResult = record;
              await refreshState();
              go('quiz-result');
            }
          }
        }));
      }

      root.appendChild(card);
    }

    function renderQuizResult(root) {
      const r = state.latestResult;
      if (!r) return go('home');
      root.appendChild(pageHeader('測驗結果', `測驗日期：${new Date(r.dateISO).toLocaleString('zh-TW')}`));
      const card = el('div', { class: 'card' }, [
        el('h2', { text: `正確率 ${r.accuracy}%（答對 ${r.correctCount} / 共 ${r.totalCount} 題）`, style: 'margin-top:0;' }),
        el('div', { style: 'display:flex; gap:10px; flex-wrap:wrap; margin-bottom:16px;' }, [
          el('button', { class: 'btn btn-primary', text: '重新測驗', onclick: () => go('quiz-setup') }),
          el('button', { class: 'btn btn-outline', text: '回到首頁', onclick: () => go('home') })
        ])
      ]);
      if (r.wrongItems && r.wrongItems.length > 0) {
        card.appendChild(el('h3', { text: '本次答錯題目' }));
        for (const w of r.wrongItems) {
          card.appendChild(el('div', { class: 'row' }, [
            el('div', {}, [
              el('strong', { text: `${w.english} (${w.lesson})` }),
              el('div', { class: 'muted', text: `正確：${w.correctChinese} ｜ 你的選擇：${w.selectedChinese}` })
            ]),
            el('button', { class: 'btn btn-soft', text: '🔊', onclick: () => speakText(w.english) })
          ]));
        }
      }
      root.appendChild(card);
    }

    function renderReview(root) {
      const mode = state.review.mode;
      const label = mode === 'word' ? '單字' : '片語';
      root.appendChild(pageHeader(`${label}練習區`, `逐張複習課本${label}，支援標準／慢速發音與隱藏中文意思。`));

      const list = state.vocabBank.filter(i => i.type === mode && (state.review.lesson === 'ALL' || i.lesson === state.review.lesson));
      const filterRow = el('div', { style: 'display:flex; gap:8px; margin-bottom:16px; flex-wrap:wrap;' });
      for (const l of ['ALL', 'L7', 'L8', 'L9']) {
        filterRow.appendChild(el('button', {
          class: 'btn ' + (state.review.lesson === l ? 'btn-soft' : 'btn-outline'),
          text: l === 'ALL' ? '全部課次' : l,
          onclick: () => { state.review.lesson = l; state.review.index = 0; render(); }
        }));
      }
      root.appendChild(filterRow);

      if (list.length === 0) {
        root.appendChild(el('div', { class: 'card', text: `目前沒有${label}資料。` }));
        return;
      }

      const idx = Math.min(state.review.index, list.length - 1);
      const cur = list[idx];
      root.appendChild(el('div', { class: 'card', style: 'text-align:center;' }, [
        el('div', { class: 'muted', text: `${cur.lesson} · ${cur.partOfSpeech || ''} · 第 ${idx + 1} / ${list.length}` }),
        el('div', { class: 'word-title', text: cur.english }),
        el('div', { style: 'display:flex; justify-content:center; gap:8px; margin-bottom:16px;' }, [
          el('button', { class: 'btn btn-soft', text: '🔊 標準發音', onclick: () => speakText(cur.english, 0.92) }),
          el('button', { class: 'btn btn-lavender', text: '🐢 慢速發音', onclick: () => speakText(cur.english, 0.68) })
        ]),
        el('p', { text: state.review.showChinese ? cur.chinese : '（中文意思已隱藏）', style: 'font-size:20px; font-weight:700; color:#D94E82;' }),
        el('div', { style: 'display:flex; justify-content:center; gap:8px; flex-wrap:wrap; margin-top:16px;' }, [
          el('button', { class: 'btn btn-outline', text: `上一個${label}`, onclick: () => { state.review.index = idx === 0 ? list.length - 1 : idx - 1; render(); } }),
          el('button', { class: 'btn btn-lavender', text: state.review.showChinese ? '隱藏中文意思' : '顯示中文意思', onclick: () => { state.review.showChinese = !state.review.showChinese; render(); } }),
          el('button', { class: 'btn btn-soft', text: '隨機瀏覽', onclick: () => { state.review.index = Math.floor(Math.random() * list.length); render(); } }),
          el('button', { class: 'btn btn-primary', text: `下一個${label}`, onclick: () => { state.review.index = (idx + 1) % list.length; render(); } })
        ])
      ]));
    }

    function renderVocabBank(root) {
      root.appendChild(pageHeader('單字庫管理（Python 本機檔案儲存）', '可新增、刪除或篩選龍騰 L7～L9 單字與片語，資料會儲存於 pink_vocab_data.json。'));

      const form = el('form', {
        class: 'card',
        style: 'margin-bottom:20px;',
        onsubmit: async (e) => {
          e.preventDefault();
          const fd = new FormData(e.target);
          await api('/api/vocab/add', {
            lesson: fd.get('lesson'),
            type: fd.get('type'),
            english: fd.get('english'),
            chinese: fd.get('chinese'),
            partOfSpeech: fd.get('partOfSpeech')
          });
          e.target.reset();
          await refreshState();
        }
      }, [
        el('h3', { text: '新增單字／片語', style: 'margin-top:0;' }),
        el('div', { class: 'grid-2' }, [
          el('select', { name: 'lesson' }, [el('option', { value: 'L7', text: 'L7' }), el('option', { value: 'L8', text: 'L8' }), el('option', { value: 'L9', text: 'L9' })]),
          el('select', { name: 'type' }, [el('option', { value: 'word', text: '單字' }), el('option', { value: 'phrase', text: '片語' })])
        ]),
        el('input', { name: 'english', placeholder: '英文單字或片語（必填）', required: true }),
        el('input', { name: 'chinese', placeholder: '中文意思（必填）', required: true }),
        el('input', { name: 'partOfSpeech', placeholder: '詞性（選填，如 n. / v. / phr.）' }),
        el('button', { class: 'btn btn-primary', type: 'submit', text: '加入單字庫' })
      ]);
      root.appendChild(form);

      const listCard = el('div', { class: 'card' });
      const filtered = state.vocabBank.filter(i =>
        (state.bankFilter.lesson === 'ALL' || i.lesson === state.bankFilter.lesson) &&
        (state.bankFilter.type === 'ALL' || i.type === state.bankFilter.type)
      );
      listCard.appendChild(el('h3', { text: `題庫清單（共 ${filtered.length} 筆）`, style: 'margin-top:0;' }));
      for (const item of filtered) {
        listCard.appendChild(el('div', { class: 'row' }, [
          el('div', {}, [
            el('strong', { text: `${item.english} ` }),
            el('span', { class: 'muted', text: `${item.partOfSpeech || ''} · ${item.lesson} · ${item.type === 'word' ? '單字' : '片語'}` }),
            el('div', { text: item.chinese })
          ]),
          el('div', { style: 'display:flex; gap:8px;' }, [
            el('button', { class: 'btn btn-soft', text: '🔊', onclick: () => speakText(item.english) }),
            el('button', { class: 'btn btn-outline', text: '刪除', onclick: async () => { await api('/api/vocab/delete', { id: item.id }); await refreshState(); } })
          ])
        ]));
      }
      root.appendChild(listCard);
    }

    function renderWrongReview(root) {
      root.appendChild(pageHeader('錯題複習區', '自動收錄測驗答錯項目，可直接重新練習或移除已學會項目。'));
      if (state.wrongBank.length === 0) {
        root.appendChild(el('div', { class: 'card', text: '目前沒有錯題紀錄。' }));
        return;
      }
      const card = el('div', { class: 'card' });
      const wrongErr = el('p', { style: 'color:#B83265; font-size:13px; margin:0 0 10px;' });
      card.appendChild(el('div', { style: 'display:flex; gap:10px; margin-bottom:16px; flex-wrap:wrap;' }, [
        el('button', {
          class: 'btn btn-primary',
          text: '重新練習錯題',
          onclick: async () => {
            wrongErr.textContent = '';
            const res = await api('/api/quiz/generate', { wrongOnly: true, count: 'ALL' });
            if (res.error) { wrongErr.textContent = res.error; return; }
            state.quiz = { questions: res.questions, index: 0, selected: null, correct: 0, wrongItems: [], perLesson: { L7: { total: 0, correct: 0 }, L8: { total: 0, correct: 0 }, L9: { total: 0, correct: 0 } }, isWrongReview: true };
            go('quiz-play');
          }
        }),
        el('button', { class: 'btn btn-soft', text: '清除錯題紀錄', onclick: async () => { await api('/api/wrong/clear', {}); await refreshState(); } })
      ]));
      card.appendChild(wrongErr);
      for (const w of state.wrongBank) {
        card.appendChild(el('div', { class: 'row' }, [
          el('div', {}, [
            el('strong', { text: `${w.english} (${w.lesson}) · 錯誤 ${w.missCount} 次` }),
            el('div', { text: `正確：${w.correctChinese}` })
          ]),
          el('div', { style: 'display:flex; gap:8px;' }, [
            el('button', { class: 'btn btn-soft', text: '🔊', onclick: () => speakText(w.english) }),
            el('button', { class: 'btn btn-outline', text: '已學會移除', onclick: async () => { await api('/api/wrong/remove', { itemId: w.itemId }); await refreshState(); } })
          ])
        ]));
      }
      root.appendChild(card);
    }

    function renderAchievements(root) {
      root.appendChild(pageHeader('學習成果', '統計測驗次數、累積答題數、平均正確率與 L7～L9 各課表現。'));
      if (state.quizHistory.length === 0) {
        root.appendChild(el('div', { class: 'card', text: '還沒有測驗紀錄喔！完成第一次測驗後就會顯示您的成績。' }));
        return;
      }
      const totalAns = state.quizHistory.reduce((s, r) => s + r.totalCount, 0);
      const totalCor = state.quizHistory.reduce((s, r) => s + r.correctCount, 0);
      const avg = totalAns > 0 ? Math.round((totalCor / totalAns) * 100) : 0;

      root.appendChild(el('div', { class: 'grid-3', style: 'margin-bottom:20px;' }, [
        el('div', { class: 'card' }, [el('div', { class: 'muted', text: '測驗次數' }), el('h2', { text: `${state.quizHistory.length} 次` })]),
        el('div', { class: 'card' }, [el('div', { class: 'muted', text: '累積答題數' }), el('h2', { text: `${totalAns} 題` })]),
        el('div', { class: 'card' }, [el('div', { class: 'muted', text: '平均正確率' }), el('h2', { text: `${avg}%` })])
      ]));

      const histCard = el('div', { class: 'card' }, [
        el('button', { class: 'btn btn-soft', text: '清除測驗紀錄', style: 'margin-bottom:12px;', onclick: async () => { await api('/api/history/clear', {}); await refreshState(); } })
      ]);
      for (const rec of state.quizHistory) {
        histCard.appendChild(el('div', { class: 'row' }, [
          el('span', { text: `${rec.scope === 'ALL' ? 'L7～L9 全部' : rec.scope} · ${new Date(rec.dateISO).toLocaleString('zh-TW')}` }),
          el('strong', { text: `${rec.accuracy}% (${rec.correctCount}/${rec.totalCount})` })
        ]));
      }
      root.appendChild(histCard);
    }

    function render() {
      renderNav();
      const root = document.getElementById('app');
      root.innerHTML = '';
      if (state.page === 'home') renderHome(root);
      else if (state.page === 'quiz-setup') renderQuizSetup(root);
      else if (state.page === 'quiz-play') renderQuizPlay(root);
      else if (state.page === 'quiz-result') renderQuizResult(root);
      else if (state.page === 'review') renderReview(root);
      else if (state.page === 'vocab-bank') renderVocabBank(root);
      else if (state.page === 'wrong-review') renderWrongReview(root);
      else if (state.page === 'achievements') renderAchievements(root);
    }

    refreshState();
  </script>
</body>
</html>
"""


class PinkVocabHandler(BaseHTTPRequestHandler):
    def _send_json(self, payload: Any, status: int = HTTPStatus.OK) -> None:
        raw = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)

    def _read_json_body(self) -> dict[str, Any]:
        length = int(self.headers.get("Content-Length", "0"))
        if length <= 0 or length > 2_000_000:
            return {}
        raw = self.rfile.read(length).decode("utf-8")
        try:
            parsed = json.loads(raw)
            return parsed if isinstance(parsed, dict) else {}
        except json.JSONDecodeError:
            return {}

    def do_GET(self) -> None:
        if self.path == "/" or self.path == "/index.html":
            raw = HTML_PAGE.encode("utf-8")
            self.send_response(HTTPStatus.OK)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(raw)))
            self.end_headers()
            self.wfile.write(raw)
            return

        if self.path == "/api/state":
            store = load_store()
            self._send_json(
                {
                    **store,
                    "coverage": compute_coverage(store["vocab_bank"]),
                }
            )
            return

        self._send_json({"error": "Not found"}, status=HTTPStatus.NOT_FOUND)

    def do_POST(self) -> None:
        body = self._read_json_body()
        store = load_store()

        if self.path == "/api/quiz/generate":
            if body.get("wrongOnly"):
                bank_map = {item["id"]: item for item in store["vocab_bank"]}
                pool = [
                    bank_map.get(
                        w["itemId"],
                        {
                            "id": w["itemId"],
                            "lesson": w["lesson"],
                            "type": w["type"],
                            "english": w["english"],
                            "chinese": w["correctChinese"],
                            "partOfSpeech": w.get("partOfSpeech", ""),
                        },
                    )
                    for w in store["wrong_bank"]
                ]
                questions, err = build_quiz_questions(
                    pool, store["vocab_bank"] + pool, "ALL"
                )
            else:
                scope = str(body.get("scope", "ALL"))
                quiz_type = str(body.get("quizType", "mixed"))
                count = body.get("count", 10)
                pool = filter_quiz_pool(store["vocab_bank"], scope, quiz_type)
                questions, err = build_quiz_questions(
                    pool, store["vocab_bank"], count
                )
            self._send_json({"questions": questions, "error": err})
            return

        if self.path == "/api/quiz/submit":
            total = int(body.get("totalCount", 0))
            correct = int(body.get("correctCount", 0))
            wrong = int(body.get("wrongCount", 0))
            accuracy = round((correct / total) * 100) if total > 0 else 0
            now_iso = datetime.now(timezone.utc).isoformat()

            record = {
                "id": f"quiz-{int(time.time() * 1000)}",
                "dateISO": now_iso,
                "scope": str(body.get("scope", "ALL")),
                "quizType": str(body.get("quizType", "mixed")),
                "totalCount": total,
                "correctCount": correct,
                "wrongCount": wrong,
                "accuracy": accuracy,
                "isWrongReview": bool(body.get("isWrongReview", False)),
                "perLessonStats": body.get("perLessonStats", {}),
                "wrongItems": body.get("wrongItems", []),
            }
            store["quiz_history"].insert(0, record)

            wrong_map = {w["itemId"]: w for w in store["wrong_bank"]}
            for w in record["wrongItems"]:
                item_id = w.get("itemId")
                if not item_id:
                    continue
                if item_id in wrong_map:
                    wrong_map[item_id]["missCount"] += 1
                    wrong_map[item_id]["lastSelectedChinese"] = w.get(
                        "selectedChinese", ""
                    )
                    wrong_map[item_id]["lastMissedAt"] = now_iso
                else:
                    wrong_map[item_id] = {
                        "itemId": item_id,
                        "lesson": w.get("lesson", "L7"),
                        "type": w.get("type", "word"),
                        "english": w.get("english", ""),
                        "correctChinese": w.get("correctChinese", ""),
                        "lastSelectedChinese": w.get("selectedChinese", ""),
                        "partOfSpeech": w.get("partOfSpeech", ""),
                        "missCount": 1,
                        "lastMissedAt": now_iso,
                    }
            store["wrong_bank"] = list(wrong_map.values())
            save_store(store)
            self._send_json(record)
            return

        if self.path == "/api/vocab/add":
            lesson = str(body.get("lesson", "L7"))
            item_type = str(body.get("type", "word"))
            english = str(body.get("english", "")).strip()
            chinese = str(body.get("chinese", "")).strip()
            pos = str(body.get("partOfSpeech", "")).strip()
            if lesson in ("L7", "L8", "L9") and item_type in ("word", "phrase") and english and chinese:
                new_item = {
                    "id": f"{lesson.lower()}-{item_type}-{int(time.time() * 1000)}",
                    "lesson": lesson,
                    "type": item_type,
                    "english": english,
                    "chinese": chinese,
                    "partOfSpeech": pos,
                }
                store["vocab_bank"].insert(0, new_item)
                save_store(store)
            self._send_json({"ok": True})
            return

        if self.path == "/api/vocab/delete":
            target_id = str(body.get("id", ""))
            store["vocab_bank"] = [
                i for i in store["vocab_bank"] if i.get("id") != target_id
            ]
            save_store(store)
            self._send_json({"ok": True})
            return

        if self.path == "/api/wrong/remove":
            target_id = str(body.get("itemId", ""))
            store["wrong_bank"] = [
                w for w in store["wrong_bank"] if w.get("itemId") != target_id
            ]
            save_store(store)
            self._send_json({"ok": True})
            return

        if self.path == "/api/wrong/clear":
            store["wrong_bank"] = []
            save_store(store)
            self._send_json({"ok": True})
            return

        if self.path == "/api/history/clear":
            store["quiz_history"] = []
            save_store(store)
            self._send_json({"ok": True})
            return

        self._send_json({"error": "Unknown endpoint"}, status=HTTPStatus.NOT_FOUND)

    def log_message(self, format: str, *args: Any) -> None:
        return


def main() -> None:
    load_store()
    server = ThreadingHTTPServer((HOST, PORT), PinkVocabHandler)
    print(f"Pink Vocab Python 伺服器已啟動：http://{HOST}:{PORT}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\n已停止 Pink Vocab 伺服器。")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
