-- NEOGEN store notices — what the panel's "Notificaciones" decided for the
-- small notices in the storefront (`src/domain/notices`).
--
-- Idempotent like 001–004, so `npm run db:migrate` can run on every deploy.
-- Until it has run, the storefront shows no notice and the panel says the
-- database still needs this step; orders and payments do not read it.
--
-- One row: which notices are on, their minimums, their place and their times.
-- No figure is kept here. What a notice says about orders is counted from the
-- paid orders themselves, and a simulated number has no column to live in.
create table if not exists neogen_store_notices (
  id          text        primary key check (id = 'store'),
  settings    jsonb       not null,
  version     integer     not null default 1,
  updated_at  timestamptz not null,
  updated_by  text        not null
);
