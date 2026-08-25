import { z } from 'zod';
import type { FormData } from './types';

export const enrollmentFormSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(1, { message: 'Full name is required' })
    .min(2, { message: 'Full name must be at least 2 characters' }),
  email: z
    .string()
    .trim()
    .min(1, { message: 'Email address is required' })
    .email({ message: 'Please enter a valid email address' }),
  experienceLevel: z.enum(['beginner', 'intermediate', 'advanced'], {
    message: 'Please select a valid experience level',
  }),
});

export type EnrollmentFormValues = z.infer<typeof enrollmentFormSchema>;

export type ValidationResult =
  | { success: true; data: FormData }
  | {
      success: false;
      fieldErrors: Partial<Record<keyof FormData, string>>;
      bannerMessage: string;
    };

export function validateEnrollmentForm(input: unknown): ValidationResult {
  const result = enrollmentFormSchema.safeParse(input);

  if (result.success) {
    return {
      success: true,
      data: result.data,
    };
  }

  const fieldErrors: Partial<Record<keyof FormData, string>> = {};
  for (const issue of result.error.issues) {
    const fieldName = issue.path[0] as keyof FormData;
    if (fieldName && !fieldErrors[fieldName]) {
      fieldErrors[fieldName] = issue.message;
    }
  }

  return {
    success: false,
    fieldErrors,
    bannerMessage: 'Please fix the errors above before continuing.',
  };
}
