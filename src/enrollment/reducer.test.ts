import { describe, it, expect } from 'vitest';
import { initialEnrollmentState, enrollmentReducer } from './reducer';
import type { EnrollmentState, FormData, SelectedCourseOption } from './types';

describe('enrollmentReducer', () => {
  const sampleFormData: FormData = {
    fullName: 'Pawel Test',
    email: 'pawel@example.com',
    experienceLevel: 'intermediate',
  };

  const sampleOption: SelectedCourseOption = {
    format: 'instructor-led',
  };

  describe('Initial state', () => {
    it('has the correct initial state', () => {
      expect(initialEnrollmentState).toEqual({
        status: 'courseLanding',
        formData: null,
        selectedCourseOption: null,
        notEligibleReason: null,
        error: null,
        validationErrors: null,
      });
    });
  });

  describe('Valid forward transitions', () => {
    it('transitions from courseLanding to enrollmentForm on enrollmentInitiated', () => {
      const nextState = enrollmentReducer(initialEnrollmentState, {
        type: 'enrollmentInitiated',
      });
      expect(nextState.status).toBe('enrollmentForm');
    });

    it('transitions from enrollmentForm to checkingEligibility on valid applicantDetailsProvided and stores formData', () => {
      const state: EnrollmentState = {
        ...initialEnrollmentState,
        status: 'enrollmentForm',
      };
      const nextState = enrollmentReducer(state, {
        type: 'applicantDetailsProvided',
        payload: sampleFormData,
      });
      expect(nextState.status).toBe('checkingEligibility');
      expect(nextState.formData).toEqual(sampleFormData);
      expect(nextState.validationErrors).toBeNull();
      expect(nextState.error).toBeNull();
      expect(nextState.notEligibleReason).toBeNull();
    });

    it('stays in enrollmentForm with validationErrors on invalid applicantDetailsProvided (empty data)', () => {
      const state: EnrollmentState = {
        ...initialEnrollmentState,
        status: 'enrollmentForm',
      };
      const nextState = enrollmentReducer(state, {
        type: 'applicantDetailsProvided',
        payload: { fullName: '', email: '', experienceLevel: 'intermediate' },
      });
      expect(nextState.status).toBe('enrollmentForm');
      expect(nextState.validationErrors).not.toBeNull();
      expect(nextState.validationErrors!.fieldErrors.fullName).toBeDefined();
      expect(nextState.validationErrors!.fieldErrors.email).toBeDefined();
      expect(nextState.validationErrors!.bannerMessage).toBeDefined();
    });

    it('stays in enrollmentForm with validationErrors on invalid email', () => {
      const state: EnrollmentState = {
        ...initialEnrollmentState,
        status: 'enrollmentForm',
      };
      const nextState = enrollmentReducer(state, {
        type: 'applicantDetailsProvided',
        payload: {
          fullName: 'Pawel',
          email: 'not-an-email',
          experienceLevel: 'intermediate',
        },
      });
      expect(nextState.status).toBe('enrollmentForm');
      expect(nextState.validationErrors!.fieldErrors.email).toBeDefined();
      expect(nextState.validationErrors!.fieldErrors.fullName).toBeUndefined();
    });

    it('clears validationErrors when valid form is submitted after previous validation failure', () => {
      const state: EnrollmentState = {
        ...initialEnrollmentState,
        status: 'enrollmentForm',
        validationErrors: {
          fieldErrors: { fullName: 'Required' },
          bannerMessage: 'Please fix the errors above before continuing.',
        },
      };
      const nextState = enrollmentReducer(state, {
        type: 'applicantDetailsProvided',
        payload: sampleFormData,
      });
      expect(nextState.status).toBe('checkingEligibility');
      expect(nextState.validationErrors).toBeNull();
    });

    it('transitions from checkingEligibility to courseOptions on eligibilityVerified', () => {
      const state: EnrollmentState = {
        ...initialEnrollmentState,
        status: 'checkingEligibility',
        formData: sampleFormData,
      };
      const nextState = enrollmentReducer(state, {
        type: 'eligibilityVerified',
      });
      expect(nextState.status).toBe('courseOptions');
      expect(nextState.formData).toEqual(sampleFormData);
    });

    it('transitions from checkingEligibility to notEligible on applicantDeemedIneligible and stores reason', () => {
      const state: EnrollmentState = {
        ...initialEnrollmentState,
        status: 'checkingEligibility',
        formData: sampleFormData,
      };
      const action = {
        type: 'applicantDeemedIneligible' as const,
        reason: 'Beginners must take preparatory courses first.',
      };
      const nextState = enrollmentReducer(state, action);
      
      expect(nextState.status).toBe('notEligible');
      expect(nextState.notEligibleReason).toBe(action.reason);
      expect(nextState.formData).toEqual(sampleFormData);
    });

    it('transitions from checkingEligibility to eligibilityError on eligibilityVerificationFailed and stores error', () => {
      const state: EnrollmentState = {
        ...initialEnrollmentState,
        status: 'checkingEligibility',
        formData: sampleFormData,
      };
      const action = {
        type: 'eligibilityVerificationFailed' as const,
        error: 'Network timeout checking eligibility',
      };
      const nextState = enrollmentReducer(state, action);
      
      expect(nextState.status).toBe('eligibilityError');
      expect(nextState.error).toBe(action.error);
      expect(nextState.formData).toEqual(sampleFormData);
    });

    it('updates selectedCourseOption in courseOptions state on learningFormatSelected', () => {
      const state: EnrollmentState = {
        ...initialEnrollmentState,
        status: 'courseOptions',
        formData: sampleFormData,
      };
      const nextState = enrollmentReducer(state, {
        type: 'learningFormatSelected',
        payload: sampleOption,
      });
      expect(nextState.status).toBe('courseOptions');
      expect(nextState.selectedCourseOption).toEqual(sampleOption);
    });

    it('transitions from courseOptions to confirmation on learningFormatConfirmed when option is selected', () => {
      const state: EnrollmentState = {
        ...initialEnrollmentState,
        status: 'courseOptions',
        formData: sampleFormData,
        selectedCourseOption: sampleOption,
      };
      const nextState = enrollmentReducer(state, {
        type: 'learningFormatConfirmed',
      });
      expect(nextState.status).toBe('confirmation');
      expect(nextState.selectedCourseOption).toEqual(sampleOption);
      expect(nextState.formData).toEqual(sampleFormData);
    });

    it('transitions from confirmation to enrolling on enrollmentConfirmed', () => {
      const state: EnrollmentState = {
        ...initialEnrollmentState,
        status: 'confirmation',
        formData: sampleFormData,
        selectedCourseOption: sampleOption,
      };
      const nextState = enrollmentReducer(state, {
        type: 'enrollmentConfirmed',
      });
      expect(nextState.status).toBe('enrolling');
      expect(nextState.error).toBeNull();
    });

    it('transitions from enrolling to enrolled on studentEnrolled (terminal state)', () => {
      const state: EnrollmentState = {
        ...initialEnrollmentState,
        status: 'enrolling',
        formData: sampleFormData,
        selectedCourseOption: sampleOption,
      };
      const nextState = enrollmentReducer(state, {
        type: 'studentEnrolled',
      });
      expect(nextState.status).toBe('enrolled');
    });

    it('transitions from enrolling to enrollmentError on enrollmentProcessingFailed and stores error', () => {
      const state: EnrollmentState = {
        ...initialEnrollmentState,
        status: 'enrolling',
        formData: sampleFormData,
        selectedCourseOption: sampleOption,
      };
      const action = {
        type: 'enrollmentProcessingFailed' as const,
        error: 'Payment processing failed',
      };
      const nextState = enrollmentReducer(state, action);
      
      expect(nextState.status).toBe('enrollmentError');
      expect(nextState.error).toBe(action.error);
      expect(nextState.formData).toEqual(sampleFormData);
      expect(nextState.selectedCourseOption).toEqual(sampleOption);
    });
  });

  describe('Retries and Recovery paths', () => {
    it('transitions from eligibilityError to checkingEligibility on eligibilityVerificationRetried and clears error', () => {
      const state: EnrollmentState = {
        ...initialEnrollmentState,
        status: 'eligibilityError',
        formData: sampleFormData,
        error: 'Network error',
      };
      const nextState = enrollmentReducer(state, {
        type: 'eligibilityVerificationRetried',
      });
      expect(nextState.status).toBe('checkingEligibility');
      expect(nextState.error).toBeNull();
      expect(nextState.formData).toEqual(sampleFormData);
    });

    it('transitions from enrollmentError to enrolling on enrollmentRetried and clears error', () => {
      const state: EnrollmentState = {
        ...initialEnrollmentState,
        status: 'enrollmentError',
        formData: sampleFormData,
        selectedCourseOption: sampleOption,
        error: 'API error',
      };
      const nextState = enrollmentReducer(state, {
        type: 'enrollmentRetried',
      });
      expect(nextState.status).toBe('enrolling');
      expect(nextState.error).toBeNull();
      expect(nextState.formData).toEqual(sampleFormData);
      expect(nextState.selectedCourseOption).toEqual(sampleOption);
    });

    it('transitions from notEligible to enrollmentForm on previousStepRequested and preserves formData', () => {
      const state: EnrollmentState = {
        ...initialEnrollmentState,
        status: 'notEligible',
        formData: sampleFormData,
        notEligibleReason: 'Experience too low',
      };
      const nextState = enrollmentReducer(state, {
        type: 'previousStepRequested',
      });
      expect(nextState.status).toBe('enrollmentForm');
      expect(nextState.formData).toEqual(sampleFormData);
    });
  });

  describe('Back navigation and Data persistence', () => {
    it('navigates from confirmation back to courseOptions preserving selections', () => {
      const state: EnrollmentState = {
        ...initialEnrollmentState,
        status: 'confirmation',
        formData: sampleFormData,
        selectedCourseOption: sampleOption,
      };
      const nextState = enrollmentReducer(state, {
        type: 'previousStepRequested',
      });
      expect(nextState.status).toBe('courseOptions');
      expect(nextState.selectedCourseOption).toEqual(sampleOption);
      expect(nextState.formData).toEqual(sampleFormData);
    });

    it('navigates from courseOptions back to enrollmentForm preserving formData and selectedCourseOption', () => {
      const state: EnrollmentState = {
        ...initialEnrollmentState,
        status: 'courseOptions',
        formData: sampleFormData,
        selectedCourseOption: sampleOption,
      };
      const nextState = enrollmentReducer(state, {
        type: 'previousStepRequested',
      });
      expect(nextState.status).toBe('enrollmentForm');
      expect(nextState.formData).toEqual(sampleFormData);
      expect(nextState.selectedCourseOption).toEqual(sampleOption);
    });

    it('re-submitting valid form after going back updates formData and transitions to checkingEligibility', () => {
      const updatedFormData: FormData = {
        ...sampleFormData,
        experienceLevel: 'advanced',
      };
      const state: EnrollmentState = {
        ...initialEnrollmentState,
        status: 'enrollmentForm',
        formData: sampleFormData,
        selectedCourseOption: sampleOption,
      };
      const nextState = enrollmentReducer(state, {
        type: 'applicantDetailsProvided',
        payload: updatedFormData,
      });
      expect(nextState.status).toBe('checkingEligibility');
      expect(nextState.formData).toEqual(updatedFormData);
      expect(nextState.selectedCourseOption).toEqual(sampleOption);
    });
  });

  describe('Guarded invalid transitions', () => {
    it('ignores previousStepRequested during checkingEligibility', () => {
      const state: EnrollmentState = {
        ...initialEnrollmentState,
        status: 'checkingEligibility',
        formData: sampleFormData,
      };
      const nextState = enrollmentReducer(state, { type: 'previousStepRequested' });
      expect(nextState).toEqual(state);
    });

    it('ignores previousStepRequested during enrolling', () => {
      const state: EnrollmentState = {
        ...initialEnrollmentState,
        status: 'enrolling',
        formData: sampleFormData,
        selectedCourseOption: sampleOption,
      };
      const nextState = enrollmentReducer(state, { type: 'previousStepRequested' });
      expect(nextState).toEqual(state);
    });

    it('ignores previousStepRequested when in terminal enrolled state', () => {
      const state: EnrollmentState = {
        ...initialEnrollmentState,
        status: 'enrolled',
        formData: sampleFormData,
        selectedCourseOption: sampleOption,
      };
      const nextState = enrollmentReducer(state, { type: 'previousStepRequested' });
      expect(nextState).toEqual(state);
    });

    it('ignores any other events when in enrolled state', () => {
      const state: EnrollmentState = {
        ...initialEnrollmentState,
        status: 'enrolled',
        formData: sampleFormData,
        selectedCourseOption: sampleOption,
      };
      expect(enrollmentReducer(state, { type: 'enrollmentInitiated' })).toEqual(state);
      expect(enrollmentReducer(state, { type: 'enrollmentConfirmed' })).toEqual(state);
    });

    it('ignores learningFormatConfirmed in courseOptions when no option is selected', () => {
      const state: EnrollmentState = {
        ...initialEnrollmentState,
        status: 'courseOptions',
        formData: sampleFormData,
        selectedCourseOption: null,
      };
      const nextState = enrollmentReducer(state, { type: 'learningFormatConfirmed' });
      expect(nextState).toEqual(state);
    });

    it('ignores enrollmentConfirmed when already in enrolling state', () => {
      const state: EnrollmentState = {
        ...initialEnrollmentState,
        status: 'enrolling',
        formData: sampleFormData,
        selectedCourseOption: sampleOption,
      };
      const nextState = enrollmentReducer(state, { type: 'enrollmentConfirmed' });
      expect(nextState).toEqual(state);
    });
  });
});
