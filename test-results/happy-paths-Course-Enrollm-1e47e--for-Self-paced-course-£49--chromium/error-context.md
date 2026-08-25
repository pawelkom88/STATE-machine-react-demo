# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: happy-paths.spec.ts >> Course Enrollment - Happy Paths >> User completes enrollment for Self-paced course (£49)
- Location: e2e/happy-paths.spec.ts:4:3

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByRole('heading', { name: 'Checking Eligibility' })
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 5000ms
  - waiting for getByRole('heading', { name: 'Checking Eligibility' })

```

```yaml
- main:
  - heading "Select Learning Format" [level=2]
  - paragraph: You are eligible! Choose the format that best fits your schedule and goals.
  - button "Self-paced Learn at your own pace with lifetime access to all exercises. ⏱️ 8 weeks (5-7 hrs/week) £49":
    - text: Self-paced
    - paragraph: Learn at your own pace with lifetime access to all exercises.
    - text: ⏱️ 8 weeks (5-7 hrs/week) £49
  - button "Instructor-led Weekly live sessions, dedicated 1-on-1 code reviews and direct Q&A. ⏱️ 6 weeks (8-10 hrs/week) • 24h live £99":
    - text: Instructor-led
    - paragraph: Weekly live sessions, dedicated 1-on-1 code reviews and direct Q&A.
    - text: ⏱️ 6 weeks (8-10 hrs/week) • 24h live £99
  - button "← Back to Form"
  - button "Continue to Summary →" [disabled]
```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test';
  2  | 
  3  | test.describe('Course Enrollment - Happy Paths', () => {
  4  |   test('User completes enrollment for Self-paced course (£49)', async ({ page }) => {
  5  |     await page.goto('/');
  6  | 
  7  |     // 1. Course Landing Screen
  8  |     await expect(page.getByRole('heading', { name: 'React Fundamentals', level: 1 })).toBeVisible();
  9  |     await expect(page.getByText('From £49')).toBeVisible();
  10 |     await expect(page.getByText('24 lessons')).toBeVisible();
  11 | 
  12 |     // Click Start Enrollment
  13 |     await page.getByRole('button', { name: 'Start Enrollment' }).click();
  14 | 
  15 |     // 2. Step 1 — Enrollment Form
  16 |     await expect(page.getByRole('heading', { name: 'Enrollment Information' })).toBeVisible();
  17 |     await page.getByLabel('Full Name').fill('Pawel Miller');
  18 |     await page.getByLabel('Email Address').fill('pawel@example.com');
  19 |     await page.getByLabel('Experience Level').selectOption('intermediate');
  20 | 
  21 |     await page.getByRole('button', { name: 'Check Eligibility & Continue' }).click();
  22 | 
  23 |     // 3. Step 2 — Eligibility Checking (temporary loading state with no back button)
> 24 |     await expect(page.getByRole('heading', { name: 'Checking Eligibility' })).toBeVisible();
     |                                                                               ^ Error: expect(locator).toBeVisible() failed
  25 |     await expect(page.getByRole('button', { name: /back/i })).not.toBeVisible();
  26 | 
  27 |     // 4. Step 3 — Course Options
  28 |     await expect(page.getByRole('heading', { name: 'Select Learning Format' })).toBeVisible();
  29 |     await expect(page.getByRole('button', { name: /Continue to Summary/i })).toBeDisabled();
  30 | 
  31 |     // Select Self-paced
  32 |     const selfPacedOption = page.getByRole('button', { name: /Self-paced/i });
  33 |     await selfPacedOption.click();
  34 |     await expect(selfPacedOption).toHaveAttribute('aria-pressed', 'true');
  35 |     await expect(page.getByRole('button', { name: /Continue to Summary/i })).toBeEnabled();
  36 | 
  37 |     await page.getByRole('button', { name: /Continue to Summary/i }).click();
  38 | 
  39 |     // 5. Step 4 — Confirmation Summary
  40 |     await expect(page.getByRole('heading', { name: 'Review & Confirm' })).toBeVisible();
  41 |     await expect(page.getByText('Pawel Miller')).toBeVisible();
  42 |     await expect(page.getByText('pawel@example.com')).toBeVisible();
  43 |     await expect(page.getByText('intermediate')).toBeVisible();
  44 |     await expect(page.getByText('React Fundamentals')).toBeVisible();
  45 |     await expect(page.getByText('Total Price: £49')).toBeVisible();
  46 | 
  47 |     // Confirm enrollment
  48 |     await page.getByRole('button', { name: 'Confirm & Enroll' }).click();
  49 | 
  50 |     // 6. Step 5 — Enrolling loading state
  51 |     await expect(page.getByRole('heading', { name: 'Enrolling you...' })).toBeVisible();
  52 | 
  53 |     // 7. Success Screen
  54 |     await expect(page.getByRole('heading', { name: "You're enrolled!" })).toBeVisible();
  55 |     await expect(page.getByRole('button', { name: 'Start learning' })).toBeVisible();
  56 |   });
  57 | 
  58 |   test('User completes enrollment for Instructor-led course (£99)', async ({ page }) => {
  59 |     await page.goto('/');
  60 | 
  61 |     await page.getByRole('button', { name: 'Start Enrollment' }).click();
  62 | 
  63 |     await page.getByLabel('Full Name').fill('John Doe');
  64 |     await page.getByLabel('Email Address').fill('john@example.com');
  65 |     await page.getByLabel('Experience Level').selectOption('advanced');
  66 |     await page.getByRole('button', { name: 'Check Eligibility & Continue' }).click();
  67 | 
  68 |     // Course options
  69 |     await expect(page.getByRole('heading', { name: 'Select Learning Format' })).toBeVisible();
  70 |     const instructorOption = page.getByRole('button', { name: /Instructor-led/i });
  71 |     await instructorOption.click();
  72 |     await expect(instructorOption).toHaveAttribute('aria-pressed', 'true');
  73 |     await page.getByRole('button', { name: /Continue to Summary/i }).click();
  74 | 
  75 |     // Confirmation
  76 |     await expect(page.getByRole('heading', { name: 'Review & Confirm' })).toBeVisible();
  77 |     await expect(page.getByText('John Doe')).toBeVisible();
  78 |     await expect(page.getByText('Total Price: £99')).toBeVisible();
  79 | 
  80 |     await page.getByRole('button', { name: 'Confirm & Enroll' }).click();
  81 | 
  82 |     // Success
  83 |     await expect(page.getByRole('heading', { name: "You're enrolled!" })).toBeVisible();
  84 |   });
  85 | });
  86 | 
```