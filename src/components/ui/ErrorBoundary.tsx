import { Component, type ErrorInfo, type ReactNode } from 'react';
import { RefreshCcw, ShieldAlert } from 'lucide-react';

interface ErrorBoundaryProps {
  readonly children: ReactNode;
  readonly fallbackTitle?: string;
}

interface ErrorBoundaryState {
  readonly hasError: boolean;
  readonly errorMessage: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected interface error occurred.',
    };
  }

  public componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('[Aurelia ErrorBoundary]', error, info.componentStack);
  }

  private handleReset = (): void => {
    this.setState({ hasError: false, errorMessage: '' });
  };

  public render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="mx-auto my-8 max-w-lg rounded-3xl border border-black/10 bg-white p-8 text-center shadow-sm"
        >
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F7EFE2] text-[#9E7435]">
            <ShieldAlert className="h-6 w-6" aria-hidden="true" />
          </div>
          <h3 className="font-editorial text-2xl font-medium text-[#141514]">
            {this.props.fallbackTitle ?? 'Something paused unexpectedly'}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-[#4E524F]">
            {this.state.errorMessage}
          </p>
          <button
            type="button"
            onClick={this.handleReset}
            className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#141514] px-6 py-2.5 text-sm font-medium text-white transition-transform active:scale-[0.98]"
          >
            <RefreshCcw className="h-4 w-4" aria-hidden="true" />
            Reload Section
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
