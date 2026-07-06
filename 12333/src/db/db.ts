import Dexie, { Table } from 'dexie';

export interface Teacher {
  id?: number;
  name: string;
  phone?: string;
}

export interface Group {
  id?: number;
  name: string;
  teacherName: string;
}

export interface Student {
  id?: number;
  name: string;
  phone: string;
  ageGrade: string;
  groupId: number;
}

export interface DailyRecord {
  id?: number;
  studentId: number;
  groupId: number;
  date: string; // Format: YYYY-MM-DD
  attendance: number; // 1 or 0
  behavior: number; // 1 or 0
  lessonAttendance: number; // 1 or 0
  memorizedText?: string;
  pagesCount: number; 
  evaluation: string; 
  recitationPoints: number;
  question: number; // 1 or 0
  challenge: number; // 1 or 0
  notes: string;
  teacherName: string;
}

export interface AuditLog {
  id?: number;
  timestamp: string;
  action: string;
  details: string;
}

export class InstituteDB extends Dexie {
  groups!: Table<Group>;
  students!: Table<Student>;
  records!: Table<DailyRecord>;
  audit_logs!: Table<AuditLog>;
  teachers!: Table<Teacher>;

  constructor() {
    super('InstituteDB');
    this.version(3).stores({
      groups: '++id, name',
      students: '++id, name, groupId',
      records: '++id, studentId, groupId, date, [studentId+date], [groupId+date]',
      audit_logs: '++id, timestamp',
      teachers: '++id, name'
    });
  }
}

export const db = new InstituteDB();

export async function logAction(action: string, details: string) {
  await db.audit_logs.add({
    timestamp: new Date().toISOString(),
    action,
    details
  });
}

// Helper functions for scoring
export function calculateRecordPoints(record: Partial<DailyRecord>): number {
  return (
    (record.attendance ? 1 : 0) +
    (record.behavior ? 1 : 0) +
    (record.lessonAttendance ? 1 : 0) +
    (record.recitationPoints || 0) +
    (record.question ? 1 : 0) +
    (record.challenge ? 1 : 0)
  );
}

