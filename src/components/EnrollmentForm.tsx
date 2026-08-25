import React, { useActionState } from 'react';
import { useEnrollment } from '../enrollment/useEnrollment';
import type { ValidationResult } from '../enrollment/validation';

// Initial state of the form action before submission
const initialActionState: ValidationResult | null = null;

// Action factory that forwards raw form entries to submitForm
const createSubmitAction = (submitForm: (data: unknown) => Promise<ValidationResult>) => {
  return async (
    _prevState: ValidationResult | null,
    formData: globalThis.FormData
  ): Promise<ValidationResult | null> => {
    const rawData = Object.fromEntries(formData);
    return await submitForm(rawData);
  };
};

export const EnrollmentForm: React.FC = () => {
  const { state, submitForm } = useEnrollment();

  // React 19 useActionState manages the submission lifecycle & validation result
  const [formState, dispatchAction, isPending] = useActionState(
    createSubmitAction(submitForm),
    initialActionState
  );

  // Derive field errors and banner directly from formState
  const fieldErrors = formState && !formState.success ? formState.fieldErrors : {};
  const bannerError = formState && !formState.success ? formState.bannerMessage : null;

  return (
    <div className="enrollment-card">
      <div className="course-header">
        <h2 className="course-title">Enrollment Information</h2>
        <p className="course-description">
          Please fill in your details so we can check your course eligibility.
        </p>
      </div>

      <form action={dispatchAction} noValidate>
        <div className="form-group">
          <label className="form-label" htmlFor="fullName">
            Full Name
          </label>
          <input
            id="fullName"
            name="fullName"
            type="text"
            className={`form-input ${fieldErrors.fullName ? 'has-error' : ''}`}
            placeholder="e.g. Pawel Miller"
            defaultValue={state.formData?.fullName || ''}
            aria-invalid={!!fieldErrors.fullName}
            aria-describedby={fieldErrors.fullName ? 'fullName-error' : undefined}
          />
          {fieldErrors.fullName && (
            <span id="fullName-error" className="field-error-message" role="alert">
              {fieldErrors.fullName}
            </span>
          )}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="email">
            Email Address
          </label>
          <input
            id="email"
            name="email"
            type="email"
            className={`form-input ${fieldErrors.email ? 'has-error' : ''}`}
            placeholder="e.g. pawel@example.com"
            defaultValue={state.formData?.email || ''}
            aria-invalid={!!fieldErrors.email}
            aria-describedby={fieldErrors.email ? 'email-error' : undefined}
          />
          {fieldErrors.email && (
            <span id="email-error" className="field-error-message" role="alert">
              {fieldErrors.email}
            </span>
          )}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="experienceLevel">
            Experience Level
          </label>
          <select
            id="experienceLevel"
            name="experienceLevel"
            className="form-select"
            defaultValue={state.formData?.experienceLevel || 'intermediate'}
          >
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>
        </div>

        {bannerError && (
          <div className="form-error-banner" role="alert">
            {bannerError}
          </div>
        )}

        <div className="btn-group">
          <button
            type="submit"
            className="btn btn-primary"
            disabled={isPending}
          >
            Check Eligibility & Continue
          </button>
        </div>
      </form>
    </div>
  );
};
