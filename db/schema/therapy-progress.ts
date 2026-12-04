import { sql } from 'drizzle-orm';
import { index, integer, pgEnum, pgTable, text, timestamp, uniqueIndex, uuid, type AnyPgColumn } from 'drizzle-orm/pg-core';
import { patients } from './patients';
import { appointments } from './appointments';
import { users } from './auth';

export const therapyProgressStatusEnum = pgEnum('therapy_progress_status', ['DRAFT', 'FINALIZED']);

export const therapyProgressRecords = pgTable(
  'therapy_progress_records',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    patientId: uuid('patient_id')
      .notNull()
      .references(() => patients.id, { onDelete: 'restrict' }),
    therapistId: uuid('therapist_id').references(() => users.id, { onDelete: 'set null' }),
    appointmentId: uuid('appointment_id').references(() => appointments.id, { onDelete: 'set null' }),
    recordedAt: timestamp('recorded_at', { withTimezone: true }).defaultNow().notNull(),
    painScore: integer('pain_score').notNull(),
    rangeOfMotionScore: integer('range_of_motion_score').notNull(),
    strengthScore: integer('strength_score').notNull(),
    functionScore: integer('function_score').notNull(),
    anamnesis: text('anamnesis'),
    physicalExamination: text('physical_examination'),
    medicalHistory: text('medical_history'),
    diagnosis: text('diagnosis'),
    treatment: text('treatment'),
    evaluation: text('evaluation'),
    followUpPlan: text('follow_up_plan'),
    summary: text('summary'),
    status: therapyProgressStatusEnum('status').default('DRAFT').notNull(),
    patientVisible: integer('patient_visible').default(0).notNull(),
    finalizedAt: timestamp('finalized_at', { withTimezone: true }),
    finalizedBy: uuid('finalized_by').references(() => users.id, { onDelete: 'set null' }),
    // Amendment/versioning: a correction creates a new revision instead of
    // mutating a finalized record. The superseded original stays immutable.
    amendedFromId: uuid('amended_from_id').references((): AnyPgColumn => therapyProgressRecords.id, {
      onDelete: 'restrict',
    }),
    revisionNumber: integer('revision_number').default(1).notNull(),
    amendmentReason: text('amendment_reason'),
    supersededAt: timestamp('superseded_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('therapy_progress_records_patient_recorded_at_idx').on(table.patientId, table.recordedAt),
    index('therapy_progress_records_therapist_idx').on(table.therapistId),
    index('therapy_progress_records_appointment_idx').on(table.appointmentId),
    index('therapy_progress_records_amended_from_idx').on(table.amendedFromId),
    uniqueIndex('therapy_progress_one_active_amendment_idx')
      .on(table.amendedFromId)
      .where(sql`${table.amendedFromId} is not null and ${table.supersededAt} is null`),
  ],
);
