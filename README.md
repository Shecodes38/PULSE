# PULSE

PULSE is a responsive React web app that can be installed as a Progressive Web
App (PWA) on Android and desktop. It uses Supabase for sign-in and shared data.

## Run locally

```sh
npm install
npm run dev
```

Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in a local `.env` file to
connect to Supabase. Do not put a Supabase service-role key in the client app.

## Publish on Cloudflare Pages

Cloudflare Pages is a good fit for this static Vite PWA; no native Android
package or extra hosting configuration is required.

1. Import the Git repository into Cloudflare Pages. Set the project root to the
   directory containing this `package.json`, the build command to `npm run
   build`, and the build output directory to `dist`.
2. In the Pages project's build environment variables, set
   `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`, then deploy. These are
   client-side settings; never use a Supabase service-role key here.
3. Configure Supabase authentication to allow the deployed site URL, and ensure
   the user's profile is active.
4. Share the deployed HTTPS URL with the user. They sign in with their own
   authorized PULSE account; Android and desktop connect to the same Supabase
   data.
5. On Android, open the URL in Chrome and choose **Install app** (or **Add to
   Home screen**) from the browser menu. On desktop, open it in Chrome or Edge
   and use the install icon in the address bar or **Install PULSE** from the
   browser menu.

The app shell is cached for faster repeat loading, but signing in and accessing
live PULSE data require an internet connection.
