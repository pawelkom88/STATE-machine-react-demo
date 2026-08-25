import type { EnrollmentEvent, EnrollmentState } from './types';
import { validateEnrollmentForm } from './validation';

export const initialEnrollmentState: EnrollmentState = {
  status: 'courseLanding',
  formData: null,
  selectedCourseOption: null,
  notEligibleReason: null,
  error: null,
  validationErrors: null,
};

export function enrollmentReducer(
  state: EnrollmentState,
  event: EnrollmentEvent
): EnrollmentState {
  if (state.status === 'enrolled') {
    return state;
  }

  switch (event.type) {
    case 'enrollmentInitiated':
      if (state.status === 'courseLanding') {
        return {
          ...state,
          status: 'enrollmentForm',
        };
      }
      return state;

    case 'applicantDetailsProvided': {
      if (state.status !== 'enrollmentForm') return state;

      const result = validateEnrollmentForm(event.payload);

      if (!result.success) {
        return {
          ...state,
          validationErrors: {
            fieldErrors: result.fieldErrors,
            bannerMessage: result.bannerMessage,
          },
        };
      }

      return {
        ...state,
        status: 'checkingEligibility',
        formData: result.data,
        validationErrors: null,
        error: null,
        notEligibleReason: null,
      };
    }

    case 'eligibilityVerified':
      if (state.status === 'checkingEligibility') {
        return {
          ...state,
          status: 'courseOptions',
          error: null,
          notEligibleReason: null,
        };
      }
      return state;

    case 'applicantDeemedIneligible':
      if (state.status === 'checkingEligibility') {
        return {
          ...state,
          status: 'notEligible',
          notEligibleReason: event.reason,
          error: null,
        };
      }
      return state;

    case 'eligibilityVerificationFailed':
      if (state.status === 'checkingEligibility') {
        return {
          ...state,
          status: 'eligibilityError',
          error: event.error,
        };
      }
      return state;

    case 'eligibilityVerificationRetried':
      if (state.status === 'eligibilityError') {
        return {
          ...state,
          status: 'checkingEligibility',
          error: null,
        };
      }
      return state;

    case 'learningFormatSelected':
      if (state.status === 'courseOptions') {
        return {
          ...state,
          selectedCourseOption: event.payload,
        };
      }
      return state;

    case 'learningFormatConfirmed':
      if (state.status === 'courseOptions' && state.selectedCourseOption !== null) {
        return {
          ...state,
          status: 'confirmation',
        };
      }
      return state;

    case 'enrollmentConfirmed':
      if (state.status === 'confirmation') {
        return {
          ...state,
          status: 'enrolling',
          error: null,
        };
      }
      return state;

    case 'studentEnrolled':
      if (state.status === 'enrolling') {
        return {
          ...state,
          status: 'enrolled',
          error: null,
        };
      }
      return state;

    case 'enrollmentProcessingFailed':
      if (state.status === 'enrolling') {
        return {
          ...state,
          status: 'enrollmentError',
          error: event.error,
        };
      }
      return state;

    case 'enrollmentRetried':
      if (state.status === 'enrollmentError') {
        return {
          ...state,
          status: 'enrolling',
          error: null,
        };
      }
      return state;

    case 'previousStepRequested':
      if (state.status === 'courseOptions') {
        return {
          ...state,
          status: 'enrollmentForm',
        };
      }

      if (state.status === 'confirmation') {
        return {
          ...state,
          status: 'courseOptions',
        };
      }

      if (state.status === 'notEligible') {
        return {
          ...state,
          status: 'enrollmentForm',
          notEligibleReason: null,
        };
      }
      return state;

    default:
      return state;
  }
}
