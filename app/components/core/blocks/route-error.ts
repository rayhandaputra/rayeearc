import { createElement } from 'react';
import { isRouteErrorResponse, useRouteError } from 'react-router';
import { RouteErrorView } from '../ui/route-error';

export type ErrorBoundaryOptions = {
  homeTo?: string;
  homeLabel?: string;
};

/**
 * Factory ErrorBoundary untuk route `.ts` tanpa perlu JSX di file route.
 * @example export const ErrorBoundary = UI.createErrorBoundary({ homeTo: '/templates', homeLabel: 'Kembali' });
 */
export function createErrorBoundary(options: ErrorBoundaryOptions = {}) {
  return function RouteErrorBoundary() {
    const error = useRouteError();
    const status = isRouteErrorResponse(error) ? error.status : 500;
    const rawMessage = isRouteErrorResponse(error)
      ? typeof error.data === 'string'
        ? error.data
        : error.statusText
      : error instanceof Error
        ? error.message
        : 'Terjadi kesalahan pada server.';

    return createElement(RouteErrorView, {
      status,
      message: rawMessage,
      homeTo: options.homeTo,
      homeLabel: options.homeLabel,
    });
  };
}
