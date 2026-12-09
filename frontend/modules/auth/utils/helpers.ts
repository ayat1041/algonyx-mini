/** Only follow callbackUrl inside our own site (no "?callbackUrl=https://evil.example"). */
export function safeCallbackUrl(value: string | null): string {
  return value && value.startsWith('/') && !value.startsWith('//') ? value : '/tasks';
}
