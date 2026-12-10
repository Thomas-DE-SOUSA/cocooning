-- Decision 0081: the outbox relay reads outing_event from this migration on. The events written before it are history,
-- not news: marked published so that no rule added later rings the phones for every date of the past.
-- Written by hand: Prisma does not model data changes.
UPDATE "outing_event" SET "published" = true, "published_at" = (now() AT TIME ZONE 'UTC') WHERE "published" = false;
