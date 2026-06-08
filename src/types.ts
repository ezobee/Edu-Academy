/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'admin' | 'teacher' | 'student';

export interface User {
  id: string; // Used as membership/admission/employee ID (e.g., ADM202601, STU2026101, TCH2026201)
  username: string; // Login ID matching ID
  name: string;
  email: string;
  role: UserRole;
  created_at?: string;
}

export interface News {
  id: string;
  title: string;
  content: string;
  category: 'Nursery' | 'Primary' | 'Secondary' | 'General';
  published_at: string;
  author: string;
  image?: string;
  video?: string;
}

export interface Student {
  id: string; // e.g. STU2026101
  name: string;
  email: string;
  class_name: string; // e.g. "Primary 3", "JS S1", "SS S3"
  section: 'Nursery' | 'Primary' | 'Secondary';
  parent_name: string;
  parent_phone: string;
  passport_img?: string; // Student profile photo image string asset (Base64)
}

export interface Teacher {
  id: string; // e.g. TCH2026201
  name: string;
  email: string;
  role_title: string; // e.g. "Mathematics Lead Instructor"
  section: 'Nursery' | 'Primary' | 'Secondary';
  subject_specialty: string; // e.g. "Mathematics", "English Studies"
}

export interface ClassSchedule {
  id: string;
  class_name: string;
  day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday';
  time_slot: string; // e.g. "08:15 AM - 09:45 AM"
  subject: string;
  teacher_name: string;
}

export interface Result {
  id: string;
  student_id: string;
  student_name: string;
  class_name: string;
  subject: string;
  term: '1st Term' | '2nd Term' | '3rd Term';
  ca_score: number; // Max 40 in Nigerian school curriculum
  exam_score: number; // Max 60
  total_score: number; // Max 100
  grade: 'A' | 'B' | 'C' | 'D' | 'E' | 'F'; // A(70+), B(60-69), C(50-59), D(45-49), E(40-44), F(<40)
  remarks: string; // e.g. "Excellent performance", "Needs improvement"
}

export interface Testimonial {
  id: string;
  name: string;
  role: string; // e.g., "Parent", "Alumnus"
  text: string;
  avatarUrl?: string;
}

export interface PaymentItem {
  id: string;
  title: string;
  amount: number;
  description: string;
  due_date: string;
  section_target: 'Nursery' | 'Primary' | 'Secondary' | 'All';
}

export interface ReceiptSubmission {
  id: string;
  student_id: string;
  student_name: string;
  class_name: string;
  payment_item_id: string;
  payment_item_title: string;
  amount_paid: number;
  bank_name: string;
  reference_no: string;
  payment_date: string;
  submitted_at: string;
  status: 'pending' | 'verified' | 'rejected';
  admin_remarks?: string;
  receipt_img?: string; // Base64 data url or file reference
}

export interface AdmissionApplication {
  id: string;
  candidate_name: string;
  dob: string;
  gender: string;
  section: 'Nursery' | 'Primary' | 'Secondary';
  class_applied: string;
  parent_name: string;
  parent_email: string;
  parent_phone: string;
  bank_name: string;
  reference_no: string;
  payment_date: string;
  receipt_img: string; // base64 receipt proof of the N5,000 application fee
  passport_img?: string; // Optional student passport photo loaded during form
  submitted_at: string;
  status: 'pending' | 'approved' | 'rejected';
  admin_remarks?: string;
  amount: number; // N5,000
}


