import { Component, type ErrorInfo, type ReactNode } from 'react';

export interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = { hasError: false };

  public static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error('Application error caught by boundary:', error.message, errorInfo.componentStack);
  }

  public render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0A0614] text-[#EFEAFD] flex flex-col items-center justify-center px-6 text-center gap-4">
          <h1 className="hero-heading text-3xl sm:text-4xl font-black uppercase tracking-tight">
            SousaDev
          </h1>
          <p className="text-sm sm:text-base text-[#EFEAFD]/75 max-w-md">
            Ocorreu uma falha inesperada na interface. Recarregue a página para continuar.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="contact-button-surface rounded-full text-[#0A0614] font-medium uppercase tracking-widest px-7 py-3 text-xs sm:text-sm cursor-pointer"
          >
            Recarregar Página
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
