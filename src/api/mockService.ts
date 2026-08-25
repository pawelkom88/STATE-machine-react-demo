import type { FormData, SelectedCourseOption } from '../enrollment/types';

export interface EligibilityResult {
  eligible: boolean;
  reason?: string;
}

export interface EnrollmentResult {
  success: boolean;
  enrollmentId?: string;
}

// Configurable delay, defaults to 300ms for responsive feeling
export const API_DELAY_MS = 300;

export async function checkEligibility(
  formData: FormData,
  delayMs: number = API_DELAY_MS
): Promise<EligibilityResult> {
  await new Promise((resolve) => setTimeout(resolve, delayMs));

  // Simulated error condition
  if (formData.email.toLowerCase().includes('error')) {
    throw new Error('Network timeout checking eligibility. Please try again.');
  }

  // Simulated ineligibility condition: beginner is not eligible
  if (formData.experienceLevel === 'beginner') {
    return {
      eligible: false,
      reason:
        'This course requires foundational knowledge. Beginners do not currently meet the prerequisites. You can change your experience level if you have prior coding practice.',
    };
  }

  return { eligible: true };
}

export async function submitEnrollment(
  formData: FormData,
  _option: SelectedCourseOption,
  delayMs: number = API_DELAY_MS
): Promise<EnrollmentResult> {
  await new Promise((resolve) => setTimeout(resolve, delayMs));

  // Simulated failure condition
  if (formData.email.toLowerCase().includes('fail')) {
    throw new Error('Payment authorization failed. We could not complete your enrollment.');
  }

  return {
    success: true,
    enrollmentId: `ENR-${Math.floor(100000 + Math.random() * 900000)}`,
  };
}
