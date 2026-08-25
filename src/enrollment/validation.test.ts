import { describe, it, expect } from 'vitest';
import { validateEnrollmentForm } from './validation';

describe('Enrollment Form Validation (Zod)', () => {
  const validData = {
    fullName: 'Pawel Miller',
    email: 'pawel@example.com',
    experienceLevel: 'intermediate' as const,
  };

  it('validates correct form data successfully', () => {
    const result = validateEnrollmentForm(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toEqual(validData);
    }
  });

  describe('fullName field validation', () => {
    it('fails when full name is empty', () => {
      const result = validateEnrollmentForm({
        ...validData,
        fullName: '   ',
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.fieldErrors.fullName).toBe('Full name is required');
        expect(result.bannerMessage).toBe('Please fix the errors above before continuing.');
      }
    });

    it('fails when full name is shorter than 2 characters', () => {
      const result = validateEnrollmentForm({
        ...validData,
        fullName: 'A',
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.fieldErrors.fullName).toBe('Full name must be at least 2 characters');
      }
    });
  });

  describe('email field validation', () => {
    it('fails when email is empty', () => {
      const result = validateEnrollmentForm({
        ...validData,
        email: '  ',
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.fieldErrors.email).toBe('Email address is required');
      }
    });

    it('fails when email is not a valid format', () => {
      const result = validateEnrollmentForm({
        ...validData,
        email: 'invalid-email-string',
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.fieldErrors.email).toBe('Please enter a valid email address');
      }
    });
  });

  describe('Multiple field errors', () => {
    it('collects errors for all invalid fields simultaneously', () => {
      const result = validateEnrollmentForm({
        fullName: '',
        email: 'not-an-email',
        experienceLevel: 'beginner',
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.fieldErrors.fullName).toBeDefined();
        expect(result.fieldErrors.email).toBeDefined();
        expect(result.bannerMessage).toBe('Please fix the errors above before continuing.');
      }
    });
  });
});
