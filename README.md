# Airbnb guest sign-in

A small Vite and TypeScript app for guests with email and password accounts provisioned in this application's Supabase project. For development, use dummy guests with test passwords unique to this app.

## Run locally

Use Node.js 22.12 or newer.

```sh
npm ci
cp .env.example .env.local
npm run dev
```

The app reports that authentication is unavailable until you replace the placeholders. Restart Vite after editing `.env.local`.

## Configure Supabase when ready to test authentication

1. In a Supabase project designated for testing, enable the Email provider in Authentication settings. Disable public sign-ups if the project is dedicated to pre-provisioned guests.
2. Copy the project URL to `VITE_SUPABASE_URL` and the publishable key to `VITE_SUPABASE_PUBLISHABLE_KEY` in `.env.local`. Vite exposes these variables to the browser. Keep secret and service-role keys out of client configuration.
3. In **Authentication → Users**, choose **Add user → Create new user**. Enter a dummy email such as `guest@example.com` and a unique test password. Confirm the user's email using the dashboard option so the account can sign in immediately.
4. Sign in with that dummy account. Refresh the page to check that the session is restored, then sign out and refresh again to check that the form returns. Try an incorrect password to verify error handling.

Supabase stores the browser session and refreshes it automatically. Sign-out ends the session on the current browser.

## Checks

```sh
npm run typecheck
npm run build
```
