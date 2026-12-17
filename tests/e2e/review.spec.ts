import { test, expect } from '@playwright/test';

test.describe('Review Modules (Functional - Mocked)', () => {
  test.describe('Daily Review', () => {
    test('should show completion screen when all caught up', async ({ page }) => {
      // Mock: No words due today
      await page.route('**/wordProgress', async (route) => {
        await route.fulfill({ status: 200, body: JSON.stringify([]) });
      });

      await page.goto('/review');

      await expect(page.getByText('Đã hết từ đến hạn')).toBeVisible();
    });

    test('should run review engine when words are pending', async ({ page }) => {
      const today = new Date().toISOString().split('T')[0];

      // Mock: 1 word due today
      await page.route('**/wordProgress', async (route) => {
        await route.fulfill({
          status: 200,
          body: JSON.stringify([
            {
              id: 'test-word-1',
              term: 'apple',
              definition: 'quả táo',
              lessonId: '1',
              nextReview: today,
              level: 1,
            },
          ]),
        });
      });

      // Mock: Submit session
      await page.route('**/session/finish', async (route) => {
        await route.fulfill({ status: 200, body: JSON.stringify({ success: true }) });
      });

      await page.goto('/review');

      await page.getByRole('link', { name: /Ôn 1 từ/ }).click();
      await expect(page.getByText('Từ 1/1')).toBeVisible();

      // Submit incorrect answer
      const input = page.getByLabel('Từ tiếng Anh', { exact: true });
      await input.fill('wrong_answer');
      await page.getByRole('button', { name: 'Tra từ', exact: true }).click();
      await page.getByRole('searchbox').fill('apple');
      await page.keyboard.press('Escape');
      await expect(input).toHaveValue('wrong_answer');
      await input.focus();
      await page.keyboard.press('Enter');

      await expect(page.getByText(/Cần ôn thêm/)).toBeVisible();

      await page.reload();
      await page.getByRole('button', { name: 'Xem kết quả' }).click();
      await expect(page.getByText('Đúng 0/1 từ')).toBeVisible();
    });
  });

  test.describe('Boss Battle (General Review)', () => {
    test('should show no enemies screen when empty', async ({ page }) => {
      // Mock all required APIs for General Review logic
      await page.route('**/lessonProgress', async (route) => {
        await route.fulfill({ status: 200, body: JSON.stringify([]) });
      });
      await page.route('**/lessons', async (route) => {
        await route.fulfill({ status: 200, body: JSON.stringify([]) });
      });
      await page.route('**/wordProgress', async (route) => {
        await route.fulfill({ status: 200, body: JSON.stringify([]) });
      });

      await page.goto('/review/general');

      await expect(page.getByText('Chưa có từ để ôn tổng hợp')).toBeVisible();
      await page.getByText('Mở bộ từ →').click();
      await expect(page).toHaveURL(/\/library\?tab=vocab$/, { timeout: 10000 });
    });

    test('should run boss battle engine when enemies exist', async ({ page }) => {
      const mockLesson = {
        id: '1',
        name: 'Test Lesson',
        words: [{ term: 'sword', meaning: 'thanh kiếm' }],
      };

      // Mock to satisfy the "Boss Battle" condition:
      // 1. Must have a completed vocabulary lesson
      // 2. The word must NOT be in active wordProgress (meaning it's ready for general review)
      await page.route('**/lessonProgress', async (route) => {
        await route.fulfill({
          status: 200,
          body: JSON.stringify([{ id: '1', type: 'vocabulary', completed: true }]),
        });
      });
      await page.route('**/lessons', async (route) => {
        await route.fulfill({ status: 200, body: JSON.stringify([mockLesson]) });
      });
      await page.route('**/wordProgress', async (route) => {
        await route.fulfill({ status: 200, body: JSON.stringify([]) });
      });

      await page.route('**/session/finish', async (route) => {
        await route.fulfill({ status: 200, body: JSON.stringify({ success: true }) });
      });

      await page.goto('/review/general');

      await expect(page).toHaveURL(/review\/words\?mode=general/);

      const input = page.getByLabel('Từ tiếng Anh', { exact: true });
      await input.fill('wrong_boss_answer');
      await page.keyboard.press('Enter');

      await expect(page.getByText(/Cần ôn thêm/)).toBeVisible();
    });
  });
});
