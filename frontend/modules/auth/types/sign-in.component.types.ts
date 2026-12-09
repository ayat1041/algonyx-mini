/** Types only this module uses. Reply/payload types come from contracts/, never from here. */
export interface SignInFormProps {
  /** Where to go after signing in. */
  callbackUrl: string;
}

/** The raw ?callbackUrl and ?error values from the URL, as page.tsx read them. */
export interface SignInPresenterProps {
  callbackUrl?: string;
  error?: string;
}
