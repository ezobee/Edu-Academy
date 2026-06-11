/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, CheckCircle, AlertCircle, FileSearch, ShieldCheck, CreditCard, Landmark, Calendar, User, Upload, Eye } from 'lucide-react';
import { AdmissionApplication } from '../types';

interface AdmissionPageProps {
  onBack: () => void;
}

export default function AdmissionPage({ onBack }: AdmissionPageProps) {
  // Input fields
  const [candidateName, setCandidateName] = useState('');
  const [dob, setDob] = useState('');
  const [gender, setGender] = useState('Male');
  const [section, setSection] = useState<'Nursery' | 'Primary' | 'Secondary'>('Primary');
  const [classApplied, setClassApplied] = useState('Primary 1');
  const [parentName, setParentName] = useState('');
  const [parentEmail, setParentEmail] = useState('');
  const [parentPhone, setParentPhone] = useState('');
  
  // Payment fields
  const [bankName, setBankName] = useState('');
  const [referenceNo, setReferenceNo] = useState('');
  const [paymentDate, setPaymentDate] = useState('');
  const [receiptImg, setReceiptImg] = useState('');
  const [passportImg, setPassportImg] = useState('');
  
  // Status states
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedApp, setSubmittedApp] = useState<AdmissionApplication | null>(null);

  // Class choices helper based on section selector
  const getClassOptions = () => {
    if (section === 'Nursery') {
      return ['Crèche', 'Playgroup', 'Nursery 1', 'Nursery 2'];
    }
    if (section === 'Primary') {
      return ['Primary 1', 'Primary 2', 'Primary 3', 'Primary 4', 'Primary 5', 'Primary 6'];
    }
    return ['JS S1', 'JS S2', 'JS S3', 'SS S1', 'SS S2', 'SS S3'];
  };

  // Base64 file reader helper
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      setErrorMsg("File is too large. Image size should not exceed 2MB.");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setReceiptImg(reader.result as string);
      setErrorMsg(null);
    };
    reader.onerror = () => {
      setErrorMsg("Could not read payment slip file.");
    };
    reader.readAsDataURL(file);
  };

  const handleSectionChange = (sec: 'Nursery' | 'Primary' | 'Secondary') => {
    setSection(sec);
    if (sec === 'Nursery') setClassApplied('Nursery 1');
    else if (sec === 'Primary') setClassApplied('Primary 1');
    else setClassApplied('JS S1');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!candidateName || !dob || !parentName || !parentEmail || !parentPhone || !bankName || !referenceNo || !paymentDate || !receiptImg) {
      setErrorMsg("All fields are mandatory. Please provide all candidate details and upload payment reference proof.");
      return;
    }

    setLoading(true);
    setErrorMsg(null);

    try {
      const response = await fetch('/api/admissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          candidate_name: candidateName,
          dob,
          gender,
          section,
          class_applied: classApplied,
          parent_name: parentName,
          parent_email: parentEmail,
          parent_phone: parentPhone,
          bank_name: bankName,
          reference_no: referenceNo,
          payment_date: paymentDate,
          receipt_img: receiptImg,
          passport_img: passportImg
        })
      });

      let data;
      const responseText = await response.text();
      try {
        data = JSON.parse(responseText);
      } catch (parseErr) {
        throw new Error(`Server returned non-JSON response (Status: ${response.status}). This usually indicates a Vercel routing error or serverless function crash.`);
      }

      if (!response.ok) {
        setErrorMsg(data.error || 'Failed to lodge online registration application.');
      } else {
        setSubmittedApp(data.admission);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Network anomaly occurred. Please confirm server connectivity and retry.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#fafafc] text-slate-800 flex flex-col justify-between font-sans">
      
      {/* Top corporate navigation bar */}
      <header className="bg-white border-b border-slate-200 py-4 px-6 sticky top-0 z-20 shadow-xs flex justify-between items-center">
        <button
          onClick={onBack}
          className="inline-flex items-center space-x-1.5 text-xs font-bold text-emerald-850 text-emerald-800 hover:text-emerald-950 transition-colors py-1 cursor-pointer"
        >
          <ArrowLeft size={16} />
          <span>Return Home</span>
        </button>
        <div className="flex items-center space-x-2">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 animate-pulse" />
          <span className="text-[10px] uppercase font-mono tracking-wider font-extrabold text-slate-500">Edu Academy Admission Portal</span>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        {submittedApp ? (
          // Success screens
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-12 shadow-md text-center max-w-xl mx-auto space-y-6"
          >
            <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto border border-emerald-100">
              <CheckCircle size={32} />
            </div>

            <div className="space-y-2">
              <h1 className="text-xl font-extrabold text-slate-900">Application Received!</h1>
              <p className="text-xs text-slate-500 leading-relaxed">
                Thank you, parent/guardian. Your application for <span className="font-bold text-slate-900">{submittedApp.candidate_name}</span> has been lodged successfully with the Edu Academy Registrar.
              </p>
            </div>

            <div className="bg-[#fcfcfd] border border-slate-200/80 rounded-2xl p-6 text-left text-xs text-slate-650 space-y-3 font-mono">
              <div className="flex justify-between border-b border-slate-100 pb-1.5">
                <span className="text-slate-400">Application Number:</span>
                <span className="font-bold text-emerald-800">{submittedApp.id}</span>
              </div>
              <div className="flex justify-between border-b border-slate-100 pb-1.5">
                <span className="text-slate-400">Target Level:</span>
                <span className="font-bold">{submittedApp.class_applied} ({submittedApp.section} Category)</span>
              </div>
              <div className="flex justify-between border-b border-slate-100 pb-1.5">
                <span className="text-slate-400">Admission Fee Paid:</span>
                <span className="font-bold">₦5,000 (Regulated)</span>
              </div>
              <div className="flex justify-between pb-1">
                <span className="text-slate-400">Payment Reference:</span>
                <span className="font-bold text-slate-700 truncate max-w-[200px]">{submittedApp.reference_no}</span>
              </div>
            </div>

            <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200 text-[11px] text-amber-850 text-left space-y-1">
              <p className="font-bold">Next Steps for Admissions:</p>
              <p className="leading-relaxed">
                1. Edu Academy Academic Board will verify the bank deposit reference within 24 to 48 hours.<br />
                2. On verification, your application status will progress to <strong>Approved</strong>.<br />
                3. An active student portal profile will automatically be created and emailed to <strong>{submittedApp.parent_email}</strong>, allowing you to access schedules, term rosters, and report cards.
              </p>
            </div>

            <button
               onClick={onBack}
               className="px-6 py-2.5 bg-emerald-850 bg-emerald-850 hover:bg-emerald-900 text-white font-bold rounded-xl text-xs shadow transition cursor-pointer"
            >
              Finish & Return Home
            </button>
          </motion.div>
        ) : (
          <div className="space-y-8">
            
            {/* Introductory instructions banner */}
            <div className="bg-emerald-950 text-white rounded-3xl p-6 sm:p-8 border border-emerald-990 shadow-lg relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center space-y-6 md:space-y-0">
              <div className="space-y-2 max-w-lg z-10 relative">
                <span className="text-[10px] text-amber-400 font-bold uppercase tracking-wider font-mono">Edu Academy Admissions</span>
                <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">Apply for Online Admission</h1>
                <p className="text-xs text-emerald-200 leading-relaxed font-light">
                  Follow a fully structured admission procedure. Please pay the standard application fee of <strong className="text-amber-300">₦5,000 Naira</strong> to the official school bank, and fill out this registration sheet with payment references.
                </p>
              </div>

              <div className="bg-emerald-900/60 p-5 rounded-2xl border border-emerald-700/50 flex items-center space-x-3.5 z-10 relative w-full md:w-auto">
                <Landmark className="text-amber-400 flex-shrink-0" size={24} />
                <div className="text-xs text-emerald-100 font-mono space-y-0.5">
                  <p className="font-extrabold text-amber-300">EDU ACADEMY BANK PARTICULARS</p>
                  <p>Bank: Union Bank PLC</p>
                  <p>Acc No: 1023456789</p>
                  <p>Name: Edu Academy Ltd</p>
                </div>
              </div>
            </div>

            {errorMsg && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1 }}
                className="p-4 bg-red-50 border border-red-200 text-red-800 text-xs rounded-xl flex items-start space-x-2.5"
              >
                <AlertCircle size={16} className="text-red-600 flex-shrink-0 mt-0.5" />
                <span className="font-semibold">{errorMsg}</span>
              </motion.div>
            )}

            {/* Main Admission Registry Form */}
            <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-3xl shadow-xs overflow-hidden">
              
              <div className="p-6 border-b border-slate-150 bg-slate-50/50 flex items-center space-x-2">
                <User className="text-emerald-800" size={18} />
                <div>
                  <h4 className="font-extrabold text-slate-900 text-sm">Stage 1: Candidate Particulars</h4>
                  <p className="text-[11px] text-slate-500">Provide the precise information of the student applying.</p>
                </div>
              </div>

              <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                
                <div className="space-y-1.5 md:col-span-2">
                  <label className="text-xs font-bold text-slate-700">Candidate Full Name (Lastname first preferred)</label>
                  <input
                    type="text"
                    required
                    value={candidateName}
                    onChange={(e) => setCandidateName(e.target.value)}
                    placeholder="e.g. Alabi Chidi Yusuf"
                    className="w-full bg-slate-50 border border-slate-250 py-2.5 px-3 rounded-xl text-xs text-slate-900 focus:border-emerald-500 focus:outline-none transition-colors"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">Date of Birth</label>
                  <input
                    type="date"
                    required
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-250 py-2.5 px-3 rounded-xl text-xs text-slate-900 focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">Gender</label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-250 py-2.5 px-3 rounded-xl text-xs text-slate-900 focus:border-emerald-500 focus:outline-none"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">Target Section Category</label>
                  <div className="grid grid-cols-3 gap-2">
                    {['Nursery', 'Primary', 'Secondary'].map((sec) => (
                      <button
                        type="button"
                        key={sec}
                        onClick={() => handleSectionChange(sec as any)}
                        className={`py-2 px-1 text-[11px] font-bold rounded-lg border transition ${
                          section === sec
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-500'
                            : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        {sec}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">Target Class Segment</label>
                  <select
                    value={classApplied}
                    onChange={(e) => setClassApplied(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-250 py-2.5 px-3 rounded-xl text-xs text-slate-900 focus:border-emerald-500 focus:outline-none"
                  >
                    {getClassOptions().map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5 md:col-span-2 border-t border-slate-100 pt-4 mt-2">
                  <label className="text-xs font-bold text-slate-700 block">Candidate Passport Photograph (Student Photo)</label>
                  <p className="text-[10px] text-slate-500 mb-2">Upload a recent passport image of the child for profile indexing.</p>
                  <div className="flex items-center space-x-4">
                    {passportImg ? (
                      <div className="relative w-16 h-16 bg-slate-100 rounded-xl overflow-hidden border border-slate-200">
                        <img src={passportImg} alt="Child Passport" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => setPassportImg('')}
                          className="absolute inset-0 bg-black/60 text-white font-bold text-[9px] flex items-center justify-center hover:opacity-100 transition opacity-0 cursor-pointer"
                        >
                          Clear
                        </button>
                      </div>
                    ) : (
                      <div className="w-16 h-16 bg-slate-100 rounded-xl border border-slate-200 flex items-center justify-center text-slate-400">
                        <User size={20} />
                      </div>
                    )}
                    <div className="flex-1 relative border border-dashed border-slate-250 hover:border-emerald-500 transition rounded-xl p-3 bg-slate-50 flex flex-col items-center justify-center text-center cursor-pointer">
                      <Upload size={14} className="text-slate-400 mb-1" />
                      <span className="text-[10px] text-slate-500 font-semibold leading-normal">
                        Click to browse child's photo (JPG/PNG max 1MB)
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          if (file.size > 1 * 1024 * 1024) {
                            setErrorMsg("Passport image size should not exceed 1MB.");
                            return;
                          }
                          const r = new FileReader();
                          r.onloadend = () => {
                            setPassportImg(r.result as string);
                            setErrorMsg(null);
                          };
                          r.readAsDataURL(file);
                        }}
                        className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Step 2: Parent/Guardian Contact details */}
              <div className="p-6 border-b border-t border-slate-150 bg-slate-50/50 flex items-center space-x-2">
                <Landmark className="text-emerald-850 text-emerald-800" size={18} />
                <div>
                  <h4 className="font-extrabold text-slate-900 text-sm">Stage 2: Parent / Guardian Particulars</h4>
                  <p className="text-[11px] text-slate-500">Contact configurations used for notification and portal access dispatch.</p>
                </div>
              </div>

              <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-1.5 md:col-span-2">
                  <label className="text-xs font-bold text-slate-700">Parent/Guardian Full Name</label>
                  <input
                    type="text"
                    required
                    value={parentName}
                    onChange={(e) => setParentName(e.target.value)}
                    placeholder="Chief/Mr./Mrs. Olusegun Balogun"
                    className="w-full bg-slate-50 border border-slate-250 py-2.5 px-3 rounded-xl text-xs text-slate-900 focus:border-emerald-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">Contact Email Address (Required for portal dispatch)</label>
                  <input
                    type="email"
                    required
                    value={parentEmail}
                    onChange={(e) => setParentEmail(e.target.value)}
                    placeholder="parent@example.com"
                    className="w-full bg-slate-50 border border-slate-250 py-2.5 px-3 rounded-xl text-xs text-slate-900 focus:border-emerald-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">Mobile Phone (+234)</label>
                  <input
                    type="tel"
                    required
                    value={parentPhone}
                    onChange={(e) => setParentPhone(e.target.value)}
                    placeholder="e.g. 08012345678"
                    className="w-full bg-slate-50 border border-slate-250 py-2.5 px-3 rounded-xl text-xs text-slate-900 focus:border-emerald-500"
                  />
                </div>
              </div>

              {/* Step 3: Application Fee payment slip verification */}
              <div className="p-6 border-b border-t border-slate-150 bg-slate-50/50 flex items-center space-x-2">
                <CreditCard className="text-emerald-800" size={18} />
                <div>
                  <h4 className="font-extrabold text-slate-900 text-sm">Stage 3: Application Fee Verification (₦5,000)</h4>
                  <p className="text-[11px] text-slate-500">Receipt details verifying the required application payment deposit.</p>
                </div>
              </div>

              <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">Receiving Bank Name</label>
                  <input
                    type="text"
                    required
                    value={bankName}
                    onChange={(e) => setBankName(e.target.value)}
                    placeholder="Union Bank PLC (or your transfer institution)"
                    className="w-full bg-slate-50 border border-slate-250 py-2.5 px-3 rounded-xl text-xs text-slate-900 focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">Bank Transfer Ref / Deposit Slip reference</label>
                  <input
                    type="text"
                    required
                    value={referenceNo}
                    onChange={(e) => setReferenceNo(e.target.value)}
                    placeholder="e.g. UBN-TXN-1294821034-GRP"
                    className="w-full bg-slate-50 border border-slate-250 py-2.5 px-3 rounded-xl text-xs text-slate-900 focus:border-emerald-500 focus:outline-none font-mono"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">Payment Date</label>
                  <input
                    type="date"
                    required
                    value={paymentDate}
                    onChange={(e) => setPaymentDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-250 py-2.5 px-3 rounded-xl text-xs text-slate-900 focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">Upload Receipt Slip Snapshot</label>
                  <div className="relative border-2 border-dashed border-slate-200 hover:border-emerald-500 transition rounded-xl p-3 bg-slate-50 flex flex-col items-center justify-center text-center">
                    {receiptImg ? (
                      <div className="flex items-center space-x-2 text-xs text-emerald-800">
                        <CheckCircle size={16} />
                        <span className="font-semibold text-[11px] font-mono">Attachment Uploaded successfully.</span>
                        <button
                          type="button"
                          onClick={() => setReceiptImg('')}
                          className="text-[10px] text-red-500 block underline font-bold"
                        >
                          Clear
                        </button>
                      </div>
                    ) : (
                      <>
                        <Upload size={18} className="text-slate-450 text-slate-400 mb-1" />
                        <span className="text-[10px] text-slate-500 font-semibold leading-normal">
                          Click to browse or Drag in PNG / JPG slip snapshot.
                        </span>
                        <input
                          type="file"
                          required
                          accept="image/*"
                          onChange={handleFileChange}
                          className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                        />
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Secure submission action drawer footer */}
              <div className="p-6 bg-slate-50 border-t border-slate-150 flex flex-col sm:flex-row justify-between items-center gap-4">
                <span className="text-[10px] text-slate-500 font-bold font-mono tracking-wider flex items-center">
                  <ShieldCheck size={14} className="text-emerald-700 mr-1.5" /> BLINKZ ENCRYPTED REGISTRY NODE
                </span>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full sm:w-auto px-8 py-3 bg-emerald-800 hover:bg-emerald-900 text-white font-extrabold text-xs rounded-xl shadow transition duration-200 flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-50"
                >
                  {loading ? (
                    <span>LODGING THE REGISTRATION ADMISSION SHEET...</span>
                  ) : (
                    <>
                      <span>Lodge Registration Sheet & Pay ₦5,000</span>
                    </>
                  )}
                </button>
              </div>

            </form>
          </div>
        )}
      </main>

      <footer className="bg-white border-t border-slate-200/85 py-6 text-center text-[10px] text-slate-400 tracking-wider font-semibold font-mono uppercase mt-12">
        <span>© {new Date().getFullYear()} Edu Academy Private Schools System • Registrar Bureau Unit</span>
      </footer>

    </div>
  );
}
