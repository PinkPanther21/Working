# useInfiniteScroll (React Native)

A reusable custom hook for implementing infinite scroll pagination in
React Native applications.

Designed to work with paginated APIs and scroll-based lists such as
`FlatList` and `ScrollView`.

---

## ✨ Features

- Generic TypeScript support (`<T>`)
- Scroll-based pagination handling
- Prevents duplicate API calls
- Supports API-driven pagination metadata
- Configurable scroll threshold
- Reset support for pagination state
- Designed for reuse across multiple screens

---

## 🧠 How It Works

The hook listens to scroll events and automatically triggers data fetching
when the user scrolls close to the bottom of the list.

Pagination state is internally managed using:
- current page tracking
- loading guards
- availability of more data (`hasMore`)

This allows clean separation of UI and data-fetching logic.

---

## 🚀 Usage Example

```ts
const {
  onScroll,
  loadMore,
  isLoadingMore,
  hasMore,
  reset,
} = useInfiniteScroll({
  fetchFunction,
  data,
  setData,
  loading,
  setLoading,
});
