-- NEOGEN announcements — what the panel's "Anuncios" section publishes in the
-- storefront, and the pictures that go with it (`src/domain/announcement`).
--
-- Idempotent like 001–003, so `npm run db:migrate` can run on every deploy.
-- Until it has run, the storefront shows no announcement and the panel says
-- the database still needs this step; orders and payments do not read it.
--
-- PICTURES LIVE HERE, not on the server's disk (which a deploy erases) and not
-- in a storage service (which would be a new account and a new bill). Each one
-- is already reduced to a few WebP sizes of roughly 50–400 KB before it is
-- stored, and a picture no announcement uses is deleted.
--
-- No personal data: the only name is the operator who last saved.
create table if not exists neogen_announcement_images (
  id          text        primary key,
  width       integer     not null check (width > 0),
  height      integer     not null check (height > 0),
  -- The colour the picture melts into under the words; never typed by anybody.
  tone        text        not null check (tone ~ '^#[0-9a-f]{6}$'),
  created_at  timestamptz not null
);

create table if not exists neogen_announcement_image_files (
  image_id  text     not null references neogen_announcement_images (id) on delete cascade,
  width     integer  not null check (width > 0),
  webp      bytea    not null,
  primary key (image_id, width)
);

-- `state` is what a person decided. "Scheduled", "active" and "finished" are
-- never stored: they follow from the dates and the clock.
create table if not exists neogen_announcements (
  id            text        primary key,
  name          text        not null,
  state         text        not null check (state in ('draft', 'published', 'disabled')),
  content       jsonb       not null,
  image_id      text        references neogen_announcement_images (id),
  starts_at     timestamptz,
  ends_at       timestamptz,
  published_at  timestamptz,
  edition       integer     not null default 1,
  version       integer     not null default 1,
  created_at    timestamptz not null,
  updated_at    timestamptz not null,
  updated_by    text        not null,
  check (state <> 'published' or (starts_at is not null and published_at is not null))
);
create index if not exists neogen_announcements_state_idx
  on neogen_announcements (state, starts_at);
