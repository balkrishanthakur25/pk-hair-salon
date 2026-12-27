import React from 'react';
import BrandLogo from './BrandLogo';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'An unexpected error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#050505] px-4 text-white">
          <div className="w-full max-w-md rounded-3xl border border-[#D4AF37]/50 bg-[#07152E] p-7 text-center shadow-2xl">
            <div className="flex justify-center">
              <BrandLogo size="lg" showText={false} />
            </div>
            <h1 className="mt-4 text-xl font-extrabold text-[#D4AF37]">PK HAIR SALON</h1>
            <p className="mt-2 text-xs text-slate-300">
              Something went wrong while loading this screen.
            </p>
            <div className="mt-3 rounded-xl border border-red-400/30 bg-red-500/10 px-3 py-2 text-xs font-medium text-red-200">
              {this.state.errorMessage}
            </div>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 w-full rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#F2C76B] py-2.5 text-xs font-extrabold text-[#050505] shadow-md"
            >
              Reload PK HAIR SALON
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
