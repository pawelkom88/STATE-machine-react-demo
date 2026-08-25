import { test, expect } from '@playwright/test';

test.describe('Enrollment Form - Zod Validation', () => {
  test('displays field errors and error banner when submitting invalid form, then recovers when fixed on next submit', async ({
    page,
  }) => {
    await page.goto('/');

    await page.getByRole('button', { name: 'Start Enrollment' }).click();
    await expect(page.getByRole('heading', { name: 'Enrollment Information' })).toBeVisible();

    // 1. Submit completely empty form
    await page.getByRole('button', { name: 'Check Eligibility & Continue' }).click();

    // Verify field errors are displayed
    await expect(page.getByText('Full name is required')).toBeVisible();
    await expect(page.getByText('Email address is required')).toBeVisible();

    // Verify error banner underneath form
    await expect(page.getByRole('alert').filter({ hasText: 'Please fix the errors above' })).toBeVisible();

    // Verify we did NOT transition away from the form
    await expect(page.getByRole('heading', { name: 'Enrollment Information' })).toBeVisible();

    // 2. Fix name, but provide invalid email and submit
    await page.getByLabel('Full Name').fill('Pawel');
    await page.getByLabel('Email Address').fill('not-a-valid-email');
    await page.getByRole('button', { name: 'Check Eligibility & Continue' }).click();

    // Field error for name should clear on submit, email error should remain
    await expect(page.getByText('Full name is required')).not.toBeVisible();
    await expect(page.getByText('Please enter a valid email address')).toBeVisible();
    await expect(page.getByRole('alert').filter({ hasText: 'Please fix the errors above' })).toBeVisible();

    // 3. Provide valid email and submit
    await page.getByLabel('Email Address').fill('pawel@example.com');
    await page.getByLabel('Experience Level').selectOption('intermediate');
    await page.getByRole('button', { name: 'Check Eligibility & Continue' }).click();

    // 4. Form should successfully submit and proceed to checking eligibility -> options
    await expect(page.getByRole('heading', { name: 'Select Learning Format' })).toBeVisible();
  });
});
