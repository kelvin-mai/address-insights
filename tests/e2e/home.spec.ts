import { expect, test } from '@playwright/test';

test.describe('home page', () => {
  test('renders the hero, search box, and example addresses', async ({
    page,
  }) => {
    await page.goto('/');

    await expect(
      page.getByRole('heading', { name: "What's it like to live here?" }),
    ).toBeVisible();
    await expect(
      page.getByPlaceholder('Enter a street address...'),
    ).toBeVisible();

    const example = page.getByRole('link', {
      name: '350 5th Ave, New York, NY',
    });
    await expect(example).toBeVisible();
    await expect(example).toHaveAttribute(
      'href',
      /\/insights\?lat=40\.748400&lon=-73\.985700&q=/,
    );
  });

  test('shows the empty state when there are no recent searches', async ({
    page,
  }) => {
    await page.goto('/');

    await expect(
      page.getByText('Your recent address lookups will appear here.'),
    ).toBeVisible();
  });
});
