import type { CourseFormat, EnrollmentStatus } from './types';

export function getPrice(format: CourseFormat | null | undefined): number | null {
  if (format === 'self-paced') return 49;
  if (format === 'instructor-led') return 99;
  return null;
}

export function getFormattedPrice(format: CourseFormat | null | undefined): string {
  const price = getPrice(format);
  return price !== null ? `£${price}` : '';
}

export function canGoBack(status: EnrollmentStatus): boolean {
  switch (status) {
    case 'courseOptions':
    case 'confirmation':
    case 'notEligible':
      return true;
    default:
      return false;
  }
}

export function isLoading(status: EnrollmentStatus): boolean {
  return status === 'checkingEligibility' || status === 'enrolling';
}

export function isEligible(status: EnrollmentStatus): boolean {
  switch (status) {
    case 'courseOptions':
    case 'confirmation':
    case 'enrolling':
    case 'enrollmentError':
    case 'enrolled':
      return true;
    default:
      return false;
  }
}

export function isTerminal(status: EnrollmentStatus): boolean {
  return status === 'enrolled';
}
