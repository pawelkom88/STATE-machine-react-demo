import { describe, it, expect } from 'vitest';
import {
  getPrice,
  getFormattedPrice,
  canGoBack,
  isLoading,
  isEligible,
  isTerminal,
} from './selectors';
import type { EnrollmentStatus } from './types';

describe('Derived State Selectors', () => {
  describe('getPrice & getFormattedPrice', () => {
    it('returns 49 and £49 for self-paced format', () => {
      expect(getPrice('self-paced')).toBe(49);
      expect(getFormattedPrice('self-paced')).toBe('£49');
    });

    it('returns 99 and £99 for instructor-led format', () => {
      expect(getPrice('instructor-led')).toBe(99);
      expect(getFormattedPrice('instructor-led')).toBe('£99');
    });

    it('returns null for null/undefined format', () => {
      expect(getPrice(null)).toBeNull();
      expect(getPrice(undefined)).toBeNull();
      expect(getFormattedPrice(null)).toBe('');
      expect(getFormattedPrice(undefined)).toBe('');
    });
  });

  describe('canGoBack', () => {
    const statusesWithBack: EnrollmentStatus[] = [
      'courseOptions',
      'confirmation',
      'notEligible',
    ];

    const statusesWithoutBack: EnrollmentStatus[] = [
      'courseLanding',
      'enrollmentForm',
      'checkingEligibility',
      'eligibilityError',
      'enrolling',
      'enrollmentError',
      'enrolled',
    ];

    statusesWithBack.forEach((status) => {
      it(`returns true for ${status}`, () => {
        expect(canGoBack(status)).toBe(true);
      });
    });

    statusesWithoutBack.forEach((status) => {
      it(`returns false for ${status}`, () => {
        expect(canGoBack(status)).toBe(false);
      });
    });
  });

  describe('isLoading', () => {
    it('returns true for checkingEligibility and enrolling', () => {
      expect(isLoading('checkingEligibility')).toBe(true);
      expect(isLoading('enrolling')).toBe(true);
    });

    it('returns false for non-loading states', () => {
      expect(isLoading('courseLanding')).toBe(false);
      expect(isLoading('enrollmentForm')).toBe(false);
      expect(isLoading('courseOptions')).toBe(false);
      expect(isLoading('confirmation')).toBe(false);
      expect(isLoading('enrolled')).toBe(false);
    });
  });

  describe('isEligible', () => {
    it('returns true if in a post-eligibility state', () => {
      expect(isEligible('courseOptions')).toBe(true);
      expect(isEligible('confirmation')).toBe(true);
      expect(isEligible('enrolling')).toBe(true);
      expect(isEligible('enrollmentError')).toBe(true);
      expect(isEligible('enrolled')).toBe(true);
    });

    it('returns false otherwise', () => {
      expect(isEligible('courseLanding')).toBe(false);
      expect(isEligible('enrollmentForm')).toBe(false);
      expect(isEligible('checkingEligibility')).toBe(false);
      expect(isEligible('notEligible')).toBe(false);
      expect(isEligible('eligibilityError')).toBe(false);
    });
  });

  describe('isTerminal', () => {
    it('returns true only for enrolled', () => {
      expect(isTerminal('enrolled')).toBe(true);
      expect(isTerminal('confirmation')).toBe(false);
      expect(isTerminal('courseLanding')).toBe(false);
    });
  });
});
