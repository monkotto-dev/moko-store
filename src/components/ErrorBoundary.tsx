import { Component, type ErrorInfo, type ReactNode } from 'react';
import { STORAGE_KEYS } from '../utils/storage';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Moko Store runtime error:', error, info.componentStack);
  }

  private handleResetAndReload = (): void => {
    try {
      for (const key of Object.values(STORAGE_KEYS)) {
        window.localStorage.removeItem(key);
      }
    } catch {
      // ignore
    }
    window.location.hash = '#/';
    window.location.reload();
  };

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F6F3EC] text-[#1C1B19] flex items-center justify-center px-4">
          <div className="max-w-md w-full rounded-md bg-[#FBF9F5] border border-[#1C1B19]/15 p-8 text-center space-y-4">
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#7D612D]">
              Moko Store
            </p>
            <h1 className="font-serif text-3xl font-medium">
              Something went wrong
            </h1>
            <p className="text-sm text-[#625D55] leading-relaxed">
              An unexpected display error occurred. Reload the storefront, or
              reset local browser data if the issue persists.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="h-11 px-5 rounded-md bg-[#1C1B19] text-[#F6F3EC] hover:bg-[#32302C] text-sm font-medium cursor-pointer"
              >
                Reload Storefront
              </button>
              <button
                type="button"
                onClick={this.handleResetAndReload}
                className="h-11 px-5 rounded-md border border-[#1C1B19]/20 text-[#1C1B19] hover:border-[#1C1B19] text-sm font-medium cursor-pointer"
              >
                Reset Saved Data
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
