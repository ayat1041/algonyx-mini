/**
 * Error → toast. Imported ONLY by handlers/ files (the "toast rule").
 * In Algonyx: @repo/utilities/error-handlers
 */
import { toast } from 'sonner';
import { getErrorMessage, getErrorStatus, parseValidationErrors } from '@/shared/utils/error-handling';

export function handleErrorToast(error: unknown): void {
  const message = getErrorMessage(error);

  if (getErrorStatus(error) === 422) {
    // Several field problems → one toast with a list.
    toast.error(
      <ul className="space-y-1">
        {parseValidationErrors(message).map(text => (
          <li key={text}>• {text}</li>
        ))}
      </ul>
    );
    return;
  }

  // Exactly what the server said. No text of our own.
  toast.error(message);
}
