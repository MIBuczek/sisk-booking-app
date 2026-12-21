import React, {Component, ErrorInfo, ReactNode} from 'react';
import ServerError from 'views/user-view/ServerError';

interface IErrorBoundaryProps {
   children: ReactNode;
   /* Changing this clears a caught error, so leaving a broken route recovers without a reload. */
   resetKey?: string;
}

interface IErrorBoundaryState {
   hasError: boolean;
}

/**
 * Renders a fallback instead of unmounting the tree when a child throws while rendering.
 */
class ErrorBoundary extends Component<IErrorBoundaryProps, IErrorBoundaryState> {
   static getDerivedStateFromError(): IErrorBoundaryState {
      return {hasError: true};
   }

   constructor(props: IErrorBoundaryProps) {
      super(props);
      this.state = {hasError: false};
   }

   componentDidUpdate(previous: IErrorBoundaryProps): void {
      if (this.state.hasError && previous.resetKey !== this.props.resetKey) {
         this.setState({hasError: false});
      }
   }

   componentDidCatch(error: Error, info: ErrorInfo): void {
      console.error('Nieobsłużony błąd renderowania:', error, info.componentStack);
   }

   render(): ReactNode {
      return this.state.hasError ? <ServerError /> : this.props.children;
   }
}

export default ErrorBoundary;
