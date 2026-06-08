/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Users, GraduationCap, Calendar, Newspaper, UserPlus, BookOpen, LogOut, CheckCircle, AlertCircle, Plus, LayoutDashboard, Send, CreditCard, Settings, Check, X, ShieldAlert, KeyRound, Image, ExternalLink, Menu } from 'lucide-react';
import { User, Student, Teacher, News, ClassSchedule, PaymentItem, ReceiptSubmission, AdmissionApplication } from '../types';

interface AdminPortalProps {
  user: User;
  onLogout: () => void;
}

export default function AdminPortal({ user, onLogout }: AdminPortalProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'admissions' | 'students' | 'teachers' | 'schedules' | 'news' | 'finance' | 'settings'>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [admissions, setAdmissions] = useState<AdmissionApplication[]>([]);
  const [verifyingAdmissionId, setVerifyingAdmissionId] = useState<string | null>(null);
  const [admissionRemarks, setAdmissionRemarks] = useState('');
  const [viewingReceiptSlipUrl, setViewingReceiptSlipUrl] = useState<string | null>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [news, setNews] = useState<News[]>([]);
  const [schedules, setSchedules] = useState<ClassSchedule[]>([]);

  // Finance / Payments list states
  const [paymentItems, setPaymentItems] = useState<PaymentItem[]>([]);
  const [receipts, setReceipts] = useState<ReceiptSubmission[]>([]);

  // Finance Form state
  const [newPayTitle, setNewPayTitle] = useState('');
  const [newPayAmount, setNewPayAmount] = useState('');
  const [newPayDesc, setNewPayDesc] = useState('');
  const [newPayDueDate, setNewPayDueDate] = useState('');
  const [newPaySection, setNewPaySection] = useState<'Nursery' | 'Primary' | 'Secondary' | 'All'>('All');

  // Receipt verification focus row
  const [verifyingReceiptId, setVerifyingReceiptId] = useState<string | null>(null);
  const [verificationRemarks, setVerificationRemarks] = useState('');

  // Admin Account Settings state
  const [adminUsername, setAdminUsername] = useState(user.username);
  const [adminPassword, setAdminPassword] = useState('');

  // Action status indicators
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Form states - Student
  const [studentName, setStudentName] = useState('');
  const [studentEmail, setStudentEmail] = useState('');
  const [studentClass, setStudentClass] = useState('Primary 1');
  const [studentSection, setStudentSection] = useState<'Nursery' | 'Primary' | 'Secondary'>('Primary');
  const [parentName, setParentName] = useState('');
  const [parentPhone, setParentPhone] = useState('');
  const [studentPassword, setStudentPassword] = useState('password123');
  const [studentPassportImg, setStudentPassportImg] = useState('');

  // Form states - Teacher
  const [teacherName, setTeacherName] = useState('');
  const [teacherEmail, setTeacherEmail] = useState('');
  const [teacherRoleTitle, setTeacherRoleTitle] = useState('');
  const [teacherSection, setTeacherSection] = useState<'Nursery' | 'Primary' | 'Secondary'>('Primary');
  const [teacherSpecialty, setTeacherSpecialty] = useState('');
  const [teacherPassword, setTeacherPassword] = useState('password123');

  // Form states - Schedule
  const [schedClass, setSchedClass] = useState('Primary 1');
  const [schedDay, setSchedDay] = useState<'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday'>('Monday');
  const [schedTime, setSchedTime] = useState('08:30 AM - 09:30 AM');
  const [schedSubj, setSchedSubj] = useState('');
  const [schedTeacher, setSchedTeacher] = useState('');

  // Form states - News
  const [newsTitle, setNewsTitle] = useState('');
  const [newsContent, setNewsContent] = useState('');
  const [newsCategory, setNewsCategory] = useState<'Nursery' | 'Primary' | 'Secondary' | 'General'>('General');
  const [newsImage, setNewsImage] = useState('');
  const [newsVideo, setNewsVideo] = useState('');

  const [loading, setLoading] = useState(false);
  const [supabaseEnabled, setSupabaseEnabled] = useState(false);

  // Synchronize data on mount
  useEffect(() => {
    loadAllRecords();
    fetch('/api/health')
      .then((r) => r.json())
      .then((data) => {
        if (data.supabase_connected) setSupabaseEnabled(true);
      })
      .catch((err) => console.error('Error fetching database status:', err));
  }, []);

  const loadAllRecords = async () => {
    try {
      const [resS, resT, resN, resSch, resP, resR, resA] = await Promise.all([
        fetch('/api/students').then((r) => r.json()),
        fetch('/api/teachers').then((r) => r.json()),
        fetch('/api/news').then((r) => r.json()),
        fetch('/api/schedules').then((r) => r.json()),
        fetch('/api/payments').then((r) => r.json()).catch(() => ({ paymentItems: [] })),
        fetch('/api/receipts').then((r) => r.json()).catch(() => ({ submissions: [] })),
        fetch('/api/admissions').then((r) => r.json()).catch(() => ({ admissions: [] }))
      ]);

      if (resS.students) setStudents(resS.students);
      if (resT.teachers) setTeachers(resT.teachers);
      if (resN.news) setNews(resN.news);
      if (resSch.schedules) setSchedules(resSch.schedules);
      if (resP.paymentItems) setPaymentItems(resP.paymentItems);
      if (resR.submissions) setReceipts(resR.submissions);
      if (resA.admissions) setAdmissions(resA.admissions);
    } catch (err) {
      console.error('Error syncing records in administration panel', err);
    }
  };

  const triggerFeedback = (success: string | null, error: string | null = null) => {
    setSuccessMsg(success);
    setErrorMsg(error);
    setTimeout(() => {
      setSuccessMsg(null);
      setErrorMsg(null);
    }, 4500);
  };

  const handleCreateStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch('/api/students', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: studentName,
          email: studentEmail,
          class_name: studentClass,
          section: studentSection,
          parent_name: parentName,
          parent_phone: parentPhone,
          password: studentPassword,
          passport_img: studentPassportImg
        })
      });

      const data = await res.json();
      if (!res.ok) {
        triggerFeedback(null, data.error || 'Failed to register student.');
      } else {
        triggerFeedback(`Student registered successfully! Secure account created.`);
        // Reset form
        setStudentName('');
        setStudentEmail('');
        setParentName('');
        setParentPhone('');
        setStudentPassword('password123');
        setStudentPassportImg('');
        // Reload list
        loadAllRecords();
      }
    } catch (err) {
      triggerFeedback(null, 'Network error. Could not register student.');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch('/api/teachers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: teacherName,
          email: teacherEmail,
          role_title: teacherRoleTitle,
          section: teacherSection,
          subject_specialty: teacherSpecialty,
          password: teacherPassword
        })
      });

      const data = await res.json();
      if (!res.ok) {
        triggerFeedback(null, data.error || 'Failed to register teacher.');
      } else {
        triggerFeedback(`Teacher/Staff registered successfully! Educational profile created.`);
        setTeacherName('');
        setTeacherEmail('');
        setTeacherRoleTitle('');
        setTeacherSpecialty('');
        setTeacherPassword('password123');
        loadAllRecords();
      }
    } catch (err) {
      triggerFeedback(null, 'Network error. Could not register teacher.');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch('/api/schedules', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          class_name: schedClass,
          day: schedDay,
          time_slot: schedTime,
          subject: schedSubj,
          teacher_name: schedTeacher
        })
      });

      const data = await res.json();
      if (!res.ok) {
        triggerFeedback(null, data.error || 'Failed to register schedule.');
      } else {
        triggerFeedback('Class schedule created successfully for ' + schedClass);
        setSchedSubj('');
        setSchedTeacher('');
        loadAllRecords();
      }
    } catch (err) {
      triggerFeedback(null, 'Could not commit schedule item.');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateNews = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch('/api/news', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newsTitle,
          content: newsContent,
          category: newsCategory,
          author: user.name,
          image: newsImage,
          video: newsVideo
        })
      });

      const data = await res.json();
      if (!res.ok) {
        triggerFeedback(null, data.error || 'Failed to broadcast bulletin.');
      } else {
        triggerFeedback('News bulletin published and broadcasted live!');
        setNewsTitle('');
        setNewsContent('');
        setNewsImage('');
        setNewsVideo('');
        loadAllRecords();
      }
    } catch (err) {
      triggerFeedback(null, 'Could not broadcast news article.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyAdmission = async (id: string, status: 'approved' | 'rejected') => {
    if (!admissionRemarks) {
      triggerFeedback(null, "Please supply decision comments to complete admissions verification.");
      return;
    }
    setLoading(true);
    try {
      const response = await fetch('/api/admissions/status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status, admin_remarks: admissionRemarks })
      });
      const data = await response.json();
      if (!response.ok) {
        triggerFeedback(null, data.error || "Decision processing failed.");
      } else {
        triggerFeedback(
          status === 'approved' 
            ? "Candidate approved! Student row registered, and credentials deployed automatically." 
            : "Admission application declined."
        );
        setVerifyingAdmissionId(null);
        setAdmissionRemarks('');
        loadAllRecords();
      }
    } catch (err) {
      triggerFeedback(null, "Database network latency anomaly updating status.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col md:flex-row font-sans">
      
      {/* Mobile Sticky Nav with Hamburger Button */}
      <div className="md:hidden bg-emerald-950 text-white px-5 py-4 border-b border-emerald-900 flex justify-between items-center sticky top-0 z-50 shadow-md">
        <div className="flex items-center space-x-2.5">
          <div className="bg-amber-400 text-emerald-950 p-2 rounded-xl border border-amber-300">
            <Users size={16} />
          </div>
          <div>
            <h2 className="font-bold text-xs text-white tracking-tight">Admin Console</h2>
            <p className="text-[9px] text-[#fbbf24] font-mono">Edu Academy</p>
          </div>
        </div>
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 rounded-xl text-emerald-100 hover:text-white hover:bg-emerald-900/60 transition-colors cursor-pointer"
        >
          {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Sidebar Controls */}
      <aside className={`w-full md:w-64 bg-emerald-950 text-emerald-100 flex-shrink-0 flex flex-col justify-between border-r border-emerald-990 shadow-xl transition-all ${
        mobileMenuOpen ? 'block' : 'hidden md:flex'
      }`}>
        <div className="p-6">
          <div className="flex items-center space-x-2.5 pb-6 border-b border-emerald-800/60 mb-6">
            <div className="bg-amber-400 text-emerald-950 p-2 rounded-xl border border-amber-300">
              <Users size={20} />
            </div>
            <div>
              <h2 className="font-bold text-sm text-white tracking-tight">Admin Console</h2>
              <p className="text-[10px] text-amber-300 font-mono">Edu Academy</p>
            </div>
          </div>

          <div className="space-y-1">
            <button
              onClick={() => { setActiveTab('overview'); setMobileMenuOpen(false); }}
              className={`w-full text-left py-2.5 px-4 rounded-xl text-xs font-semibold flex items-center space-x-2.5 transition-all ${
                activeTab === 'overview' ? 'bg-emerald-800 hover:bg-emerald-850 text-white shadow' : 'text-slate-350 hover:bg-emerald-900/40 text-emerald-200'
              }`}
            >
              <LayoutDashboard size={14} />
              <span>Portal Overview</span>
            </button>

            <button
              onClick={() => { setActiveTab('students'); setMobileMenuOpen(false); }}
              className={`w-full text-left py-2.5 px-4 rounded-xl text-xs font-semibold flex items-center space-x-2.5 transition-all ${
                activeTab === 'students' ? 'bg-emerald-800 hover:bg-emerald-850 text-white shadow' : 'text-slate-350 hover:bg-emerald-900/40 text-emerald-200'
              }`}
            >
              <GraduationCap size={14} />
              <span>Register Pupils</span>
            </button>

            <button
              onClick={() => { setActiveTab('teachers'); setMobileMenuOpen(false); }}
              className={`w-full text-left py-2.5 px-4 rounded-xl text-xs font-semibold flex items-center space-x-2.5 transition-all ${
                activeTab === 'teachers' ? 'bg-emerald-800 hover:bg-emerald-850 text-white shadow' : 'text-slate-350 hover:bg-emerald-900/40 text-emerald-200'
              }`}
            >
              <UserPlus size={14} />
              <span>Configure Teachers</span>
            </button>

            <button
              onClick={() => { setActiveTab('schedules'); setMobileMenuOpen(false); }}
              className={`w-full text-left py-2.5 px-4 rounded-xl text-xs font-semibold flex items-center space-x-2.5 transition-all ${
                activeTab === 'schedules' ? 'bg-emerald-800 hover:bg-emerald-850 text-white shadow' : 'text-slate-350 hover:bg-emerald-900/40 text-emerald-200'
              }`}
            >
              <Calendar size={14} />
              <span>Class Schedules</span>
            </button>

            <button
              onClick={() => { setActiveTab('admissions'); setMobileMenuOpen(false); }}
              className={`w-full text-left py-2.5 px-4 rounded-xl text-xs font-semibold flex items-center space-x-2.5 transition-all ${
                activeTab === 'admissions' ? 'bg-emerald-800 hover:bg-emerald-850 text-white shadow' : 'text-slate-350 hover:bg-emerald-900/40 text-emerald-200'
              }`}
            >
              <BookOpen size={14} />
              <span className="flex-1">Admissions Inbox</span>
              {admissions.filter(a => a.status === 'pending').length > 0 && (
                <span className="bg-amber-400 text-emerald-950 px-2 py-0.5 rounded-full font-bold text-[9px] scale-90">
                  {admissions.filter(a => a.status === 'pending').length}
                </span>
              )}
            </button>

            <button
              onClick={() => { setActiveTab('news'); setMobileMenuOpen(false); }}
              className={`w-full text-left py-2.5 px-4 rounded-xl text-xs font-semibold flex items-center space-x-2.5 transition-all ${
                activeTab === 'news' ? 'bg-emerald-800 hover:bg-emerald-850 text-white shadow' : 'text-slate-350 hover:bg-emerald-900/40 text-emerald-200'
              }`}
            >
              <Newspaper size={14} />
              <span>Publish News</span>
            </button>

            <button
              onClick={() => { setActiveTab('finance'); setMobileMenuOpen(false); }}
              className={`w-full text-left py-2.5 px-4 rounded-xl text-xs font-semibold flex items-center space-x-2.5 transition-all ${
                activeTab === 'finance' ? 'bg-emerald-800 hover:bg-emerald-850 text-white shadow' : 'text-slate-350 hover:bg-emerald-900/40 text-emerald-200'
              }`}
            >
              <CreditCard size={14} />
              <span>Billing & Receipts</span>
            </button>

            <button
              onClick={() => { setActiveTab('settings'); setMobileMenuOpen(false); }}
              className={`w-full text-left py-2.5 px-4 rounded-xl text-xs font-semibold flex items-center space-x-2.5 transition-all ${
                activeTab === 'settings' ? 'bg-emerald-800 hover:bg-emerald-850 text-white shadow' : 'text-slate-350 hover:bg-emerald-900/40 text-emerald-200'
              }`}
            >
              <Settings size={14} />
              <span>Admin Settings</span>
            </button>
          </div>
        </div>

        {/* User Card inside Sidebar */}
        <div className="p-4 bg-emerald-990 border-t border-emerald-900/50 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-xl bg-amber-400 text-emerald-950 flex items-center justify-center font-extrabold text-xs">
              AD
            </div>
            <div className="overflow-hidden">
              <p className="text-[11px] font-bold text-white truncate max-w-[110px]">{user.name}</p>
              <p className="text-[9px] text-[#fbbf24] font-semibold mt-0.5 uppercase tracking-wider font-mono">Academic Admin</p>
            </div>
          </div>
          <button
            onClick={onLogout}
            className="text-slate-400 hover:text-white p-1.5 hover:bg-emerald-900/60 rounded-lg transition-colors cursor-pointer"
            title="Log Out"
          >
            <LogOut size={14} />
          </button>
        </div>
      </aside>

      {/* Main Panel Content */}
      <main className="flex-1 p-6 md:p-8 overflow-y-auto max-w-7xl">
        
        {/* Banner with header context */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-200 pb-4 mb-6">
          <div>
            <h3 className="text-xl font-bold text-slate-900 tracking-tight capitalize">{activeTab} Work-desk</h3>
            <p className="text-xs text-slate-500">Government Accredited Portal Governance Area • Registrar Desk</p>
          </div>
          <div className="text-[10px] font-mono text-emerald-850 bg-emerald-50 py-1.5 px-3 rounded-lg border border-emerald-100 mt-2 sm:mt-0 font-medium">
            <span>DATABASE MODE: {supabaseEnabled ? 'SECURE SUPABASE ENGINE' : 'LOCAL JSON STORAGE BACKEND'}</span>
          </div>
        </div>

        {/* Feedback indicators */}
        {successMsg && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-6 p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl flex items-center space-x-2"
          >
            <CheckCircle size={16} className="text-emerald-600 flex-shrink-0" />
            <span className="font-semibold">{successMsg}</span>
          </motion.div>
        )}

        {errorMsg && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-6 p-4 bg-red-50 border border-red-200 text-red-800 text-xs rounded-xl flex items-center space-x-2"
          >
            <AlertCircle size={16} className="text-red-600 flex-shrink-0" />
            <span className="font-semibold">{errorMsg}</span>
          </motion.div>
        )}

        {/* Rendering different subviews */}
        
        {/* VIEW: OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            {/* Quick Stat boxes */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-6">
              <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 flex items-center justify-between">
                <div>
                  <span className="text-slate-400 text-xs font-semibold block uppercase tracking-wider mb-1">Total Pupils</span>
                  <span className="text-2xl font-bold text-slate-900">{students.length}</span>
                </div>
                <div className="bg-emerald-50 text-emerald-700 p-3 rounded-xl border border-emerald-100">
                  <GraduationCap size={20} />
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 flex items-center justify-between">
                <div>
                  <span className="text-slate-400 text-xs font-semibold block uppercase tracking-wider mb-1">Active Faculty</span>
                  <span className="text-2xl font-bold text-slate-900">{teachers.length}</span>
                </div>
                <div className="bg-blue-50 text-blue-800 p-3 rounded-xl border border-blue-105">
                  <UserPlus size={20} />
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 flex items-center justify-between">
                <div>
                  <span className="text-slate-400 text-xs font-semibold block uppercase tracking-wider mb-1">Class Schedules</span>
                  <span className="text-2xl font-bold text-slate-900">{schedules.length}</span>
                </div>
                <div className="bg-amber-50 text-amber-800 p-3 rounded-xl border border-amber-100">
                  <Calendar size={20} />
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 flex items-center justify-between">
                <div>
                  <span className="text-slate-400 text-xs font-semibold block uppercase tracking-wider mb-1">Bulletins</span>
                  <span className="text-2xl font-bold text-slate-900">{news.length}</span>
                </div>
                <div className="bg-purple-50 text-purple-800 p-3 rounded-xl border border-purple-100">
                  <Newspaper size={20} />
                </div>
              </div>
            </div>

            {/* Quick table of registered pupils */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="p-5 border-b border-slate-150 flex justify-between items-center bg-slate-50/50">
                <div>
                  <h4 className="font-bold text-slate-950 text-sm">Recently Registered Students</h4>
                  <p className="text-[11px] text-slate-500">Database rows representing Edu Academy primary and secondary divisions</p>
                </div>
                <button 
                  onClick={() => setActiveTab('students')}
                  className="bg-emerald-50 text-emerald-800 border border-emerald-100 hover:bg-emerald-100 font-bold px-3 py-1.5 rounded-lg text-xs transition"
                >
                  Register New pupil
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-600 border-collapse">
                  <thead>
                    <tr className="bg-slate-100/50 border-b border-slate-200 font-semibold text-slate-700">
                      <th className="p-4">Adm. ID</th>
                      <th className="p-4">Full Name</th>
                      <th className="p-4">Class</th>
                      <th className="p-4">Section</th>
                      <th className="p-4">Parent / Contact</th>
                      <th className="p-4">Parent Phone</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-150">
                    {students.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="p-6 text-center text-slate-400">No student records committed to database yet.</td>
                      </tr>
                    ) : (
                      students.map((student) => (
                        <tr key={student.id} className="hover:bg-slate-50/50 transition-all">
                          <td className="p-4 font-mono font-bold text-slate-900">{student.id}</td>
                          <td className="p-4 font-semibold text-slate-900">{student.name}</td>
                          <td className="p-4">{student.class_name}</td>
                          <td className="p-4">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                              student.section === 'Secondary' ? 'bg-blue-50 text-blue-800 border-blue-100' :
                              student.section === 'Primary' ? 'bg-emerald-50 text-emerald-800 border-emerald-100' :
                              'bg-amber-50 text-amber-800 border-amber-100'
                            }`}>
                              {student.section}
                            </span>
                          </td>
                          <td className="p-4">{student.parent_name}</td>
                          <td className="p-4 font-mono">{student.parent_phone}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* VIEW: REGISTER STUDENTS */}
        {activeTab === 'students' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Registration Form */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 lg:col-span-5 space-y-4">
              <div>
                <h4 className="font-bold text-slate-900 text-sm">Register a New Student</h4>
                <p className="text-[11px] text-slate-500 mt-0.5 leading-normal">
                  Creates portal access profiles and hashes their passcodes immediately.
                </p>
              </div>

              <form onSubmit={handleCreateStudent} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-slate-700 text-xs font-semibold">Full Name of Student</label>
                  <input
                    type="text"
                    required
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    placeholder="Chinedu Okafor"
                    className="w-full bg-slate-50 border border-slate-250 focus:border-emerald-500 py-2 px-3 text-xs rounded-lg text-slate-900 outline-none transition"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-slate-700 text-xs font-semibold">Student Sector</label>
                    <select
                      value={studentSection}
                      onChange={(e) => setStudentSection(e.target.value as any)}
                      className="w-full bg-slate-50 border border-slate-250 py-2 px-3 text-xs rounded-lg text-slate-900 outline-none outline-none"
                    >
                      <option value="Nursery">Nursery Section</option>
                      <option value="Primary">Primary Section</option>
                      <option value="Secondary">Secondary Section</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-slate-700 text-xs font-semibold">Class Assignment</label>
                    <select
                      value={studentClass}
                      onChange={(e) => setStudentClass(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-250 py-2 px-3 text-xs rounded-lg text-slate-900 outline-none"
                    >
                      {studentSection === 'Nursery' && (
                        <>
                          <option value="Crèche">Crèche</option>
                          <option value="Playgroup">Playgroup</option>
                          <option value="Nursery 1">Nursery 1</option>
                          <option value="Nursery 2">Nursery 2</option>
                        </>
                      )}
                      {studentSection === 'Primary' && (
                        <>
                          <option value="Primary 1">Primary 1</option>
                          <option value="Primary 2">Primary 2</option>
                          <option value="Primary 3">Primary 3</option>
                          <option value="Primary 4">Primary 4</option>
                          <option value="Primary 5">Primary 5</option>
                          <option value="Primary 6">Primary 6</option>
                        </>
                      )}
                      {studentSection === 'Secondary' && (
                        <>
                          <option value="JS S1">JS S1 (JSS1)</option>
                          <option value="JS S2">JS S2 (JSS2)</option>
                          <option value="JS S3">JS S3 (JSS3)</option>
                          <option value="SS S1">SS S1 (SSS1)</option>
                          <option value="SS S2">SS S2 (SSS2)</option>
                          <option value="SS S3">SS S3 (SSS3)</option>
                        </>
                      )}
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-slate-700 text-xs font-semibold">Contact Email Address</label>
                  <input
                    type="email"
                    required
                    value={studentEmail}
                    onChange={(e) => setStudentEmail(e.target.value)}
                    placeholder="student@gmail.com"
                    className="w-full bg-slate-50 border border-slate-250 focus:border-emerald-500 py-2 px-3 text-xs rounded-lg text-slate-900 outline-none transition"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-slate-700 text-xs font-semibold">Parent / Guardian Full Name</label>
                  <input
                    type="text"
                    required
                    value={parentName}
                    onChange={(e) => setParentName(e.target.value)}
                    placeholder="Chief Emeka Okafor"
                    className="w-full bg-slate-50 border border-slate-250 focus:border-emerald-500 py-2 px-3 text-xs rounded-lg text-slate-900 outline-none transition"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-slate-700 text-xs font-semibold">Parent Mobile Telephone (+234)</label>
                  <input
                    type="tel"
                    required
                    value={parentPhone}
                    onChange={(e) => setParentPhone(e.target.value)}
                    placeholder="08031234567"
                    className="w-full bg-slate-50 border border-slate-250 focus:border-emerald-500 py-2 px-3 text-xs rounded-lg text-slate-900 outline-none transition"
                  />
                </div>

                {/* Student Photo upload section */}
                <div className="space-y-1.5 border-t border-slate-100 pt-3">
                  <label className="text-slate-700 text-xs font-semibold block">Student Passport Photo</label>
                  <div className="flex items-center space-x-3.5">
                    {studentPassportImg ? (
                      <div className="relative w-12 h-12 bg-slate-100 rounded-lg overflow-hidden border border-slate-200">
                        <img src={studentPassportImg} alt="Pupil Passport" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => setStudentPassportImg('')}
                          className="absolute inset-0 bg-black/60 text-white font-extrabold text-[8px] flex items-center justify-center hover:opacity-100 transition opacity-0 cursor-pointer"
                        >
                          Clear
                        </button>
                      </div>
                    ) : (
                      <div className="w-12 h-12 bg-slate-100 rounded-lg border border-slate-200 flex items-center justify-center text-slate-400">
                        <UserPlus size={16} />
                      </div>
                    )}
                    <label className="flex-1 border border-dashed border-slate-200 hover:border-emerald-500 rounded-lg p-2 bg-slate-50 flex items-center justify-center text-center cursor-pointer font-sans">
                      <span className="text-[10px] text-slate-500 font-semibold truncate">
                        {studentPassportImg ? 'Change Passport Image' : 'Select Student Photo (Max 1MB)'}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          if (file.size > 1 * 1024 * 1024) {
                            alert("Student Passport photograph must be under 1MB.");
                            return;
                          }
                          const r = new FileReader();
                          r.onloadend = () => {
                            setStudentPassportImg(r.result as string);
                          };
                          r.readAsDataURL(file);
                        }}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                <div className="p-3.5 bg-amber-50 border border-amber-200 text-amber-850 rounded-xl space-y-1">
                  <div className="flex justify-between text-[11px] font-bold">
                    <span>Generated Temporary Password:</span>
                    <span className="font-mono text-emerald-800">Hashes on Server</span>
                  </div>
                  <input
                    type="text"
                    required
                    value={studentPassword}
                    onChange={(e) => setStudentPassword(e.target.value)}
                    className="w-full bg-white border border-amber-300 font-mono text-xs py-1.5 px-3 rounded text-slate-950 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-2.5 rounded-xl text-xs flex items-center justify-center space-x-1 cursor-pointer disabled:opacity-50"
                >
                  <Plus size={14} />
                  <span>{loading ? 'Creating Student Profile...' : 'Commit Pupil details to DB'}</span>
                </button>
              </form>
            </div>

            {/* List side */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden lg:col-span-7">
              <div className="p-5 border-b border-slate-150 bg-slate-50/50">
                <h4 className="font-bold text-slate-900 text-sm">Full Class Lists (Database)</h4>
                <p className="text-[11px] text-slate-500 mt-1">Direct representation of students who view schedules and terminal exam results</p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse text-slate-600">
                  <thead>
                    <tr className="bg-slate-100 font-semibold text-slate-700">
                      <th className="p-4">Student ID</th>
                      <th className="p-4">Name</th>
                      <th className="p-4">Class</th>
                      <th className="p-4">Parent Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-150">
                    {students.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="p-6 text-center text-slate-400">Empty database records. Please register students.</td>
                      </tr>
                    ) : (
                      students.map((student) => (
                        <tr key={student.id} className="hover:bg-slate-50/20">
                          <td className="p-4 font-mono font-bold text-slate-900">{student.id}</td>
                          <td className="p-4 flex items-center space-x-3">
                            {student.passport_img ? (
                              <img src={student.passport_img} alt="Passport" className="w-8 h-8 rounded-full object-cover border border-slate-200" />
                            ) : (
                              <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400 font-bold text-[10px]">
                                {student.name.charAt(0).toUpperCase()}
                              </div>
                            )}
                            <span className="font-semibold text-slate-800">{student.name}</span>
                          </td>
                          <td className="p-4">{student.class_name} ({student.section})</td>
                          <td className="p-4 leading-normal">
                            <span className="font-medium block text-slate-700">{student.parent_name}</span>
                            <span className="text-[10px] text-slate-400 font-mono mt-0.5">{student.parent_phone}</span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* VIEW: CONFIGURE STATE COHORT - TEACHERS */}
        {activeTab === 'teachers' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm lg:col-span-5 space-y-4">
              <div>
                <h4 className="font-bold text-slate-900 text-sm">Register Faculty Teacher</h4>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Teachers require credentials to upload student marks.
                </p>
              </div>

              <form onSubmit={handleCreateTeacher} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-slate-700 text-xs font-semibold">Teacher Full Name</label>
                  <input
                    type="text"
                    required
                    value={teacherName}
                    onChange={(e) => setTeacherName(e.target.value)}
                    placeholder="Mr. Babajide Kolawole"
                    className="w-full bg-slate-50 border border-slate-250 py-2 px-3 text-xs rounded-lg text-slate-900 outline-none focus:border-emerald-500 outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-slate-700 text-xs font-semibold">Primary Section Focus</label>
                  <select
                    value={teacherSection}
                    onChange={(e) => setTeacherSection(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-250 py-2 px-3 text-xs rounded-lg text-slate-900 outline-none"
                  >
                    <option value="Nursery">Nursery Section Focus</option>
                    <option value="Primary">Primary Section Focus</option>
                    <option value="Secondary">Secondary Section Focus</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-slate-700 text-xs font-semibold">Faculty / Office Role Title</label>
                  <input
                    type="text"
                    required
                    value={teacherRoleTitle}
                    onChange={(e) => setTeacherRoleTitle(e.target.value)}
                    placeholder="Head of Mathematics Department"
                    className="w-full bg-slate-50 border border-slate-250 py-2 px-3 text-xs rounded-lg text-slate-900 outline-none focus:border-emerald-500 outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-slate-700 text-xs font-semibold">Subject Specialty / Topic</label>
                  <input
                    type="text"
                    required
                    value={teacherSpecialty}
                    onChange={(e) => setTeacherSpecialty(e.target.value)}
                    placeholder="Mathematics, English Studies"
                    className="w-full bg-slate-50 border border-slate-250 py-2 px-3 text-xs rounded-lg text-slate-900 outline-none focus:border-emerald-500 outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-slate-700 text-xs font-semibold">Portal Email Address</label>
                  <input
                    type="email"
                    required
                    value={teacherEmail}
                    onChange={(e) => setTeacherEmail(e.target.value)}
                    placeholder="maths.dept@blinkz.edu.ng"
                    className="w-full bg-slate-50 border border-slate-250 py-2 px-3 text-xs rounded-lg text-slate-900 outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="p-3.5 bg-amber-50 border border-amber-200 text-amber-850 rounded-xl space-y-1">
                  <div className="flex justify-between text-[11px] font-bold">
                    <span>Assigned Temp Password:</span>
                    <span className="font-mono text-emerald-800 text-[9px]">Secured backend hash</span>
                  </div>
                  <input
                    type="text"
                    value={teacherPassword}
                    onChange={(e) => setTeacherPassword(e.target.value)}
                    className="w-full bg-white border border-amber-300 font-mono text-xs py-1.5 px-3 rounded text-slate-950 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-2.5 rounded-xl text-xs flex items-center justify-center space-x-1 cursor-pointer"
                >
                  <Plus size={14} />
                  <span>{loading ? 'Creating Faculty Profile...' : 'Save Teacher Profile to DB'}</span>
                </button>
              </form>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden lg:col-span-7">
              <div className="p-5 border-b border-slate-150 bg-slate-50/50">
                <h4 className="font-bold text-slate-900 text-sm">Active Teacher/Staff Roster</h4>
                <p className="text-[11px] text-slate-500 mt-1">Designated subject leads. Use their respective Teacher login ID to input student report marks</p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-600 border-collapse">
                  <thead>
                    <tr className="bg-slate-100 font-semibold text-slate-700">
                      <th className="p-4">Staff ID</th>
                      <th className="p-4">Name</th>
                      <th className="p-4">Role / Department</th>
                      <th className="p-4">Specialty</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-150">
                    {teachers.map((teacher) => (
                      <tr key={teacher.id} className="hover:bg-slate-50/50">
                        <td className="p-4 font-mono font-bold text-slate-900">{teacher.id}</td>
                        <td className="p-4 font-semibold text-slate-800">{teacher.name}</td>
                        <td className="p-4 leading-normal">
                          <span className="block font-medium">{teacher.role_title}</span>
                          <span className="text-[9px] text-slate-400 uppercase tracking-widest font-mono block mt-0.5">{teacher.section} Section</span>
                        </td>
                        <td className="p-4">
                          <span className="bg-slate-100 border border-slate-200 font-semibold px-2.5 py-1 rounded text-slate-750 font-mono text-[10px]">
                            {teacher.subject_specialty}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* VIEW: CLASS SCHEDULES */}
        {activeTab === 'schedules' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm lg:col-span-5 space-y-4">
              <div>
                <h4 className="font-bold text-slate-900 text-sm">Create Class Schedule</h4>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Define daily slots. Pupils can view these schedules in their portal sheets.
                </p>
              </div>

              <form onSubmit={handleCreateSchedule} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-slate-700 text-xs font-semibold">Assign Class Target</label>
                  <select
                    value={schedClass}
                    onChange={(e) => setSchedClass(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-250 py-2 px-3 text-xs rounded-lg text-slate-900 outline-none"
                  >
                    <option value="Primary 1">Primary 1</option>
                    <option value="Primary 2">Primary 2</option>
                    <option value="Primary 3">Primary 3</option>
                    <option value="Primary 4">Primary 4</option>
                    <option value="Primary 5">Primary 5</option>
                    <option value="Primary 6">Primary 6</option>
                    <option value="JS S1">JS S1 (JSS1)</option>
                    <option value="JS S2">JS S2 (JSS2)</option>
                    <option value="JS S3">JS S3 (JSS3)</option>
                    <option value="SS S1">SS S1 (SSS1)</option>
                    <option value="SS S2">SS S2 (SSS2)</option>
                    <option value="SS S3">SS S3 (SSS3)</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-slate-700 text-xs font-semibold">Day of the Week</label>
                    <select
                      value={schedDay}
                      onChange={(e) => setSchedDay(e.target.value as any)}
                      className="w-full bg-slate-50 border border-slate-250 py-2 px-3 text-xs rounded-lg text-slate-900 outline-none"
                    >
                      <option value="Monday">Monday</option>
                      <option value="Tuesday">Tuesday</option>
                      <option value="Wednesday">Wednesday</option>
                      <option value="Thursday">Thursday</option>
                      <option value="Friday">Friday</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-slate-700 text-xs font-semibold">Time Slot</label>
                    <input
                      type="text"
                      required
                      value={schedTime}
                      onChange={(e) => setSchedTime(e.target.value)}
                      placeholder="08:30 AM - 09:30 AM"
                      className="w-full bg-slate-50 border border-slate-250 py-2 px-3 text-xs rounded-lg text-slate-900 outline-none focus:border-emerald-500 outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-slate-700 text-xs font-semibold">Subject Title</label>
                  <input
                    type="text"
                    required
                    value={schedSubj}
                    onChange={(e) => setSchedSubj(e.target.value)}
                    placeholder="Further Mathematics"
                    className="w-full bg-slate-50 border border-slate-250 py-2 px-3 text-xs rounded-lg text-slate-900 outline-none focus:border-emerald-500 outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-slate-700 text-xs font-semibold">Assigned Teacher Name</label>
                  <select
                    value={schedTeacher}
                    onChange={(e) => setSchedTeacher(e.target.value)}
                    required
                    className="w-full bg-slate-50 border border-slate-250 py-2 px-3 text-xs rounded-lg text-slate-900 outline-none"
                  >
                    <option value="">Select Instructor...</option>
                    {teachers.map((t) => (
                      <option key={t.id} value={t.name}>{t.name} ({t.subject_specialty})</option>
                    ))}
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-2.5 rounded-xl text-xs flex items-center justify-center space-x-1 cursor-pointer"
                >
                  <Plus size={14} />
                  <span>Create Schedule Line</span>
                </button>
              </form>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden lg:col-span-7">
              <div className="p-5 border-b border-slate-150 bg-slate-50/50">
                <h4 className="font-bold text-slate-900 text-sm">Committed Schedule Matrix</h4>
                <p className="text-[11px] text-slate-500 mt-1">Calendar routines displayed across students profiles inside the application</p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-600 border-collapse">
                  <thead>
                    <tr className="bg-slate-100 font-semibold text-slate-700">
                      <th className="p-4">Class Target</th>
                      <th className="p-4">Day</th>
                      <th className="p-4">Time Window</th>
                      <th className="p-4">Subject</th>
                      <th className="p-4">Teacher</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-150">
                    {schedules.map((sch) => (
                      <tr key={sch.id} className="hover:bg-slate-50/50">
                        <td className="p-4 font-semibold text-slate-900">{sch.class_name}</td>
                        <td className="p-4 font-medium text-emerald-800">{sch.day}</td>
                        <td className="p-4 font-mono text-[11px]">{sch.time_slot}</td>
                        <td className="p-4 font-bold text-slate-800">{sch.subject}</td>
                        <td className="p-4 text-slate-500">{sch.teacher_name}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* VIEW: PUBLISH NEWS */}
        {activeTab === 'news' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Form */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm lg:col-span-5 space-y-4">
              <div>
                <h4 className="font-bold text-slate-900 text-sm">Publish News Broadcast</h4>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Publishes news bulletins instantly onto the primary school landing page.
                </p>
              </div>

              <form onSubmit={handleCreateNews} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-slate-700 text-xs font-semibold">Title of Article</label>
                  <input
                    type="text"
                    required
                    value={newsTitle}
                    onChange={(e) => setNewsTitle(e.target.value)}
                    placeholder="Resumption Guidelines for Third Term"
                    className="w-full bg-slate-50 border border-slate-250 py-2.5 px-3 text-xs rounded-lg text-slate-900 outline-none focus:border-emerald-500 outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-slate-700 text-xs font-semibold">Broadcast Audience/Category</label>
                  <select
                    value={newsCategory}
                    onChange={(e) => setNewsCategory(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-250 py-2 px-3 text-xs rounded-lg text-slate-900 outline-none"
                  >
                    <option value="General">General / All Sections</option>
                    <option value="Nursery">Nursery Division Only</option>
                    <option value="Primary">Primary Pupils Only</option>
                    <option value="Secondary">Secondary Students Only</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-slate-700 text-xs font-semibold">Article Content Body (Detailed)</label>
                  <textarea
                    required
                    rows={6}
                    value={newsContent}
                    onChange={(e) => setNewsContent(e.target.value)}
                    placeholder="Enter school update, timetable details, event calendar highlights..."
                    className="w-full bg-slate-50 border border-slate-250 py-2 px-3 text-xs rounded-lg text-slate-900 outline-none focus:border-emerald-500 resize-none font-sans"
                  />
                </div>

                {/* News Image Field */}
                <div className="space-y-2 border-t border-slate-100 pt-3">
                  <label className="text-slate-700 text-xs font-semibold block">Article Image Accessory (Optional)</label>
                  <div className="flex flex-col gap-2">
                    {newsImage ? (
                      <div className="relative w-full h-32 bg-slate-100 rounded-xl overflow-hidden border border-slate-200">
                        <img src={newsImage} alt="Article Preview" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => setNewsImage('')}
                          className="absolute inset-0 bg-black/60 text-white font-bold text-xs flex items-center justify-center hover:opacity-100 transition opacity-0 cursor-pointer"
                        >
                          Remove Image
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center space-x-2.5">
                        <label className="flex-1 border border-dashed border-slate-250 hover:border-emerald-500 rounded-lg p-2.5 bg-slate-50 flex flex-col items-center justify-center text-center cursor-pointer font-sans">
                          <Image size={16} className="text-slate-400 mb-0.5" />
                          <span className="text-[10px] text-slate-500 font-semibold truncate">
                            Upload Bulletin Image (Max 1MB)
                          </span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              if (file.size > 1 * 1024 * 1024) {
                                alert("Bulletin image must be under 1MB.");
                                return;
                              }
                              const r = new FileReader();
                              r.onloadend = () => {
                                setNewsImage(r.result as string);
                              };
                              r.readAsDataURL(file);
                            }}
                            className="hidden"
                          />
                        </label>
                      </div>
                    )}
                    <input
                      type="text"
                      value={newsImage.startsWith('data:') ? '' : newsImage}
                      onChange={(e) => setNewsImage(e.target.value)}
                      placeholder="Or paste external image URL (e.g. https://...)"
                      className="w-full bg-slate-50 border border-slate-250 py-2 px-3 text-[11px] rounded-lg text-slate-900 outline-none"
                    />
                  </div>
                </div>

                {/* News Video Field */}
                <div className="space-y-1.5 pt-1">
                  <label className="text-slate-700 text-xs font-semibold block">Article Video Attachment (Optional)</label>
                  <p className="text-[9px] text-slate-400">Add a YouTube video link or direct MP4 URL to enrich the bulletin.</p>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newsVideo}
                      onChange={(e) => setNewsVideo(e.target.value)}
                      placeholder="Paste YouTube or MP4 link (e.g. https://www.youtube.com/watch?v=...)"
                      className="w-full bg-slate-50 border border-slate-250 py-2 px-3 text-xs rounded-lg text-slate-900 outline-none focus:border-emerald-500"
                    />
                    {newsVideo && (
                      <button
                        type="button"
                        onClick={() => setNewsVideo('')}
                        className="px-2.5 bg-slate-100 hover:bg-slate-200 border border-slate-250 rounded-lg text-slate-650 cursor-pointer text-xs"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-2.5 rounded-xl text-xs flex items-center justify-center space-x-1.5 cursor-pointer"
                >
                  <Send size={13} />
                  <span>{loading ? 'Broadcasting Article...' : 'Broadcast live to Landing Page'}</span>
                </button>
              </form>
            </div>

            {/* List */}
            <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
              <div>
                <h4 className="font-bold text-slate-900 text-sm">Review Broadcasted Board</h4>
                <p className="text-[11px] text-slate-500 mt-0.5">Articles that are live and visible to visiting parents and public patrons</p>
              </div>

              <div className="space-y-4">
                {news.length === 0 ? (
                  <p className="text-center py-6 text-slate-400 text-xs">No announcements broadcasted yet.</p>
                ) : (
                  news.map((item) => (
                    <div key={item.id} className="p-4 bg-slate-50 rounded-xl border border-slate-150 space-y-2.5">
                      <div className="flex justify-between items-center text-[10px]">
                        <span className="font-bold uppercase text-emerald-800">{item.category} Announcement</span>
                        <span className="text-slate-400 font-mono">{new Date(item.published_at).toLocaleDateString()}</span>
                      </div>
                      <h5 className="font-extrabold text-slate-900 text-xs">{item.title}</h5>
                      
                      {item.image && (
                        <div className="w-full h-28 rounded-lg overflow-hidden border border-slate-200">
                          <img src={item.image} alt="News Image Attachment" className="w-full h-full object-cover" />
                        </div>
                      )}
                      
                      {item.video && (
                        <div className="w-full h-28 rounded-lg overflow-hidden border border-slate-200 relative bg-slate-950 flex flex-col items-center justify-center p-2 text-center text-white space-y-1">
                          <span className="text-[10px] text-amber-400 font-mono font-bold">🎥 Video Linked</span>
                          <span className="text-[9px] text-slate-300 font-mono truncate max-w-xs">{item.video}</span>
                        </div>
                      )}

                      <p className="text-slate-650 text-slate-500 text-[11px] font-light leading-relaxed line-clamp-3">{item.content}</p>
                      <div className="text-[9px] text-slate-400 font-medium pt-2 border-t border-slate-200 flex justify-between">
                        <span>By: {item.author}</span>
                        <span className="font-mono">ID: {item.id}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* VIEW: BILLING & FINANCIALS */}
        {activeTab === 'finance' && (
          <div className="space-y-8 animate-fade-in">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              
              {/* Box 1: Add Payment Target (Left Column) */}
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm lg:col-span-5 space-y-4">
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">Add New Student Billing Item</h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Configure a school fee, Levy, event charge, or mandatory handbook students must pay for on their portals.
                  </p>
                </div>

                <form onSubmit={async (e) => {
                  e.preventDefault();
                  if (!newPayTitle || !newPayAmount || !newPayDueDate) {
                    triggerFeedback(null, "Please fulfill all required fields.");
                    return;
                  }
                  setLoading(true);
                  try {
                    const res = await fetch('/api/payments', {
                      method: 'POST',
                      headers: {'Content-Type': 'application/json'},
                      body: JSON.stringify({
                        title: newPayTitle,
                        amount: newPayAmount,
                        description: newPayDesc,
                        due_date: newPayDueDate,
                        section_target: newPaySection
                      })
                    });
                    const resJson = await res.json();
                    if (!res.ok) {
                      triggerFeedback(null, resJson.error || "Could not publish payment.");
                    } else {
                      triggerFeedback("New payment item published successfully!");
                      setNewPayTitle('');
                      setNewPayAmount('');
                      setNewPayDesc('');
                      setNewPayDueDate('');
                      setNewPaySection('All');
                      loadAllRecords();
                    }
                  } catch (err) {
                    triggerFeedback(null, "Server communications error.");
                  } finally {
                    setLoading(false);
                  }
                }} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-slate-705 text-xs font-semibold">Title of Payment *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 3rd Term Tuition Fees, uniform sets, etc"
                      value={newPayTitle}
                      onChange={(e) => setNewPayTitle(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-250 py-2 px-3 text-xs rounded-lg text-slate-900 outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-slate-705 text-xs font-semibold">Amount (NGN ₦) *</label>
                      <input
                        type="number"
                        required
                        placeholder="e.g. 75000"
                        value={newPayAmount}
                        onChange={(e) => setNewPayAmount(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-250 py-2 px-3 text-xs rounded-lg text-slate-900 outline-none focus:border-emerald-500"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-slate-705 text-xs font-semibold">Due Date *</label>
                      <input
                        type="date"
                        required
                        value={newPayDueDate}
                        onChange={(e) => setNewPayDueDate(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-250 py-2 px-3 text-xs rounded-lg text-slate-900 outline-none focus:border-emerald-500"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-slate-705 text-xs font-semibold">Division Target Cohort *</label>
                    <select
                      value={newPaySection}
                      onChange={(e) => setNewPaySection(e.target.value as any)}
                      className="w-full bg-slate-50 border border-slate-250 py-2 px-3 text-xs rounded-lg text-slate-900 outline-none"
                    >
                      <option value="All">All Division Levels (Nursery / Primary / High School)</option>
                      <option value="Nursery">Nursery Division Only</option>
                      <option value="Primary">Primary Elementary Pupils Only</option>
                      <option value="Secondary">Secondary JSS/SSS High Students Only</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-slate-705 text-xs font-semibold">Short Info (Optional)</label>
                    <textarea
                      rows={3}
                      placeholder="e.g. Please register your payment references, check the uniform sizes with Mrs. Alao."
                      value={newPayDesc}
                      onChange={(e) => setNewPayDesc(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-250 py-2 px-3 text-xs rounded-lg text-slate-900 outline-none focus:border-emerald-500 resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-2.5 rounded-xl text-xs flex items-center justify-center space-x-1 cursor-pointer"
                  >
                    <Plus size={14} />
                    <span>Publish Fee Requirement</span>
                  </button>
                </form>
              </div>

              {/* Box 1.2 View Active published school bills */}
              <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">Active School Fees & Fee Requirements</h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">Below are the items parents and students see as outstanding charges in their dashboard lines.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {paymentItems.length === 0 ? (
                    <p className="text-center py-6 text-slate-400 text-xs col-span-2 col-span-2">No billing items recorded. Create items above.</p>
                  ) : (
                    paymentItems.map((pi) => (
                      <div key={pi.id} className="p-4 bg-slate-50 border border-slate-150 rounded-xl space-y-2">
                        <div className="flex justify-between items-center bg-slate-100 p-1.5 rounded-lg">
                          <span className="text-[11px] font-bold py-0.5 px-2 bg-emerald-100 text-emerald-950 rounded border border-emerald-250 font-mono">₦{pi.amount.toLocaleString()}</span>
                          <span className="text-[9px] font-sans text-amber-800 bg-amber-50 font-bold p-1 rounded uppercase tracking-wider">{pi.section_target} Target</span>
                        </div>
                        <h5 className="font-bold text-slate-950 text-xs leading-normal">{pi.title}</h5>
                        {pi.description && <p className="text-[10px] text-slate-500 font-light leading-snug">{pi.description}</p>}
                        <div className="pt-2 border-t border-slate-200 flex justify-between items-center text-[10px] text-slate-400 font-mono">
                          <span>Due: {pi.due_date}</span>
                          <span>ID: {pi.id}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Box 2: Verification Board for Student receipts (Full width) */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="p-5 border-b border-slate-150 bg-slate-50/50 flex flex-col sm:flex-row justify-between sm:items-center">
                <div>
                  <h4 className="font-bold text-slate-950 text-sm">Student Payment Receipts Verification Desk</h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">Inspect references submitted by students to certify their compliance.</p>
                </div>
                <div className="text-[10px] text-[#fbbf24] bg-emerald-950/90 py-1.5 px-3 rounded-lg border border-emerald-900 flex items-center mt-2 sm:mt-0 font-mono font-semibold">
                  Pending Verification: {receipts.filter(r => r.status === 'pending').length} submissions
                </div>
              </div>

              <div className="overflow-x-auto text-[11px]">
                <table className="w-full text-left text-xs text-slate-600 border-collapse">
                  <thead>
                    <tr className="bg-slate-100 font-semibold text-slate-700 font-mono">
                      <th className="p-4">Student & Class</th>
                      <th className="p-4">Billing Item Target</th>
                      <th className="p-4 text-emerald-800">Amount Paid</th>
                      <th className="p-4">Bank & Reference</th>
                      <th className="p-4 text-center">Status</th>
                      <th className="p-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-150">
                    {receipts.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="p-6 text-center text-slate-400 text-xs">No payment references submitted by students yet.</td>
                      </tr>
                    ) : (
                      receipts.map((sub) => (
                        <tr key={sub.id} className="hover:bg-slate-50/30">
                          <td className="p-4">
                            <span className="font-bold text-slate-900 block">{sub.student_name}</span>
                            <span className="text-[10px] text-slate-400 font-mono block mt-0.5">{sub.student_id} • Class: {sub.class_name}</span>
                          </td>
                          <td className="p-4">
                            <span className="font-bold text-slate-800 block">{sub.payment_item_title}</span>
                          </td>
                          <td className="p-4 font-mono font-bold text-emerald-800 text-sm">
                            ₦{sub.amount_paid.toLocaleString()}
                          </td>
                          <td className="p-4 leading-normal">
                            <span className="block font-medium text-slate-700">{sub.bank_name}</span>
                            <span className="block text-[10px] text-slate-400 font-mono mt-0.5">Ref: {sub.reference_no}</span>
                            <span className="block text-[9px] text-slate-400">Paid on: {sub.payment_date}</span>
                            {sub.receipt_img && (
                              <div className="mt-1.5 flex items-center space-x-1 font-mono text-[9px] bg-slate-100 p-1.5 rounded max-w-fit border border-slate-200">
                                <span className="text-slate-500">📎 Attached proof:</span>
                                <a href={sub.receipt_img} download={`Receipt_${sub.reference_no}.png`} className="text-emerald-700 hover:underline flex items-center font-bold">
                                  <span>Download receipt</span>
                                  <ExternalLink size={10} className="ml-0.5" />
                                </a>
                              </div>
                            )}
                          </td>
                          <td className="p-4 text-center">
                            <span className={`px-2.5 py-1 rounded-full text-[9px] font-bold uppercase border inline-block ${
                              sub.status === 'verified' ? 'bg-emerald-50 text-emerald-800 border-emerald-250' :
                              sub.status === 'rejected' ? 'bg-red-50 text-red-800 border-red-200' :
                              'bg-amber-50 text-amber-800 border-amber-200'
                            }`}>
                              {sub.status}
                            </span>
                            {sub.admin_remarks && (
                              <p className="text-[9px] text-slate-500 leading-tight mt-1 font-light italic">Remarks: {sub.admin_remarks}</p>
                            )}
                          </td>
                          <td className="p-4 text-right">
                            {sub.status === 'pending' ? (
                              verifyingReceiptId === sub.id ? (
                                <div className="space-y-2 max-w-[200px] ml-auto">
                                  <textarea
                                    className="w-full bg-slate-50 p-1.5 border border-slate-250 focus:outline-none text-[10px] rounded resize-none text-slate-800"
                                    placeholder="Write remark (e.g. Confirmed on Bank Portal)"
                                    rows={2}
                                    value={verificationRemarks}
                                    onChange={(e) => setVerificationRemarks(e.target.value)}
                                  />
                                  <div className="flex space-x-1.5 justify-end">
                                    <button
                                      onClick={async () => {
                                        if (!verificationRemarks) {
                                          alert("Remark is required to complete verification.");
                                          return;
                                        }
                                        setLoading(true);
                                        try {
                                          const res = await fetch('/api/receipts/verify', {
                                            method: 'POST',
                                            headers: {'Content-Type': 'application/json'},
                                            body: JSON.stringify({
                                              receipt_id: sub.id,
                                              status: 'verified',
                                              admin_remarks: verificationRemarks
                                            })
                                          });
                                          const data = await res.json();
                                          if (res.ok) {
                                            triggerFeedback("Receipt verified successfully.");
                                            setVerifyingReceiptId(null);
                                            setVerificationRemarks('');
                                            loadAllRecords();
                                          } else {
                                            triggerFeedback(null, data.error || "Update operation failed.");
                                          }
                                        } catch (e) {
                                          triggerFeedback(null, "Server communication failed.");
                                        } finally {
                                          setLoading(false);
                                        }
                                      }}
                                      className="py-1 px-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded text-[10px] cursor-pointer"
                                    >
                                      Approve
                                    </button>
                                    <button
                                      onClick={async () => {
                                        if (!verificationRemarks) {
                                          alert("Remark is required to record rejection reason.");
                                          return;
                                        }
                                        setLoading(true);
                                        try {
                                          const res = await fetch('/api/receipts/verify', {
                                            method: 'POST',
                                            headers: {'Content-Type': 'application/json'},
                                            body: JSON.stringify({
                                              receipt_id: sub.id,
                                              status: 'rejected',
                                              admin_remarks: verificationRemarks
                                            })
                                          });
                                          const data = await res.json();
                                          if (res.ok) {
                                            triggerFeedback("Receipt submission rejected.");
                                            setVerifyingReceiptId(null);
                                            setVerificationRemarks('');
                                            loadAllRecords();
                                          } else {
                                            triggerFeedback(null, data.error || "Update operation failed.");
                                          }
                                        } catch (e) {
                                          triggerFeedback(null, "Server communication failed.");
                                        } finally {
                                          setLoading(false);
                                        }
                                      }}
                                      className="py-1 px-2.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded text-[10px] cursor-pointer"
                                    >
                                      Reject
                                    </button>
                                    <button
                                      onClick={() => {
                                        setVerifyingReceiptId(null);
                                        setVerificationRemarks('');
                                      }}
                                      className="py-1 px-1.5 bg-slate-200 hover:bg-slate-300 rounded text-[10px] text-slate-700 cursor-pointer"
                                    >
                                      Cancel
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                <button
                                  onClick={() => {
                                    setVerifyingReceiptId(sub.id);
                                    setVerificationRemarks('');
                                  }}
                                  className="bg-emerald-50 text-emerald-850 hover:bg-emerald-100 border border-emerald-250 py-1.5 px-3 rounded-lg font-bold text-[10px] transition cursor-pointer"
                                >
                                  Process Proof Reference
                                </button>
                              )
                            ) : (
                              <span className="text-[10px] text-slate-400 italic font-mono">Processed</span>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* VIEW: ADMISSIONS INBOX */}
        {activeTab === 'admissions' && (
          <div className="space-y-6 animate-fade-in animate-duration-200">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-150 pb-4 mb-6">
                <div>
                  <h4 className="font-extrabold text-[#111827] text-base">Admissions Application Inbox</h4>
                  <p className="text-xs text-slate-500 mt-0.5">Review candidate details, Union Bank payment slips, and admit applicants.</p>
                </div>
                <div className="text-[11px] font-mono font-bold text-amber-700 bg-amber-50 rounded-lg px-2.5 py-1 mt-2 sm:mt-0">
                  Application Cost: ₦5,000 Group Rate
                </div>
              </div>

              {/* Admission Category Counters */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                <div className="bg-amber-50/50 p-4 rounded-xl border border-amber-200">
                  <span className="text-[10px] text-slate-500 font-extrabold uppercase font-mono">Pending Forms</span>
                  <span className="text-xl font-bold text-slate-850 block mt-1">{admissions.filter(a => a.status === 'pending').length} Required Review</span>
                </div>
                <div className="bg-emerald-50/50 p-4 rounded-xl border border-emerald-200">
                  <span className="text-[10px] text-slate-500 font-extrabold uppercase font-mono">Approved Candidates</span>
                  <span className="text-xl font-bold text-slate-850 block mt-1">{admissions.filter(a => a.status === 'approved').length} Admitted</span>
                </div>
                <div className="bg-red-50/50 p-4 rounded-xl border border-red-200">
                  <span className="text-[10px] text-slate-500 font-extrabold uppercase font-mono">Rejected Forms</span>
                  <span className="text-xl font-bold text-slate-850 block mt-1">{admissions.filter(a => a.status === 'rejected').length} Declined</span>
                </div>
              </div>

              {/* Table list */}
              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-semibold">
                        <th className="p-3">Reference / Date</th>
                        <th className="p-3">Candidate</th>
                        <th className="p-3">Target Class</th>
                        <th className="p-3">Parent Name & Email</th>
                        <th className="p-3">Bank Slip</th>
                        <th className="p-3">Status</th>
                        <th className="p-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-150">
                      {admissions.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="p-8 text-center text-slate-400">
                            No online admission applications submitted. Candidates can apply from the login screen or landing links!
                          </td>
                        </tr>
                      ) : (
                        admissions.map((app) => (
                          <tr key={app.id} className="hover:bg-slate-50/40 transition">
                            <td className="p-3 font-mono">
                              <span className="font-bold text-emerald-800 text-[11px] block">{app.id}</span>
                              <span className="text-[10px] text-slate-400">{new Date(app.submitted_at).toLocaleDateString()}</span>
                            </td>
                            <td className="p-3 font-semibold text-slate-900 capitalize">
                              {app.candidate_name}
                              <span className="block text-[10px] font-normal text-slate-400">DOB: {app.dob} ({app.gender})</span>
                            </td>
                            <td className="p-3">
                              <span className="font-semibold text-slate-800">{app.class_applied}</span>
                              <span className="block text-[10px] text-slate-400">{app.section} Category</span>
                            </td>
                            <td className="p-3">
                              <span className="block font-medium text-slate-800">{app.parent_name}</span>
                              <span className="block text-[11px] font-mono text-slate-400">{app.parent_email} • {app.parent_phone}</span>
                            </td>
                            <td className="p-3">
                              {app.receipt_img ? (
                                <button
                                  onClick={() => setViewingReceiptSlipUrl(app.receipt_img)}
                                  className="inline-flex items-center space-x-1 hover:text-emerald-800 text-emerald-700 font-bold transition px-2 py-1 bg-emerald-50 rounded border border-emerald-100 cursor-pointer text-[10px]"
                                >
                                  <Image size={11} />
                                  <span>View Slip</span>
                                </button>
                              ) : (
                                <span className="text-slate-400 font-light text-[10px]">No attachment</span>
                              )}
                            </td>
                            <td className="p-3">
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${
                                app.status === 'approved' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                                app.status === 'rejected' ? 'bg-red-50 text-red-700 border-red-200' :
                                'bg-amber-50 text-amber-700 border-amber-200 animate-pulse'
                              }`}>
                                {app.status}
                              </span>
                            </td>
                            <td className="p-3 text-right">
                              {app.status === 'pending' ? (
                                <div className="space-x-1.5 inline-flex relative">
                                  {verifyingAdmissionId === app.id ? (
                                    <div className="bg-white border border-slate-200 p-3.5 rounded-xl text-left max-w-sm space-y-2.5 absolute z-30 right-0 mt-2 shadow-2xl min-w-[280px]">
                                      <span className="text-[10px] font-extrabold text-slate-500 block uppercase font-mono">Admission Review comments</span>
                                      <textarea
                                        required
                                        placeholder="Enter decision note (e.g. Approved. Welcome to Edu Academy!)"
                                        value={admissionRemarks}
                                        onChange={(e) => setAdmissionRemarks(e.target.value)}
                                        className="w-full bg-white border border-slate-250 rounded-lg p-2 text-xs text-slate-800 focus:outline-none focus:border-emerald-500"
                                        rows={2}
                                      />
                                      <div className="flex justify-end space-x-1">
                                        <button
                                          onClick={() => setVerifyingAdmissionId(null)}
                                          className="px-2.5 py-1.5 bg-slate-100 text-slate-650 hover:bg-slate-200 rounded text-[10px] font-bold cursor-pointer"
                                        >
                                          Cancel
                                        </button>
                                        <button
                                          onClick={() => handleVerifyAdmission(app.id, 'rejected')}
                                          className="px-2.5 py-1.5 bg-red-50 text-red-750 hover:bg-red-100 rounded text-[10px] font-bold cursor-pointer border border-red-200"
                                        >
                                          Reject
                                        </button>
                                        <button
                                          onClick={() => handleVerifyAdmission(app.id, 'approved')}
                                          className="px-2.5 py-1.5 bg-emerald-800 hover:bg-emerald-950 text-white rounded text-[10px] font-extrabold cursor-pointer"
                                        >
                                          Admit & Provision
                                        </button>
                                      </div>
                                    </div>
                                  ) : (
                                    <button
                                      onClick={() => {
                                        setVerifyingAdmissionId(app.id);
                                        setAdmissionRemarks('Approved, welcome to Edu Academy.');
                                      }}
                                      className="py-1 px-3 bg-emerald-850 hover:bg-emerald-900 text-white font-extrabold text-[10px] rounded hover:shadow-xs cursor-pointer"
                                    >
                                      Decide Application
                                    </button>
                                  )}
                                </div>
                              ) : (
                                <div className="text-[10px] text-slate-500 italic max-w-[150px] truncate">
                                  Remarks: {app.admin_remarks || 'None'}
                                </div>
                              )}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* VIEW: ADMIN SETTINGS - CHANGE LOGIN DETAILS */}
        {activeTab === 'settings' && (
          <div className="max-w-2xl bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6 animate-fade-in mx-auto">
            <div className="flex items-center space-x-3 border-b border-slate-150 pb-4">
              <div className="p-2.5 bg-amber-50 text-amber-800 rounded-xl border border-amber-150">
                <KeyRound size={22} className="text-amber-700" />
              </div>
              <div>
                <h4 className="font-extrabold text-slate-900 text-base">Modify Academic Administrator Credentials</h4>
                <p className="text-[11px] text-slate-500 mt-0.5">Secure override settings to customize administrative username and passphrase.</p>
              </div>
            </div>

            <div className="p-4 bg-amber-50 text-amber-850 border border-amber-200 rounded-2xl flex items-start space-x-3 text-xs leading-relaxed">
              <ShieldAlert size={18} className="text-amber-800 flex-shrink-0 mt-0.5" />
              <div>
                <span className="font-extrabold">Emergency Safety Protocol Required: </span>
                Your changed password must be known to the authorized platform developer. Changing credentials will trigger an automated plaintext alert record to <strong className="font-mono text-emerald-850">developer_awareness.json</strong> on the root container so developers tracking server logs remain fully sync-aware of the credentials to retain administrative access under any platform reset emergency.
              </div>
            </div>

            <form onSubmit={async (e) => {
              e.preventDefault();
              if (adminUsername.length < 3 || adminPassword.length < 5) {
                triggerFeedback(null, "Username must be at least 3 characters. Passcode must be at least 5.");
                return;
              }
              setLoading(true);
              try {
                const res = await fetch('/api/admin/change-credentials', {
                  method: 'POST',
                  headers: {'Content-Type': 'application/json'},
                  body: JSON.stringify({
                    new_username: adminUsername,
                    new_password: adminPassword,
                    admin_id: user.id
                  })
                });
                const data = await res.json();
                if (res.ok) {
                  triggerFeedback("Admin login details updated perfectly! Developer awareness log recorded.");
                  setAdminPassword('');
                  loadAllRecords();
                } else {
                  triggerFeedback(null, data.error || "Update unsuccessful.");
                }
              } catch (err) {
                triggerFeedback(null, "Server credentials change query failed.");
              } finally {
                setLoading(false);
              }
            }} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-slate-700 text-xs font-semibold block">New Admin Username / Login ID</label>
                <input
                  type="text"
                  required
                  value={adminUsername}
                  onChange={(e) => setAdminUsername(e.target.value)}
                  placeholder="admin"
                  className="w-full bg-slate-50 border border-slate-250 py-2.5 px-3 text-xs rounded-xl text-slate-900 outline-none focus:border-amber-500 font-mono text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-slate-700 text-xs font-semibold block">New Plaintext Password / Passcode</label>
                <input
                  type="password"
                  required
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  placeholder="Enter secure password (plaintext)"
                  className="w-full bg-slate-50 border border-slate-250 py-2.5 px-3 text-xs rounded-xl text-slate-900 outline-none focus:border-amber-500 font-mono text-xs"
                />
                <p className="text-[10px] text-slate-400 font-light">Password will be securely encrypted in the DB, and automatically trace-notified to the developer.</p>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-amber-400 hover:bg-amber-500 text-emerald-950 font-bold py-3 px-4 rounded-xl text-xs flex items-center justify-center space-x-1 cursor-pointer disabled:opacity-50"
              >
                <Check size={14} />
                <span>{loading ? 'Processing protocol changes...' : 'Activate Changes & Notify Developer'}</span>
              </button>
            </form>
          </div>
        )}
      </main>

      {/* Receipts Lightbox Overlay Modal */}
      {viewingReceiptSlipUrl && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-slate-200 max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col shadow-2xl">
            <div className="p-4 border-b border-slate-150 flex justify-between items-center bg-slate-50/50">
              <span className="font-extrabold text-xs text-slate-900 uppercase font-mono tracking-wider">Submitted Pay proof Slip attachment</span>
              <button
                onClick={() => setViewingReceiptSlipUrl(null)}
                className="p-1 text-slate-400 hover:text-slate-800 hover:bg-slate-100 rounded-lg cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            <div className="p-6 overflow-y-auto flex items-center justify-center bg-slate-100/50 flex-1">
              <img
                src={viewingReceiptSlipUrl}
                alt="Uploaded Payment Proof receipt"
                className="max-w-full max-h-[60vh] object-contain rounded-xl shadow-xs border border-slate-200/80"
              />
            </div>
            <div className="p-4 bg-slate-50 border-t border-slate-150 flex justify-end">
              <button
                onClick={() => setViewingReceiptSlipUrl(null)}
                className="px-5 py-2 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl text-xs cursor-pointer animate-fade-in"
              >
                Close Slip
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
