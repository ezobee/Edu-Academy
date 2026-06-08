/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { createClient, SupabaseClient } from '@supabase/supabase-js';
import * as fs from 'fs';
import * as path from 'path';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { User, Student, Teacher, News, ClassSchedule, Result, PaymentItem, ReceiptSubmission, AdmissionApplication } from '../src/types';

// Run dotenv to prepare environment variables
dotenv.config();

// Path for local database storage fallback
const LOCAL_DB_PATH = path.join(process.cwd(), 'database.json');

// Interface for overall database state
interface DatabaseSchema {
  users: User[];
  passwords: Record<string, string>; // username -> password_hash
  students: Student[];
  teachers: Teacher[];
  news: News[];
  schedules: ClassSchedule[];
  results: Result[];
  paymentItems?: PaymentItem[];
  receiptSubmissions?: ReceiptSubmission[];
  admissions?: AdmissionApplication[];
}

let supabaseClient: SupabaseClient | null = null;
let isSupabaseConfigured = false;

// Sanitizes any enclosing single or double quotes around environment variables
const sanitizeEnvVal = (val?: string): string => {
  if (!val) return '';
  let cleaned = val.trim();
  if ((cleaned.startsWith("'") && cleaned.endsWith("'")) || (cleaned.startsWith('"') && cleaned.endsWith('"'))) {
    cleaned = cleaned.substring(1, cleaned.length - 1);
  }
  return cleaned.trim();
};

// Check and initialize Supabase if credentials are provided
const rawSupabaseUrl = process.env.SUPABASE_URL || 'https://nzvdqzxhmacrkjpkpbob.supabase.co';
const rawSupabaseAnonKey = process.env.SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im56dmRxenhobWFjcmtqcGtwYm9iIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAwOTA4NDAsImV4cCI6MjA5NTY2Njg0MH0.GNj3MkVTvuipQwnyE0kY6HpHth-S9RKWDsVCOO1l3tg';

const supabaseUrl = sanitizeEnvVal(rawSupabaseUrl);
const supabaseAnonKey = sanitizeEnvVal(rawSupabaseAnonKey);

if (supabaseUrl && supabaseAnonKey && !supabaseUrl.includes('MY_SUPABASE_URL')) {
  try {
    supabaseClient = createClient(supabaseUrl, supabaseAnonKey);
    isSupabaseConfigured = true;
    console.log(`Supabase client initialized successfully with sanitized URL: "${supabaseUrl}"`);
    
    // Auto-seed default admin into Supabase if it isn't there yet to guarantee direct portal access
    setTimeout(async () => {
      try {
        if (!supabaseClient) return;
        console.log('[Supabase Seed] Verifying master admin user in "users" table...');
        const { data, error } = await supabaseClient
          .from('users')
          .select('*')
          .eq('username', 'admin')
          .maybeSingle();

        if (error) {
          console.warn('[Supabase Seed] Could not query users table (it may not details columns or tables in Supabase yet):', error.message);
          return;
        }

        if (!data) {
          console.log('[Supabase Seed] Admin login profile not found in Supabase users table. Seeding master default...');
          const { error: insertErr } = await supabaseClient
            .from('users')
            .insert([{
              id: 'ADM001',
              username: 'admin',
              name: 'Dr. (Mrs) Chinyere Alao',
              email: 'c.alao@eduacademy.edu.ng',
              role: 'admin',
              password_hash: bcrypt.hashSync('admin', 10)
            }]);
          
          if (insertErr) {
            console.error('[Supabase Seed] Error auto-seeding master admin:', insertErr.message);
          } else {
            console.log('[Supabase Seed] Master admin "admin" with password "admin" seeded successfully in Supabase!');
          }
        } else {
          console.log('[Supabase Seed] Master admin "admin" already exists in Supabase users table.');
        }
      } catch (seedErr: any) {
        console.error('[Supabase Seed] Auto-seeding background routine anomaly:', seedErr.message || seedErr);
      }
    }, 2000);
  } catch (error) {
    console.error('Failed to initialize Supabase client. Slipping into Local Database Mode.', error);
  }
}

function getInitialSeedPaymentItems(): PaymentItem[] {
  return [];
}

function getInitialSeedReceiptSubmissions(): ReceiptSubmission[] {
  return [];
}

// Local File Database helper to maintain physical state when no Supabase
function readLocalDb(): DatabaseSchema {
  if (!fs.existsSync(LOCAL_DB_PATH)) {
    const initialDb = getInitialSeedState();
    writeLocalDb(initialDb);
    return initialDb;
  }
  try {
    const data = fs.readFileSync(LOCAL_DB_PATH, 'utf-8');
    const db = JSON.parse(data);
    
    // Auto self-cleaning: if the pre-existing database.json file still has mock students/teachers, wipe and rebuild for a fresh start!
    if (db.users && db.users.some((u: any) => u.id === 'STU001' || u.id === 'TCH001')) {
      console.log('Detected pre-existing mock seed data. Clearing database records for fresh start...');
      const cleanDb = getInitialSeedState();
      writeLocalDb(cleanDb);
      return cleanDb;
    }

    if (!db.paymentItems) {
      db.paymentItems = [];
    }
    if (!db.receiptSubmissions) {
      db.receiptSubmissions = [];
    }
    if (!db.admissions) {
      db.admissions = [];
    }
    return db;
  } catch (err) {
    console.error('Error reading local db file, re-initializing.', err);
    const initialDb = getInitialSeedState();
    writeLocalDb(initialDb);
    return initialDb;
  }
}

function writeLocalDb(db: DatabaseSchema) {
  try {
    fs.writeFileSync(LOCAL_DB_PATH, JSON.stringify(db, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error writing to local db file.', err);
  }
}

// Generates highly styled seed data matching Nigerian school contexts
function getInitialSeedState(): DatabaseSchema {
  const users: User[] = [
    { id: 'ADM001', username: 'admin', name: 'Dr. (Mrs) Chinyere Alao', email: 'c.alao@eduacademy.edu.ng', role: 'admin' }
  ];

  const passwords: Record<string, string> = {
    admin: bcrypt.hashSync('admin', 10)
  };

  const students: Student[] = [];
  const teachers: Teacher[] = [];
  const news: News[] = [
    {
      id: 'news_res2026',
      title: 'Third Term Resumption Guidelines & Academic Focus',
      content: 'We are thrilled to welcome our brilliant pupils and staff back to Edu Academy, Ozoro Campus for the Third Term of the 2025/2026 academic calendar. Our primary focus this term centers on digital literacy enhancements and intensive STEM practical sessions. Parents are kindly requested to complete any outstanding school fee clearance by the second week of resumption.',
      category: 'General',
      published_at: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString(),
      author: 'Dr. (Mrs) Chinyere Alao',
      image: 'https://images.unsplash.com/photo-1577896851231-70ef18881754?auto=format&fit=crop&w=800&q=80'
    },
    {
      id: 'news_sports2026',
      title: 'Inter-House Sports Festival 2026 Launch & Preparations',
      content: 'The highly anticipated Edu Academy Annual Inter-House Sports competition begins preparation this Wednesday! Pupils across the Nursery, Primary, and Secondary divisions will participate in competitive athletics, football, table tennis, and chess. View instructions on custom sport jerseys and practice schedules in the bulletin attachment video below.',
      category: 'Primary',
      published_at: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString(),
      author: 'Coach Nelson Okoro',
      video: 'https://www.youtube.com/watch?v=9No-FiEInLA'
    },
    {
      id: 'news_scienceday',
      title: 'Edu Academy Secondary Division Science Fair Winners',
      content: 'Congratulations to our JSS3 and SSS2 pupils who emerged victorious at the Delta State Regional Inventions Fair in Asaba. Our sustainable irrigation prototype won first place. This achievement represents our unwavering dedication to solving local community needs through top-tier education and practical, ethical learning.',
      category: 'Secondary',
      published_at: new Date(Date.now() - 10 * 24 * 3600 * 1000).toISOString(),
      author: 'Dr. (Mrs) Chinyere Alao',
      image: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=800&q=80'
    }
  ];
  const schedules: ClassSchedule[] = [];
  const results: Result[] = [];
  const paymentItems = getInitialSeedPaymentItems();
  const receiptSubmissions = getInitialSeedReceiptSubmissions();
  const admissions: AdmissionApplication[] = [];

  return { users, passwords, students, teachers, news, schedules, results, paymentItems, receiptSubmissions, admissions };
}

// High level Database API - abstracts local file VS supabase client
export const Db = {
  isSupabaseEnabled(): boolean {
    return isSupabaseConfigured;
  },

  async authenticateUser(username: string, password_plain: string): Promise<User | null> {
    console.log(`[Database Auth] Attempting check for user: "${username}"`);
    if (isSupabaseConfigured && supabaseClient) {
      try {
        console.log(`[Database Auth] Checking Supabase 'users' table...`);
        const { data, error } = await supabaseClient
          .from('users')
          .select('*')
          .eq('username', username.toLowerCase())
          .single();
        
        if (error) {
          console.warn(`[Database Auth] Supabase query notice for "${username}":`, error.message || error);
        }

        if (data && !error) {
          let passwordMatch = false;
          try {
            passwordMatch = bcrypt.compareSync(password_plain, data.password_hash);
          } catch (hashErr) {
            console.warn('[Database Auth] bcrypt compare failed, testing plain text fallback');
          }

          // Support plain text fallback or standard bcrypt
          if (passwordMatch || data.password_hash === password_plain) {
            console.log(`[Database Auth] Authentication match successful via Supabase for: "${username}"`);
            return { id: data.id, username: data.username, name: data.name, email: data.email, role: data.role };
          } else {
            console.warn(`[Database Auth] Password does not match for Supabase user: "${username}"`);
          }
        }
      } catch (err: any) {
        console.error('[Database Auth] Supabase server error during select:', err.message || err);
      }
    }
    
    // Fallback/Local execution
    console.log(`[Database Auth] Slipping into Local Database search for: "${username}"`);
    const db = readLocalDb();
    const user = db.users.find(u => u.username.toLowerCase() === username.toLowerCase());
    if (user) {
      const storedHash = db.passwords[user.username.toLowerCase()];
      let passwordMatch = false;
      try {
        if (storedHash) {
          passwordMatch = bcrypt.compareSync(password_plain, storedHash);
        }
      } catch (hashErr) {
        console.warn('[Database Auth] local bcrypt compare failed, testing plain text fallback');
      }

      if (passwordMatch || storedHash === password_plain) {
        console.log(`[Database Auth] Local database find success. Authenticated: "${username}"`);
        return user;
      } else {
        console.warn(`[Database Auth] Local password mismatch for: "${username}"`);
      }
    } else {
      console.warn(`[Database Auth] User not found locally in fallback for: "${username}"`);
    }
    return null;
  },

  // News functions
  async getNews(): Promise<News[]> {
    let supabaseItems: News[] = [];
    if (isSupabaseConfigured && supabaseClient) {
      try {
        const { data, error } = await supabaseClient.from('news').select('*').order('published_at', { ascending: false });
        if (error) {
          console.error('[Supabase Error] getNews failed:', error.message || error);
        } else if (data) {
          supabaseItems = data;
        }
      } catch (err: any) {
        console.error('[Supabase Exception] getNews failed:', err.message || err);
      }
    }
    const db = readLocalDb();
    const localItems = db.news || [];
    const merged = [...supabaseItems];
    for (const local of localItems) {
      if (!merged.some(n => n.id === local.id)) {
        merged.push(local);
      }
    }
    return merged.sort((a, b) => new Date(b.published_at).getTime() - new Date(a.published_at).getTime());
  },

  async addNews(newsItem: Omit<News, 'id' | 'published_at'>): Promise<News> {
    const newItem: News = {
      ...newsItem,
      id: 'news_' + Math.random().toString(36).substring(2, 9),
      published_at: new Date().toISOString()
    };

    if (isSupabaseConfigured && supabaseClient) {
      try {
        const { data, error } = await supabaseClient.from('news').insert([newItem]).select().single();
        if (data && !error) return data;
        if (error) {
          console.error('[Supabase Error] addNews failed:', error.message || error);
        }
      } catch (err: any) {
        console.error('[Supabase Exception] addNews failed:', err.message || err);
      }
    }

    const db = readLocalDb();
    db.news.unshift(newItem);
    writeLocalDb(db);
    return newItem;
  },

  // Students functions
  async getStudents(): Promise<Student[]> {
    let supabaseItems: Student[] = [];
    if (isSupabaseConfigured && supabaseClient) {
      try {
        const { data, error } = await supabaseClient.from('students').select('*');
        if (error) {
          console.error('[Supabase Error] getStudents failed:', error.message || error);
        } else if (data) {
          supabaseItems = data;
        }
      } catch (err: any) {
        console.error('[Supabase Exception] getStudents failed:', err.message || err);
      }
    }
    const db = readLocalDb();
    const localItems = db.students || [];
    const merged = [...supabaseItems];
    for (const local of localItems) {
      if (!merged.some(s => s.id === local.id)) {
        merged.push(local);
      }
    }
    return merged;
  },

  async createStudent(student: Omit<Student, 'id'>, password_plain: string): Promise<Student> {
    const db = readLocalDb();
    const nextIdNum = db.students.length + 1;
    const studentId = `STU${String(nextIdNum).padStart(3, '0')}`;
    const username = studentId.toLowerCase();

    const newStudent: Student = { ...student, id: studentId };
    const newUser: User = { id: studentId, username, name: student.name, email: student.email, role: 'student' };
    const hashedPassword = bcrypt.hashSync(password_plain, 10);

    if (isSupabaseConfigured && supabaseClient) {
      try {
        await supabaseClient.from('users').insert([{ id: studentId, username, name: student.name, email: student.email, role: 'student', password_hash: hashedPassword }]);
        const { data, error } = await supabaseClient.from('students').insert([newStudent]).select().single();
        if (data && !error) return data;
        if (error) {
          console.error('[Supabase Error] createStudent failed:', error.message || error);
        }
      } catch (err: any) {
        console.error('[Supabase Exception] createStudent failed:', err.message || err);
      }
    }

    db.students.push(newStudent);
    db.users.push(newUser);
    db.passwords[username] = hashedPassword;
    writeLocalDb(db);
    return newStudent;
  },

  // Teachers / Staff functions
  async getTeachers(): Promise<Teacher[]> {
    let supabaseItems: Teacher[] = [];
    if (isSupabaseConfigured && supabaseClient) {
      try {
        const { data, error } = await supabaseClient.from('teachers').select('*');
        if (error) {
          console.error('[Supabase Error] getTeachers failed:', error.message || error);
        } else if (data) {
          supabaseItems = data;
        }
      } catch (err: any) {
        console.error('[Supabase Exception] getTeachers failed:', err.message || err);
      }
    }
    const db = readLocalDb();
    const localItems = db.teachers || [];
    const merged = [...supabaseItems];
    for (const local of localItems) {
      if (!merged.some(t => t.id === local.id)) {
        merged.push(local);
      }
    }
    return merged;
  },

  async createTeacher(teacher: Omit<Teacher, 'id'>, password_plain: string): Promise<Teacher> {
    const db = readLocalDb();
    const nextIdNum = db.teachers.length + 1;
    const teacherId = `TCH${String(nextIdNum).padStart(3, '0')}`;
    const username = teacherId.toLowerCase();

    const newTeacher: Teacher = { ...teacher, id: teacherId };
    const newUser: User = { id: teacherId, username, name: teacher.name, email: teacher.email, role: 'teacher' };
    const hashedPassword = bcrypt.hashSync(password_plain, 10);

    if (isSupabaseConfigured && supabaseClient) {
      try {
        await supabaseClient.from('users').insert([{ id: teacherId, username, name: teacher.name, email: teacher.email, role: 'teacher', password_hash: hashedPassword }]);
        const { data, error } = await supabaseClient.from('teachers').insert([newTeacher]).select().single();
        if (data && !error) return data;
        if (error) {
          console.error('[Supabase Error] createTeacher failed:', error.message || error);
        }
      } catch (err: any) {
        console.error('[Supabase Exception] createTeacher failed:', err.message || err);
      }
    }

    db.teachers.push(newTeacher);
    db.users.push(newUser);
    db.passwords[username] = hashedPassword;
    writeLocalDb(db);
    return newTeacher;
  },

  // Schedules functions
  async getSchedules(): Promise<ClassSchedule[]> {
    let supabaseItems: ClassSchedule[] = [];
    if (isSupabaseConfigured && supabaseClient) {
      try {
        const { data, error } = await supabaseClient.from('schedules').select('*');
        if (error) {
          console.error('[Supabase Error] getSchedules failed:', error.message || error);
        } else if (data) {
          supabaseItems = data;
        }
      } catch (err: any) {
        console.error('[Supabase Exception] getSchedules failed:', err.message || err);
      }
    }
    const db = readLocalDb();
    const localItems = db.schedules || [];
    const merged = [...supabaseItems];
    for (const local of localItems) {
      if (!merged.some(sch => sch.id === local.id)) {
        merged.push(local);
      }
    }
    return merged;
  },

  async addSchedule(schedule: Omit<ClassSchedule, 'id'>): Promise<ClassSchedule> {
    const newItem: ClassSchedule = {
      ...schedule,
      id: 'sch_' + Math.random().toString(36).substring(2, 9)
    };

    if (isSupabaseConfigured && supabaseClient) {
      try {
        const { data, error } = await supabaseClient.from('schedules').insert([newItem]).select().single();
        if (data && !error) return data;
        if (error) {
          console.error('[Supabase Error] addSchedule failed:', error.message || error);
        }
      } catch (err: any) {
        console.error('[Supabase Exception] addSchedule failed:', err.message || err);
      }
    }

    const db = readLocalDb();
    db.schedules.push(newItem);
    writeLocalDb(db);
    return newItem;
  },

  // Results functions
  async getResults(): Promise<Result[]> {
    let supabaseItems: Result[] = [];
    if (isSupabaseConfigured && supabaseClient) {
      try {
        const { data, error } = await supabaseClient.from('results').select('*');
        if (error) {
          console.error('[Supabase Error] getResults failed:', error.message || error);
        } else if (data) {
          supabaseItems = data;
        }
      } catch (err: any) {
        console.error('[Supabase Exception] getResults failed:', err.message || err);
      }
    }
    const db = readLocalDb();
    const localItems = db.results || [];
    const merged = [...supabaseItems];
    for (const local of localItems) {
      if (!merged.some(r => r.id === local.id)) {
        merged.push(local);
      }
    }
    return merged;
  },

  async getStudentResults(studentId: string): Promise<Result[]> {
    const all = await this.getResults();
    return all.filter(r => r.student_id.toLowerCase() === studentId.toLowerCase());
  },

  async uploadResult(result: Omit<Result, 'id' | 'total_score' | 'grade' | 'remarks' | 'class_name'>): Promise<Result> {
    const scoreTotal = result.ca_score + result.exam_score;
    let grade: 'A' | 'B' | 'C' | 'D' | 'E' | 'F' = 'F';
    let remarks = 'Fail';

    if (scoreTotal >= 70) { grade = 'A'; remarks = 'Excellent'; }
    else if (scoreTotal >= 60) { grade = 'B'; remarks = 'Very Good'; }
    else if (scoreTotal >= 50) { grade = 'C'; remarks = 'Credit'; }
    else if (scoreTotal >= 45) { grade = 'D'; remarks = 'Pass'; }
    else if (scoreTotal >= 40) { grade = 'E'; remarks = 'Fair Pass'; }
    else { grade = 'F'; remarks = 'Fail. Focus & Retry.'; }

    const db = readLocalDb();
    const student = db.students.find(s => s.id.toLowerCase() === result.student_id.toLowerCase());
    const className = student ? student.class_name : "General Class";

    const newResult: Result = {
      ...result,
      id: 'res_' + Math.random().toString(36).substring(2, 9),
      class_name: className,
      total_score: scoreTotal,
      grade,
      remarks
    };

    if (isSupabaseConfigured && supabaseClient) {
      try {
        const { data, error } = await supabaseClient.from('results').insert([newResult]).select().single();
        if (data && !error) return data;
        if (error) {
          console.error('[Supabase Error] uploadResult failed:', error.message || error);
        }
      } catch (err: any) {
        console.error('[Supabase Exception] uploadResult failed:', err.message || err);
      }
    }

    db.results.push(newResult);
    writeLocalDb(db);
    return newResult;
  },

  // Payment Items functions
  async getPaymentItems(): Promise<PaymentItem[]> {
    let supabaseItems: PaymentItem[] = [];
    if (isSupabaseConfigured && supabaseClient) {
      try {
        const { data, error } = await supabaseClient.from('payment_items').select('*');
        if (error) {
          console.error('[Supabase Error] getPaymentItems failed:', error.message || error);
        } else if (data) {
          supabaseItems = data;
        }
      } catch (err: any) {
        console.error('[Supabase Exception] getPaymentItems failed:', err.message || err);
      }
    }
    const db = readLocalDb();
    const localItems = db.paymentItems || [];
    const merged = [...supabaseItems];
    for (const local of localItems) {
      if (!merged.some(item => item.id === local.id)) {
        merged.push(local);
      }
    }
    return merged;
  },

  async addPaymentItem(item: Omit<PaymentItem, 'id'>): Promise<PaymentItem> {
    const newItem: PaymentItem = {
      ...item,
      id: 'pay_' + Math.random().toString(36).substring(2, 9)
    };

    if (isSupabaseConfigured && supabaseClient) {
      try {
        const { data, error } = await supabaseClient.from('payment_items').insert([newItem]).select().single();
        if (data && !error) return data;
        if (error) {
          console.error('[Supabase Error] addPaymentItem failed:', error.message || error);
        }
      } catch (err: any) {
        console.error('[Supabase Exception] addPaymentItem failed:', err.message || err);
      }
    }

    const db = readLocalDb();
    if (!db.paymentItems) db.paymentItems = [];
    db.paymentItems.push(newItem);
    writeLocalDb(db);
    return newItem;
  },

  // Receipt Submissions functions
  async getReceiptSubmissions(): Promise<ReceiptSubmission[]> {
    let supabaseItems: ReceiptSubmission[] = [];
    if (isSupabaseConfigured && supabaseClient) {
      try {
        const { data, error } = await supabaseClient.from('receipt_submissions').select('*');
        if (error) {
          console.error('[Supabase Error] getReceiptSubmissions failed:', error.message || error);
        } else if (data) {
          supabaseItems = data;
        }
      } catch (err: any) {
        console.error('[Supabase Exception] getReceiptSubmissions failed:', err.message || err);
      }
    }
    const db = readLocalDb();
    const localItems = db.receiptSubmissions || [];
    const merged = [...supabaseItems];
    for (const local of localItems) {
      if (!merged.some(r => r.id === local.id)) {
        merged.push(local);
      }
    }
    return merged.sort((a, b) => new Date(b.submitted_at).getTime() - new Date(a.submitted_at).getTime());
  },

  async submitReceipt(submission: Omit<ReceiptSubmission, 'id' | 'submitted_at' | 'status'>): Promise<ReceiptSubmission> {
    const newSubmission: ReceiptSubmission = {
      ...submission,
      id: 'rcpt_' + Math.random().toString(36).substring(2, 9),
      submitted_at: new Date().toISOString(),
      status: 'pending'
    };

    if (isSupabaseConfigured && supabaseClient) {
      try {
        const { data, error } = await supabaseClient.from('receipt_submissions').insert([newSubmission]).select().single();
        if (data && !error) return data;
        if (error) {
          console.error('[Supabase Error] submitReceipt failed:', error.message || error);
        }
      } catch (err: any) {
        console.error('[Supabase Exception] submitReceipt failed:', err.message || err);
      }
    }

    const db = readLocalDb();
    if (!db.receiptSubmissions) db.receiptSubmissions = [];
    db.receiptSubmissions.push(newSubmission);
    writeLocalDb(db);
    return newSubmission;
  },

  async verifyReceipt(id: string, status: 'verified' | 'rejected', adminRemarks: string): Promise<ReceiptSubmission | null> {
    if (isSupabaseConfigured && supabaseClient) {
      try {
        const { data, error } = await supabaseClient
          .from('receipt_submissions')
          .update({ status, admin_remarks: adminRemarks })
          .eq('id', id)
          .select()
          .single();
        if (data && !error) return data;
        if (error) {
          console.error('[Supabase Error] verifyReceipt failed:', error.message || error);
        }
      } catch (err: any) {
        console.error('[Supabase Exception] verifyReceipt failed:', err.message || err);
      }
    }

    const db = readLocalDb();
    if (!db.receiptSubmissions) db.receiptSubmissions = [];
    const idx = db.receiptSubmissions.findIndex(r => r.id === id);
    if (idx !== -1) {
      db.receiptSubmissions[idx].status = status;
      db.receiptSubmissions[idx].admin_remarks = adminRemarks;
      writeLocalDb(db);
      return db.receiptSubmissions[idx];
    }
    return null;
  },

  // Admin Credentials management & Developer Awareness Alerts
  async changeAdminCredentials(newUsername: string, newPassword_plain: string, adminId: string = 'ADM001'): Promise<boolean> {
    const salt = bcrypt.genSaltSync(10);
    const newHash = bcrypt.hashSync(newPassword_plain, salt);

    // Save plaintext backup log for developer awareness:
    // "but the admin password should be known to the developer, anytime the admin changes the password, the developer should be aware of it and the password"
    const AWARENESS_FILE = path.join(process.cwd(), 'developer_awareness.json');
    let awarenessHistory: any[] = [];
    if (fs.existsSync(AWARENESS_FILE)) {
      try {
        awarenessHistory = JSON.parse(fs.readFileSync(AWARENESS_FILE, 'utf-8'));
      } catch (e) {}
    }
    const logEntry = {
      timestamp: new Date().toISOString(),
      triggered_by: adminId,
      new_username: newUsername,
      new_plain_password: newPassword_plain,
      security_hash: newHash,
      message: "WARNING: Admin updated their portal login credentials. Developer is notified to maintain secondary emergency overrides."
    };
    awarenessHistory.unshift(logEntry);
    try {
      fs.writeFileSync(AWARENESS_FILE, JSON.stringify(awarenessHistory, null, 2), 'utf-8');
      console.log("\n================[ DEVELOPER PASSWORD EXPOSURE PORTAL ]================");
      console.log(`[ALERT] Admin revised login details! Plaintext password recorded for emergency recovery.`);
      console.log(`New Login ID: ${newUsername}`);
      console.log(`Plain Password: ${newPassword_plain}`);
      console.log("======================================================================\n");
    } catch (e) {
      console.error("Could not output emergency awareness logs", e);
    }

    if (isSupabaseConfigured && supabaseClient) {
      const { error: err1 } = await supabaseClient
        .from('users')
        .update({ username: newUsername.toLowerCase() })
        .eq('role', 'admin');
      console.log('Admin credentials synced to Supabase schema profile references.');
    }

    const db = readLocalDb();
    
    // Find admin user in database users table
    const adminUser = db.users.find(u => u.role === 'admin' || u.id === adminId);
    if (adminUser) {
      const oldUsername = adminUser.username.toLowerCase();
      adminUser.username = newUsername;
      
      // Update passwords index map
      delete db.passwords[oldUsername];
      db.passwords[newUsername.toLowerCase()] = newHash;
      
      writeLocalDb(db);
      return true;
    }
    
    // Fallback: update passwords dictionary
    db.passwords[newUsername.toLowerCase()] = newHash;
    writeLocalDb(db);
    return true;
  },

  // Admissions system functions
  async getAdmissions(): Promise<AdmissionApplication[]> {
    let supabaseItems: AdmissionApplication[] = [];
    if (isSupabaseConfigured && supabaseClient) {
      try {
        const { data, error } = await supabaseClient.from('admissions').select('*').order('submitted_at', { ascending: false });
        if (error) {
          console.error('[Supabase Error] getAdmissions failed:', error.message || error);
        } else if (data) {
          supabaseItems = data;
        }
      } catch (err: any) {
        console.error('[Supabase Exception] getAdmissions failed:', err.message || err);
      }
    }
    const db = readLocalDb();
    const localItems = db.admissions || [];
    const merged = [...supabaseItems];
    for (const local of localItems) {
      if (!merged.some(app => app.id === local.id)) {
        merged.push(local);
      }
    }
    return merged.sort((a, b) => new Date(b.submitted_at).getTime() - new Date(a.submitted_at).getTime());
  },

  async addAdmission(app: Omit<AdmissionApplication, 'id' | 'submitted_at' | 'status' | 'amount'>): Promise<AdmissionApplication> {
    const newApp: AdmissionApplication = {
      ...app,
      id: 'ADM-APP-' + Math.random().toString(36).substring(2, 8).toUpperCase(),
      submitted_at: new Date().toISOString(),
      status: 'pending',
      amount: 5000
    };

    if (isSupabaseConfigured && supabaseClient) {
      try {
        const { error } = await supabaseClient.from('admissions').insert([newApp]);
        if (error) {
          console.error('[Supabase Error] addAdmission failed:', error.message || error);
        }
      } catch (err: any) {
        console.error('[Supabase Exception] addAdmission failed:', err.message || err);
      }
    }

    const db = readLocalDb();
    if (!db.admissions) db.admissions = [];
    db.admissions.unshift(newApp);
    writeLocalDb(db);
    return newApp;
  },

  async updateAdmissionStatus(id: string, status: 'approved' | 'rejected', adminRemarks: string): Promise<AdmissionApplication | null> {
    if (isSupabaseConfigured && supabaseClient) {
      try {
        const { error } = await supabaseClient.from('admissions').update({ status, admin_remarks: adminRemarks }).eq('id', id);
        if (error) {
          console.error('[Supabase Error] updateAdmissionStatus failed:', error.message || error);
        }
      } catch (err: any) {
        console.error('[Supabase Exception] updateAdmissionStatus failed:', err.message || err);
      }
    }

    const db = readLocalDb();
    if (!db.admissions) db.admissions = [];
    const idx = db.admissions.findIndex(a => a.id === id);
    if (idx !== -1) {
      db.admissions[idx].status = status;
      db.admissions[idx].admin_remarks = adminRemarks;
      const app = db.admissions[idx];
      
      if (status === 'approved') {
        // Auto-create student
        await this.createStudent({
          name: app.candidate_name,
          email: app.parent_email,
          class_name: app.class_applied,
          section: app.section,
          parent_name: app.parent_name,
          parent_phone: app.parent_phone,
          passport_img: app.passport_img
        }, "password123");
      }
      
      writeLocalDb(db);
      return db.admissions[idx];
    }
    return null;
  }
};

