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
import { validateEnrollmentForm } from './validation';
import type { FormData, SelectedCourseOption } from './types';

export function useEnrollment() {
  const context = useContext(EnrollmentContext);

  if (!context) {
    throw new Error('useEnrollment must be used within an EnrollmentProvider');
  }

  const { state, dispatch } = context;

  const submitForm = async (rawData: Record<string, unknown>) => {
    // Dispatch first — reducer validates and decides whether to transition
    dispatch({ type: 'applicantDetailsProvided', payload: rawData });

    // Preview the result to know if validation passed
    // (same pure function the reducer calls, so always in sync)
    const validationResult = validateEnrollmentForm(rawData);
    if (!validationResult.success) return;

    // Validation passed — reducer transitioned to checkingEligibility,
    // so we can now fire the API call
    await performEligibilityCheck(validationResult.data);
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
