import { useContext } from 'react';
import { EnrollmentContext } from './context';
import {
  getPrice,
  getFormattedPrice,
  canGoBack,
  isLoading,
  isEligible,
  isTerminal,
} from './selectors';
import { checkEligibility, submitEnrollment } from '../api/mockService';
import { validateEnrollmentForm, type ValidationResult } from './validation';
import type { FormData, SelectedCourseOption } from './types';

export function useEnrollment() {
  const context = useContext(EnrollmentContext);

  if (!context) {
    throw new Error('useEnrollment must be used within an EnrollmentProvider');
  }

  const { state, dispatch } = context;

  const submitForm = async (rawData: unknown): Promise<ValidationResult> => {
    // Run single validation
    const validationResult = validateEnrollmentForm(rawData);

    // Dispatch to reducer — state machine synchronizes state & validation errors
    dispatch({ type: 'applicantDetailsProvided', payload: rawData });

    if (!validationResult.success) {
      return validationResult;
    }

    // Validation passed — fire eligibility check API
    await performEligibilityCheck(validationResult.data);
    return validationResult;
  };

  const performEligibilityCheck = async (formData: FormData) => {
    try {
      const result = await checkEligibility(formData);
      if (result.eligible) {
        dispatch({ type: 'eligibilityVerified' });
      } else {
        dispatch({
          type: 'applicantDeemedIneligible',
          reason:
            result.reason ||
            'You do not currently meet the eligibility requirements.',
        });
      }
    } catch (err: unknown) {
      const errorMessage =
        err instanceof Error
          ? err.message
          : 'An unexpected error occurred while checking eligibility.';

      dispatch({
        type: 'eligibilityVerificationFailed',
        error: errorMessage,
      });
    }
  };

  const performEnrollment = async (
    formData: FormData,
    option: SelectedCourseOption
  ) => {
    try {
      const result = await submitEnrollment(formData, option);
      if (result.success) {
        dispatch({ type: 'studentEnrolled' });
      } else {
        dispatch({
          type: 'enrollmentProcessingFailed',
          error: 'Unable to complete enrollment. Please try again.',
        });
      }
    } catch (err: unknown) {
      const errorMessage =
        err instanceof Error
          ? err.message
          : 'An unexpected error occurred during enrollment.';

      dispatch({
        type: 'enrollmentProcessingFailed',
        error: errorMessage,
      });
    }
  };

  return {
    state,
    dispatch,
    price: getPrice(state.selectedCourseOption?.format),
    formattedPrice: getFormattedPrice(state.selectedCourseOption?.format),
    canGoBack: canGoBack(state.status),
    isLoading: isLoading(state.status),
    isEligible: isEligible(state.status),
    isTerminal: isTerminal(state.status),
    submitForm,
    performEligibilityCheck,
    performEnrollment,
  };
}
