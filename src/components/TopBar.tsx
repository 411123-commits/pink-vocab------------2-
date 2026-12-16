import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { AppPage } from '../types/vocab';

interface TopBarProps {
  currentPage: AppPage;
  onNavigate: (page: AppPage) => void;
}

const NAV_LINKS: Array<{ page: AppPage; label: string }> = [
  { page: 'home', label: '首頁' },
  { page: 'review-word', label: '單字練習' },
  { page: 'review-phrase', label: '片語練習' },
  { page: 'vocab-bank', label: '單字庫' },
  { page: 'achievements', label: '學習成果' },
];

export function TopBar({ currentPage, onNavigate }: TopBarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNav = (page: AppPage) => {
    setMobileMenuOpen(false);
    onNavigate(page);
  };

  return (
    <header className="sticky top-0 z-30 bg-[#FFFBF8]/95 backdrop-blur-sm border-b border-[#F3DCE6]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Wordmark (single line) */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="font-display text-xl font-bold tracking-tight text-[#382834] hover:text-[#D94E82] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D94E82] rounded-lg px-1"
        >
          Pink Vocab ♡
        </button>

        {/* Zone 2: Concise single-line nav links */}
        <nav
          aria-label="主導覽列"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-[#745F6E]"
        >
          {NAV_LINKS.map((item) => {
            const isActive =
              currentPage === item.page ||
              (item.page === 'achievements' && currentPage === 'wrong-review');
            return (
              <button
                key={item.page}
                type="button"
                onClick={() => handleNav(item.page)}
                className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D94E82] ${
                  isActive
                    ? 'text-[#D94E82] border-[#D94E82] font-semibold'
                    : 'border-transparent hover:text-[#382834] hover:border-[#F5B9CE]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 Primary CTA + mobile menu toggle */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => handleNav('quiz-setup')}
            className="px-4 py-2 text-sm font-semibold text-white bg-[#D94E82] hover:bg-[#C23C6F] active:scale-[0.97] rounded-xl shadow-xs transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#D94E82]"
          >
            開始測驗
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? '關閉選單' : '開啟選單'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden p-2.5 rounded-xl text-[#382834] hover:bg-[#FDEAF0] transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation dropdown */}
      {mobileMenuOpen && (
        <nav
          aria-label="行動版導覽列"
          className="md:hidden bg-[#FFFBF8] border-t border-[#F3DCE6] px-4 py-3 flex flex-col gap-1"
        >
          {NAV_LINKS.map((item) => {
            const isActive = currentPage === item.page;
            return (
              <button
                key={item.page}
                type="button"
                onClick={() => handleNav(item.page)}
                className={`w-full text-left px-3 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#FDEAF0] text-[#D94E82] font-semibold'
                    : 'text-[#382834] hover:bg-[#FFF5F7]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => handleNav('wrong-review')}
            className={`w-full text-left px-3 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
              currentPage === 'wrong-review'
                ? 'bg-[#FDEAF0] text-[#D94E82] font-semibold'
                : 'text-[#382834] hover:bg-[#FFF5F7]'
            }`}
          >
            錯題複習
          </button>
        </nav>
      )}
    </header>
  );
}
