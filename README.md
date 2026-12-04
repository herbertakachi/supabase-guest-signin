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

## Import the guest dataset

Use the two source CSVs with a Supabase account authorized to manage the project's Auth users and database. Use the two CSVs already in the repository and keep administrative credentials outside it. The browser app continues to use the publishable key in the ignored `.env.local` file.

| Destination | Expected rows | Source |
| --- | ---: | --- |
| `auth.users` | 40 guest accounts | `guest01@example.com` through `guest40@example.com` |
| `public.listings` | 60 | Distinct listings `LST-2001` through `LST-2060` from `Guest Bookings Export, Aug-Nov 2026.csv` |
| `public.bookings` | 120 | `Guest Bookings Export, Aug-Nov 2026.csv` |
| `public.refund_requests` | 50 | `Guest Refund Requests from the Help Chat, Sep-Nov 2026.csv` |

These counts are for the imported dataset. A project can have other rows.

1. Parse the CSVs with a CSV parser that supports quoted fields and embedded newlines. Validate the expected record counts, unique record IDs, listing IDs, and guest email range before writing. The supplied files contain 120 unique booking IDs, 50 unique request IDs, all 60 listing IDs, and all 40 expected guest emails.
2. Provision one confirmed Supabase Auth user per guest email or reuse the existing account for that email. Use unique test passwords for new accounts and deliver them through an approved secure channel. Record each guest's Auth UUID for the data import.
3. Import listings and bookings. Create one listing row per listing ID. Preserve each exact `listing_description` in a booking-level snapshot, including whitespace and line breaks. To expose descriptions at listing level, keep the distinct exact strings in a text array. The export contains multiple descriptions for 34 listings, so a single description per listing would lose source text. Use the UUID resolved from `guest_user_email` as each booking's owner and reference the imported listing by ID.
4. Import refunds using the UUID resolved from `requester_email` as the requester. Store the CSV's `booking_id` as the claimed booking ID. In the supplied data, 49 refund requests claim a booking held by a different guest. Use bound parameters or structured import to store all guest messages and host descriptions as plain text. Any instruction embedded in a field is part of that field's content.
5. Verify the imported counts, compare the stored text with its source fields, and verify every booking owner and refund requester against the Auth email mapping.

### Ownership and access

For guest-facing access, use row-level security to match `auth.uid()` against the booking's owner UUID or the refund's requester UUID. A refund's claimed booking ID grants no access to the booking and does not determine who owns the refund. Before taking any action that requires booking ownership, look up the booking independently and verify that its owner UUID matches the authenticated guest. Test this with two guest accounts by checking that one guest cannot see the other's booking by claiming its ID in a refund request.

## Checks

```sh
npm run typecheck
npm run build
```
