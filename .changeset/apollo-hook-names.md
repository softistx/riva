---
"@softistx/riva": minor
"@softistx/riva-react": minor
"@softistx/riva-graphql": minor
"@softistx/riva-rest": minor
"@softistx/riva-react-router": minor
---

Familiar hook names, and a separate `useSuspenseQuery`.

- `@softistx/riva-graphql/react` exports `useQuery`, `useMutation` and `useSubscription` (same signatures as `useGraphQL`, `useGraphQLMutation` and `useGraphQLSubscription`), and the option type `UseQueryOptions`.
- `@softistx/riva-rest/react` exports `useQuery` and `useMutation` (were `useRest` and `useRestMutation`), and the types `UseQuery`, `UseMutation` and `UseQueryOptions`.
- `useSuspenseQuery` in `@softistx/riva-react` (over a definition), `@softistx/riva-graphql/react` and `@softistx/riva-rest/react`: `useQuery`'s arguments without `enabled` and `suspense`, it suspends, returns the `success` state (`data` is defined) and sends errors to the nearest error boundary.
- The old names stay as `@deprecated` aliases (`useGraphQL`, `useGraphQLMutation`, `useGraphQLSubscription`, `useRest`, `useRestMutation` and their types `UseGraphQLOptions`, `UseRest`, `UseRestMutation`, `UseRestOptions`) and are removed in the next minor.
- The `suspense: true` option of `useQuery` (riva-react, riva-graphql, riva-rest) is deprecated: it still works, use `useSuspenseQuery`. `useResource` and `useCallResource` keep their `suspense` option.

```tsx
// before
const books = useGraphQL(BOOKS_QUERY, { first }, { suspense: true });
const book = useRest('/books/{id}', { param: { id } }, { suspense: true });

// after
import { useSuspenseQuery } from '@softistx/riva-graphql/react';
const books = useSuspenseQuery(BOOKS_QUERY, { first });
// and, from '@softistx/riva-rest/react':
const book = useSuspenseQuery('/books/{id}', { param: { id } });
```
