import React from 'react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Uncaught application error:", error, errorInfo);
  }

  handleReload = () => {
    window.location.reload();
  };

  handleGoHome = () => {
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#080808] text-[#EEE9DC] flex items-center justify-center p-6 selection:bg-[#C8A15A] selection:text-black">
          <div className="max-w-md w-full bg-[#101010] border border-[#C8A15A]/30 rounded-3xl p-8 text-center space-y-6 shadow-2xl">
            <div className="w-16 h-16 rounded-2xl bg-[#C8A15A]/15 border border-[#C8A15A]/40 flex items-center justify-center mx-auto text-[#C8A15A]">
              <AlertTriangle className="w-8 h-8" />
            </div>

            <div className="space-y-2">
              <h1 className="text-2xl font-black uppercase tracking-tight text-[#EEE9DC]">
                Something went wrong
              </h1>
              <p className="text-sm text-[#AAA394] leading-relaxed">
                An unexpected error occurred while loading this section. Please refresh the page or return to the homepage.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
              <button
                onClick={this.handleReload}
                type="button"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#C8A15A] px-6 py-3 text-xs font-bold uppercase tracking-wider text-[#080808] hover:bg-[#d4af37] transition-all cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Reload Page</span>
              </button>

              <button
                onClick={this.handleGoHome}
                type="button"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#181818] border border-white/10 px-6 py-3 text-xs font-bold uppercase tracking-wider text-[#EEE9DC] hover:bg-[#202020] hover:border-[#C8A15A]/50 transition-all cursor-pointer"
              >
                <Home className="w-4 h-4" />
                <span>Go Home</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
