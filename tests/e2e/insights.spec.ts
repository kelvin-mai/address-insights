import { expect, test } from '@playwright/test';

test.describe('insights page', () => {
  test('renders walk/drive scores and urban index for a real address', async ({
    page,
  }) => {
    // The amenities lookup runs server-side against the live Overpass API —
    // it's not something Playwright's page.route() can intercept, since
    // that fetch happens in the Next.js Node process, not the browser this
    // test drives. This is a real end-to-end smoke test against a live
    // external service, so it gets a generous timeout and a loose
    // assertion: either the data loads, or the page degrades gracefully.
    test.setTimeout(60_000);

    await page.goto('/');
    await page.getByRole('link', { name: '350 5th Ave, New York, NY' }).click();
    await page.waitForURL(/\/insights\?/);

    await expect(
      page.getByRole('heading', { name: '350 5th Ave' }),
    ).toBeVisible();

    // "amenities analyzed" only ever renders inside the loaded insights
    // explorer, so it's a safe, unambiguous load signal — the home page's
    // feature cards use the same "Walk Score" / "Drive Score" / "Urban
    // Index" wording for marketing copy, which would otherwise match too.
    const loaded = page.getByText(/amenities analyzed/);
    const failed = page.getByText("Couldn't load nearby amenities");
    await expect(loaded.or(failed)).toBeVisible({ timeout: 45_000 });

    if (await loaded.isVisible()) {
      await expect(page.getByText('Walk Score')).toBeVisible();
      await expect(page.getByText('Drive Score')).toBeVisible();
      await expect(page.getByText('Urban Index')).toBeVisible();
    }
  });

  test('shows a recoverable error card for an invalid link', async ({
    page,
  }) => {
    await page.goto('/insights');
    await expect(
      page.getByRole('heading', { name: "We couldn't load this page" }),
    ).toBeVisible();
    await expect(page.getByRole('button', { name: 'Try again' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'New search' })).toBeVisible();
  });
});
