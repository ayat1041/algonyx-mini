import type { ReactNode } from 'react';

interface ErrorMessageProps {
  children?: ReactNode;
  /** The field this error belongs to. Gives the text id "<fieldId>-error",
   *  so the input can point at it with aria-describedby. */
  fieldId?: string;
}

/**
 * Every error the user sees on screen goes through here: read aloud by
 * screen readers (role="alert"), same size and colour everywhere.
 * Renders nothing when there is no error, so no `error && ...` is needed.
 *
 * In Algonyx: @repo/ui/components/common/ErrorMessage
 */
export default function ErrorMessage({ children, fieldId }: ErrorMessageProps) {
  if (!children) return null;
  return (
    <p id={fieldId ? `${fieldId}-error` : undefined} role="alert" className="mt-1 text-xs text-amber-500">
      {children}
    </p>
  );
}
