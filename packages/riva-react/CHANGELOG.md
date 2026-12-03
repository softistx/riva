# @softistx/riva-react

## 0.13.2

### Patch Changes

- Updated dependencies []:
  - @softistx/riva@0.13.2

## 0.13.1

### Patch Changes

- Updated dependencies []:
  - @softistx/riva@0.13.1

## 0.13.0

### Minor Changes

- [#149](https://github.com/softistx/riva/pull/149) [`a0be848`](https://github.com/softistx/riva/commit/a0be848e315f14d6e299a7a6900016a4ae2984fb) Thanks [@SteveGT96](https://github.com/SteveGT96)! - Familiar hook names, and a separate `useSuspenseQuery`.
  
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

### Patch Changes

- Updated dependencies [[`a0be848`](https://github.com/softistx/riva/commit/a0be848e315f14d6e299a7a6900016a4ae2984fb)]:
  - @softistx/riva@0.13.0

## 0.12.1

### Patch Changes

- [#145](https://github.com/softistx/riva/pull/145) [`e867736`](https://github.com/softistx/riva/commit/e8677365c8045faaf541e78326135a21ac37eed8) Thanks [@SteveGT96](https://github.com/SteveGT96)! - A suspended query's watcher now waits at least 1 s before it is released, so a very short `gcTime` (0) no longer closes a live query's stream before the component mounts and reopens it.
- Updated dependencies [[`e867736`](https://github.com/softistx/riva/commit/e8677365c8045faaf541e78326135a21ac37eed8)]:
  - @softistx/riva@0.12.1

## 0.12.0

### Patch Changes

- [#136](https://github.com/softistx/riva/pull/136) [`b5ca9e9`](https://github.com/softistx/riva/commit/b5ca9e991b7acbff1d60636fd9e4cfb88459f358) Thanks [@SteveGT96](https://github.com/SteveGT96)! - A suspended `useQuery(liveQuery(...), { suspense: true })` keeps its single subscription however long the Suspense boundary waits: the render's watcher is released when the mounted component observes the entry, not after a fixed second. A component that never mounts releases it at the entry's `gcTime`, on riva's scheduler (no timer on the server).
- Updated dependencies [[`efdd7eb`](https://github.com/softistx/riva/commit/efdd7eb01c56661020ebe780e178d4603feae55a)]:
  - @softistx/riva@0.12.0

## 0.11.0

### Minor Changes

- [#130](https://github.com/softistx/riva/pull/130) [`52fc5c6`](https://github.com/softistx/riva/commit/52fc5c63d6888f34885384b3daa98e6758e83199) Thanks [@SteveGT96](https://github.com/SteveGT96)! - A GraphQL query with `@defer` or `@stream` renders progressively through `useGraphQL` and `useQuery`: `data` is readable from the first part (`status: 'success'`, `isFetching: true`, `dataState: 'streaming'`), each part updates it, and `dataState` becomes `'complete'` at the end, with no loop in the component. The core's `FetchContext` gains `onPart(data)` and `QueryState` an optional `dataState`; a transport's `execute` receives `onPart` for a query, and `graphqlClientTransport` iterates `client.query(...)` for an incremental operation. With `normalized()` each part is merged into the cache, a field only a `@defer` fragment selects being left out until its part arrives. Suspense resolves at the first part in a browser. A plain query is unchanged.

### Patch Changes

- Updated dependencies [[`52fc5c6`](https://github.com/softistx/riva/commit/52fc5c63d6888f34885384b3daa98e6758e83199), [`52fc5c6`](https://github.com/softistx/riva/commit/52fc5c63d6888f34885384b3daa98e6758e83199), [`52fc5c6`](https://github.com/softistx/riva/commit/52fc5c63d6888f34885384b3daa98e6758e83199), [`52fc5c6`](https://github.com/softistx/riva/commit/52fc5c63d6888f34885384b3daa98e6758e83199)]:
  - @softistx/riva@0.11.0

## 0.10.0

### Minor Changes

- [#122](https://github.com/softistx/riva/pull/122) [`d81a3fa`](https://github.com/softistx/riva/commit/d81a3fa1448000a1ff74aad231877ec189afa3c3) Thanks [@SteveGT96](https://github.com/SteveGT96)! - Breaking: a mutation's `run` is now `mutate`, with no alias. The option, the definition method and the hooks' result are renamed together; `riva.run(() => …)` (the scope runner) and the `/_data` operations' `run` are unchanged.
  
  Migration:
  
  - `def.run(riva, vars)` becomes `def.mutate(riva, vars)` (core, `riva.graphql.mutation`, `riva.rest.mutation`).
  - `mutation({ id, run })` becomes `mutation({ id, mutate })` (core and the REST free form).
  - `const { run } = useMutation(def)` becomes `const { mutate } = useMutation(def)`; the same for `useGraphQLMutation`, `useRestMutation` and `useMutationHandle`.
  - `mutationHandle(riva, run)` keeps its shape; only the parameter is named `mutate`.

### Patch Changes

- Updated dependencies [[`d81a3fa`](https://github.com/softistx/riva/commit/d81a3fa1448000a1ff74aad231877ec189afa3c3), [`8327261`](https://github.com/softistx/riva/commit/8327261143ea900dfcf5da72f4f2d2cdf1fc16ec), [`e515cdb`](https://github.com/softistx/riva/commit/e515cdbbd10f5a90d3d8a68cc68ff2195f45b3d8)]:
  - @softistx/riva@0.10.0

## 0.9.0

### Patch Changes

- Updated dependencies []:
  - @softistx/riva@0.9.0

## 0.8.0

### Minor Changes

- [#107](https://github.com/softistx/riva/pull/107) [`afa8bc9`](https://github.com/softistx/riva/commit/afa8bc94aa29319cd5788612f0416c8f38b61256) Thanks [@SteveGT96](https://github.com/SteveGT96)! - Resetting the error boundary of a Suspense query or resource that failed now retries it by itself: `useQuery` and `useResource` with `suspense` throw the error once, then refetch and suspend when the boundary renders them again, and a new failure reaches the boundary again. The `onReset={() => def.prefetch(…)}` workaround is no longer needed. React's synchronous render retry never refetches, and the server still throws. The error is armed one task after its first throw, so React's synchronous retry never refetches; any later read of the same error object counts as a reset and costs one extra fetch.

### Patch Changes

- Updated dependencies []:
  - @softistx/riva@0.8.0

## 0.7.2

### Patch Changes

- Updated dependencies [[`7ea2dee`](https://github.com/softistx/riva/commit/7ea2dee5a79a0372a9a7142f8d9321c2f66eb1cb)]:
  - @softistx/riva@0.7.2

## 0.7.1

### Patch Changes

- Updated dependencies []:
  - @softistx/riva@0.7.1

## 0.7.0

### Minor Changes

- [#98](https://github.com/softistx/riva/pull/98) [`97b6618`](https://github.com/softistx/riva/commit/97b6618c1afbdeb722207ee4eda99f2da7ab0f05) Thanks [@SteveGT96](https://github.com/SteveGT96)! - One mutation-hook shape and a path-first `useRest`. No old name is kept as an alias.
  
  `useMutation`, `useGraphQLMutation` and `useRestMutation` all return `{ run, status, data, error, reset }`; `run` and `reset` keep their identity across renders. `useRest(path | definition, input?, options?)` drops the leading `'get'`; the cache keys and SSR ids are unchanged.
  
  **Breaking**
  
  | Old | New |
  |---|---|
  | `const save = useGraphQLMutation(DOC); save(vars)` | `const { run } = useGraphQLMutation(DOC); run(vars)` |
  | `const save = useRestMutation(method, path); save(input)` | `const { run } = useRestMutation(method, path); run(input)` |
  | `useMutationHandle(...)` result called as a function | `const { run } = useMutationHandle(...)` |
  | `isPending` (`useMutation`) | `status === 'loading'` |
  | `useRest('get', path, input?, options?)` | `useRest(path, input?, options?)` (the old form throws `RIVA_DEFINITION`) |
  | `MutationHook` (`@softistx/riva-react/resource`) | `MutationResult` (also exported by `@softistx/riva-react`) |
  | `UntypedUseRestMutation` input default `unknown` | `RestInput`, as `riva.rest.mutation` |
  
  New: `MutationResult` is re-exported (type) from `@softistx/riva-graphql/react` and `@softistx/riva-rest/react`.
  
  The handle of `riva.graphql.mutation()` and `riva.rest.mutation()` stays callable.

### Patch Changes

- [#98](https://github.com/softistx/riva/pull/98) [`97b6618`](https://github.com/softistx/riva/commit/97b6618c1afbdeb722207ee4eda99f2da7ab0f05) Thanks [@SteveGT96](https://github.com/SteveGT96)! - Settle the public names of the simple API: the extensions, the GraphQL error and the call types. No old name is kept as an alias.
  
  **Breaking**
  
  | Old | New |
  |---|---|
  | `graphql(client)` (the extension of `@softistx/riva-graphql`) | `withGraphQL(client)` |
  | `rest(api)` / `rest({ baseUrl })` (the extension of `@softistx/riva-rest`) | `withRest(api)` / `withRest({ baseUrl })` |
  | `rest.query(...)` and `rest.mutation(...)` | the named `query(...)` and `mutation(...)` exports of `@softistx/riva-rest` |
  | `GraphQLError` | `RivaGraphQLError` |
  | `error.name === 'GraphQLError'` | `error.name === 'RivaGraphQLError'` (prefer `instanceof RivaGraphQLError`) |
  | `QueryCall` (riva-graphql) | `GraphQLQueryCall` |
  | `MutateCall` (riva-graphql) | `GraphQLMutateCall` |
  | `SubscribeCall` (riva-graphql) | `GraphQLSubscribeCall` |
  | `GetCall` (riva-rest) | `RestQueryCall` |
  | `MutateCall` (riva-rest) | `RestMutateCall` |
  | `VarsInput` (riva-graphql) and `InputArg` (riva-rest) | `TrackedInput`, defined in `@softistx/riva/resource` and re-exported by both adapters |
  
  `GraphQLErrorEntry` keeps its name. The client preset's `graphql()` document function is not renamed.
- Updated dependencies [[`97b6618`](https://github.com/softistx/riva/commit/97b6618c1afbdeb722207ee4eda99f2da7ab0f05)]:
  - @softistx/riva@0.7.0

## 0.6.0

### Patch Changes

- [#91](https://github.com/softistx/riva/pull/91) [`45849d3`](https://github.com/softistx/riva/commit/45849d31ba3d245d22ef014bc79ab07f4a017fc6) Thanks [@SteveGT96](https://github.com/SteveGT96)! - Read the definition's `staleTime` under Suspense. `useQuery` and `suspenseStaleTime` (`@softistx/riva-react/resource`, now taking the definition as an optional third argument) trust the call's `staleTime`, else the definition's, else the riva's default, never less than 1000 ms; a definition with `staleTime: '5m'` no longer refetches on its first mount after Suspense. `@softistx/riva/resource` exports `toMs`, which riva-react now reuses instead of a private copy: an invalid duration string now throws `RIVA_DURATION` where the copy returned 0 (intended).
- Updated dependencies [[`45849d3`](https://github.com/softistx/riva/commit/45849d31ba3d245d22ef014bc79ab07f4a017fc6)]:
  - @softistx/riva@0.6.0

## 0.5.0

### Minor Changes

- [#89](https://github.com/softistx/riva/pull/89) [`295f932`](https://github.com/softistx/riva/commit/295f93265a3badddf9528903572c10b804b7de63) Thanks [@SteveGT96](https://github.com/SteveGT96)! - Share what the adapters copied. `@softistx/riva/resource` exports `trackedInput`, `isReactive`, `abortable`, `callResource` and `mutateInvalidating` (typed over the definition's variables and data) and the `TrackedInput` and `CallOptions` types; `riva-graphql` and `riva-rest` use them for their calls. `riva-react/resource` adds `useCallResource`, which `useGraphQL` and `useRest` share. `useMutation` now reuses `mutationHandle`'s last-call-wins; one visible detail: passing a different mutation definition resets the hook to `idle` and a run still in flight from the previous one stops reporting. Otherwise no behaviour change.

### Patch Changes

- Updated dependencies [[`295f932`](https://github.com/softistx/riva/commit/295f93265a3badddf9528903572c10b804b7de63)]:
  - @softistx/riva@0.5.0

## 0.4.0

### Patch Changes

- Updated dependencies []:
  - @softistx/riva@0.4.0

## 0.3.0

### Minor Changes

- [#80](https://github.com/softistx/riva/pull/80) [`4a769da`](https://github.com/softistx/riva/commit/4a769da68f661b307fe475c79c74a131a285bfea) Thanks [@SteveGT96](https://github.com/SteveGT96)! - Hooks per namespace. `@softistx/riva-graphql/react` adds `useGraphQL(DOC, vars, opts)`, `useGraphQLMutation(DOC)` and `useGraphQLSubscription(DOC, vars, opts)`; `@softistx/riva-rest/react` adds `useRest('get', path, input, opts)` and `useRestMutation(method, path)` (typed by augmenting the `Register` interface with the operations table). They return the resource state (`idle | loading | success | error`); mutations also return the callable handle with `reset`. `{ suspense: true }` suspends until data and types the state as success. `enabled`, function variables and `keepPrevious` work as on `riva.graphql` and `riva.rest`; a server render reads the request's riva, seeds and dehydrates, and hydration does not refetch fresh data.
  
  `@softistx/riva-react/resource` is a new subpath with the generic building blocks the adapters use: `useResource`, `useMutationHandle`, `useStableInput` and `suspenseStaleTime`. The main entry is unchanged. Function variables and `enabled` are evaluated at each render, so they follow props as well as signals. Under `suspense` the fetch uses a `staleTime` of at least 1000 ms (the call's, else the riva's default, whichever is longer). A mutation hook's callable and `reset` change identity with the state: call them from handlers, not from effect dependencies.
  
  `react` and `@softistx/riva-react` are optional peers of the two adapters (`^19` and `^0.3.0`); `@softistx/riva-react` now peers on `@softistx/riva` `^0.3.0`.

- [#80](https://github.com/softistx/riva/pull/80) [`4a769da`](https://github.com/softistx/riva/commit/4a769da68f661b307fe475c79c74a131a285bfea) Thanks [@SteveGT96](https://github.com/SteveGT96)! - `@softistx/riva/resource`: `resource(riva, source, opts)` is a reactive, awaitable view of a query entry (tracked variables, `enabled`, `keepPrevious` with `placeholder`, lazy observation); `mutationHandle(riva, run)` gives a callable with a reactive `state` and `reset`; `streamResource(riva, source, opts)` turns an async-iterable factory into a resource. Breaking: the query status `pending` is now `loading` (also the status of `useMutation`; `isPending` stays). The adapters only rename the status.
  
  **Breaking:** the `useMutation` status `pending` is now `loading` (`riva-react`; `isPending` stays). Migration: compare `status === 'loading'` where you compared `'pending'`; the other adapters only re-export the renamed status.

- [#80](https://github.com/softistx/riva/pull/80) [`4a769da`](https://github.com/softistx/riva/commit/4a769da68f661b307fe475c79c74a131a285bfea) Thanks [@SteveGT96](https://github.com/SteveGT96)! - **Breaking:** the deprecated aliases announced in 0.2.0 are removed. In `@softistx/riva`: `RivaClient`, `createRivaClient`, `setDefaultClient`, `ClientOptions` and `ClientEvents`. In `@softistx/riva-react`: `useClient` and the `client` prop of `RivaProvider`. In `@softistx/riva-react-router`: the `client` prop of `RivaRouterProvider`.
  
  Migration: `new RivaClient(...)` and `createRivaClient(...)` become `createRiva(...)`, `RivaClient` as a type becomes `Riva`, `setDefaultClient` becomes `setDefaultRiva`, `ClientOptions` becomes `RivaOptions`, `ClientEvents` becomes `RivaEvents`, `useClient()` becomes `useRiva()` and `<RivaProvider client={riva}>` becomes `<RivaProvider riva={riva}>` (the same for `RivaRouterProvider`).
  
  `createRiva` now refuses a misspelt option at the type level: a key that is not a `RivaOptions` key must be an extension, so `createRiva({ default: ... })` no longer compiles.

- [#80](https://github.com/softistx/riva/pull/80) [`4a769da`](https://github.com/softistx/riva/commit/4a769da68f661b307fe475c79c74a131a285bfea) Thanks [@SteveGT96](https://github.com/SteveGT96)! - `keepPrevious` never shows another key's data across a disabled gap: a resource that went `idle` (`enabled` false) and comes back under a new key shows `loading`, in the core `resource` and in `useResource`. A signal or computed passed as the variables or input of a hook is keyed by identity, so a change of its value fetches the new key once and does not reopen a stream (a function input still follows the render).
  
  **Breaking (types):** `useGraphQL` and `useRest` refuse `enabled` together with `suspense: true`, since a suspending hook has data or throws and is never `idle`; the non-suspense overload takes `suspense?: false`. Migration: drop `enabled` from a suspending call (render the component once its variables are known) or leave `suspense` off. `useResource` with `suspense` is typed `SuspendedState<D> | IdleState`.

### Patch Changes

- [#80](https://github.com/softistx/riva/pull/80) [`4a769da`](https://github.com/softistx/riva/commit/4a769da68f661b307fe475c79c74a131a285bfea) Thanks [@SteveGT96](https://github.com/SteveGT96)! - docs: the READMEs and guides lead with the simple API (`createRiva({ graphql, rest })`, `riva.graphql`, `riva.rest` and the hooks over them); definitions move to a new "Advanced: shared definitions" guide.
- Updated dependencies [[`4a769da`](https://github.com/softistx/riva/commit/4a769da68f661b307fe475c79c74a131a285bfea), [`4a769da`](https://github.com/softistx/riva/commit/4a769da68f661b307fe475c79c74a131a285bfea), [`4a769da`](https://github.com/softistx/riva/commit/4a769da68f661b307fe475c79c74a131a285bfea), [`4a769da`](https://github.com/softistx/riva/commit/4a769da68f661b307fe475c79c74a131a285bfea), [`4a769da`](https://github.com/softistx/riva/commit/4a769da68f661b307fe475c79c74a131a285bfea), [`4a769da`](https://github.com/softistx/riva/commit/4a769da68f661b307fe475c79c74a131a285bfea), [`4a769da`](https://github.com/softistx/riva/commit/4a769da68f661b307fe475c79c74a131a285bfea)]:
  - @softistx/riva@0.3.0

## 0.2.0

### Minor Changes

- [#59](https://github.com/softistx/riva/pull/59) [`a8bfdf2`](https://github.com/softistx/riva/commit/a8bfdf207ec5387f73bc1512c029766c8fff3502) Thanks [@SteveGT96](https://github.com/SteveGT96)! - `RivaClient` is renamed `Riva`: the instance holds local state too, so it is not a client.
  
  | Before | After |
  | --- | --- |
  | `RivaClient` | `Riva` |
  | `createRivaClient` | `createRiva` |
  | `ClientOptions`, `ClientEvents` | `RivaOptions`, `RivaEvents` |
  | `setDefaultClient` | `setDefaultRiva` |
  | `useClient` (riva-react) | `useRiva` |
  | `<RivaProvider client={client}>` | `<RivaProvider riva={riva}>` |
  | store action context `{ client, fetch, mutate }` | `{ riva, fetch, mutate }` |
  | `RivaRouterProvider` `client` prop | `riva` |
  | the `FetchContext` and free-fetcher context `client` | `riva` |
  
  Error messages follow: `No Riva in scope: wrap the tree in <RivaProvider riva={riva}>. On the server, create one per request.` Error codes are unchanged.
  
  The old names stay for one minor as deprecated aliases (the same references, so `instanceof` still holds): `RivaClient` (value and type), `createRivaClient`, `ClientOptions`, `ClientEvents`, `setDefaultClient`, `useClient`, and `RivaProvider` and `RivaRouterProvider` still accept `client`. They are removed in the next minor. `ctx.client` (store actions, `FetchContext`, free fetchers) gets no deprecated alias: read `ctx.riva`. Objects named `client` that are genuinely network clients (`@softistx/graphql-client`, httpyz and OpenAPI clients) keep their names.

### Patch Changes

- Updated dependencies [[`a8bfdf2`](https://github.com/softistx/riva/commit/a8bfdf207ec5387f73bc1512c029766c8fff3502), [`8ab68de`](https://github.com/softistx/riva/commit/8ab68dece6dce7e33e4891f9f05611991298bee6)]:
  - @softistx/riva@0.2.0

## 0.1.1

### Patch Changes

- [#51](https://github.com/softistx/riva/pull/51) [`2d37f07`](https://github.com/softistx/riva/commit/2d37f0738e219b1107bec37e4a5a7779034be7a7) Thanks [@SteveGT96](https://github.com/SteveGT96)! - Store follow-ups. A store definition replaced by a hot reload no longer takes its name back when a component still holding it is read again: it resolves to the current instance, with no reset of the state (the server still refuses a duplicate name). The browser test is shared with the query entry (`'document' in globalThis`) and the `happy-dom`/`jsdom` case is documented. The limit of `useStore` for a `memo` child that alone reads a new key is documented, and a spec covers a render React discards leaving its keys uncommitted.
- Updated dependencies [[`2d37f07`](https://github.com/softistx/riva/commit/2d37f0738e219b1107bec37e4a5a7779034be7a7)]:
  - @softistx/riva@0.1.1

## 0.1.0

### Minor Changes

- [#47](https://github.com/softistx/riva/pull/47) [`241028c`](https://github.com/softistx/riva/commit/241028c1788f8a61b8a5e42816a00a1aa1e7e2e9) Thanks [@SteveGT96](https://github.com/SteveGT96)! - Add the React bindings: `RivaProvider` and `useClient`, `useSignal` and `useValue`, `useQuery` (with `enabled` and Suspense, `data` non-optional under `suspense: true`, and `refetch`), `useMutation`, plus the opt-in `@softistx/riva-react/infinite` (`useInfiniteQuery`) and `@softistx/riva-react/entities` (`useFragment`) entries. Every hook binds through `useSyncExternalStore` and renders on the server, with one client per request.

- [#47](https://github.com/softistx/riva/pull/47) [`241028c`](https://github.com/softistx/riva/commit/241028c1788f8a61b8a5e42816a00a1aa1e7e2e9) Thanks [@SteveGT96](https://github.com/SteveGT96)! - Add domain stores as the opt-in `@softistx/riva/store` entry: `store({ name, ssr?, state, computed, actions })` groups a domain's state, computeds and actions. Each state key is a signal named `<name>.<key>` and each computed a riva computed, read as definitions; only actions write (batched, `s` stays bound to its client across `await`), and any other write throws `RIVA_STORE`. `ReadonlySignal` is a new type of the main entry. `@softistx/riva-react/store` adds `useStore(def)`, which returns `[s, a]` with `s` tracked per key.

### Patch Changes

- [#47](https://github.com/softistx/riva/pull/47) [`241028c`](https://github.com/softistx/riva/commit/241028c1788f8a61b8a5e42816a00a1aa1e7e2e9) Thanks [@SteveGT96](https://github.com/SteveGT96)! - A guide page per area in each package's `docs/guide/`, a docs index, a troubleshooting entry per error, and READMEs that point to them.
- Updated dependencies [[`241028c`](https://github.com/softistx/riva/commit/241028c1788f8a61b8a5e42816a00a1aa1e7e2e9), [`241028c`](https://github.com/softistx/riva/commit/241028c1788f8a61b8a5e42816a00a1aa1e7e2e9), [`241028c`](https://github.com/softistx/riva/commit/241028c1788f8a61b8a5e42816a00a1aa1e7e2e9), [`241028c`](https://github.com/softistx/riva/commit/241028c1788f8a61b8a5e42816a00a1aa1e7e2e9), [`241028c`](https://github.com/softistx/riva/commit/241028c1788f8a61b8a5e42816a00a1aa1e7e2e9), [`241028c`](https://github.com/softistx/riva/commit/241028c1788f8a61b8a5e42816a00a1aa1e7e2e9), [`241028c`](https://github.com/softistx/riva/commit/241028c1788f8a61b8a5e42816a00a1aa1e7e2e9), [`241028c`](https://github.com/softistx/riva/commit/241028c1788f8a61b8a5e42816a00a1aa1e7e2e9), [`241028c`](https://github.com/softistx/riva/commit/241028c1788f8a61b8a5e42816a00a1aa1e7e2e9)]:
  - @softistx/riva@0.1.0
