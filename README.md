# Marketplace — React Native Take-Home

A small React Native marketplace app built with Expo, featuring product browsing, cart management, and order placement. All backend data is mocked.

## Tech stack

- React Native + Expo (SDK 54, Expo Go compatible) + Expo Router
- TypeScript (strict, no `any`)
- styled-components/native
- Redux + Redux Toolkit + redux-saga
- Jest + React Native Testing Library

## Running the app

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

   Then open in [Expo Go](https://expo.dev/go), an Android emulator, or an iOS simulator.

3. Run tests

   ```bash
   npm test
   ```

## Architecture

Feature-based structure — `app/` (Expo Router) is a thin routing layer; all real logic lives in `src/features/`.

```
src/
  store/         # store, rootSaga, rootReducer, typed hooks
  api/           # mock backend: seeded ~10k products, paginated API
  features/
    products/    # slice, saga, selectors, screens, components
    cart/        # slice, selectors, screen, components
    order/       # slice, saga, screen
  components/    # shared primitives: Button, Text, Screen, etc.
  theme/         # theme object + styled.d.ts
  types/         # shared domain types
```

## Tech decisions & tradeoffs

**Pagination in the API layer** — the mock API simulates a real backend: search, category filter, and sorting are applied server-side and return one page + total count. The client uses infinite scroll — each `loadMore` appends the next page via `upsertMany`, so only the pages the user has actually scrolled through are in memory, never the full 10k dataset. A new query (search/filter/sort) resets with `setAll` and starts from page 1.

**Cart snapshots** — when a product is added to the cart, a snapshot of `{ title, price, image }` is stored alongside the `productId`. This means the cart renders correctly even when the product is no longer in the loaded page, and the price is locked at add-time to avoid mid-session drift.

**redux-saga for all side effects** — sagas give explicit control over race conditions: `takeLatest` for search/fetch (cancels in-flight requests on new query), `takeLeading` for load-more (ignores taps while a page is already loading), and `debounce(300ms)` for the search input.

**Normalized product state** — `createEntityAdapter` with `setAll` on a new query and `upsertMany` on load-more keeps the list in server-defined order while avoiding duplication.

**No inline styles in list items** — all list item components use styled-components and are wrapped in `React.memo` with stable `useCallback` handlers to avoid unnecessary re-renders in long lists.

## Edge cases handled

- Empty states: no products, no search results, empty cart
- Loading states: initial fetch, load-more, search in progress
- Error state: failed fetch with retry button
- Stock enforcement: out-of-stock items blocked, quantity capped at stock level
- Quantity guards: minimum 1, re-adding an item increments quantity (no duplicate rows)
- Pagination: infinite scroll stops when `hasMore = false`
- Race conditions: fast search always shows only the latest result (takeLatest)
- Order disabled on empty cart
