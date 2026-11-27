# Presigned photo URLs break the image cache

**Date:** 2026-11-13 · learned on Estatex (SoftDoes)

**Fact:** item photos (`ItemPhotoResDto.url`, sale covers, AI crops via `/uploads/{id}/url`)
are presigned S3 URLs (`X-Amz-Date`, `X-Amz-Expires=3600`, `X-Amz-Signature`). Two
`GET /api/items?limit=1` two seconds apart returned different URLs for the same photo. The
objects carry no `Cache-Control`.

**Fact:** expo-image caches by URL by default, so every refetch (query `staleTime` 30s, app
focus, pull-to-refresh) downloaded the same photos again. Measured on the simulator with
`nettop` per connection: cold Explore ~3.8 MB from S3; background 35s and foreground — another
~3.9 MB of the same photos.

**Fix used there:** one helper builds the image source as `{ uri, cacheKey: uri without the
query string }`, and every API photo goes through one `Photo` component (expo-image with
`cachePolicy="memory-disk"`, a skeleton until loaded, a short fade-in, `recyclingKey`). Local
files (camera, picker) keep plain expo-image.

**After (simulator, dev build, 2026-11-13, `nettop`):** first launch after reinstall ~3.0 MB
from S3; next cold start **0 MB**; background 35s and foreground **0 MB** (API only, 23–38 KB).

**Assumption:** photo objects are immutable (a new crop gets a new UUID path), so a path-keyed
cache never shows a stale photo.

**Also:** the API served originals (34 KB–9.7 MB), no thumbnails. A path-keyed cache stops
re-downloads, not size: ask the backend for resized variants for lists.
