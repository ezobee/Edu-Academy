/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { UploadCloud, CheckCircle, AlertCircle, FileSpreadsheet, Plus, LogOut, Award, Menu, X } from 'lucide-react';
import { User, Student, Result } from '../types';

interface TeacherPortalProps {
  user: User;
  onLogout: () => void;
}

export default function TeacherPortal({ user, onLogout }: TeacherPortalProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [students, setStudents] = useState<Student[]>([]);
  const [resultsLog, setResultsLog] = useState<Result[]>([]);
  
  // Input form states
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [selectedTerm, setSelectedTerm] = useState<'1st Term' | '2nd Term' | '3rd Term'>('2nd Term');
  const [caScore, setCaScore] = useState<number | ''>('');
  const [examScore, setExamScore] = useState<number | ''>('');

  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Load backend records on focus
  useEffect(() => {
    loadRosters();
  }, []);

  const loadRosters = async () => {
    try {
      const [resS, resR] = await Promise.all([
        fetch('/api/students').then(r => r.json()),
        fetch('/api/results').then(r => r.json())
      ]);

      if (resS.students) {
        setStudents(resS.students);
        if (resS.students.length > 0) {
          setSelectedStudentId(resS.students[0].id);
        }
      }
      if (resR.results) {
        setResultsLog(resR.results);
      }
    } catch (err) {
      console.error('Failed to sync teacher roster tables', err);
    }
  };

  const handleScoreSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudentId || !selectedSubject || !selectedTerm || caScore === '' || examScore === '') {
      setErrorMsg('Please complete all result fields before submission.');
      return;
    }

    const ca = Number(caScore);
    const exam = Number(examScore);

    if (ca < 0 || ca > 40) {
      setErrorMsg('Continuous Assessment (CA) score must fall within 0 - 40.');
      return;
    }

    if (exam < 0 || exam > 60) {
      setErrorMsg('Final Exam score must fall within 0 - 60.');
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    const studentObj = students.find(s => s.id === selectedStudentId);
    const studentName = studentObj ? studentObj.name : 'Unknown';

    try {
      const response = await fetch('/api/results', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          student_id: selectedStudentId,
          student_name: studentName,
          subject: selectedSubject,
          term: selectedTerm,
          ca_score: ca,
          exam_score: exam
        })
      });

      const data = await response.json();
      if (!response.ok) {
        setErrorMsg(data.error || 'Failed to report student result.');
      } else {
        setSuccessMsg(`Result sheet successfully compiled and committed for ${studentName}!`);
        setCaScore('');
        setExamScore('');
        // Reload list
        loadRosters();
      }
    } catch (err) {
      setErrorMsg('Network error. Confirm server status before retrying.');
    } finally {
      setLoading(false);
    }
  };

  // Prepopulate standard subject options based on teacher profile or general
  const subjects = ['Mathematics', 'Further Mathematics', 'English Studies', 'Basic Science', 'Social Studies', 'Civic Education', 'Agricultural Science'];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col md:flex-row font-sans">
      
      {/* Mobile Sticky Nav with Hamburger Button */}
      <div className="md:hidden bg-slate-950 text-white px-5 py-4 border-b border-slate-900 flex justify-between items-center sticky top-0 z-50 shadow-md">
        <div className="flex items-center space-x-2.5">
          <div className="bg-emerald-800 text-amber-300 p-2 rounded-xl border border-emerald-700">
            <FileSpreadsheet size={16} />
          </div>
          <div>
            <h2 className="font-bold text-xs text-white tracking-tight">Teachers Portal</h2>
            <p className="text-[9px] text-[#fbbf24] font-mono">Edu Academy Grading</p>
          </div>
        </div>
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-900 transition-colors cursor-pointer"
        >
          {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Sidebar Panel */}
      <aside className={`w-full md:w-64 bg-slate-950 text-slate-100 flex-shrink-0 flex flex-col justify-between border-r border-slate-900 shadow-xl transition-all ${
        mobileMenuOpen ? 'block' : 'hidden md:flex'
      }`}>
        <div className="p-6 space-y-6">
          <div className="flex items-center space-x-2.5 pb-6 border-b border-slate-800/60">
            <div className="bg-emerald-800 text-amber-300 p-2.5 rounded-xl border border-emerald-700">
              <FileSpreadsheet size={18} />
            </div>
            <div>
              <h2 className="font-bold text-sm text-white tracking-tight">Teachers Portal</h2>
              <p className="text-[10px] text-amber-400 font-mono">Edu Academy Grading</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <p className="text-slate-400 text-[10px] font-mono tracking-widest uppercase font-semibold">Active Instructor</p>
              <h4 className="font-extrabold text-sm text-white mt-1 leading-snug">{user.name}</h4>
              <p className="text-[10px] text-emerald-400 font-medium mt-1">Academics Officer</p>
            </div>

            <div className="p-4 bg-slate-900 rounded-2xl border border-slate-850 text-xs text-slate-300 space-y-2">
              <span className="font-bold block text-emerald-400">Grading System (Nigerian WASSCE)</span>
              <p className="text-[10px] text-slate-400 leading-normal">
                - **CA Mark**: 40 Marks max<br />
                - **Exam Mark**: 60 Marks max<br />
                - **Total**: 100 Marks max
              </p>
            </div>
          </div>
        </div>

        {/* Staff footer block */}
        <div className="p-4 bg-slate-990 border-t border-slate-900/60 flex items-center justify-between">
          <div className="overflow-hidden">
            <p className="text-[10px] font-mono text-slate-400">STAFF LOGIN ID</p>
            <p className="text-xs font-bold text-slate-200 mt-0.5 uppercase">{user.username}</p>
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

      {/* Main grading viewport */}
      <main className="flex-1 p-6 md:p-8 overflow-y-auto max-w-7xl">
        <div className="border-b border-slate-200 pb-4 mb-6">
          <h3 className="text-xl font-bold text-slate-950 tracking-tight">Student Termly Result Compiler</h3>
          <p className="text-xs text-slate-500 mt-0.5">Under Education Regulation Directive No. LG/ED/9942</p>
        </div>

        {/* Notices */}
        {successMsg && (
          <motion.div
            initial={{ scale: 0.98, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="mb-6 p-4 bg-emerald-50 border border-emerald-250 text-emerald-800 text-xs rounded-xl flex items-center space-x-2 font-medium"
          >
            <CheckCircle size={16} className="text-emerald-600 flex-shrink-0" />
            <span>{successMsg}</span>
          </motion.div>
        )}

        {errorMsg && (
          <motion.div
            initial={{ scale: 0.98, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="mb-6 p-4 bg-red-50 border border-red-250 text-red-900 text-xs rounded-xl flex items-center space-x-2 font-medium"
          >
            <AlertCircle size={16} className="text-red-500 flex-shrink-0" />
            <span>{errorMsg}</span>
          </motion.div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Result Entry Box */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 lg:col-span-5 space-y-4">
            <div>
              <h4 className="font-bold text-slate-900 text-sm">Upload Academic Report</h4>
              <p className="text-[11px] text-slate-400 mt-0.5">Results inputted here calculate averages and determine standard grades instantly.</p>
            </div>

            <form onSubmit={handleScoreSubmit} className="space-y-4">
              {/* Student choose */}
              <div className="space-y-1.5">
                <label className="text-slate-700 text-xs font-semibold">Select Student Target</label>
                <select
                  required
                  value={selectedStudentId}
                  onChange={(e) => setSelectedStudentId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-250 py-2.5 px-3 text-xs rounded-lg text-slate-900 outline-none"
                >
                  <option value="">Choose pupil from DB records...</option>
                  {students.map((student) => (
                    <option key={student.id} value={student.id}>
                      {student.name} ({student.id} • {student.class_name})
                    </option>
                  ))}
                </select>
              </div>

              {/* Term/Subject Grid */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-slate-700 text-xs font-semibold">Academic Term</label>
                  <select
                    value={selectedTerm}
                    onChange={(e) => setSelectedTerm(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-250 py-2.5 px-3 text-xs rounded-lg text-slate-900 outline-none"
                  >
                    <option value="1st Term">1st Term Session</option>
                    <option value="2nd Term">2nd Term Session</option>
                    <option value="3rd Term">3rd Term Session</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-slate-700 text-xs font-semibold">Academic Subject</label>
                  <select
                    required
                    value={selectedSubject}
                    onChange={(e) => setSelectedSubject(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-250 py-2.5 px-3 text-xs rounded-lg text-slate-900 outline-none"
                  >
                    <option value="">Select subject topic...</option>
                    {subjects.map((sub) => (
                      <option key={sub} value={sub}>{sub}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Scores input cards */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-150 space-y-1.5">
                  <label className="text-slate-900 text-xs font-bold block">Continuous Assessment (CA)</label>
                  <span className="text-[10px] text-slate-400 block mb-1">Max 40 Marks (Curriculum standard)</span>
                  <input
                    type="number"
                    min="0"
                    max="40"
                    step="0.5"
                    required
                    value={caScore}
                    onChange={(e) => setCaScore(e.target.value === '' ? '' : parseFloat(e.target.value))}
                    placeholder="e.g. 32"
                    className="w-full bg-white border border-slate-250 py-1.5 px-3 rounded text-xs font-bold text-slate-900 focus:outline-none"
                  />
                </div>

                <div className="bg-slate-50 p-4 rounded-xl border border-slate-150 space-y-1.5">
                  <label className="text-slate-900 text-xs font-bold block">Termly Exam Score</label>
                  <span className="text-[10px] text-slate-400 block mb-1">Max 60 Marks (Examination check)</span>
                  <input
                    type="number"
                    min="0"
                    max="60"
                    step="0.5"
                    required
                    value={examScore}
                    onChange={(e) => setExamScore(e.target.value === '' ? '' : parseFloat(e.target.value))}
                    placeholder="e.g. 48"
                    className="w-full bg-white border border-slate-250 py-1.5 px-3 rounded text-xs font-bold text-slate-900 focus:outline-none"
                  />
                </div>
              </div>

              {/* Grade calculation showcase */}
              {caScore !== '' && examScore !== '' && (
                <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between text-xs font-medium">
                  <div>
                    <span className="text-slate-400 block text-[10px]">Estimated Output:</span>
                    <span className="text-slate-800 font-bold">Total: {Number(caScore) + Number(examScore)} Marks</span>
                  </div>
                  <div>
                    <span className="font-extrabold text-[#047857] text-sm uppercase font-mono">
                      Grade {
                        (Number(caScore) + Number(examScore)) >= 70 ? 'A (Excellent)' :
                        (Number(caScore) + Number(examScore)) >= 60 ? 'B (Very Good)' :
                        (Number(caScore) + Number(examScore)) >= 50 ? 'C (Credit)' :
                        (Number(caScore) + Number(examScore)) >= 45 ? 'D (Pass)' :
                        (Number(caScore) + Number(examScore)) >= 40 ? 'E (Fair)' : 'F (Fail)'
                      }
                    </span>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-2.5 rounded-xl text-xs flex items-center justify-center space-x-1 cursor-pointer"
              >
                <UploadCloud size={14} />
                <span>{loading ? 'Submitting Marksheet...' : 'Publish Student Result to DB'}</span>
              </button>
            </form>
          </div>

          {/* Submitted list log */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden lg:col-span-7">
            <div className="p-5 border-b border-slate-150 bg-slate-50/50">
              <h4 className="font-bold text-slate-900 text-sm">Grading History Log (All Pupils)</h4>
              <p className="text-[11px] text-slate-500 mt-1">Terminal marks that represent official school database outputs</p>
            </div>

            <div className="overflow-x-auto text-xs">
              <table className="w-full text-left text-slate-600 border-collapse">
                <thead>
                  <tr className="bg-slate-100 font-semibold text-slate-700">
                    <th className="p-4">Student ID</th>
                    <th className="p-4">Name</th>
                    <th className="p-4">Subject & Term</th>
                    <th className="p-4">Scores (CA+Exam)</th>
                    <th className="p-4">Total</th>
                    <th className="p-4">Grade & Remarks</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-150">
                  {resultsLog.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-6 text-center text-slate-400">No student report cards logged. Please use the compiler form.</td>
                    </tr>
                  ) : (
                    resultsLog.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-55 bg-slate-50/20 hover:bg-slate-50/50 transition">
                        <td className="p-4 font-mono font-bold text-slate-900">{item.student_id}</td>
                        <td className="p-4 font-semibold text-slate-800">{item.student_name}</td>
                        <td className="p-4 leading-normal">
                          <span className="font-medium text-slate-900 block">{item.subject}</span>
                          <span className="text-[10px] text-slate-400 block mt-0.5">{item.term} • {item.class_name}</span>
                        </td>
                        <td className="p-4 font-mono">
                          <span className="text-[11px] block text-slate-500">CA: {item.ca_score}/40</span>
                          <span className="text-[11px] block text-slate-500">Exam: {item.exam_score}/60</span>
                        </td>
                        <td className="p-4 font-mono font-extrabold text-slate-900">{item.total_score}</td>
                        <td className="p-4">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                            item.grade === 'A' ? 'bg-emerald-50 text-emerald-800 border-emerald-150' :
                            item.grade === 'B' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' :
                            item.grade === 'C' ? 'bg-blue-50 text-blue-800 border-blue-100' :
                            item.grade === 'F' ? 'bg-red-50 text-red-850 border-red-150' :
                            'bg-amber-50 text-amber-800 border-amber-100'
                          }`}>
                            Grade {item.grade} • {item.remarks}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
