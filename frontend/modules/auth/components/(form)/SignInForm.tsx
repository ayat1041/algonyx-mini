'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import ErrorMessage from '@/shared/components/ErrorMessage';
import { getErrorMessage, getErrorStatus, parseFieldErrors } from '@/shared/utils/error-handling';
import {
  SignInPayloadValidationSchema,
  type SignInPayloadValidationSchemaType,
} from '@/contracts/auth/F0001-session/sign-in.types';
import { handleSignIn } from '../../handlers/sign-in.handlers';
import { SESSION_QUERY_KEY } from '../../hooks/useSessionQuery';
import { SIGN_IN_FORM } from '../../utils/testids';
import type { SignInFormProps } from '../../types/sign-in.component.types';

/**
 * COMPONENT — renders and reacts to the user. It calls a HANDLER for the
 * change (sign in). It never calls the service or the API directly.
 *
 * The form validates with the endpoint's own payload schema (from contracts/),
 * so the browser and the server check the same rules.
 * (Algonyx uses GenericForm from @repo/ui, built on this same react-hook-form.)
 */
export default function SignInForm({ callbackUrl }: SignInFormProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [formError, setFormError] = useState('');

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<SignInPayloadValidationSchemaType>({
    resolver: zodResolver(SignInPayloadValidationSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values: SignInPayloadValidationSchemaType) => {
    setFormError('');
    try {
      await handleSignIn(values);
      // The session changed: make every useSessionQuery() fetch it again.
      await queryClient.invalidateQueries({ queryKey: [SESSION_QUERY_KEY] });
      router.replace(callbackUrl);
      router.refresh();
    } catch (error) {
      // 422 → put each message under its own field. Anything else → under the form.
      if (getErrorStatus(error) === 422) {
        const fieldErrors = parseFieldErrors(getErrorMessage(error));
        for (const [field, message] of Object.entries(fieldErrors)) {
          setError(field as keyof SignInPayloadValidationSchemaType, { message });
        }
        return;
      }
      setFormError(getErrorMessage(error));
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4" data-testid={SIGN_IN_FORM.FORM}>
      <div>
        <label htmlFor="email" className="block text-sm font-medium">Email</label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          className="mt-1 w-full rounded border border-slate-300 px-3 py-2"
          aria-invalid={!!errors.email}
          aria-describedby={errors.email ? 'email-error' : undefined}
          data-testid={SIGN_IN_FORM.EMAIL_INPUT}
          {...register('email')}
        />
        <ErrorMessage fieldId="email">{errors.email?.message}</ErrorMessage>
      </div>

      <div>
        <label htmlFor="password" className="block text-sm font-medium">Password</label>
        <input
          id="password"
          type="password"
          autoComplete="current-password"
          className="mt-1 w-full rounded border border-slate-300 px-3 py-2"
          aria-invalid={!!errors.password}
          aria-describedby={errors.password ? 'password-error' : undefined}
          data-testid={SIGN_IN_FORM.PASSWORD_INPUT}
          {...register('password')}
        />
        <ErrorMessage fieldId="password">{errors.password?.message}</ErrorMessage>
      </div>

      <ErrorMessage>{formError}</ErrorMessage>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded bg-slate-900 px-4 py-2 font-medium text-white disabled:opacity-50"
        data-testid={SIGN_IN_FORM.SUBMIT_BUTTON}
      >
        {isSubmitting ? 'Signing in…' : 'Sign in'}
      </button>
    </form>
  );
}
