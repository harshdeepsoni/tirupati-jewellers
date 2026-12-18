import React from 'react';
import { Sparkles, RefreshCw, Home } from 'lucide-react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    console.error('[UI ErrorBoundary]:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[70vh] flex flex-col items-center justify-center bg-[#FAF7F0] text-[#2D211C] px-4 text-center">
          <div className="w-12 h-12 rounded-full bg-[#F0E7D6] border border-[#DDD4C0] flex items-center justify-center mb-4">
            <Sparkles className="w-6 h-6 text-[#C49338]" />
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl mb-2 font-normal">
            Something went wrong loading this page
          </h2>
          <p className="text-xs sm:text-sm text-[#74685F] max-w-md mb-6">
            Please reload the page or return to our homepage to continue browsing Tirupati Jewellers.
          </p>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 bg-[#193C32] text-white text-xs font-semibold uppercase tracking-wider rounded-xl flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5 text-[#C49338]" />
              <span>Reload Page</span>
            </button>
            <a
              href="/"
              className="px-5 py-2.5 bg-[#F0E7D6] border border-[#DDD4C0] text-[#2D211C] text-xs font-semibold uppercase tracking-wider rounded-xl flex items-center gap-1.5"
            >
              <Home className="w-3.5 h-3.5 text-[#C49338]" />
              <span>Homepage</span>
            </a>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
