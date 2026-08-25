import { test, expect } from '@playwright/test';

test.describe('Course Enrollment - Sad Paths and Error Recovery', () => {
  test('User not eligible for Beginner level, goes back, changes to Intermediate, and succeeds', async ({
    page,
  }) => {
    await page.goto('/');

    await page.getByRole('button', { name: 'Start Enrollment' }).click();

    // Fill form with Beginner experience
    await page.getByLabel('Full Name').fill('Anna Smith');
    await page.getByLabel('Email Address').fill('anna@example.com');
    await page.getByLabel('Experience Level').selectOption('beginner');

    await page.getByRole('button', { name: 'Check Eligibility & Continue' }).click();

    // Step 2: Not Eligible screen
    await expect(page.getByRole('heading', { name: 'Prerequisites Not Met' })).toBeVisible();
    await expect(page.getByRole('alert')).toContainText(
      'Beginners do not currently meet the prerequisites'
    );

    // Click Change Experience Level button
    await page.getByRole('button', { name: '← Change Experience Level' }).click();

    // Verify back to Enrollment Form with data preserved!
    await expect(page.getByRole('heading', { name: 'Enrollment Information' })).toBeVisible();
    await expect(page.getByLabel('Full Name')).toHaveValue('Anna Smith');
    await expect(page.getByLabel('Email Address')).toHaveValue('anna@example.com');
    await expect(page.getByLabel('Experience Level')).toHaveValue('beginner');

    // Change experience to Intermediate and re-submit
    await page.getByLabel('Experience Level').selectOption('intermediate');
    await page.getByRole('button', { name: 'Check Eligibility & Continue' }).click();

    // Checking eligibility runs again and succeeds
    await expect(page.getByRole('heading', { name: 'Select Learning Format' })).toBeVisible();
    await page.getByRole('button', { name: /Self-paced/i }).click();
    await page.getByRole('button', { name: /Continue to Summary/i }).click();

    // Confirmation shows updated experience
    await expect(page.getByRole('heading', { name: 'Review & Confirm' })).toBeVisible();
    await expect(page.getByText('intermediate')).toBeVisible();
    await page.getByRole('button', { name: 'Confirm & Enroll' }).click();

    // Successfully enrolled
    await expect(page.getByRole('heading', { name: "You're enrolled!" })).toBeVisible();
  });

  test('Eligibility API failure allows user to retry check', async ({ page }) => {
    await page.goto('/');

    await page.getByRole('button', { name: 'Start Enrollment' }).click();

    // Using 'error@example.com' triggers simulated API timeout
    await page.getByLabel('Full Name').fill('Error User');
    await page.getByLabel('Email Address').fill('error@example.com');
    await page.getByLabel('Experience Level').selectOption('intermediate');

    await page.getByRole('button', { name: 'Check Eligibility & Continue' }).click();

    // Step 2: Eligibility Connection Error view
    await expect(page.getByRole('heading', { name: 'Connection Error' })).toBeVisible();
    await expect(page.getByRole('alert')).toContainText(
      'Network timeout checking eligibility'
    );
    await expect(page.getByRole('button', { name: 'Try Again' })).toBeVisible();

    // Click retry -> triggers checking eligibility again
    await page.getByRole('button', { name: 'Try Again' }).click();
    await expect(page.getByRole('heading', { name: 'Checking Eligibility' })).toBeVisible();
  });

  test('Enrollment submission failure allows user to retry with data preserved', async ({
    page,
  }) => {
    await page.goto('/');

    await page.getByRole('button', { name: 'Start Enrollment' }).click();

    // Using 'fail@example.com' triggers enrollment API failure
    await page.getByLabel('Full Name').fill('David Failure');
    await page.getByLabel('Email Address').fill('fail@example.com');
    await page.getByLabel('Experience Level').selectOption('intermediate');

    await page.getByRole('button', { name: 'Check Eligibility & Continue' }).click();

    // Course options
    await expect(page.getByRole('heading', { name: 'Select Learning Format' })).toBeVisible();
    await page.getByRole('button', { name: /Instructor-led/i }).click();
    await page.getByRole('button', { name: /Continue to Summary/i }).click();

    // Confirmation
    await expect(page.getByRole('heading', { name: 'Review & Confirm' })).toBeVisible();
    await page.getByRole('button', { name: 'Confirm & Enroll' }).click();

    // Enrolling -> Fails
    await expect(page.getByRole('heading', { name: 'Enrollment Failed' })).toBeVisible();
    await expect(page.getByRole('alert')).toContainText(
      'Payment authorization failed'
    );
    await expect(page.getByRole('button', { name: 'Try Again' })).toBeVisible();

    // Click Try again -> triggers enrolling view again
    await page.getByRole('button', { name: 'Try Again' }).click();
    await expect(page.getByRole('heading', { name: 'Enrolling you...' })).toBeVisible();
  });
});
