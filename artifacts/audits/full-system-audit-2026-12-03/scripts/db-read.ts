import { and, eq, ne } from 'drizzle-orm';
import { getDb } from '@/db';
import { users, patients, appointments, therapyProgressRecords, patientDocuments } from '@/db/schema';
async function main() {
  const db = getDb();
  const [u] = await db.select({ id: users.id }).from(users).where(eq(users.email, 'patient@dummy.hafta.test')).limit(1);
  if (!u) throw new Error('dummy patient user not found');
  const [p] = await db.select({ id: patients.id }).from(patients).where(eq(patients.userId, u.id)).limit(1);
  if (!p) throw new Error('patient row not found');
  const appts = await db.select({ id: appointments.id, therapistId: appointments.therapistId, date: appointments.scheduledDate }).from(appointments).where(eq(appointments.patientId, p.id)).limit(5);
  const progress = await db.select({ id: therapyProgressRecords.id, visible: therapyProgressRecords.patientVisible }).from(therapyProgressRecords).where(eq(therapyProgressRecords.patientId, p.id)).limit(5);
  const docs = await db.select({ id: patientDocuments.id, visible: patientDocuments.patientVisible }).from(patientDocuments).where(eq(patientDocuments.patientId, p.id)).limit(5);
  const [foreignDoc] = await db.select({ id: patientDocuments.id, patientId: patientDocuments.patientId }).from(patientDocuments).where(ne(patientDocuments.patientId, p.id)).limit(1);
  const [foreignProgress] = await db.select({ id: therapyProgressRecords.id, patientId: therapyProgressRecords.patientId }).from(therapyProgressRecords).where(ne(therapyProgressRecords.patientId, p.id)).limit(1);
  console.log(JSON.stringify({ patientUserId: u.id, patientId: p.id, appointments: appts, progress, docs, foreignDoc: foreignDoc ?? null, foreignProgress: foreignProgress ?? null }, null, 2));
}
main().catch((e)=>{console.error(e);process.exit(1)});
