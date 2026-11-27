# FlashList v2 for long lists

**Date:** 2026-11-13 · learned on Estatex (SoftDoes). The template does not install FlashList;
add it with `npx expo install @shopify/flash-list` when a screen has a long list.

Explore (items and sales), the public sale page, Saved, Orders, Notifications and the seller
sale page use `FlashList` from `@shopify/flash-list` 2.0.2. Rejected: tuning FlatList (smaller
gain on the 2-column grid).

**Fact:** 2.0.2 ships no native code (no `ios/`, no podspec) — no new dev build.

**Traps (Verified conclusion, simulator):**

- `maintainVisibleContentPosition` is on by default in v2; Explore opened scrolled mid-list.
  Every list passes `maintainVisibleContentPosition={{ disabled: true }}`.
- `gap` in `contentContainerStyle` is ignored (rows are positioned by FlashList): use
  `ItemSeparatorComponent={ListGap}` and `ListHeaderComponentStyle` for the header spacing.
  No `columnWrapperStyle`: grid cells pad their inner side by half the gap.
- Rows are recycled: a photo needs `recyclingKey` (built into `Photo`), and row components are
  `memo` with a stable `onPress(id)` so unchanged rows skip re-rendering.
- In tests, client-side re-sorting keeps recycled cells in their old tree order; the Orders
  list remounts on a sort change (`key={sortBy}`), which also starts the new sort at the top.

**Not done:** the seller dashboard still maps sales and scans — a few rows per seller.
