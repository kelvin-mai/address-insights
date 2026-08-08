import { expect, type Page, test } from '@playwright/test';

const EXAMPLE_LINK_NAME = '350 5th Ave, New York, NY';

/**
 * Visits the example address and waits for the insights page to finish
 * loading. Recording into recent-search history happens inside a client
 * component nested under the async amenities fetch, so it can only be
 * observed once that (live, Overpass-backed) fetch resolves — there is no
 * seam to mock it out at, since it runs server-side in the Next.js process.
 */
const visitAndWaitForLoad = async (page: Page) => {
  await page.goto('/');
  await page.getByRole('link', { name: EXAMPLE_LINK_NAME }).click();
  await page.waitForURL(/\/insights\?/);

  // "amenities analyzed" only ever renders inside the loaded insights
  // explorer — the home page's feature cards use the same "Walk Score"
  // wording for marketing copy, which would otherwise match too and
  // resolve this check before the navigation even finishes.
  const loaded = page.getByText(/amenities analyzed/);
  const failed = page.getByText("Couldn't load nearby amenities");
  await expect(loaded.or(failed)).toBeVisible({ timeout: 45_000 });

  test.skip(
    await failed.isVisible(),
    'Overpass lookup failed for this run; nothing gets recorded on a failed load.',
  );
};

const recentSearchesSection = (page: Page) =>
  page.locator('section', {
    has: page.getByRole('heading', { name: 'Recent searches' }),
  });

test.describe('recent searches', () => {
  test.beforeEach(() => {
    test.setTimeout(60_000);
  });

  test('records a visited address and lets you remove it', async ({ page }) => {
    await visitAndWaitForLoad(page);

    await page.goto('/');
    const section = recentSearchesSection(page);
    const entry = section.getByRole('link', { name: /350 5th Ave/ });
    await expect(entry).toBeVisible();
    await expect(section.getByText('New York, NY')).toBeVisible();

    await section
      .getByRole('button', { name: /Remove .*350 5th Ave.*/ })
      .click();

    await expect(
      page.getByText('Your recent address lookups will appear here.'),
    ).toBeVisible();
  });

  test('clear removes every recent search', async ({ page }) => {
    await visitAndWaitForLoad(page);

    await page.goto('/');
    const section = recentSearchesSection(page);
    await expect(
      section.getByRole('link', { name: /350 5th Ave/ }),
    ).toBeVisible();

    await section.getByRole('button', { name: 'Clear' }).click();

    await expect(
      page.getByText('Your recent address lookups will appear here.'),
    ).toBeVisible();
  });
});
