import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  public state: ErrorBoundaryState = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || '發生未預期的錯誤',
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('App ErrorBoundary caught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FFFBF8] text-[#382834] flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-3xl bg-white border border-[#F3DCE6] p-8 text-center space-y-4 shadow-sm">
            <h1 className="font-display text-2xl font-bold text-[#D94E82]">
              Pink Vocab ♡
            </h1>
            <p className="text-sm text-[#745F6E] leading-relaxed">
              資料同步或操作時遇到問題，請重新整理頁面後再試一次。
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 rounded-xl bg-[#D94E82] hover:bg-[#C23C6F] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              重新載入頁面
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
