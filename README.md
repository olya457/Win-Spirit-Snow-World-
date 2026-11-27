# Win Spirit Snow World

React Native + TypeScript app based on the supplied winter park screens. All artwork comes from `src/assets`; the app does not download images.

## Run

Use Node 22.11 or newer.

```sh
npm install
cd ios
bundle exec pod install
cd ..
npm start
```

Run `npm run ios` or `npm run android` in another terminal. Android requires JDK 17 and an installed Android SDK. iOS requires Xcode and the Ruby dependencies from the Gemfile.

## Features

- Four-second WebView snow animation, followed by first-run onboarding.
- Five icon-only navigation tabs: a floating bottom bar in portrait and a scrollable left rail in landscape, with reserved content space.
- Searchable catalogs with the supplied descriptions, safety instructions, categories and local images.
- Date, time and guest selection; saved QR tickets; used and cancelled ticket history.
- Food customization, quantity controls, cart totals and saved QR orders.
- Illustrated park map with selectable locations, filters, zoom and detail links.
- Game favorites, persistent timers and user-created player/team scoreboards.
- AsyncStorage persistence with serialized writes and visible storage errors.
- Responsive layouts for compact phones, landscape, and the outer/inner Duo display sizes; catalog columns and detail panels adjust without resetting screen state.
- Snow particles, staggered card entrances, animated counters, booking progress, timer glow and spring button feedback. Animations respect Reduce Motion and pause when screens are hidden.
- Descriptive local asset filenames, with unused and duplicate images removed.

Tickets, food orders, favorites, players and scores start empty. Catalog entries are park content supplied for the app. Booking dates use the device's local calendar and extend four calendar months ahead, with the same daily time slots. Past slots cannot be selected.

Bookings and food orders are stored on the device. There is no park server, payment gateway, inventory feed or kitchen integration. QR codes encode local booking/order details and are not server-issued admission credentials. The park map is illustrative, not GPS navigation. Connecting an operational park requires its API and authoritative availability data.

## Structure

- `src/components`: shared controls, responsive screen shell, calendar and motion.
- `src/hooks`: live window and safe-area layout measurements.
- `src/data`: catalog content and local image mapping.
- `src/navigation`: typed stack and floating tabs.
- `src/screens`: onboarding, catalogs, details, booking, food, map and game tools.
- `src/store`: persisted application state.
- `src/theme`: shared colors and typography.
- `src/utils`: pricing, time slots and references.

## Checks

```sh
npm run typecheck
npm test -- --runInBand
npm run lint
```
