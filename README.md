# dsalvagni.com

Personal website, built with [Astro](https://astro.build) and deployed to S3.

```sh
npm install
npm run dev           # local server
npm run check         # type check
npm run format        # dprint
npm run build         # static site in dist/
```

Requires Node 26 (see `.nvmrc`).

- `src/content/` posts (`blog/`) and notes. Set `draft: true` to keep a post dev-only.
- `src/lib/` shared helpers: posts, dates, site strings, share images.
- `public/img/` images used by posts.
- `diagrams/` draw.io sources. Use `#diagrams` in Kiro to generate new ones.
  - `diagrams/<post>/make.py` regenerates a post's `.drawio` files: `python3 diagrams/<post>/make.py`.
  - `diagrams/tools/drawio.py` has the shared styles. `diagrams/tools/preview.py` renders approximate
    PNG previews to `/tmp/diagram-previews` when draw.io cannot run.

<p align="center"><img height="100" src="public/duck.png"></p>
