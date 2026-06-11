/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import path from 'path';
import { Db } from './server/db';

const app = express();

// Middlewares for standard POST request parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Path awareness and request logger
app.use((req, res, next) => {
  console.log(`[Request-Logger] Received request: ${req.method} ${req.url} (originalUrl: ${req.originalUrl || 'N/A'})`);
  next();
});

  // Debug local check / status endpoint
  app.get(['/api/health', '/health'], (req, res) => {
    res.json({
      status: 'ok',
      supabase_connected: Db.isSupabaseEnabled(),
      time: new Date().toISOString()
    });
  });

  // Portal Unified Login API
  app.post(['/api/auth/login', '/auth/login'], async (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: 'Please enter both username and password' });
    }

    try {
      const user = await Db.authenticateUser(username, password);
      if (!user) {
        return res.status(401).json({ error: 'Invalid ID/Username or password. Please verify credentials.' });
      }
      return res.json({ success: true, user });
    } catch (err: any) {
      console.error('Error authenticating user in Express:', err);
      return res.status(500).json({ error: 'Server authentication anomaly. Please retry.' });
    }
  });

  // News APIs
  app.get('/api/news', async (req, res) => {
    try {
      const news = await Db.getNews();
      return res.json({ news });
    } catch (err: any) {
      return res.status(500).json({ error: 'Failed to retrieve news articles.' });
    }
  });

  app.post('/api/news', async (req, res) => {
    const { title, content, category, author, image, video } = req.body;
    if (!title || !content || !category || !author) {
      return res.status(400).json({ error: 'Incomplete content for school news broadcast.' });
    }

    try {
      const article = await Db.addNews({ title, content, category, author, image, video });
      return res.json({ success: true, article });
    } catch (err: any) {
      return res.status(500).json({ error: 'Failed to broadcast news article.' });
    }
  });

  // Student APIs
  app.get('/api/students', async (req, res) => {
    try {
      const students = await Db.getStudents();
      return res.json({ students });
    } catch (err) {
      return res.status(500).json({ error: 'Failed to retrieve students records.' });
    }
  });

  app.post('/api/students', async (req, res) => {
    const { name, email, class_name, section, parent_name, parent_phone, password, passport_img } = req.body;
    if (!name || !email || !class_name || !section || !parent_name || !parent_phone || !password) {
      return res.status(400).json({ error: 'All fields are mandatory to register a new student.' });
    }

    try {
      const student = await Db.createStudent(
        { name, email, class_name, section, parent_name, parent_phone, passport_img },
        password
      );
      return res.json({ success: true, student });
    } catch (err) {
      return res.status(500).json({ error: 'Failed to register student.' });
    }
  });

  // Teacher APIs
  app.get('/api/teachers', async (req, res) => {
    try {
      const teachers = await Db.getTeachers();
      return res.json({ teachers });
    } catch (err) {
      return res.status(500).json({ error: 'Failed to retrieve teachers records.' });
    }
  });

  app.post('/api/teachers', async (req, res) => {
    const { name, email, role_title, section, subject_specialty, password } = req.body;
    if (!name || !email || !role_title || !section || !subject_specialty || !password) {
      return res.status(400).json({ error: 'All fields are mandatory to register a new teacher/staff.' });
    }

    try {
      const teacher = await Db.createTeacher(
        { name, email, role_title, section, subject_specialty },
        password
      );
      return res.json({ success: true, teacher });
    } catch (err) {
      return res.status(500).json({ error: 'Failed to register teacher.' });
    }
  });

  // Class Schedules APIs
  app.get('/api/schedules', async (req, res) => {
    try {
      const schedules = await Db.getSchedules();
      return res.json({ schedules });
    } catch (err) {
      return res.status(500).json({ error: 'Failed to pull schedule matrices.' });
    }
  });

  app.post('/api/schedules', async (req, res) => {
    const { class_name, day, time_slot, subject, teacher_name } = req.body;
    if (!class_name || !day || !time_slot || !subject || !teacher_name) {
      return res.status(400).json({ error: 'Please enter all scheduling items.' });
    }

    try {
      const sched = await Db.addSchedule({ class_name, day, time_slot, subject, teacher_name });
      return res.json({ success: true, schedule: sched });
    } catch (err) {
      return res.status(500).json({ error: 'Failed to add class schedule.' });
    }
  });

  // Results APIs
  app.get('/api/results/student/:studentId', async (req, res) => {
    const { studentId } = req.params;
    try {
      const results = await Db.getStudentResults(studentId);
      return res.json({ results });
    } catch (err) {
      return res.status(500).json({ error: 'Failed to pull pupil academic sheet.' });
    }
  });

  app.get('/api/results', async (req, res) => {
    try {
      const results = await Db.getResults();
      return res.json({ results });
    } catch (err) {
      return res.status(500).json({ error: 'Failed to load report cards.' });
    }
  });

  app.post('/api/results', async (req, res) => {
    const { student_id, student_name, subject, term, ca_score, exam_score } = req.body;
    if (!student_id || !student_name || !subject || !term || ca_score === undefined || exam_score === undefined) {
      return res.status(400).json({ error: 'Complete student results required (CA + Exam scores).' });
    }

    const ca = parseFloat(ca_score);
    const exam = parseFloat(exam_score);

    if (isNaN(ca) || ca < 0 || ca > 40) {
      return res.status(400).json({ error: 'Continuous Assessment (CA) score must be between 0 and 40.' });
    }
    if (isNaN(exam) || exam < 0 || exam > 60) {
      return res.status(400).json({ error: 'Exam score must be between 0 and 60.' });
    }

    try {
      const resSheet = await Db.uploadResult({
        student_id,
        student_name,
        subject,
        term,
        ca_score: ca,
        exam_score: exam
      });
      return res.json({ success: true, result: resSheet });
    } catch (err) {
      return res.status(500).json({ error: 'Failed to upload result sheet.' });
    }
  });

  // Payment Items APIs
  app.get('/api/payments', async (req, res) => {
    try {
      const items = await Db.getPaymentItems();
      return res.json({ paymentItems: items });
    } catch (err: any) {
      return res.status(500).json({ error: 'Failed to retrieve payment schedules.' });
    }
  });

  app.post('/api/payments', async (req, res) => {
    const { title, amount, description, due_date, section_target } = req.body;
    if (!title || !amount || !due_date || !section_target) {
      return res.status(400).json({ error: 'Payment configurations require a title, amount, due date and target section.' });
    }
    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      return res.status(400).json({ error: 'Amount must be an elegant positive numeric currency value.' });
    }
    try {
      const newItem = await Db.addPaymentItem({
        title,
        amount: parsedAmount,
        description: description || '',
        due_date,
        section_target
      });
      return res.json({ success: true, paymentItem: newItem });
    } catch (err: any) {
      return res.status(500).json({ error: 'Failed to configure new payable item.' });
    }
  });

  // Receipt Submissions APIs
  app.get('/api/receipts', async (req, res) => {
    try {
      const submissions = await Db.getReceiptSubmissions();
      return res.json({ submissions });
    } catch (err: any) {
      return res.status(500).json({ error: 'Failed to retrieve submitted pay proof receipts.' });
    }
  });

  app.post('/api/receipts', async (req, res) => {
    const { student_id, student_name, class_name, payment_item_id, payment_item_title, amount_paid, bank_name, reference_no, payment_date, receipt_img } = req.body;
    if (!student_id || !student_name || !payment_item_id || !payment_item_title || !amount_paid || !bank_name || !reference_no || !payment_date) {
      return res.status(400).json({ error: 'Complete details are required to submit a proof-of-payment receipt.' });
    }
    const valAmt = parseFloat(amount_paid);
    if (isNaN(valAmt) || valAmt <= 0) {
      return res.status(400).json({ error: 'Amount paid must be higher than zero.' });
    }
    try {
      const receipt = await Db.submitReceipt({
        student_id,
        student_name,
        class_name: class_name || '',
        payment_item_id,
        payment_item_title,
        amount_paid: valAmt,
        bank_name,
        reference_no,
        payment_date,
        receipt_img: receipt_img || ''
      });
      return res.json({ success: true, receipt });
    } catch (err: any) {
      return res.status(500).json({ error: 'Failed to submit proof receipt.' });
    }
  });

  app.post('/api/receipts/verify', async (req, res) => {
    const { receipt_id, status, admin_remarks } = req.body;
    if (!receipt_id || !status || !admin_remarks) {
      return res.status(400).json({ error: 'Verification requests require a receipt ID, status, and remarks.' });
    }
    if (status !== 'verified' && status !== 'rejected') {
      return res.status(400).json({ error: 'Status must be verified or rejected.' });
    }
    try {
      const updated = await Db.verifyReceipt(receipt_id, status, admin_remarks);
      if (!updated) {
        return res.status(404).json({ error: 'Receipt submission ID not found.' });
      }
      return res.json({ success: true, receipt: updated });
    } catch (err: any) {
      return res.status(500).json({ error: 'Database error while verifying receipt.' });
    }
  });

  // Admissions APIs
  app.get('/api/admissions', async (req, res) => {
    try {
      const apps = await Db.getAdmissions();
      return res.json({ admissions: apps });
    } catch (err) {
      return res.status(500).json({ error: 'Failed to retrieve admission applications.' });
    }
  });

  app.post('/api/admissions', async (req, res) => {
    const { candidate_name, dob, gender, section, class_applied, parent_name, parent_email, parent_phone, bank_name, reference_no, payment_date, receipt_img, passport_img } = req.body;
    if (!candidate_name || !dob || !gender || !section || !class_applied || !parent_name || !parent_email || !parent_phone || !bank_name || !reference_no || !payment_date || !receipt_img) {
      return res.status(400).json({ error: 'All fields (candidate info + ₦5,000 payment references) are required for online submission.' });
    }
    try {
      const appRow = await Db.addAdmission({
        candidate_name,
        dob,
        gender,
        section,
        class_applied,
        parent_name,
        parent_email,
        parent_phone,
        bank_name,
        reference_no,
        payment_date,
        receipt_img,
        passport_img
      });
      return res.json({ success: true, admission: appRow });
    } catch (err) {
      return res.status(500).json({ error: 'Failed to process admission request.' });
    }
  });

  app.post('/api/admissions/status', async (req, res) => {
    const { id, status, admin_remarks } = req.body;
    if (!id || !status) {
      return res.status(400).json({ error: 'Please supply application ID and status.' });
    }
    if (status !== 'approved' && status !== 'rejected') {
      return res.status(400).json({ error: 'Status must be approved or rejected.' });
    }
    try {
      const updated = await Db.updateAdmissionStatus(id, status, admin_remarks || '');
      if (!updated) {
        return res.status(404).json({ error: 'Admission application record not found.' });
      }
      return res.json({ success: true, admission: updated });
    } catch (err) {
      return res.status(500).json({ error: 'Failed to update admission criteria.' });
    }
  });

  // Admin Change Credentials API
  app.post('/api/admin/change-credentials', async (req, res) => {
    const { new_username, new_password, admin_id } = req.body;
    if (!new_username || !new_password) {
      return res.status(400).json({ error: 'New Login ID and new passcode are required.' });
    }
    if (new_username.length < 3 || new_password.length < 5) {
      return res.status(400).json({ error: 'Login ID must be at least 3 chars; passcode must be at least 5 chars.' });
    }
    try {
      const ok = await Db.changeAdminCredentials(new_username, new_password, admin_id || 'ADM001');
      if (ok) {
        return res.json({ success: true, message: 'Admin login credentials updated. Developer notified successfully.' });
      }
      return res.status(500).json({ error: 'Could not modify credentials.' });
    } catch (err: any) {
      console.error('Error changing admin credentials:', err);
      return res.status(500).json({ error: 'Exception updating administrative credentials.' });
    }
  });

// Global Express Error Handler
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('[Global Express Error Handler]:', err);
  res.status(500).json({
    error: 'Internal Express Server anomaly',
    message: err?.message || String(err),
    stack: process.env.NODE_ENV !== 'production' ? err?.stack : undefined
  });
});

// Export the app for serverless platforms like Vercel
export default app;

// Only start the listening server if not running on Vercel serverless platform
if (!process.env.VERCEL) {
  const startServer = async () => {
    if (process.env.NODE_ENV !== 'production') {
      const { createServer: createViteServer } = await import('vite');
      const vite = await createViteServer({
        server: { middlewareMode: true },
        appType: 'spa',
      });
      app.use(vite.middlewares);
    } else {
      const distPath = path.join(process.cwd(), 'dist');
      app.use(express.static(distPath));
      // SPA routing callback
      app.get('*', (req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }

    const PORT = 3000;
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`Blinkz Management Full-Stack Container running on http://localhost:${PORT}`);
    });
  };

  startServer().catch((error) => {
    console.error('Fatal failure launching school server:', error);
  });
}
