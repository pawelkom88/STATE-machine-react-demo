export type ExperienceLevel = 'beginner' | 'intermediate' | 'advanced';

export type CourseFormat = 'self-paced' | 'instructor-led';

export interface FormData {
  fullName: string;
  email: string;
  experienceLevel: ExperienceLevel;
}

export interface SelectedCourseOption {
  format: CourseFormat;
}

export interface ValidationErrors {
  fieldErrors: Partial<Record<keyof FormData, string>>;
  bannerMessage: string;
}

export type EnrollmentStatus =
  | 'courseLanding'
  | 'enrollmentForm'
  | 'checkingEligibility'
  | 'notEligible'
  | 'eligibilityError'
  | 'courseOptions'
  | 'confirmation'
  | 'enrolling'
  | 'enrollmentError'
  | 'enrolled';

export interface EnrollmentState {
  status: EnrollmentStatus;
  formData: FormData | null;
  selectedCourseOption: SelectedCourseOption | null;
  notEligibleReason: string | null;
  error: string | null;
  validationErrors: ValidationErrors | null;
}

export type EnrollmentEvent =
  | { type: 'enrollmentInitiated' }
  | { type: 'applicantDetailsProvided'; payload: unknown }
  | { type: 'eligibilityVerified' }
  | { type: 'applicantDeemedIneligible'; reason: string }
  | { type: 'eligibilityVerificationFailed'; error: string }
  | { type: 'eligibilityVerificationRetried' }
  | { type: 'learningFormatSelected'; payload: SelectedCourseOption }
  | { type: 'learningFormatConfirmed' }
  | { type: 'enrollmentConfirmed' }
  | { type: 'studentEnrolled' }
  | { type: 'enrollmentProcessingFailed'; error: string }
  | { type: 'enrollmentRetried' }
  | { type: 'previousStepRequested' };
