import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let readable = error.message;
    try {
      const parsed = JSON.parse(error.message);
      if (parsed && typeof parsed.error === 'string') {
        readable = `เกิดข้อผิดพลาดในการเข้าถึงข้อมูล (${parsed.operationType} · ${parsed.path || '-'}): ${parsed.error}`;
      }
    } catch {
      // Keep raw error message
    }
    return { hasError: true, message: readable };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-white dark:bg-[#111111] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white dark:bg-[#1C1C1C] border border-[#DDDDDD] dark:border-[#333333] p-8">
            <p className="text-xs font-mono uppercase tracking-widest text-[#E60012] mb-2">
              System Notice
            </p>
            <h1 className="text-xl font-bold text-[#111111] dark:text-white mb-3">
              ไม่สามารถดำเนินการต่อได้ชั่วคราว
            </h1>
            <p className="text-sm text-[#333333] dark:text-[#AAAAAA] leading-relaxed mb-6 break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 text-xs font-semibold uppercase tracking-wider bg-[#111111] dark:bg-white text-white dark:text-[#111111] hover:bg-[#E60012] hover:text-white transition-colors cursor-pointer"
            >
              Reload Studio
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
