/**
 * What a Server Action sends back to the browser. It must be plain data:
 * an Error thrown inside a Server Action loses its message and status on the
 * way to the browser (Next.js hides it in production), so we return them.
 */
export type TaskActionResult =
  | { success: true; message: string }
  | { success: false; message: string; status: number };
