import { expect, test } from '@playwright/test';

const NOMINATIM_RESULT = [
  {
    osm_type: 'way',
    osm_id: 123456,
    lat: '40.7484',
    lon: '-73.9857',
    display_name: '350, 5th Avenue, Manhattan, New York, NY, USA',
    address: {
      house_number: '350',
      road: '5th Avenue',
      city: 'New York',
      state: 'NY',
      country: 'USA',
    },
  },
];

test.describe('address search', () => {
  test('suggests a geocoded address and navigates to its insights page', async ({
    page,
  }) => {
    await page.route('https://nominatim.openstreetmap.org/search**', (route) =>
      route.fulfill({ json: NOMINATIM_RESULT }),
    );

    await page.goto('/');

    await page.getByPlaceholder('Enter a street address...').fill('350 5th');

    const suggestion = page.getByRole('link', { name: '350 5th Avenue' });
    await expect(suggestion).toBeVisible();
    await expect(page.getByText('New York, NY, USA')).toBeVisible();

    await suggestion.click();

    await expect(page).toHaveURL(/\/insights\?lat=40\.7484&lon=-73\.9857&q=/);
    await expect(
      page.getByRole('heading', { name: '350 5th Avenue' }),
    ).toBeVisible();
  });

  test('clears suggestions below the minimum query length', async ({
    page,
  }) => {
    let requested = false;
    await page.route(
      'https://nominatim.openstreetmap.org/search**',
      (route) => {
        requested = true;
        return route.fulfill({ json: NOMINATIM_RESULT });
      },
    );

    await page.goto('/');
    await page.getByPlaceholder('Enter a street address...').fill('35');

    // MIN_QUERY_LENGTH is 3, so a 2-character query should never search.
    await page.waitForTimeout(500);
    expect(requested).toBe(false);
  });
});
