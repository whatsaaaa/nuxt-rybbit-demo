# nuxt-rybbit-demo

[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](./LICENSE)

A one-page Nuxt demo of [Rybbit](https://rybbit.com/), the open source web analytics. Each button on the page makes one Rybbit call, so you can press it and find what it sent in the Rybbit dashboard.

## What it shows

1. **Pageviews.** Rybbit counts the home page and the About page, and every route change in between, on its own. The page only has a link to follow.
2. **Events.** _Add to cart_ calls `rybbit.event('add_to_cart', { plan: 'pro' })`. _Subscribe_ sends `newsletter_signup` with no code at all: the Subscribe button carries `data-rybbit-event="newsletter_signup"`.
3. **Users.** _Sign in as Marko Petrović_ calls `identify('marko', { name, email, plan: 'free' })`, _Upgrade to Pro_ calls `setTraits({ plan: 'pro' })`, and _Sign out_ calls `clearUserId()`. The status line at the bottom shows `getUserId()`, or `anonymous`.
4. **Errors.** _Throw an error_ throws one nothing catches, which Rybbit's error capture reports. _Report a caught error_ calls `rybbit.error(error, { feature: 'checkout' })`.
5. **Feature flag.** The page asks `rybbit.onReady((r) => r.flag('new_banner', false))` and shows a banner while the flag is on.

The page is English, in the design system's terminal window, with the tab bar, the status line and the rose-pine theme.

## How it works

`app/composables/useRybbit.ts` is the only file that talks to Rybbit.

- [`@nuxt/scripts`](https://scripts.nuxt.com/scripts/analytics/rybbit-analytics) loads Rybbit's script from `<host>/api/script.js` once Nuxt is ready, and wraps `pageview`, `event`, `identify` and `clearUserId`. A call made before the script has loaded waits for it.
- The wrapper lacks `identify` with traits, `setTraits`, `error`, `flag` and `onReady`, so the composable calls them on `window.rybbit` once Rybbit is ready: when the script has loaded and Rybbit has fetched its settings, which is when `getUserId()` and `flag()` start to answer. Each call says which wrapper is missing.
- The host and the site ID are `runtimeConfig.public.rybbit`, set from `NUXT_PUBLIC_RYBBIT_HOST` and `NUXT_PUBLIC_RYBBIT_SITE_ID`. `nuxt.config.ts` reads them too, when the app starts or builds, to tell `@nuxt/scripts` where Rybbit's script is, so after you change either, restart `pnpm dev`, or run `pnpm build` again for a built app. With no site ID the page shows a callout and loads no script.
- Rybbit serves `script.js` without CORS headers, so the script tag has no `crossorigin` attribute (`scriptInput: { crossorigin: false }`), and the script is loaded from the Rybbit host rather than bundled into the build.

## Run it locally

You need [Docker](https://docs.docker.com/get-docker/), Node.js (22.18 or later on 22, or 24.12 or later) and [pnpm](https://pnpm.io/installation). Rybbit's images are about 4.5 GB and it takes about 1 GB of memory.

1. Copy `.env.example` to `.env` and set `BETTER_AUTH_SECRET` to any long random string, such as the output of `openssl rand -hex 32`. `.env` stays out of git.
2. Start Rybbit, which `docker-compose.yml` pins to v2.10.0 with its databases, and wait until `docker compose ps` shows every service running:

   ```sh
   docker compose up -d
   ```

3. Open http://localhost:8080/signup and create an account.
4. Add a site. Rybbit refuses a plain `localhost`, so give it a domain with a dot, such as `rybbit-demo.localhost`. Copy the site ID the dashboard shows, and set it as `NUXT_PUBLIC_RYBBIT_SITE_ID` in `.env`.
5. In the site's settings, turn on error capture, button clicks, forms and session replay.
6. Under Feature flags, create a flag with the key `new_banner` and turn it on.
7. Install the dependencies and start the app, then open http://localhost:3000:

   ```sh
   pnpm install
   pnpm dev
   ```

8. Press the buttons, and open the Rybbit dashboard (the last tab) to see what they sent.

`docker compose down` stops Rybbit and keeps its data. `docker compose down -v` deletes the data too.

## Using Rybbit Cloud instead

Rybbit Cloud has no free tier for new sites: it has a 7-day trial, then costs from $13 a month. To use it, skip `docker-compose.yml` and steps 1 to 4 above. Sign up at [app.rybbit.io](https://app.rybbit.io), add a site, then set these in `.env`:

```sh
NUXT_PUBLIC_RYBBIT_HOST=https://app.rybbit.io
NUXT_PUBLIC_RYBBIT_SITE_ID=<the site ID>
```

Steps 5 to 8 stay the same.

## Notes

- An ad blocker can block Rybbit's script. Turn it off for `localhost` when the dashboard shows nothing.
- Use Chrome for the dashboard. Rybbit's own dashboard is tested there.
- The demo does not track on the server, ask for consent, proxy the script through your own domain or deploy anywhere.

## Working on it

| Command             | What it does                                            |
| ------------------- | ------------------------------------------------------- |
| `pnpm dev`          | Starts the app on a local server                        |
| `pnpm build`        | Builds the app into `.output/`                          |
| `pnpm preview`      | Serves the build                                        |
| `pnpm lint`         | Checks the code and the stylesheets, fixing what it can |
| `pnpm type-check`   | Type-checks everything                                  |
| `pnpm format`       | Formats everything                                      |
| `pnpm format:check` | Checks the formatting                                   |

## License

[MIT](./LICENSE)
