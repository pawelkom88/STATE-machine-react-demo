import { test, expect } from '@playwright/test';

test.describe('Course Enrollment - Happy Paths', () => {
  test('User completes enrollment for Self-paced course (£49)', async ({ page }) => {
    await page.goto('/');

    // 1. Course Landing Screen
    await expect(page.getByRole('heading', { name: 'React Fundamentals', level: 1 })).toBeVisible();
    await expect(page.getByText('From £49')).toBeVisible();
    await expect(page.getByText('24 lessons')).toBeVisible();

    // Click Start Enrollment
    await page.getByRole('button', { name: 'Start Enrollment' }).click();

    // 2. Step 1 — Enrollment Form
    await expect(page.getByRole('heading', { name: 'Enrollment Information' })).toBeVisible();
    await page.getByLabel('Full Name').fill('Pawel Miller');
    await page.getByLabel('Email Address').fill('pawel@example.com');
    await page.getByLabel('Experience Level').selectOption('intermediate');

    await page.getByRole('button', { name: 'Check Eligibility & Continue' }).click();

    // 3. Step 2 — Eligibility Checking (temporary loading state with no back button)
    await expect(page.getByRole('heading', { name: 'Checking Eligibility' })).toBeVisible();
    await expect(page.getByRole('button', { name: /back/i })).not.toBeVisible();

    // 4. Step 3 — Course Options
    await expect(page.getByRole('heading', { name: 'Select Learning Format' })).toBeVisible();
    await expect(page.getByRole('button', { name: /Continue to Summary/i })).toBeDisabled();

    // Select Self-paced
    const selfPacedOption = page.getByRole('button', { name: /Self-paced/i });
    await selfPacedOption.click();
    await expect(selfPacedOption).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByRole('button', { name: /Continue to Summary/i })).toBeEnabled();

    await page.getByRole('button', { name: /Continue to Summary/i }).click();

    // 5. Step 4 — Confirmation Summary
    await expect(page.getByRole('heading', { name: 'Review & Confirm' })).toBeVisible();
    await expect(page.getByText('Pawel Miller')).toBeVisible();
    await expect(page.getByText('pawel@example.com')).toBeVisible();
    await expect(page.getByText('intermediate')).toBeVisible();
    await expect(page.getByText('React Fundamentals')).toBeVisible();
    await expect(page.getByText('Total Price: £49')).toBeVisible();

    // Confirm enrollment
    await page.getByRole('button', { name: 'Confirm & Enroll' }).click();

    // 6. Step 5 — Enrolling loading state
    await expect(page.getByRole('heading', { name: 'Enrolling you...' })).toBeVisible();

    // 7. Success Screen
    await expect(page.getByRole('heading', { name: "You're enrolled!" })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Start learning' })).toBeVisible();
  });

  test('User completes enrollment for Instructor-led course (£99)', async ({ page }) => {
    await page.goto('/');

    await page.getByRole('button', { name: 'Start Enrollment' }).click();

    await page.getByLabel('Full Name').fill('John Doe');
    await page.getByLabel('Email Address').fill('john@example.com');
    await page.getByLabel('Experience Level').selectOption('advanced');
    await page.getByRole('button', { name: 'Check Eligibility & Continue' }).click();

    // Course options
    await expect(page.getByRole('heading', { name: 'Select Learning Format' })).toBeVisible();
    const instructorOption = page.getByRole('button', { name: /Instructor-led/i });
    await instructorOption.click();
    await expect(instructorOption).toHaveAttribute('aria-pressed', 'true');
    await page.getByRole('button', { name: /Continue to Summary/i }).click();

    // Confirmation
    await expect(page.getByRole('heading', { name: 'Review & Confirm' })).toBeVisible();
    await expect(page.getByText('John Doe')).toBeVisible();
    await expect(page.getByText('Total Price: £99')).toBeVisible();

    await page.getByRole('button', { name: 'Confirm & Enroll' }).click();

    // Success
    await expect(page.getByRole('heading', { name: "You're enrolled!" })).toBeVisible();
  });
});
