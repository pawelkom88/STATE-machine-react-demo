import React, { useActionState } from 'react';
import { useEnrollment } from '../enrollment/useEnrollment';
import type { ValidationResult } from '../enrollment/validation';

interface FormActionState {
  result: ValidationResult | null;
  enteredValues?: Record<string, string>;
}

const initialActionState: FormActionState = {
  result: null,
  enteredValues: {},
};

const createSubmitAction = (submitForm: (data: unknown) => Promise<ValidationResult>) => {
  return async (
    _prevState: FormActionState,
    formData: FormData
  ): Promise<FormActionState> => {
    const rawData = Object.fromEntries(formData) as Record<string, string>;
    const result = await submitForm(rawData);

    if (formData.get("intent") === "reset") {
      return initialActionState;
    }

    return {
      result,
      enteredValues: rawData,
    };
  };
};

function getFormErrors(formResult: ValidationResult | null) {
  if (!formResult || formResult.success) {
    return {
      fieldErrors: {},
      bannerError: '',
    };
  }

  return {
    fieldErrors: formResult.fieldErrors,
    bannerError: formResult.bannerMessage,
  };
}

export const EnrollmentForm: React.FC = () => {
  const { enrollmentState, submitForm } = useEnrollment();

  const [formState, dispatchAction, isPending] = useActionState(
    createSubmitAction(submitForm),
    initialActionState
  );

  const {fieldErrors} = getFormErrors(formState.result);
  const {bannerError} = getFormErrors(formState.result);

  const getFieldValue = (key: 'fullName' | 'email' | 'experienceLevel', fallback = '') => {
    if (formState.enteredValues && formState.enteredValues[key] !== undefined) {
      return formState.enteredValues[key];
    }
    return enrollmentState.formData?.[key] || fallback;
  };

  return (
    <div className="enrollment-card">
      <div className="course-header">
        <h2 className="course-title">Enrollment Information</h2>
        <p className="course-description">
          Please fill in your details so we can check your course eligibility.
        </p>
      </div>

      <form action={dispatchAction} aria-busy={isPending} noValidate>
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
            defaultValue={getFieldValue('fullName', '')}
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
            defaultValue={getFieldValue('email', '')}
            aria-invalid={!!fieldErrors.email}
            aria-describedby={fieldErrors.email ? 'email-error' : undefined}
          />
          {fieldErrors?.email && (
            <span id="email-error" className="field-error-message" role="alert">
              {fieldErrors?.email}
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
            defaultValue={getFieldValue('experienceLevel', 'intermediate')}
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
          <button type="submit" name="intent" value="reset" disabled={isPending} className="btn btn-secondary">
            reset
          </button>
        </div>
      </form>
    </div>
  );
};
