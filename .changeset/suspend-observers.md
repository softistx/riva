---
'@softistx/riva': patch
'@softistx/riva-react': patch
---

A suspended query's watcher now waits at least 1 s before it is released, so a very short `gcTime` (0) no longer closes a live query's stream before the component mounts and reopens it. The core's `riva.queries` gains an `@internal` `observers(def, vars)` that the suspense code reads instead of the cache's internals. `suspenseStaleTime` is deprecated: the hooks apply the floor themselves.
