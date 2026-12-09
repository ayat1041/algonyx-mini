'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useUserAuth } from '@/context/auth-context';
import ErrorMessage from '@/shared/components/ErrorMessage';
import { PERMISSIONS } from '@/shared/constants/permissions';
import { getErrorMessage, getErrorStatus, parseFieldErrors } from '@/shared/utils/error-handling';
import {
  CreateTaskPayloadValidationSchema,
  type CreateTaskPayloadValidationSchemaType,
} from '@/contracts/tasks/F0002-task-management/create-task.types';
import { handleCreateTask } from '../../handlers/tasks.handlers';
import { useTasksSection } from '../(table)/TasksSectionContext';
import { TASKS_HEADER } from '../../utils/testids';

/**
 * Add a task. Hidden for users without TASKS.CREATE (the viewer).
 * Hiding is for a clean UI — the backend still refuses the request.
 */
export default function AddTask() {
  const { can } = useUserAuth();
  const { refreshTasks } = useTasksSection();
  const [formError, setFormError] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CreateTaskPayloadValidationSchemaType>({
    resolver: zodResolver(CreateTaskPayloadValidationSchema),
    defaultValues: { title: '' },
  });

  if (!can(PERMISSIONS.TASKS.CREATE)) return null;

  const onSubmit = async (values: CreateTaskPayloadValidationSchemaType) => {
    setFormError('');
    try {
      await handleCreateTask(values);
      reset();
      await refreshTasks();
    } catch (error) {
      const fieldError = getErrorStatus(error) === 422 ? parseFieldErrors(getErrorMessage(error)).title : undefined;
      if (fieldError) setError('title', { message: fieldError });
      else setFormError(getErrorMessage(error));
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <div className="flex gap-2">
        <label htmlFor="title" className="sr-only">New task title</label>
        <input
          id="title"
          placeholder="New task title"
          className="rounded border border-slate-300 px-3 py-1.5"
          aria-invalid={!!errors.title}
          aria-describedby={errors.title ? 'title-error' : undefined}
          data-testid={TASKS_HEADER.ADD_INPUT}
          {...register('title')}
        />
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded bg-slate-900 px-3 py-1.5 text-white disabled:opacity-50"
          data-testid={TASKS_HEADER.ADD_BUTTON}
        >
          Add
        </button>
      </div>
      <ErrorMessage fieldId="title">{errors.title?.message}</ErrorMessage>
      <ErrorMessage>{formError}</ErrorMessage>
    </form>
  );
}
