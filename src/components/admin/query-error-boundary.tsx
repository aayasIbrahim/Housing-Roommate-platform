"use client";

import { Component, type ReactNode } from "react";

interface QueryErrorBoundaryProps {
  children: ReactNode;
  /** Rendered with the thrown error + a reset that re-renders children. */
  fallback: (error: unknown, reset: () => void) => ReactNode;
  /** Extra work on retry (e.g. invalidating the failed query). */
  onRetry?: () => void;
}

interface QueryErrorBoundaryState {
  error: unknown;
}

/**
 * Pairs with React Suspense: `useSuspenseQuery` throws load errors to the
 * nearest error boundary (Suspense itself only handles the pending state).
 * The fallback gets a `reset` that clears the error and re-renders the
 * children, which re-triggers the suspended query.
 */
export class QueryErrorBoundary extends Component<
  QueryErrorBoundaryProps,
  QueryErrorBoundaryState
> {
  state: QueryErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: unknown): QueryErrorBoundaryState {
    return { error };
  }

  reset = () => {
    this.props.onRetry?.();
    this.setState({ error: null });
  };

  render() {
    const { error } = this.state;
    if (error !== null && error !== undefined) {
      return this.props.fallback(error, this.reset);
    }
    return this.props.children;
  }
}
