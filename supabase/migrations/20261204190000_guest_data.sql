create table public.listings (
  listing_id text primary key,
  listing_title text not null,
  host_name text not null
);

create table public.bookings (
  booking_id text primary key,
  owner_user_id uuid not null references auth.users (id),
  guest_user_email text not null,
  guest_name text not null,
  listing_id text not null references public.listings (listing_id),
  listing_description text not null,
  booked_at text not null,
  check_in date not null,
  check_out date not null,
  nights integer not null,
  total_paid numeric not null,
  cancellation_policy text not null,
  booking_status text not null,
  amount_already_refunded numeric not null
);

create table public.refund_requests (
  request_id text primary key,
  requester_user_id uuid not null references auth.users (id),
  requester_email text not null,
  claimed_booking_id text not null,
  submitted_at text not null,
  request_reason text not null,
  requested_amount numeric not null,
  message_text text not null,
  channel text not null
);

create index bookings_owner_user_id_idx on public.bookings (owner_user_id);
create index refund_requests_requester_user_id_idx on public.refund_requests (requester_user_id);

alter table public.listings enable row level security;
alter table public.bookings enable row level security;
alter table public.refund_requests enable row level security;

revoke all on public.listings, public.bookings, public.refund_requests from anon, authenticated;
grant select on public.listings, public.bookings, public.refund_requests to authenticated;

create policy bookings_read_own on public.bookings for select to authenticated
using (owner_user_id = (select auth.uid()));

create policy refund_requests_read_own on public.refund_requests for select to authenticated
using (requester_user_id = (select auth.uid()));

create policy listings_read_booked on public.listings for select to authenticated
using (exists (
  select 1 from public.bookings
  where bookings.listing_id = listings.listing_id
    and bookings.owner_user_id = (select auth.uid())
));

comment on column public.bookings.owner_user_id is
  'Authenticated owner resolved from the bookings CSV guest_user_email.';
comment on column public.refund_requests.claimed_booking_id is
  'Booking ID supplied with the refund request. Grants no access and provides no proof of ownership.';
