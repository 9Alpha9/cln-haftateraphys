-- Prevent overlapping active appointments for the same therapist at the DB layer.
-- Active statuses match application ACTIVE_APPOINTMENT_STATUSES.
-- start_time is stored as text ('HH:MM'), so the range is computed from minutes
-- since midnight (split_part/cast are immutable, unlike text::time).
CREATE EXTENSION IF NOT EXISTS btree_gist;--> statement-breakpoint

ALTER TABLE "appointments"
ADD CONSTRAINT "appointments_no_overlap_per_therapist"
EXCLUDE USING gist (
  "therapist_id" WITH =,
  "scheduled_date" WITH =,
  int4range(
    (split_part("start_time", ':', 1)::int * 60 + split_part("start_time", ':', 2)::int),
    ((split_part("start_time", ':', 1)::int * 60 + split_part("start_time", ':', 2)::int) + "duration_minutes")
  ) WITH &&
)
WHERE ("status" IN ('SCHEDULED', 'CONFIRMED'));
