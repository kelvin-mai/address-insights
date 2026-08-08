# Address Insights

Type a street address and get a livability snapshot: how walkable and
drivable the area is, how urban it feels, and an interactive map of the
amenities that shape everyday life nearby — all shareable via a plain URL.

Built with Next.js 16 (App Router, RSC streaming), React 19, Tailwind CSS v4,
and Base UI, using OpenStreetMap's Nominatim (geocoding) and Overpass
(amenity data) APIs.

## Features

### Address search with live suggestions

Typing into the homepage search box (`src/app/_components/address-search.tsx`)
debounces (350ms) and geocodes the query against Nominatim, showing up to 5
matching addresses in a popover. Each result is split into a `primary` /
`secondary` label (street vs. city/state/country) derived from Nominatim's
structured address fields, not its raw `display_name` — which avoids the
stray comma between house number and street that a naive split would produce.

### Walk Score & Drive Score

Two 0–100 scores (`src/lib/amenity/scoring.ts`) computed from nearby
amenities returned by Overpass, weighted across 9 categories (groceries,
dining, shopping, transit, parks, health, education, services,
entertainment). Each category's contribution:

- decays smoothly with distance from the address (closer counts more),
- saturates after a couple of "close enough" hits, so one category can't be
  maxed out by stacking dozens of the same amenity type,
- is weighted by how much it matters to daily life (groceries and dining
  count more than entertainment).

Walk Score uses a 0.5-mile radius; Drive Score uses a 3-mile radius with a
higher saturation threshold, since a car can reach more before an area feels
"covered." Transit doesn't factor into Drive Score — someone driving already
has a car. Each score maps to a human-readable band (e.g. "Walker's
Paradise", "Car-Dependent") with a short description.

### Urban / Suburban Index

A single 0–100 index plus a label (`Rural` → `Light Suburban` → `Suburban` →
`Urban` → `Urban Core`) derived from amenity density (amenities per mi²)
within the walk radius, log-scaled so the difference between sparse areas is
still visible.

### Interactive map

The insights page renders the address and every nearby amenity on a Leaflet
map (`src/app/insights/_components/map-view.tsx`, `src/components/ui/map.tsx`),
with a radius circle showing the currently-selected reach, color-coded
category markers, and popups with the amenity's name and type. A tab switch
toggles between the walk and drive radius, and category badges act as
filters for both the map and the adjacent amenities list.

### Category breakdown

A per-category summary (`src/app/insights/_components/category-breakdown.tsx`)
showing how many amenities of each type were found and the distance to the
nearest one, so the score isn't a black box.

### Search history

Every address viewed on the insights page (not just clicked links — typing
a URL directly also counts) is recorded to `localStorage`
(`src/hooks/use-recent-searches.ts`, `use-record-recent-search.ts`), deduped
by rounded coordinates, capped at 12 entries, and shown on the homepage with
relative timestamps ("3m ago"). Entries can be individually removed or
cleared entirely — nothing leaves the browser.

### Shareable pages

An insights URL is fully self-describing (`/insights?lat=..&lon=..&q=..`), so
sending it to someone shows them the exact same address and page metadata —
no server-side session or database involved. A share button
(`src/components/common/share-button.tsx`) uses the native Web Share API
where available and falls back to copying the link to the clipboard.

### Streaming, resilient page loads

The insights page splits into two independent `Suspense` boundaries
(`src/app/insights/page.tsx`): the header (address title/coordinates) streams
in immediately, while the slower amenity fetch/scoring streams in separately
behind a skeleton that mirrors the real layout. Amenities are fetched in a
single bundled Overpass query (`src/services/overpass.ts`) tried across
several public Overpass mirrors in turn, with one same-mirror retry on
transient failures (rate limits, gateway timeouts, or a server-side partial
timeout) before falling through to the next mirror — so one flaky mirror
can't take down the page. If every mirror fails, a friendly, retryable error
card is shown instead of a blank page. An invalid or missing coordinate in
the URL renders a dedicated error boundary rather than crashing.

### Cached amenity lookups

The classified, trimmed amenity list for a given address is cached for 24
hours (`unstable_cache`, keyed by rounded coordinates), so revisiting an
address already in your search history — or anyone else looking up the same
address — skips the Overpass round trip entirely instead of re-fetching and
re-classifying from scratch. On Vercel this is backed by their managed Data
Cache and persists across deploys and cold starts with no extra
configuration.

## Tech stack

- **Framework**: Next.js 16 (App Router, Turbopack, Server Components)
- **UI**: React 19, Tailwind CSS v4, Base UI (`@base-ui/react`), shadcn-style
  components, `lucide-react` icons
- **Map**: Leaflet / `react-leaflet`
- **Data sources**: [Nominatim](https://nominatim.org/) (geocoding),
  [Overpass API](https://overpass-api.de/) (OpenStreetMap amenity data)
- **Tooling**: TypeScript, ESLint, Prettier, Vitest, Playwright

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Command              | Description                       |
| -------------------- | --------------------------------- |
| `npm run dev`        | Start the dev server (Turbopack)  |
| `npm run build`      | Production build                  |
| `npm run start`      | Serve the production build        |
| `npm run lint`       | Run ESLint                        |
| `npm run format`     | Format the codebase with Prettier |
| `npm test`           | Run unit tests (Vitest)           |
| `npm run test:watch` | Run unit tests in watch mode      |
| `npm run test:e2e`   | Run end-to-end tests (Playwright) |

## Project structure

```
src/
  app/                    Routes (homepage, /insights), layouts, error boundaries
  components/
    ui/                   Base UI-backed primitives (button, popover, map, ...)
    common/                Shared presentational components (error card, share button)
  hooks/                  Client hooks (debounce, local storage, recent searches, ...)
  lib/
    amenity/              Amenity taxonomy + scoring model (barrel: index.ts)
    utils/                Small utility barrel (geo, address, arrays, time, ...)
    constants.ts
  services/               Nominatim + Overpass API clients
  types/                  Shared TypeScript types (Address, Amenity, ...)

tests/
  unit/                   Vitest unit tests (mirrors the src/ layout)
  e2e/                    Playwright end-to-end tests
```
