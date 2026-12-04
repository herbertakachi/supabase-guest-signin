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

1. In **Authentication → Users**, create or reuse one confirmed user per guest email. Use Supabase Auth's dashboard or its Admin API. Set a unique test password for any dummy account you need to sign in with. The import resolves users by email and stops if any expected account is missing or ambiguous.
2. For a project where the three destination tables have yet to be created, run [the schema migration](supabase/migrations/20261204190000_guest_data.sql) using the Supabase SQL Editor or your migration workflow. If the tables already exist, compare their columns, constraints and policies to the migration before applying anything. The migration will refuse to create a table that already exists.
3. From the repository root, generate the import with Python 3. On Windows, use `py -3` if `python` is unavailable.

   ```sh
   python scripts/generate_guest_import.py guest-import.generated.sql
   ```

4. Open the generated SQL in the Supabase SQL Editor and run it as an administrator. It validates the Auth email mapping, writes the three tables in a single transaction, and returns dataset row counts. It updates rows with the same IDs on reruns. The generated file is ignored by Git.

The importer stores each exact `listing_description` on its booking. This preserves the different description variants for 34 listings while keeping one listing row per ID. Refund messages are also preserved verbatim. CSV text is parsed and encoded into SQL as data.

### Ownership and access

The trusted source for booking ownership is **`guest_user_email` in the bookings CSV**. The importer resolves it to a Supabase Auth UUID and stores it in `bookings.owner_user_id`. The database authorizes access when that UUID matches the signed-in guest's `auth.uid()`.

Refund ownership comes from **`requester_email`**, resolved independently into `refund_requests.requester_user_id`. The refund CSV's `booking_id` is stored as `claimed_booking_id` and grants no access. For example, `RR-5001` belongs to `guest07@example.com` and claims `BKG-10012`. That booking belongs to `guest12@example.com`. Guest 07 can read their refund request, while guest 12 can read the booking.

For support actions that require booking ownership, check the booking's `owner_user_id` against the authenticated guest's UUID before returning booking details or acting on the booking. The migration enables row-level security on all three tables and limits guest reads to their bookings, their refund requests, and listings they have booked.

## Checks

```sh
npm run typecheck
npm run build
```
