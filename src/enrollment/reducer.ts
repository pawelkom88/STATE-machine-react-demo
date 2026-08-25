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
  enrollmentState: EnrollmentState,
  event: EnrollmentEvent
): EnrollmentState {
  if (enrollmentState.status === 'enrolled') {
    return enrollmentState;
  }

  switch (event.type) {
    case 'enrollmentInitiated':
      if (enrollmentState.status === 'courseLanding') {
        return {
          ...enrollmentState,
          status: 'enrollmentForm',
        };
      }
      return enrollmentState;

    case 'applicantDetailsProvided': {
      if (enrollmentState.status !== 'enrollmentForm') return enrollmentState;

      const result = validateEnrollmentForm(event.payload);
      const raw = (event.payload && typeof event.payload === 'object' ? event.payload : {}) as Partial<FormData>;

      if (!result.success) {
        return {
          ...enrollmentState,
          formData: {
            fullName: typeof raw.fullName === 'string' ? raw.fullName : (enrollmentState.formData?.fullName || ''),
            email: typeof raw.email === 'string' ? raw.email : (enrollmentState.formData?.email || ''),
            experienceLevel: (raw.experienceLevel as ExperienceLevel) || (enrollmentState.formData?.experienceLevel || 'intermediate'),
          },
          validationErrors: {
            fieldErrors: result.fieldErrors,
            bannerMessage: result.bannerMessage,
          },
        };
      }

      return {
        ...enrollmentState,
        status: 'checkingEligibility',
        formData: result.data,
        validationErrors: null,
        error: null,
        notEligibleReason: null,
      };
    }

    case 'eligibilityVerified':
      if (enrollmentState.status === 'checkingEligibility') {
        return {
          ...enrollmentState,
          status: 'courseOptions',
          error: null,
          notEligibleReason: null,
        };
      }
      return enrollmentState;

    case 'applicantDeemedIneligible':
      if (enrollmentState.status === 'checkingEligibility') {
        return {
          ...enrollmentState,
          status: 'notEligible',
          notEligibleReason: event.reason,
          error: null,
        };
      }
      return enrollmentState;

    case 'eligibilityVerificationFailed':
      if (enrollmentState.status === 'checkingEligibility') {
        return {
          ...enrollmentState,
          status: 'eligibilityError',
          error: event.error,
        };
      }
      return enrollmentState;

    case 'eligibilityVerificationRetried':
      if (enrollmentState.status === 'eligibilityError') {
        return {
          ...enrollmentState,
          status: 'checkingEligibility',
          error: null,
        };
      }
      return enrollmentState;

    case 'learningFormatSelected':
      if (enrollmentState.status === 'courseOptions') {
        return {
          ...enrollmentState,
          selectedCourseOption: event.payload,
        };
      }
      return enrollmentState;

    case 'learningFormatConfirmed':
      if (enrollmentState.status === 'courseOptions' && enrollmentState.selectedCourseOption !== null) {
        return {
          ...enrollmentState,
          status: 'confirmation',
        };
      }
      return enrollmentState;

    case 'enrollmentConfirmed':
      if (enrollmentState.status === 'confirmation') {
        return {
          ...enrollmentState,
          status: 'enrolling',
          error: null,
        };
      }
      return enrollmentState;

    case 'studentEnrolled':
      if (enrollmentState.status === 'enrolling') {
        return {
          ...enrollmentState,
          status: 'enrolled',
          error: null,
        };
      }
      return enrollmentState;

    case 'enrollmentProcessingFailed':
      if (enrollmentState.status === 'enrolling') {
        return {
          ...enrollmentState,
          status: 'enrollmentError',
          error: event.error,
        };
      }
      return enrollmentState;

    case 'enrollmentRetried':
      if (enrollmentState.status === 'enrollmentError') {
        return {
          ...enrollmentState,
          status: 'enrolling',
          error: null,
        };
      }
      return enrollmentState;

    case 'previousStepRequested':
      if (enrollmentState.status === 'courseOptions') {
        return {
          ...enrollmentState,
          status: 'enrollmentForm',
        };
      }

      if (enrollmentState.status === 'confirmation') {
        return {
          ...enrollmentState,
          status: 'courseOptions',
        };
      }

      if (enrollmentState.status === 'notEligible') {
        return {
          ...enrollmentState,
          status: 'enrollmentForm',
          notEligibleReason: null,
        };
      }
      return enrollmentState;

    default:
      return enrollmentState;
  }
}
