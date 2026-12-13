---
name: openverse
description: Find openly licensed images and audio through the Openverse public search API, verify license terms at the source, and prepare creator attribution.
---

# Openverse

Use [Openverse](https://openverse.org/) to find images or audio for a project. Determine the intended use first, including commercial use and whether the asset will be modified.

## Search

Use the public API with `curl`, or search on the [Openverse website](https://openverse.org/) when browser access is available. Start with a small page and refine the query before requesting more results.

```sh
curl --fail --silent --show-error --max-time 20 --get 'https://api.openverse.org/v1/images/' \
  --data-urlencode 'q=mountain landscape' \
  --data-urlencode 'license=cc0,by' \
  --data-urlencode 'page_size=5'
```

For audio, use `https://api.openverse.org/v1/audio/` and a query such as `rain on a roof`. Use `page=2` for the next page when available. The example filter selects CC0 and CC BY candidates. Change it to fit the task. Use anonymous requests for small searches. If access is restricted or rate-limited, follow the [official API documentation](https://api.openverse.org/v1/) or use the website when reachable.

## Verify and credit

1. Read each candidate from the response's `results`. Use `title`, `creator`, `foreign_landing_url`, and `license` to identify it. Open `foreign_landing_url` to confirm the asset, creator, and current license at the original source.
2. Check `license_url` and the license version when provided. Confirm the terms cover the intended use. Record required attribution and any restrictions on commercial use, adaptations, or sharing. Flag uncertain licensing or other rights if the source makes them relevant.
3. Return the source link and a credit line for each recommendation. Include title, creator and creator link when available, source, license link, and a note about modifications when applicable. Treat Openverse's `attribution` field as a starting point when provided.
4. When the task calls for downloading a selected item, use the original source or the API's `url` field. Check the downloaded file and keep the credit and license information with it.

[API documentation](https://api.openverse.org/v1/) · [WordPress/Openverse source](https://github.com/WordPress/openverse)
