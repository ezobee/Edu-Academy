/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { GraduationCap, Calendar, FileText, Download, Award, ShieldCheck, Mail, LogOut, Loader2, CreditCard, CheckCircle, AlertCircle, UploadCloud, Clock, CheckCircle2, ShieldAlert, FileSearch, Trash, Plus, X, Menu } from 'lucide-react';
import { User, Student, ClassSchedule, Result, PaymentItem, ReceiptSubmission } from '../types';

interface StudentPortalProps {
  user: User;
  onLogout: () => void;
}

export default function StudentPortal({ user, onLogout }: StudentPortalProps) {
  const [activeTab, setActiveTab] = useState<'report' | 'finance'>('report');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profile, setProfile] = useState<Student | null>(null);
  const [schedules, setSchedules] = useState<ClassSchedule[]>([]);
  const [results, setResults] = useState<Result[]>([]);
  const [selectedTerm, setSelectedTerm] = useState<'1st Term' | '2nd Term' | '3rd Term'>('2nd Term');
  
  // Finance integration states
  const [paymentItems, setPaymentItems] = useState<PaymentItem[]>([]);
  const [submittedReceipts, setSubmittedReceipts] = useState<ReceiptSubmission[]>([]);

  // Receipt submission form state
  const [focussedPayItem, setFocussedPayItem] = useState<PaymentItem | null>(null);
  const [selectedItemId, setSelectedItemId] = useState<string>('general');
  const [customTitle, setCustomTitle] = useState<string>('');
  const [bankName, setBankName] = useState('');
  const [refNo, setRefNo] = useState('');
  const [payAmount, setPayAmount] = useState('');
  const [payDate, setPayDate] = useState('');
  const [receiptImg, setReceiptImg] = useState(''); // Base64 proof string

  // Feedback notifications
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  
  const [loading, setLoading] = useState(true);
  const [uploadingState, setUploadingState] = useState(false);
  const [viewingReceipt, setViewingReceipt] = useState<ReceiptSubmission | null>(null);

  useEffect(() => {
    loadStudentInfo();
  }, []);

  const triggerFeedback = (success: string | null, error: string | null = null) => {
    setSuccessMsg(success);
    setErrorMsg(error);
    setTimeout(() => {
      setSuccessMsg(null);
      setErrorMsg(null);
    }, 4500);
  };

  const loadStudentInfo = async () => {
    try {
      // Fetch student profiles, schedules, results, payments, receipts
      const [resStudents, resSchedules, resResults, resPayments, resReceipts] = await Promise.all([
        fetch('/api/students').then((r) => r.json()),
        fetch('/api/schedules').then((r) => r.json()),
        fetch(`/api/results/student/${user.username}`).then((r) => r.json()),
        fetch('/api/payments').then((r) => r.json()).catch(() => ({ paymentItems: [] })),
        fetch('/api/receipts').then((r) => r.json()).catch(() => ({ submissions: [] }))
      ]);

      if (resStudents.students) {
        const matchingProfile = resStudents.students.find(
          (s: Student) => s.id.toLowerCase() === user.username.toLowerCase()
        );
        if (matchingProfile) {
          setProfile(matchingProfile);
        }
      }

      if (resSchedules.schedules) {
        setSchedules(resSchedules.schedules);
      }

      if (resResults.results) {
        setResults(resResults.results);
      }

      if (resPayments.paymentItems) {
        setPaymentItems(resPayments.paymentItems);
      }

      if (resReceipts.submissions) {
        // Filter student's receipts
        const myReceipts = resReceipts.submissions.filter(
          (r: ReceiptSubmission) => r.student_id.toLowerCase() === user.username.toLowerCase()
        );
        setSubmittedReceipts(myReceipts);
      }
    } catch (err) {
      console.error('Error fetching student portal matrices', err);
    } finally {
      setLoading(false);
    }
  };

  // Filter schedules to only match this student's assigned class
  const classTarget = profile ? profile.class_name : 'JS S1';
  const mySchedules = schedules.filter(
    (s) => s.class_name.toLowerCase() === classTarget.toLowerCase()
  );

  // Group schedules by weekday
  const weekDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'] as const;

  // Filter academic results matching chosen term
  const termResults = results.filter((r) => r.term === selectedTerm);

  // Math totals
  const totalScoreAllocated = termResults.reduce((acc, curr) => acc + curr.total_score, 0);
  const averagePercentage = termResults.length > 0 
    ? (totalScoreAllocated / termResults.length).toFixed(1) 
    : '0.0';

  const outstandingDues = "Nil (Cleared)";

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col md:flex-row font-sans">
      
      {/* Mobile Sticky Nav with Hamburger Button */}
      <div className="md:hidden bg-slate-900 text-white px-5 py-4 border-b border-slate-950 flex justify-between items-center sticky top-0 z-50 shadow-md print:hidden">
        <div className="flex items-center space-x-2.5">
          <div className="bg-amber-400 text-slate-950 p-2 rounded-xl border border-amber-300 shadow">
            <GraduationCap size={16} />
          </div>
          <div>
            <h2 className="font-bold text-xs text-white tracking-tight">Student Portal</h2>
            <p className="text-[9px] text-amber-400 font-mono">Edu Academy Results</p>
          </div>
        </div>
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
        >
          {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Sidebar Section */}
      <aside className={`w-full md:w-64 bg-slate-900 text-slate-100 flex-shrink-0 flex flex-col justify-between border-r border-slate-950 shadow-xl transition-all print:hidden ${
        mobileMenuOpen ? 'block' : 'hidden md:flex'
      }`}>
        <div className="p-6 space-y-6">
          <div className="flex items-center space-x-2.5 pb-6 border-b border-slate-800/60">
            <div className="bg-amber-400 text-slate-950 p-2.5 rounded-xl border border-amber-300 shadow">
              <GraduationCap size={18} />
            </div>
            <div>
              <h2 className="font-bold text-sm text-white tracking-tight">Student Portal</h2>
              <p className="text-[10px] text-amber-400 font-mono">Edu Academy Results</p>
            </div>
          </div>

          {loading ? (
            <div className="py-12 text-center text-slate-400 flex flex-col items-center justify-center space-y-2">
              <Loader2 size={18} className="animate-spin text-amber-400" />
              <span className="text-[10px] font-mono">Pulling profile...</span>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <p className="text-slate-500 text-[9px] font-mono uppercase font-bold tracking-wider">MEMBER / PUPIL</p>
                <h4 className="font-bold text-sm text-white mt-0.5 leading-normal">{user.name}</h4>
                <p className="text-[10px] text-emerald-400 font-semibold mt-0.5 font-mono">ID CODE: {profile?.id}</p>
              </div>

              <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800/80 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-400">Class:</span>
                  <span className="font-bold text-white font-mono">{profile?.class_name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Section:</span>
                  <span className="font-bold text-[#fbbf24]">{profile?.section}</span>
                </div>
                <div className="flex justify-between border-t border-slate-800/80 pt-2 text-[10px]">
                  <span className="text-slate-400">Parent:</span>
                  <span className="font-semibold text-slate-200 truncate max-w-[110px]">{profile?.parent_name}</span>
                </div>
              </div>

              {/* Quick Academic Performance Panel */}
              <div className="bg-gradient-to-r from-emerald-900/30 to-amber-900/25 p-4 rounded-xl border border-white/5 space-y-1.5 text-xs text-slate-300">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] text-slate-400 font-semibold uppercase">Overall Avg ({selectedTerm})</span>
                  <Award size={12} className="text-amber-400" />
                </div>
                <p className="text-xl font-black text-white font-mono">{averagePercentage}%</p>
                <p className="text-[9px] text-slate-400 leading-normal">
                  Weighted outcome across {termResults.length} reported terminal score sheet segments.
                </p>
              </div>

              {/* Portal Tab Navigation */}
              <div className="space-y-1 pt-4 border-t border-slate-800/50">
                <p className="text-slate-500 text-[9px] font-mono uppercase tracking-wider pl-1 mb-1 font-bold">PORTAL AREAS</p>
                
                <button
                  onClick={() => { setActiveTab('report'); setMobileMenuOpen(false); }}
                  className={`w-full text-left py-2 px-3 rounded-lg text-xs font-semibold flex items-center space-x-2 transition-all cursor-pointer ${
                    activeTab === 'report' ? 'bg-emerald-800 text-white shadow' : 'text-slate-400 hover:bg-slate-800/40 hover:text-white'
                  }`}
                >
                  <FileText size={13} />
                  <span>Terminal Report Sheet</span>
                </button>

                <button
                  onClick={() => { setActiveTab('finance'); setMobileMenuOpen(false); }}
                  className={`w-full text-left py-2 px-3 rounded-lg text-xs font-semibold flex items-center space-x-2 transition-all cursor-pointer ${
                    activeTab === 'finance' ? 'bg-emerald-800 text-white shadow' : 'text-slate-400 hover:bg-slate-800/40 hover:text-white'
                  }`}
                >
                  <CreditCard size={13} />
                  <span>School Fees & Receipts</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Profile exit */}
        <div className="p-4 bg-slate-950 border-t border-slate-850 flex items-center justify-between">
          <div>
            <p className="text-[9px] text-slate-500 font-mono">PORTAL DECLARED</p>
            <p className="text-xs font-bold text-slate-200 mt-0.5 uppercase tracking-wide">{user.username}</p>
          </div>
          <button
            onClick={onLogout}
            className="text-slate-400 hover:text-white p-2 hover:bg-slate-900 rounded-xl transition cursor-pointer"
            title="Log Out Profile"
          >
            <LogOut size={14} />
          </button>
        </div>
      </aside>

      {/* Main Panel Area */}
      <main className="flex-1 p-6 md:p-8 overflow-y-auto max-w-7xl print:hidden animate-fade-in">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-200 pb-4 mb-8">
          <div>
            <h3 className="text-xl font-bold text-slate-950 tracking-tight">
              {activeTab === 'report' ? 'Active Terminal Progress Sheet' : 'School Billing & Proof Upload Desk'}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {activeTab === 'report' 
                ? 'Edu Academy Academic Advisory • Continuous Academic Sheet' 
                : 'Edu Academy School Fees, Levies & Receipt Bank Submissions Portal'}
            </p>
          </div>
          
          {activeTab === 'report' && (
            <div className="mt-4 sm:mt-0 flex gap-2">
              {(['1st Term', '2nd Term', '3rd Term'] as const).map((term) => (
                <button
                  key={term}
                  onClick={() => setSelectedTerm(term)}
                  className={`py-1.5 px-3.5 rounded-lg text-xs font-bold transition-all border cursor-pointer ${
                    selectedTerm === term 
                      ? 'bg-emerald-800 text-white border-emerald-700 shadow-sm' 
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {term}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Global Feedback Banners */}
        {(successMsg || errorMsg) && (
          <div className="mb-6 animate-fade-in text-xs">
            {successMsg && (
              <div className="p-3 bg-emerald-50 text-emerald-850 border border-emerald-250 rounded-xl flex items-center space-x-2 font-bold shadow-sm">
                <CheckCircle size={14} className="text-emerald-700 flex-shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}
            {errorMsg && (
              <div className="p-3 bg-red-50 text-red-800 border border-red-250 rounded-xl flex items-center space-x-2 font-bold shadow-sm">
                <AlertCircle size={14} className="text-red-700 flex-shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}
          </div>
        )}

        {loading ? (
          <div className="py-24 text-center text-slate-405 text-slate-500 text-sm font-mono flex flex-col items-center justify-center space-y-4">
            <Loader2 size={32} className="animate-spin text-emerald-800" />
            <span>Assembling terminal score metrics... Please hold.</span>
          </div>
        ) : (
          <>
            {/* VIEW: ACADEMIC REPORT */}
            {activeTab === 'report' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start animate-fade-in">
            
            {/* Visual Report Sheet Block (The Beautiful Report Card Layout!) */}
            <div className="lg:col-span-8 space-y-6">
              <div id="report_sheet" className="bg-white border-4 border-emerald-900/10 rounded-2xl p-6 sm:p-8 shadow-md relative overflow-hidden">
                {/* Visual Watermark Ribbon */}
                <div className="absolute top-0 right-0 transform translate-x-12 translate-y-4 rotate-45 bg-emerald-850 bg-emerald-800 text-white text-[9px] font-bold py-1.5 px-10 tracking-widest uppercase border-y border-emerald-700 select-none">
                  OFFICIAL
                </div>

                <div className="border-b-2 border-emerald-900/25 pb-4 mb-6 flex flex-col sm:flex-row items-center sm:justify-between text-center sm:text-left gap-4">
                  <div className="space-y-1">
                    <h4 className="text-lg font-bold text-slate-950 tracking-tight uppercase flex items-center justify-center sm:justify-start">
                      <GraduationCap className="text-emerald-800 mr-2" size={20} />
                      Edu Academy Report Sheet
                    </h4>
                    <p className="text-xs text-slate-500 font-mono font-medium">Accreditation Code: Ministry Code LG/ED/9942</p>
                  </div>
                  <div className="bg-slate-50 border border-slate-200 p-2 text-xs rounded-lg flex items-center space-x-1.5 font-bold text-slate-705">
                    <ShieldCheck size={14} className="text-emerald-850" />
                    <span className="font-mono text-[10px]">TERM: {selectedTerm.toUpperCase()}</span>
                  </div>
                </div>

                {/* Pupil Credentials Sheet */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-slate-50 rounded-xl border border-slate-150 mb-6 text-xs text-slate-600">
                  <div>
                    <span className="text-slate-400 uppercase tracking-wide text-[9px] block">Full Student Name</span>
                    <span className="font-bold text-slate-900">{profile?.name}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 uppercase tracking-wide text-[9px] block">Admission ID Number</span>
                    <span className="font-bold text-slate-900 font-mono">{profile?.id}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 uppercase tracking-wide text-[9px] block">Class / Division</span>
                    <span className="font-bold text-slate-900">{profile?.class_name} ({profile?.section})</span>
                  </div>
                  <div>
                    <span className="text-slate-400 uppercase tracking-wide text-[9px] block">Termly Accounts Status</span>
                    <span className="font-bold text-emerald-800 flex items-center">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1.5" />
                      {outstandingDues}
                    </span>
                  </div>
                </div>

                {/* Score Sheet Matrix */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-slate-650 border-collapse">
                    <thead>
                      <tr className="bg-emerald-950 text-white font-bold border-b border-emerald-900">
                        <th className="p-3.5 rounded-tl-xl">Subject Topic</th>
                        <th className="p-3.5">CA Marked (40)</th>
                        <th className="p-3.5">Exam Marked (60)</th>
                        <th className="p-3.5">Total (100)</th>
                        <th className="p-3.5">Grade</th>
                        <th className="p-3.5 rounded-tr-xl">Teacher Remarks</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-150">
                      {termResults.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="p-8 text-center text-slate-400 italic">
                            Report card metrics unavailable or pending faculty upload for {selectedTerm}.
                          </td>
                        </tr>
                      ) : (
                        termResults.map((res) => (
                          <tr key={res.id} className="hover:bg-slate-50/50 transition">
                            <td className="p-3.5 font-bold text-slate-900">{res.subject}</td>
                            <td className="p-3.5 font-mono text-slate-600 font-medium">{res.ca_score} / 40</td>
                            <td className="p-3.5 font-mono text-slate-600 font-medium">{res.exam_score} / 60</td>
                            <td className="p-3.5 font-mono font-extrabold text-slate-950 text-sm">{res.total_score}</td>
                            <td className="p-3.5">
                              <span className={`inline-flex items-center px-2 py-0.5 rounded-md font-bold font-mono text-[10px] border ${
                                res.grade === 'A' ? 'bg-emerald-50 text-emerald-800 border-emerald-100' :
                                res.grade === 'B' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' :
                                res.grade === 'C' ? 'bg-blue-50 text-blue-800 border-blue-100' :
                                'bg-amber-50 text-amber-800 border-amber-100'
                              }`}>
                                {res.grade}
                              </span>
                            </td>
                            <td className="p-3.5 text-slate-500 font-light italic text-[11px]">{res.remarks}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                {/* General Board Comments Footer */}
                {termResults.length > 0 && (
                  <div className="mt-8 border-t border-slate-200 pt-6 grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs text-slate-600">
                    <div className="space-y-2 p-4 bg-slate-50 rounded-xl border border-slate-150">
                      <span className="font-bold text-emerald-950 text-xs block">Overall Class Summary</span>
                      <p className="leading-relaxed">
                        The pupil has scored a cumulative sum of **{totalScoreAllocated}** marks across reported segments, yielding a termly weighted score representation of **{averagePercentage}%**.
                      </p>
                    </div>

                    <div className="space-y-2 p-4 bg-slate-50 rounded-xl border border-slate-150 flex flex-col justify-between">
                      <div>
                        <span className="font-bold text-emerald-950 text-xs block">Registrar Authentication</span>
                        <p className="italic leading-relaxed mt-1 text-[11px] text-slate-500">
                          "Duly signed and certified. High moral standing and outstanding diligence."
                        </p>
                      </div>
                      <div className="border-t border-slate-200 pt-2 flex justify-between font-mono text-[9px] text-slate-400">
                        <span>DEPT REGISTRAR</span>
                        <span>OFFICIAL STAMP SEAL</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Class Schedules Pane */}
            <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
              <div className="flex items-center space-x-2 pb-2 border-b border-slate-150">
                <Calendar className="text-emerald-850 text-emerald-800" size={18} />
                <h4 className="font-bold text-slate-900 text-sm">Class Routine ({classTarget})</h4>
              </div>

              <div className="space-y-4">
                {mySchedules.length === 0 ? (
                  <p className="text-center py-6 text-slate-400 text-xs italic">No weekly schedules assigned for your class segment.</p>
                ) : (
                  weekDays.map((day) => {
                    const daySlots = mySchedules.filter(s => s.day === day);
                    if (daySlots.length === 0) return null;

                    return (
                      <div key={day} className="space-y-2">
                        <span className="font-bold text-xs text-emerald-805 text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded border border-emerald-100">{day}</span>
                        <div className="space-y-2 pl-2 border-l border-emerald-800/10">
                          {daySlots.map(slot => (
                            <div key={slot.id} className="p-3 bg-slate-50 rounded-xl border border-slate-150 text-xs flex justify-between items-start">
                              <div>
                                <span className="font-extrabold text-slate-900 uppercase block">{slot.subject}</span>
                                <span className="text-[10px] text-slate-400 block mt-0.5">By: {slot.teacher_name}</span>
                              </div>
                              <span className="font-mono text-[10px] font-semibold text-slate-500">{slot.time_slot}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        )}

          {/* VIEW: FINANCE & BANK TELLER SUBMISSIONS */}
          {activeTab === 'finance' && (
            <div className="space-y-8 animate-fade-in text-xs text-slate-605 text-slate-600">
              {/* Top overview card */}
              <div className="bg-slate-900 text-white rounded-2xl p-6 border border-slate-950 flex flex-col sm:flex-row justify-between items-start sm:items-center shadow-lg">
                <div className="space-y-1">
                  <span className="text-[10px] text-amber-400 font-mono font-bold tracking-wider uppercase">STUDENT BILLING PROFILE</span>
                  <h4 className="text-base font-extrabold">{profile?.name} • Pupil Code {profile?.id}</h4>
                  <p className="text-[11px] text-slate-400">Class assigned: <span className="font-bold text-slate-300 font-mono">{classTarget} ({profile?.section} Division)</span></p>
                </div>
                <div className="mt-4 sm:mt-0 bg-slate-950 px-4 py-3 rounded-xl border border-slate-800 text-right">
                  <span className="text-slate-400 block text-[9px] uppercase font-semibold">My Total Accounts Status</span>
                  <span className="text-amber-400 text-sm font-extrabold font-mono uppercase tracking-wide">
                    {submittedReceipts.some(r => r.status === 'verified') ? 'Partially Cleared' : 'Balances Pending Verification'}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                
                {/* Left Side: Outstandings and Submissions list */}
                <div className="lg:col-span-12 space-y-6">
                  <div>
                    <h4 className="font-extrabold text-slate-900 text-sm">Fees & Levy Accounts Matrix</h4>
                    <p className="text-[11px] text-slate-500 mt-0.5">Please check off outstanding items below and upload receipts from bank deposits.</p>
                  </div>

                  {paymentItems.filter(pi => pi.section_target === 'All' || pi.section_target.toLowerCase() === profile?.section?.toLowerCase()).length === 0 ? (
                    <div className="p-8 text-center bg-white border border-slate-200 rounded-2xl text-slate-400 italic">
                      No official school fees or levies have been assigned to your division at the moment.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {paymentItems
                        .filter(pi => pi.section_target === 'All' || pi.section_target.toLowerCase() === profile?.section?.toLowerCase())
                        .map((item) => {
                          // Lookup receipt submission
                          const submission = submittedReceipts.find(r => r.payment_item_id === item.id);

                          return (
                            <div key={item.id} className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm flex flex-col justify-between">
                              <div className="p-5 space-y-3">
                                <div className="flex justify-between items-start">
                                  <span className="text-xs font-mono font-extrabold py-1 px-2.5 bg-emerald-50 text-emerald-800 rounded border border-emerald-100">
                                    ₦{item.amount.toLocaleString()}
                                  </span>
                                  <span className="text-[9px] py-0.5 px-2 bg-slate-100 uppercase rounded text-slate-400 font-mono font-bold">
                                    Due: {item.due_date}
                                  </span>
                                </div>

                                <div className="space-y-1">
                                  <h5 className="font-extrabold text-slate-900 text-xs">{item.title}</h5>
                                  {item.description && <p className="text-[11px] text-slate-400 leading-relaxed font-light">{item.description}</p>}
                                </div>

                                {/* Status Segment */}
                                {submission ? (
                                  <div className={`p-4 rounded-xl border space-y-2 mt-4 text-[11px] ${
                                    submission.status === 'verified' ? 'bg-emerald-50 border-emerald-250 text-emerald-800' :
                                    submission.status === 'rejected' ? 'bg-red-50 border-red-200 text-red-800' :
                                    'bg-amber-50 border-amber-200 text-amber-800 animate-pulse'
                                  }`}>
                                    <div className="flex justify-between font-bold items-center">
                                      <span className="uppercase text-[10px] font-mono">Reference: {submission.reference_no}</span>
                                      <span className="px-2 py-0.5 rounded text-[9px] uppercase border font-bold">
                                        {submission.status}
                                      </span>
                                    </div>
                                    <div className="space-y-1 text-[10px] text-slate-600 block leading-relaxed font-light font-mono">
                                      <p>• Bank: {submission.bank_name}</p>
                                      <p>• Paid: ₦{submission.amount_paid.toLocaleString()}</p>
                                      <p>• Date: {submission.payment_date}</p>
                                    </div>
                                    {submission.admin_remarks && (
                                      <div className="pt-1.5 border-t border-slate-200/50 mt-1 italic text-[10px]">
                                        <strong>Admin Comment:</strong> "{submission.admin_remarks}"
                                      </div>
                                    )}
                                    {submission.status === 'verified' && (
                                      <button
                                        type="button"
                                        onClick={() => setViewingReceipt(submission)}
                                        className="w-full text-center mt-3 font-bold py-2 px-3 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl text-[10px] uppercase font-mono flex items-center justify-center space-x-1.5 cursor-pointer transition shadow-sm hover:shadow"
                                      >
                                        <FileText size={11} />
                                        <span>Download Official Digital Receipt</span>
                                      </button>
                                    )}
                                    {submission.status === 'rejected' && (
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setSelectedItemId(item.id);
                                          setFocussedPayItem(item);
                                          setPayAmount(item.amount.toString());
                                          setBankName('');
                                          setRefNo('');
                                          setPayDate('');
                                          setReceiptImg('');
                                          document.getElementById('receipt-upload-section')?.scrollIntoView({ behavior: 'smooth' });
                                        }}
                                        className="w-full text-center mt-2 font-bold hover:underline font-mono text-[9px] text-red-650 uppercase flex items-center justify-center space-x-1 cursor-pointer"
                                      >
                                        <span>Re-submit Payment Proof Receipt</span>
                                      </button>
                                    )}
                                  </div>
                                ) : (
                                  <div className="p-3 bg-slate-50 rounded-xl border border-dashed border-slate-200 flex justify-between items-center mt-4 font-sans">
                                    <span className="text-[10px] text-slate-400 font-mono flex items-center">
                                      <Clock size={11} className="mr-1" /> No reference record
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setSelectedItemId(item.id);
                                        setFocussedPayItem(item);
                                        setPayAmount(item.amount.toString());
                                        setBankName('');
                                        setRefNo('');
                                        setPayDate('');
                                        setReceiptImg('');
                                        document.getElementById('receipt-upload-section')?.scrollIntoView({ behavior: 'smooth' });
                                      }}
                                      className="py-1 px-2.5 bg-emerald-850 bg-emerald-800 hover:bg-emerald-900 text-white rounded font-bold text-[10px] cursor-pointer"
                                    >
                                      Submit Proof
                                    </button>
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })
                      }
                    </div>
                  )}

                  {/* Payment Submissions & Receipt Archive */}
                  <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm p-6 space-y-4">
                    <div>
                      <h4 className="font-extrabold text-slate-900 text-sm flex items-center">
                        <FileText size={16} className="text-emerald-850 text-emerald-800 mr-2" />
                        My Payment History & Receipt Archive
                      </h4>
                      <p className="text-[11px] text-slate-500 mt-0.5">Below is a list of all your payment documents submitted for verification. Approved payments have downloadable receipts.</p>
                    </div>

                    {submittedReceipts.length === 0 ? (
                      <p className="text-center py-6 text-slate-400 text-xs italic bg-slate-50 rounded-xl border border-dashed border-slate-250">
                        You have not submitted any bank receipts yet.
                      </p>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs text-slate-600 border-collapse">
                          <thead>
                            <tr className="border-b border-slate-200 text-slate-450 text-slate-400 text-[10px] font-semibold uppercase tracking-wider font-mono">
                              <th className="pb-2.5">Date</th>
                              <th className="pb-2.5">Particulars</th>
                              <th className="pb-2.5">Reference No</th>
                              <th className="pb-2.5 text-right">Amount Paid</th>
                              <th className="pb-2.5 text-center">Status</th>
                              <th className="pb-2.5 text-right">Action</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 font-sans">
                            {submittedReceipts.map((sub) => (
                              <tr key={sub.id} className="hover:bg-slate-50/50">
                                <td className="py-3 font-mono text-[10px]">{sub.payment_date}</td>
                                <td className="py-3 font-medium text-slate-950">{sub.payment_item_title}</td>
                                <td className="py-3 font-mono text-[10px] uppercase">{sub.reference_no}</td>
                                <td className="py-3 text-right font-mono font-bold text-slate-900">₦{sub.amount_paid.toLocaleString()}</td>
                                <td className="py-3 text-center">
                                  <span className={`px-2 py-0.5 rounded text-[9px] uppercase font-bold border inline-block ${
                                    sub.status === 'verified' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' :
                                    sub.status === 'rejected' ? 'bg-red-50 border-red-250 text-red-800' :
                                    'bg-amber-50 border-amber-250 text-amber-805 text-amber-800 animate-pulse'
                                  }`}>
                                    {sub.status}
                                  </span>
                                </td>
                                <td className="py-3 text-right">
                                  {sub.status === 'verified' ? (
                                    <button
                                      type="button"
                                      onClick={() => setViewingReceipt(sub)}
                                      className="py-1 px-2.5 bg-emerald-800 hover:bg-emerald-900 text-white rounded font-bold text-[10px] font-mono inline-flex items-center space-x-1.5 cursor-pointer transition shadow-sm hover:shadow"
                                    >
                                      <Download size={10} />
                                      <span>Download</span>
                                    </button>
                                  ) : (
                                    <span className="text-slate-400 text-[10px] font-semibold italic">Awaiting Approval</span>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>

                {/* Form uploader inline block */}
                {true && (
                  <div className="col-span-12 bg-white rounded-2xl border-2 border-emerald-800/10 shadow-lg p-6 space-y-4">
                    <div className="flex justify-between items-start border-b border-slate-250 pb-3">
                      <div>
                        <h4 className="font-extrabold text-slate-900 text-sm flex items-center">
                          <CreditCard className="text-emerald-800 mr-2" size={16} />
                          Import & Submit Payment Receipt
                        </h4>
                        <p className="text-[11px] text-slate-500 mt-0.5 font-sans">Please provide original details as printed on your bank transfer invoice, deposit slip or POS teller.</p>
                      </div>
                      {focussedPayItem && (
                        <button
                          type="button"
                          onClick={() => {
                            setFocussedPayItem(null);
                            setSelectedItemId('general');
                            setPayAmount('');
                          }}
                          className="text-slate-500 hover:text-slate-800 font-bold text-xs bg-slate-100 py-1.5 px-3 rounded-lg cursor-pointer transition font-sans"
                        >
                          Clear Selection
                        </button>
                      )}
                    </div>

                    <form onSubmit={async (e) => {
                      e.preventDefault();
                      
                      if (selectedItemId === 'general' && !customTitle.trim()) {
                        triggerFeedback(null, "Please supply a descriptive title/description for your general/other fee payment.");
                        return;
                      }
                      if (!bankName.trim() || !refNo.trim() || !payAmount || !payDate || !receiptImg) {
                        triggerFeedback(null, "Please supply all payment details including a file receipt proof scan.");
                        return;
                      }

                      const amtNumeric = parseFloat(payAmount);
                      if (isNaN(amtNumeric) || amtNumeric <= 0) {
                        triggerFeedback(null, "The paid amount must be greater than zero.");
                        return;
                      }

                      setUploadingState(true);
                      try {
                        const finalItemTitle = selectedItemId === 'general'
                          ? customTitle.trim()
                          : (paymentItems.find(p => p.id === selectedItemId)?.title || 'School Levy Payment');

                        const res = await fetch('/api/receipts', {
                          method: 'POST',
                          headers: {'Content-Type': 'application/json'},
                          body: JSON.stringify({
                            student_id: profile?.id,
                            student_name: profile?.name,
                            class_name: classTarget,
                            payment_item_id: selectedItemId,
                            payment_item_title: finalItemTitle,
                            amount_paid: amtNumeric,
                            bank_name: bankName,
                            reference_no: refNo,
                            payment_date: payDate,
                            receipt_img: receiptImg
                          })
                        });
                        const data = await res.json();
                        if (res.ok) {
                          triggerFeedback("Proof reference registered successfully! Administrator verification desk notified.");
                          setFocussedPayItem(null);
                          setReceiptImg('');
                          setBankName('');
                          setRefNo('');
                          setPayAmount('');
                          setPayDate('');
                          setSelectedItemId('general');
                          setCustomTitle('');
                          loadStudentInfo();
                        } else {
                          triggerFeedback(null, data.error || "Submission failed.");
                        }
                      } catch (err) {
                        triggerFeedback(null, "Host communication error.");
                      } finally {
                        setUploadingState(false);
                      }
                    }} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        
                        {/* Intended Fee / Levy Dropdown selector */}
                        <div className="space-y-1.5 font-sans">
                          <label className="text-slate-700 font-bold text-xs block">Choose Intended Fee / Levy Segment *</label>
                          <select
                            value={selectedItemId}
                            onChange={(e) => {
                              const val = e.target.value;
                              setSelectedItemId(val);
                              if (val !== 'general') {
                                const found = paymentItems.find(p => p.id === val);
                                if (found) {
                                  setPayAmount(found.amount.toString());
                                }
                              } else {
                                setPayAmount('');
                              }
                            }}
                            className="w-full bg-slate-50 border border-slate-250 py-2.5 px-3 text-xs rounded-lg text-slate-900 outline-none focus:border-emerald-500 font-medium"
                          >
                            <option value="general">✦ Import Receipt for General / Other Fees & Custom Levy</option>
                            {paymentItems
                              .filter(pi => pi.section_target === 'All' || pi.section_target.toLowerCase() === profile?.section?.toLowerCase())
                              .map(pi => (
                                <option key={pi.id} value={pi.id}>
                                  {pi.title} (₦{pi.amount.toLocaleString()})
                                </option>
                              ))
                            }
                          </select>
                        </div>

                        {/* Custom Title (shown only if 'general' is selected) */}
                        {selectedItemId === 'general' && (
                          <div className="space-y-1.5 font-sans">
                            <label className="text-slate-700 font-bold text-xs block">Write Custom Levy / Fee Description *</label>
                            <input
                              type="text"
                              required
                              placeholder="e.g. 2nd Term School Fees, Library Levy, Books/Uniform Fee"
                              value={customTitle}
                              onChange={(e) => setCustomTitle(e.target.value)}
                              className="w-full bg-slate-50 border border-slate-250 py-2.5 px-3 text-xs rounded-lg text-slate-900 outline-none focus:border-emerald-500"
                            />
                          </div>
                        )}

                        <div className="space-y-1.5">
                          <label className="text-slate-705 font-bold text-slate-800 text-xs text-slate-700 font-sans">Originating Bank Name *</label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. Access Bank, GTBank, Zenith, FirstBank PLC"
                            value={bankName}
                            onChange={(e) => setBankName(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-250 py-2.5 px-3 text-xs rounded-lg text-slate-900 outline-none focus:border-emerald-500"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-slate-700 font-bold text-slate-800 text-xs">Transaction Reference ID / Teller No. *</label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. FT88293021 / TXN-998394"
                            value={refNo}
                            onChange={(e) => setRefNo(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-250 py-2.5 px-3 text-xs rounded-lg text-slate-900 outline-none focus:border-emerald-500"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-1.5">
                            <label className="text-slate-700 font-bold text-slate-800 text-xs">Exact Amount Paid (₦) *</label>
                            <input
                              type="number"
                              required
                              placeholder="e.g. 75000"
                              value={payAmount}
                              onChange={(e) => setPayAmount(e.target.value)}
                              className="w-full bg-slate-50 border border-slate-250 py-2.5 px-3 text-xs rounded-lg text-slate-900 outline-none focus:border-emerald-500 font-mono"
                            />
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-slate-700 font-bold text-slate-800 text-xs">Bank Value Date *</label>
                            <input
                              type="date"
                              required
                              value={payDate}
                              onChange={(e) => setPayDate(e.target.value)}
                              className="w-full bg-slate-50 border border-slate-250 py-2.5 px-3 text-xs rounded-lg text-slate-900 outline-none focus:border-emerald-500 font-mono"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Drag and manual Selector */}
                      <div className="space-y-4">
                        <div className="space-y-1.5">
                          <label className="text-slate-700 font-bold text-slate-800 text-xs block">Official Teller Copy / Document Attachment (.png, .jpg) *</label>
                          <div className="border border-2 border-dashed border-slate-200 rounded-xl p-5 text-center hover:border-emerald-500 hover:bg-slate-50/50 transition relative">
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (!file) return;
                                if (file.size > 1024 * 1024) {
                                  triggerFeedback(null, "Please upload a proof file smaller than 1MB to ensure smooth transmission.");
                                  return;
                                }
                                setUploadingState(true);
                                const reader = new FileReader();
                                reader.onloadend = () => {
                                  setReceiptImg(reader.result as string);
                                  setUploadingState(false);
                                  triggerFeedback("Document receipt attached successfully!");
                                };
                                reader.readAsDataURL(file);
                              }}
                              className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                            />
                            <div className="flex flex-col items-center justify-center space-y-2">
                              <UploadCloud className="text-slate-400" size={28} />
                              <p className="text-xs font-bold text-slate-800">Drag & Drop or Click to browse</p>
                              <p className="text-[10px] text-slate-400 font-light">Supported formats: JPG, PNG. Limit 1MB.</p>
                            </div>
                          </div>

                          {receiptImg && (
                            <div className="p-2.5 bg-emerald-50 text-emerald-850 font-semibold rounded-lg font-mono text-[9px] flex items-center justify-between border border-emerald-100">
                              <span className="text-emerald-800">✅ File attached & representation ready.</span>
                              <button type="button" onClick={() => setReceiptImg('')} className="text-red-650 font-bold hover:underline cursor-pointer">Remove</button>
                            </div>
                          )}
                        </div>

                        <button
                          type="submit"
                          disabled={uploadingState}
                          className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold py-3 px-4 rounded-xl text-xs flex items-center justify-center space-x-1 shadow cursor-pointer"
                        >
                          <Plus size={14} />
                          <span>{uploadingState ? 'Securing attachment stream...' : 'Submit Payment Document for Verification'}</span>
                        </button>
                      </div>
                    </form>
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}
      </main>

      {/* Official Verified Payment Receipt Modal */}
      {viewingReceipt && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 print:absolute print:inset-0 print:bg-white print:p-0 print:m-0 print:z-50">
          <div className="bg-white rounded-3xl border border-slate-200 max-w-lg w-full overflow-hidden flex flex-col shadow-2xl animate-fade-in text-slate-800 print:border-none print:shadow-none print:max-w-full print:w-full print:rounded-none print:p-0 print:m-0">
            {/* Header banner */}
            <div className="bg-slate-900 text-white p-6 relative">
              <div className="absolute top-0 right-0 p-4 print:hidden">
                <button
                  type="button"
                  onClick={() => setViewingReceipt(null)}
                  className="text-slate-405 hover:text-white hover:bg-slate-800 p-1.5 rounded-lg transition cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>
              <div className="space-y-1">
                <p className="text-[10px] text-amber-400 font-mono tracking-widest font-bold uppercase">OFFICIAL PAYMENT RECEIPT</p>
                <h4 className="text-base font-extrabold text-white">Edu Academy Management Services</h4>
                <p className="text-[11px] text-slate-400">Edu Academy Boulevard, Ozoro, Delta State, Nigeria</p>
              </div>
            </div>

            {/* Receipt core */}
            <div id="school-payment-receipt" className="p-8 space-y-6 flex-1 bg-white relative">
              {/* PAID Watermark seal */}
              <div className="absolute inset-0 flex items-center justify-center opacity-[0.06] select-none pointer-events-none">
                <div className="border-8 border-emerald-800 text-emerald-800 font-black text-6xl px-12 py-4 rounded-3xl transform -rotate-12 tracking-widest">
                  PAID
                </div>
              </div>

              {/* ID and Date references */}
              <div className="flex justify-between items-start text-xs font-mono border-b border-dashed border-slate-200 pb-3">
                <div>
                  <span className="block text-slate-400 uppercase text-[9px]">Receipt Serial</span>
                  <span className="font-bold text-emerald-950 text-xs">RCP-{viewingReceipt.id.substring(0, 8).toUpperCase()}</span>
                </div>
                <div className="text-right">
                  <span className="block text-slate-400 uppercase text-[9px]">Issued Date</span>
                  <span className="font-bold text-slate-800">{viewingReceipt.payment_date}</span>
                </div>
              </div>

              {/* Student details */}
              <div className="space-y-2.5">
                <h5 className="text-[10px] text-slate-400 uppercase tracking-widest font-extrabold font-mono border-b border-slate-100 pb-1">STUDENT PAYEE PARTICULARS</h5>
                <div className="grid grid-cols-2 gap-y-2.5 text-xs text-slate-650 leading-relaxed">
                  <div>
                    <span className="block text-slate-400 text-[10px]">Student Full Name</span>
                    <strong className="font-semibold text-slate-900 uppercase block">{viewingReceipt.student_name}</strong>
                  </div>
                  <div>
                    <span className="block text-slate-400 text-[10px]">Portal Identifier (ID)</span>
                    <strong className="font-mono text-slate-900 block">{viewingReceipt.student_id}</strong>
                  </div>
                  <div>
                    <span className="block text-slate-400 text-[10px]">Academic Division</span>
                    <strong className="font-medium text-slate-800 block">{profile?.section} Category</strong>
                  </div>
                  <div>
                    <span className="block text-slate-400 text-[10px]">Assigned Class</span>
                    <strong className="font-bold text-emerald-600 block">{profile?.class_name}</strong>
                  </div>
                </div>
              </div>

              {/* Payment items */}
              <div className="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-100">
                <h5 className="text-[10px] text-slate-500 uppercase tracking-widest font-extrabold font-mono border-b border-slate-200/40 pb-1">STATEMENT SUMMARY</h5>
                <div className="flex justify-between text-xs font-semibold text-slate-900 border-b border-slate-200/40 pb-2">
                  <span>Particulars</span>
                  <span>Amount Allocated</span>
                </div>
                <div className="flex justify-between text-xs text-slate-600 block">
                  <span>[School Levy] {viewingReceipt.payment_item_title}</span>
                  <span className="font-mono">₦{viewingReceipt.amount_paid.toLocaleString()}</span>
                </div>
                <div className="pt-2 border-t border-slate-250 flex justify-between items-center text-xs">
                  <span className="font-extrabold text-[#111827]">Total Paid Status (NGN)</span>
                  <span className="font-black text-emerald-800 text-sm font-mono">₦{viewingReceipt.amount_paid.toLocaleString()}</span>
                </div>
              </div>

              {/* Bank metadata */}
              <div className="grid grid-cols-2 gap-4 text-[10px] font-mono p-3 bg-emerald-50/45 rounded-xl border border-emerald-100 text-emerald-850">
                <div>
                  <span className="block text-emerald-700 font-bold uppercase text-[8px]">Depositing Bank</span>
                  <span>{viewingReceipt.bank_name}</span>
                </div>
                <div>
                  <span className="block text-emerald-700 font-bold uppercase text-[8px]">Ref/Teller number</span>
                  <span>{viewingReceipt.reference_no}</span>
                </div>
              </div>

              {/* Status and verification seal */}
              <div className="flex justify-between items-center bg-slate-50 p-3 rounded-xl border border-slate-100 text-xs">
                <div className="flex items-center space-x-2 text-emerald-800">
                  <CheckCircle size={16} />
                  <span className="font-extrabold tracking-wide text-[11px] uppercase">STATUS: VERIFIED BY BURSAR</span>
                </div>
                <span className="text-[10px] text-slate-500 font-mono font-medium truncate max-w-[140px]" title={viewingReceipt.admin_remarks || 'Payment approved.'}>
                  Note: "{viewingReceipt.admin_remarks || 'Approved.'}"
                </span>
              </div>
            </div>

            {/* Print trigger CTA */}
            <div className="p-4 bg-slate-50 border-t border-slate-150 flex justify-end space-x-2 print:hidden">
              <button
                type="button"
                onClick={() => setViewingReceipt(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 rounded-xl text-slate-700 text-xs font-semibold cursor-pointer"
              >
                Close Receipt
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="px-5 py-2 bg-emerald-850 hover:bg-emerald-950 text-white font-extrabold rounded-xl text-xs flex items-center space-x-1.5 shadow cursor-pointer transition"
              >
                <Download size={13} />
                <span>Download / Print Receipt</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
