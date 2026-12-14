# everestz landing page

## Deploying (Cloudflare Workers Builds)

This is a Next.js app deployed to Cloudflare Workers via OpenNext
(`@opennextjs/cloudflare`), not a plain `next build`. The git-triggered
Workers Builds commands must therefore run the OpenNext build, which emits
`.open-next/worker.js` (the `main` entry in `wrangler.jsonc`):

| Setting | Production | Previews |
| ------- | ---------- | -------- |
| Build command | `bunx opennextjs-cloudflare build` | `bunx opennextjs-cloudflare build` |
| Deploy command | `bunx opennextjs-cloudflare deploy` | `npx wrangler preview` |

Do not set the build command to `bun run build` / `npm run build`: that only
runs `next build` and never produces `.open-next/`, so the deploy step fails
with `Could not find compiled Open Next config, did you run the build command?`
(`opennextjs-cloudflare deploy` and `wrangler deploy` both require the compiled
output). Keep the `build` script in `package.json` as `next build` —
`opennextjs-cloudflare build` invokes it internally.

These commands live in the dashboard under **Workers & Pages → everestz →
Settings → Builds** (and on the git trigger); there is no `wrangler.jsonc`
field for them, so they must be set there when the Worker is (re)created.

To deploy manually instead:

```bash
bun run deploy   # opennextjs-cloudflare build && opennextjs-cloudflare deploy
```
