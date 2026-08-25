import { test, expect } from '@playwright/test';

test.describe('Course Enrollment - Edge Cases & Data Persistence', () => {
  test('Form data and selected course option survive multi-step back-and-forth navigation', async ({
    page,
  }) => {
    await page.goto('/');

    await page.getByRole('button', { name: 'Start Enrollment' }).click();

    // 1. Fill Form
    await page.getByLabel('Full Name').fill('Pawel Persistent');
    await page.getByLabel('Email Address').fill('pawel.persistent@example.com');
    await page.getByLabel('Experience Level').selectOption('advanced');
    await page.getByRole('button', { name: 'Check Eligibility & Continue' }).click();

    // 2. Options step -> Select Instructor-led
    await expect(page.getByRole('heading', { name: 'Select Learning Format' })).toBeVisible();
    const instructorOption = page.getByRole('button', { name: /Instructor-led/i });
    await instructorOption.click();
    await expect(instructorOption).toHaveAttribute('aria-pressed', 'true');

    // 3. Move to Confirmation
    await page.getByRole('button', { name: /Continue to Summary/i }).click();
    await expect(page.getByRole('heading', { name: 'Review & Confirm' })).toBeVisible();

    // 4. Navigate BACK to Course Options
    await page.getByRole('button', { name: /Back to Options/i }).click();
    await expect(page.getByRole('heading', { name: 'Select Learning Format' })).toBeVisible();

    // Verify Instructor-led is STILL selected!
    await expect(page.getByRole('button', { name: /Instructor-led/i })).toHaveAttribute(
      'aria-pressed',
      'true'
    );

    // 5. Navigate BACK to Enrollment Form
    await page.getByRole('button', { name: /Back to Form/i }).click();
    await expect(page.getByRole('heading', { name: 'Enrollment Information' })).toBeVisible();

    // Verify Form Inputs are STILL populated!
    await expect(page.getByLabel('Full Name')).toHaveValue('Pawel Persistent');
    await expect(page.getByLabel('Email Address')).toHaveValue('pawel.persistent@example.com');
    await expect(page.getByLabel('Experience Level')).toHaveValue('advanced');

    // 6. Submit form again
    await page.getByRole('button', { name: 'Check Eligibility & Continue' }).click();

    // 7. Verify we are back on Course Options and Instructor-led is STILL selected!
    await expect(page.getByRole('heading', { name: 'Select Learning Format' })).toBeVisible();
    await expect(page.getByRole('button', { name: /Instructor-led/i })).toHaveAttribute(
      'aria-pressed',
      'true'
    );

    // 8. Continue to Confirmation
    await page.getByRole('button', { name: /Continue to Summary/i }).click();
    await expect(page.getByRole('heading', { name: 'Review & Confirm' })).toBeVisible();
    await expect(page.getByText('Pawel Persistent')).toBeVisible();
    await expect(page.getByText('Instructor-led')).toBeVisible();
    await expect(page.getByText('Total Price: £99')).toBeVisible();
  });

  test('Successful enrollment is a terminal state with no back navigation', async ({
    page,
  }) => {
    await page.goto('/');

    await page.getByRole('button', { name: 'Start Enrollment' }).click();
    await page.getByLabel('Full Name').fill('Terminal User');
    await page.getByLabel('Email Address').fill('terminal@example.com');
    await page.getByLabel('Experience Level').selectOption('intermediate');
    await page.getByRole('button', { name: 'Check Eligibility & Continue' }).click();

    await expect(page.getByRole('heading', { name: 'Select Learning Format' })).toBeVisible();
    await page.getByRole('button', { name: /Self-paced/i }).click();
    await page.getByRole('button', { name: /Continue to Summary/i }).click();

    await expect(page.getByRole('heading', { name: 'Review & Confirm' })).toBeVisible();
    await page.getByRole('button', { name: 'Confirm & Enroll' }).click();

    // Success Screen reached
    await expect(page.getByRole('heading', { name: "You're enrolled!" })).toBeVisible();

    // Assert there are NO back buttons on the page
    const backButtons = page.getByRole('button', { name: /back/i });
    await expect(backButtons).toHaveCount(0);
  });
});
