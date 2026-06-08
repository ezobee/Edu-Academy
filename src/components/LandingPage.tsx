/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { BookOpen, GraduationCap, Award, Calendar, Users, Star, ArrowRight, ShieldCheck, Mail, Phone, MapPin, ChevronRight, Menu, X } from 'lucide-react';
import { News, Testimonial } from '../types';

interface LandingPageProps {
  onEnterPortal: () => void;
  onEnterAdmission: () => void;
}

export default function LandingPage({ onEnterPortal, onEnterAdmission }: LandingPageProps) {
  const [news, setNews] = useState<News[]>([]);
  const [loadingNews, setLoadingNews] = useState(true);
  const [activeTab, setActiveTab] = useState<'All' | 'Nursery' | 'Primary' | 'Secondary'>('All');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    fetch('/api/news')
      .then((res) => res.json())
      .then((data) => {
        if (data.news) setNews(data.news);
        setLoadingNews(false);
      })
      .catch((err) => {
        console.error('Failed to source school news', err);
        setLoadingNews(false);
      });
  }, []);

  const testimonials: Testimonial[] = [
    {
      id: 'test_1',
      name: 'Mrs. Ngozi Ezenwa',
      role: 'Parent of JS S2 Pupil',
      text: 'Edu Academy has completely transformed my daughter’s approach to mathematics. The teacher portal updates us promptly on character metrics and results.'
    },
    {
      id: 'test_2',
      name: 'Alhaji Bashir Yusuf',
      role: 'Parent of Primary 3 Pupil',
      text: 'The curriculum is highly integrated. Our kids not only excel academically, but they are also trained in essential moral values. I fully recommend Edu Academy.'
    },
    {
      id: 'test_3',
      name: 'Dr. Deji Balogun',
      role: 'Parent of SS S3 Alumna',
      text: 'Securing university admission was smooth because Edu Academy provides balanced WAEC/NECO preparation alongside high standard administrative support.'
    }
  ];

  const filteredNews = activeTab === 'All' 
    ? news 
    : news.filter(item => item.category === activeTab);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans">
      {/* Top Banner with Contact Details */}
      <div className="bg-emerald-900 text-emerald-100 text-xs py-2 px-4 flex flex-wrap justify-between items-center border-b border-emerald-800">
        <div className="flex items-center space-x-4">
          <span className="flex items-center space-x-1">
            <Phone size={12} className="text-amber-400" />
            <span>+234 (0) 803 123 4567</span>
          </span>
          <span className="flex items-center space-x-1 hidden sm:flex">
            <Mail size={12} className="text-amber-400" />
            <span>info@blinkz.edu.ng</span>
          </span>
          <span className="flex items-center space-x-1 hidden md:flex">
            <MapPin size={12} className="text-amber-400" />
            <span>Ozoro Campus, Delta State, Nigeria</span>
          </span>
        </div>
        <div className="flex items-center space-x-2 font-mono text-[10px] bg-emerald-950 px-2 py-0.5 rounded text-amber-300 border border-emerald-800 mt-1 sm:mt-0">
          <span>MOTTO: Knowledge, Character & Excellence</span>
        </div>
      </div>

      {/* Main Header / Navigation */}
      <header className="sticky top-0 z-50 bg-white shadow-sm border-b border-slate-150">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <div className="bg-emerald-800 text-amber-400 p-2.5 rounded-xl shadow-md border border-amber-400/20">
              <GraduationCap size={28} className="animate-pulse" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight flex items-center">
                Edu<span className="text-emerald-700 ml-1 font-semibold text-sm bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">Academy</span>
              </h1>
              <p className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold">Nigerian Educational Portal</p>
            </div>
          </div>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center space-x-8">
            <a href="#about" className="text-slate-600 hover:text-emerald-700 font-medium text-sm transition-colors">About Us</a>
            <a href="#sections" className="text-slate-600 hover:text-emerald-700 font-medium text-sm transition-colors">Our Sections</a>
            <a href="#news" className="text-slate-600 hover:text-emerald-700 font-medium text-sm transition-colors">School News</a>
            <a href="#testimonials" className="text-slate-600 hover:text-emerald-700 font-medium text-sm transition-colors">Partners & Parents</a>
            <button
              onClick={onEnterAdmission}
              className="text-emerald-800 hover:text-[#fbbf24] font-bold text-sm transition-colors cursor-pointer"
            >
              Online Admission (₦5K)
            </button>
            <button
              onClick={onEnterPortal}
              id="login_portal_btn"
              className="bg-emerald-800 hover:bg-emerald-950 text-white px-5 py-2.5 rounded-xl text-sm font-semibold tracking-wide transition-all shadow-md hover:shadow-lg hover:shadow-emerald-900/10 active:scale-95 flex items-center space-x-1.5 border border-emerald-700 cursor-pointer"
            >
              <span>Access Portals</span>
              <ArrowRight size={16} />
            </button>
          </nav>

          {/* Mobile Menu Button */}
          <button 
            className="md:hidden text-slate-700 hover:text-emerald-800 p-1 rounded-lg hover:bg-slate-100 transition-colors"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Dropdown Nav */}
        {mobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="md:hidden border-t border-slate-100 bg-white"
          >
            <div className="px-4 pt-2 pb-6 space-y-3 shadow-inner">
              <a 
                href="#about" 
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2 px-3 rounded-lg hover:bg-slate-50 text-slate-700 hover:text-emerald-800 font-medium text-sm"
              >
                About Us
              </a>
              <a 
                href="#sections" 
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2 px-3 rounded-lg hover:bg-slate-50 text-slate-700 hover:text-emerald-800 font-medium text-sm"
              >
                Our Sections
              </a>
              <a 
                href="#news" 
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2 px-3 rounded-lg hover:bg-slate-50 text-slate-700 hover:text-emerald-800 font-medium text-sm"
              >
                School News
              </a>
              <a 
                href="#testimonials" 
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2 px-3 rounded-lg hover:bg-slate-50 text-slate-700 hover:text-emerald-800 font-medium text-sm"
              >
                Partners & Parents
              </a>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onEnterAdmission();
                }}
                className="w-full bg-[#fbbf24] hover:bg-amber-500 text-emerald-950 font-bold py-3 px-4 rounded-xl text-center text-sm transition-all flex items-center justify-center space-x-2 border border-amber-300 cursor-pointer"
              >
                <span>Online Admission (₦5,000)</span>
              </button>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onEnterPortal();
                }}
                className="w-full bg-emerald-800 hover:bg-emerald-950 text-white font-medium py-3 px-4 rounded-xl text-center text-sm transition-all flex items-center justify-center space-x-2 cursor-pointer"
              >
                <span>Access System Portals</span>
                <ArrowRight size={16} />
              </button>
            </div>
          </motion.div>
        )}
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-emerald-950 via-emerald-900 to-slate-900 text-white pt-20 pb-24 md:py-32 px-4 shadow-xl">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(251,191,36,0.15),transparent_50%)]" />
        <div className="max-w-7xl mx-auto relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-7 space-y-6"
          >
            <div className="inline-flex items-center space-x-2 bg-amber-400/10 border border-amber-400/20 text-amber-400 text-xs px-3.5 py-1.5 rounded-full font-medium tracking-wide">
              <Award size={14} className="mr-1 shadow-sm" />
              <span>Registered, Accredited Nursery, Primary & Secondary</span>
            </div>
            
            <h2 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight leading-[1.1] text-white">
              Cultivating Intellectual <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-amber-200">Giants of Integrity</span>
            </h2>
            
            <p className="text-slate-200 text-lg max-w-2xl font-light leading-relaxed">
              Welcome to Edu Academy. Providing safe, technology-driven, and high-performance education tailored to raise highly capable future leaders for Nigeria and the globe.
            </p>
            
            <div className="pt-4 flex flex-col sm:flex-row items-stretch sm:items-center space-y-3 sm:space-y-0 sm:space-x-4">
              <button
                onClick={onEnterPortal}
                id="hero_portal_access_btn"
                className="bg-emerald-800 hover:bg-emerald-750 text-white font-bold px-8 py-4 rounded-2xl shadow-lg transition-all text-center flex items-center justify-center space-x-2 text-base active:scale-95 border border-emerald-600 cursor-pointer"
              >
                <span>Enter Portal Login</span>
                <ArrowRight size={18} />
              </button>
              <button
                onClick={onEnterAdmission}
                className="bg-amber-400 hover:bg-amber-500 text-emerald-950 font-bold px-8 py-4 rounded-2xl shadow-lg hover:shadow-amber-400/20 transition-all text-center flex items-center justify-center space-x-2 text-base active:scale-95 border border-amber-300 cursor-pointer"
              >
                <span>Apply for Admission (₦5,000)</span>
              </button>
            </div>

            <div className="pt-8 border-t border-emerald-800/60 grid grid-cols-3 gap-4 text-center sm:text-left">
              <div>
                <p className="text-3xl font-extrabold text-amber-400">99.2%</p>
                <p className="text-xs text-slate-300 uppercase tracking-wider font-semibold">WAEC/NECO Pass Rate</p>
              </div>
              <div>
                <p className="text-3xl font-extrabold text-amber-400">1:15</p>
                <p className="text-xs text-slate-300 uppercase tracking-wider font-semibold">Teacher-Pupil Ratio</p>
              </div>
              <div>
                <p className="text-3xl font-extrabold text-amber-400">2014</p>
                <p className="text-xs text-slate-300 uppercase tracking-wider font-semibold">Year Established</p>
              </div>
            </div>
          </motion.div>

          {/* Visual Showcase (Mock Card UI on Hero) */}
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="lg:col-span-5 relative"
          >
            <div className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-amber-500 to-emerald-500 opacity-20 blur-lg animate-pulse" />
            <div className="relative bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 sm:p-8 space-y-6 shadow-2xl">
              <div className="flex justify-between items-center pb-4 border-b border-white/10">
                <div className="flex items-center space-x-2">
                  <span className="w-3.5 h-3.5 rounded-full bg-red-400 block" />
                  <span className="w-3.5 h-3.5 rounded-full bg-yellow-400 block" />
                  <span className="w-3.5 h-3.5 rounded-full bg-green-400 block" />
                </div>
                <span className="text-[10px] font-mono py-1 px-2 rounded bg-emerald-904 text-emerald-300 bg-emerald-950/80 border border-emerald-800">
                  PORTAL STATUS: CHANNELS SECURED
                </span>
              </div>

              <div className="space-y-4">
                <h4 className="text-sm font-semibold tracking-wider text-amber-400 uppercase">Quick Statistics</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-white/5 rounded-xl border border-white/5">
                    <span className="text-slate-400 text-[11px] uppercase block font-semibold mb-1">State Rank</span>
                    <span className="text-xl font-bold">Top 5 Accredited</span>
                  </div>
                  <div className="p-4 bg-white/5 rounded-xl border border-white/5">
                    <span className="text-slate-400 text-[11px] uppercase block font-semibold mb-1">Affiliation</span>
                    <span className="text-xl font-bold text-amber-300">WASSCE Code</span>
                  </div>
                </div>

                <div className="p-4 bg-gradient-to-r from-emerald-900/30 to-amber-900/35 rounded-xl border border-white/10 space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-semibold text-slate-200">Continuous Assessment (CA) System</span>
                    <span className="text-amber-400 font-mono font-bold">40% / 60%</span>
                  </div>
                  <p className="text-[11px] text-slate-300 leading-relaxed">
                    Fully compliant report card engine using Nigerian Ministry of Education standard score distributions.
                  </p>
                </div>
              </div>

              <button
                onClick={onEnterPortal}
                className="w-full bg-white text-emerald-950 font-bold py-3.5 px-4 rounded-xl border border-slate-100 flex items-center justify-center space-x-2 hover:bg-slate-50 transition-all active:scale-95 shadow-lg group"
              >
                <span>Log Into Portal Profile</span>
                <ChevronRight size={16} className="text-emerald-800 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <motion.div 
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6 }}
            className="space-y-6"
          >
            <div className="inline-flex items-center space-x-1 text-emerald-800 bg-emerald-50 border border-emerald-100 text-xs px-3.5 py-1 rounded-full font-bold">
              <span>VISION & MISSION</span>
            </div>
            <h3 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Raising Leaders with High Intellect & Sound Character
            </h3>
            <p className="text-slate-600 leading-relaxed font-light">
              Founded in Ozoro, Delta State, Nigeria, **Edu Academy** integrates high academic rigor with deliberate moral training. Our school serves pupils from early nursery years to teenage secondary school, building foundation paths that groom them to compete internationally.
            </p>
            
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <div className="bg-emerald-100 text-emerald-800 p-1.5 rounded-lg mt-0.5">
                  <ShieldCheck size={18} />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">Strict Security Credentials</h4>
                  <p className="text-slate-500 text-xs mt-0.5">Our software management processes employ robust database encryption, keeping results and personal metrics safe.</p>
                </div>
              </div>
              
              <div className="flex items-start space-x-3">
                <div className="bg-emerald-100 text-emerald-800 p-1.5 rounded-lg mt-0.5">
                  <Users size={18} />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">Professional Team</h4>
                  <p className="text-slate-500 text-xs mt-0.5">Teachers undergo rigorous qualification vetting under Delta State education guidelines, holding specialized tertiary degrees.</p>
                </div>
              </div>
              
              <div className="flex items-start space-x-3">
                <div className="bg-emerald-100 text-emerald-800 p-1.5 rounded-lg mt-0.5">
                  <Award size={18} />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">State-of-the-Art Laboratory</h4>
                  <p className="text-slate-500 text-xs mt-0.5">Fully fitted science and computer laboratories configured to run coding and practical physics sessions.</p>
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, x: 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.7 }}
            className="grid grid-cols-2 gap-4 relative"
          >
            <div className="absolute -inset-4 bg-emerald-500/5 rounded-3xl -z-10 blur-xl" />
            
            <div className="space-y-4">
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:border-slate-200 transition-all text-center">
                <div className="bg-amber-100 text-amber-800 p-3 rounded-xl mx-auto w-fit mb-3">
                  <BookOpen size={24} />
                </div>
                <h5 className="font-bold text-slate-900 text-sm">Academics</h5>
                <p className="text-slate-500 text-xs mt-1">WAEC, NECO & Cambridge systems unified.</p>
              </div>

              <div className="bg-emerald-800 text-white p-6 rounded-2xl shadow-md text-center">
                <div className="bg-white/10 text-amber-300 p-3 rounded-xl mx-auto w-fit mb-3">
                  <Award size={24} />
                </div>
                <h5 className="font-bold text-sm">Sports & Arts</h5>
                <p className="text-emerald-100 text-xs mt-1">Inter-house athletics, music recital ensembles.</p>
              </div>
            </div>

            <div className="space-y-4 pt-6">
              <div className="bg-amber-400 text-emerald-950 p-6 rounded-2xl shadow-md text-center">
                <div className="bg-white/20 text-emerald-950 p-3 rounded-xl mx-auto w-fit mb-3">
                  <Users size={24} />
                </div>
                <h5 className="font-bold text-sm">Clubs</h5>
                <p className="text-emerald-900 text-xs mt-1">Junior engineers, debate society, press club.</p>
              </div>

              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:border-slate-200 transition-all text-center">
                <div className="bg-slate-100 text-slate-800 p-3 rounded-xl mx-auto w-fit mb-3">
                  <ShieldCheck size={24} />
                </div>
                <h5 className="font-bold text-slate-900 text-sm">Moral Integrity</h5>
                <p className="text-slate-500 text-xs mt-1">Guided ethics lectures and civic training cycles.</p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* School Sections Section */}
      <section id="sections" className="py-20 bg-slate-100 border-y border-slate-200 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-150px" }}
            transition={{ duration: 0.6 }}
            className="text-center max-w-3xl mx-auto space-y-4 mb-14"
          >
            <span className="text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200 px-3 py-1 rounded-full uppercase tracking-wider">
              Educational Sections
            </span>
            <h3 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Holistic Learning Across Grades
            </h3>
            <p className="text-slate-500 leading-relaxed text-sm font-light">
              We offer structured curriculum structures focused on responsive early upbringing up to professional teenage preparation.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Nursery Section */}
            <motion.div 
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="bg-white rounded-2xl p-6 border border-slate-150 shadow-sm space-y-4 flex flex-col justify-between group hover:shadow-lg transition-all"
            >
              <div className="space-y-3">
                <div className="bg-amber-50 text-amber-700 p-3 rounded-xl w-fit">
                  <Users size={24} />
                </div>
                <h4 className="text-xl font-bold text-slate-900">Nursery Section</h4>
                <p className="text-xs text-slate-500">Crèche, Playgroup, Nursery 1 & 2</p>
                <p className="text-slate-600 text-xs leading-relaxed font-light">
                  Focuses on cognitive sensory development, basic language skills, fine motor controls, and socialization in an safe, nurturing classroom matrix.
                </p>
              </div>
              <ul className="text-xs text-slate-500 space-y-2 border-t border-slate-100 pt-4">
                <li className="flex items-center space-x-2">
                  <span className="w-1.5 h-1.5 bg-amber-500 rounded-full" />
                  <span>Interactive playing toolkits</span>
                </li>
                <li className="flex items-center space-x-2">
                  <span className="w-1.5 h-1.5 bg-amber-500 rounded-full" />
                  <span>Early phonics learning loops</span>
                </li>
              </ul>
            </motion.div>

            {/* Primary Section */}
            <motion.div 
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="bg-white rounded-2xl p-6 border border-slate-150 shadow-sm space-y-4 flex flex-col justify-between group hover:shadow-lg transition-all"
            >
              <div className="space-y-3">
                <div className="bg-emerald-50 text-emerald-800 p-3 rounded-xl w-fit">
                  <BookOpen size={24} />
                </div>
                <h4 className="text-xl font-bold text-slate-900">Primary Section</h4>
                <p className="text-xs text-slate-500">Primary 1 - Primary 6</p>
                <p className="text-slate-600 text-xs leading-relaxed font-light">
                  A high-performing bridge centering Core Math, Basic Sciences, Quantitative/Verbal Aptitude, English Comprehension, and Social Studies.
                </p>
              </div>
              <ul className="text-xs text-slate-500 space-y-2 border-t border-slate-100 pt-4">
                <li className="flex items-center space-x-2">
                  <span className="w-1.5 h-1.5 bg-emerald-600 rounded-full" />
                  <span>National Common Entrance Prep</span>
                </li>
                <li className="flex items-center space-x-2">
                  <span className="w-1.5 h-1.5 bg-emerald-600 rounded-full" />
                  <span>IT basics & software intro</span>
                </li>
              </ul>
            </motion.div>

            {/* Secondary Section */}
            <motion.div 
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="bg-white rounded-2xl p-6 border border-slate-150 shadow-sm space-y-4 flex flex-col justify-between group hover:shadow-lg transition-all"
            >
              <div className="space-y-3">
                <div className="bg-blue-50 text-blue-800 p-3 rounded-xl w-fit">
                  <GraduationCap size={24} />
                </div>
                <h4 className="text-xl font-bold text-slate-900">Secondary Section</h4>
                <p className="text-xs text-slate-500">Junior Secondary (JS) & Senior Secondary (SS)</p>
                <p className="text-slate-600 text-xs leading-relaxed font-light">
                  Comprehensive grooming for West African WASSCE (WAEC), NECO, and UTME exams. Standard science, arts, and commercial divisions.
                </p>
              </div>
              <ul className="text-xs text-slate-500 space-y-2 border-t border-slate-100 pt-4">
                <li className="flex items-center space-x-2">
                  <span className="w-1.5 h-1.5 bg-blue-650 bg-blue-600 rounded-full" />
                  <span>Standard labs for STEM classes</span>
                </li>
                <li className="flex items-center space-x-2">
                  <span className="w-1.5 h-1.5 bg-blue-600 rounded-full" />
                  <span>Leadership and Civic Council programs</span>
                </li>
              </ul>
            </motion.div>
          </div>
        </div>
      </section>

      {/* School News Section */}
      <section id="news" className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 overflow-hidden">
        <motion.div 
          initial={{ opacity: 0, y: 35 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="flex flex-col md:flex-row md:items-end justify-between mb-12"
        >
          <div className="space-y-4">
            <span className="text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-100 px-3.5 py-1 rounded-full uppercase tracking-wider">
              Edu Academy Bulletin
            </span>
            <h3 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              News & Announcements
            </h3>
            <p className="text-slate-500 leading-relaxed font-light text-sm max-w-xl">
              Stay fully informed about term resumption details, pupil accomplishments, calendar events, and community breakthroughs.
            </p>
          </div>

          {/* Filtering Tabs */}
          <div className="mt-6 md:mt-0 flex flex-wrap gap-2">
            {(['All', 'Nursery', 'Primary', 'Secondary'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                  activeTab === tab 
                    ? 'bg-emerald-800 text-white shadow-md' 
                    : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
                }`}
              >
                {tab} {tab !== 'All' ? 'Section' : ''}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Loading / Content Grid */}
        {loadingNews ? (
          <div className="py-20 text-center text-slate-500 text-sm font-mono animate-pulse">
            Retrieving bullet-boards... Please hold.
          </div>
        ) : filteredNews.length === 0 ? (
          <div className="bg-white rounded-2xl py-12 px-6 border border-slate-100 text-center text-slate-500">
            <p className="font-light text-sm">No recent bulletin items categorized as **{activeTab}**.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {filteredNews.map((item, index) => (
              <motion.article 
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                className="bg-white rounded-2xl p-6 border border-slate-150 shadow-sm hover:shadow-lg transition-all flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex justify-between items-center text-[10px]">
                    <span className="font-mono text-emerald-800 uppercase tracking-wider font-semibold">
                      {item.category} Category
                    </span>
                    <span className="text-slate-400 font-mono">
                      {new Date(item.published_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                  </div>
                  <h4 className="text-base sm:text-lg font-bold text-slate-900 hover:text-emerald-800 transition-colors line-clamp-2">
                    {item.title}
                  </h4>

                  {item.image && (
                    <div className="w-full h-44 bg-slate-50 border border-slate-100 rounded-xl overflow-hidden mt-2 mb-2">
                      <img src={item.image} alt={item.title} className="w-full h-full object-cover hover:scale-105 transition duration-300" referrerPolicy="no-referrer" />
                    </div>
                  )}

                  {item.video && (
                    <div className="w-full h-44 bg-black rounded-xl overflow-hidden mt-2 mb-2 border border-slate-100">
                      {item.video.includes('youtube.com') || item.video.includes('youtu.be') ? (
                        <iframe
                          className="w-full h-full"
                          src={
                            item.video.includes('v=')
                              ? `https://www.youtube.com/embed/${item.video.split('v=')[1]?.split('&')[0]}`
                              : item.video.includes('youtu.be/')
                              ? `https://www.youtube.com/embed/${item.video.split('youtu.be/')[1]}`
                              : item.video
                          }
                          title="Bulletin Video Broadcast"
                          frameBorder="0"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        ></iframe>
                      ) : (
                        <video src={item.video} controls className="w-full h-full object-cover" />
                      )}
                    </div>
                  )}

                  <p className="text-slate-600 text-xs font-light leading-relaxed line-clamp-4">
                    {item.content}
                  </p>
                </div>
                <div className="border-t border-slate-100 pt-4 mt-6 flex justify-between items-center text-[10px]">
                  <span className="text-slate-400 font-medium">Broadcast By:</span>
                  <span className="font-semibold text-emerald-900 bg-emerald-50 py-1 px-2.5 rounded border border-emerald-100">
                    {item.author}
                  </span>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </section>

      {/* Testimonial Section */}
      <section id="testimonials" className="py-20 bg-emerald-950 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,rgba(251,191,36,0.1),transparent_40%)]" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center max-w-3xl mx-auto space-y-4 mb-16"
          >
            <span className="text-xs font-bold bg-amber-400/15 text-amber-400 border border-amber-400/30 px-3.5 py-1 rounded-full uppercase tracking-wider">
              Parent Testimonials
            </span>
            <h3 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              What Parents Say Across Nigeria
            </h3>
            <p className="text-slate-300 leading-relaxed font-light text-sm whitespace-pre-line">
              Feedback loop straight from families that entrust their precious pupils to our academic and character-molding engines.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((test, index) => (
              <motion.div 
                key={test.id}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-6 shadow-xl space-y-6 flex flex-col justify-between text-slate-100"
              >
                <div className="space-y-4">
                  <div className="flex text-amber-400">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} size={14} fill="currentColor" stroke="none" />
                    ))}
                  </div>
                  <p className="text-slate-200 text-xs italic font-light leading-relaxed">
                    "{test.text}"
                  </p>
                </div>
                <div className="border-t border-white/10 pt-4 mt-4 flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-full bg-emerald-800 text-amber-300 font-bold flex items-center justify-center text-sm border-2 border-amber-300/20 shadow-inner">
                    {test.name[0] + (test.name.split(' ')[1]?.[0] || '')}
                  </div>
                  <div>
                    <h5 className="font-bold text-xs text-white">{test.name}</h5>
                    <p className="text-[10px] text-slate-300">{test.role}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Meet Staff Highlight */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 overflow-hidden">
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-3xl mx-auto space-y-4 mb-14"
        >
          <span className="text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200 px-3.5 py-1 rounded-full uppercase tracking-wider">
            Academic Board
          </span>
          <h3 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Leadership & Key Faculty Officials
          </h3>
          <p className="text-slate-500 leading-relaxed text-sm font-light">
            Providing qualified academic stewardship with years of active classroom instruction experience in Nigeria.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {[
            { name: "Dr. (Mrs) Chinyere Alao", role: "Proprietress / Board Chair", credentials: "Ph.D. Education Administration (Unilag)", bg: "bg-emerald-500/10 text-emerald-800" },
            { name: "Mr. Babajide Kolawole", role: "Head of Mathematics Department", credentials: "B.Sc. Ed. Mathematics (Ibadan)", bg: "bg-amber-400/10 text-amber-800" },
            { name: "Mrs. Funmilayo Adebayo", role: "Primary Curriculum Lead", credentials: "N.C.E., B.Ed. Primary Ed. (OAU)", bg: "bg-blue-500/10 text-blue-850" },
            { name: "Malam Ibrahim Yusuf", role: "Arabic & Civics Coordinator", credentials: "B.A. Civic Studies (BUK)", bg: "bg-purple-500/10 text-purple-800" }
          ].map((faculty, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, scale: 0.95, y: 30 }}
              whileInView={{ opacity: 1, scale: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="bg-white rounded-2xl p-6 border border-slate-150 shadow-sm hover:shadow-md transition-all text-center"
            >
              <div className={`w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center font-extrabold text-xl ${faculty.bg}`}>
                {faculty.name.split(' ').filter(n => !n.includes('(')).map(n => n[0]).join('').slice(0,2)}
              </div>
              <h4 className="font-bold text-slate-900 text-sm">{faculty.name}</h4>
              <p className="text-emerald-800 font-semibold text-xs mt-1">{faculty.role}</p>
              <p className="text-slate-400 font-mono text-[9px] mt-2 block">{faculty.credentials}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Call to action for Portal Resumption */}
      <section className="bg-gradient-to-r from-emerald-800 to-emerald-950 py-16 px-4 text-center text-white relative shadow-inner overflow-hidden">
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="max-w-4xl mx-auto space-y-6"
        >
          <h3 className="text-3xl md:text-4xl font-extrabold tracking-tight">Ready to Check Academic Progress or Manage Work?</h3>
          <p className="text-slate-200 text-sm font-light max-w-xl mx-auto leading-relaxed">
            Administrative staff, class teachers, and students can log into their distinct portals safely. Ensure your admission/membership number is active.
          </p>
          <button
            onClick={onEnterPortal}
            id="footer_portal_access_btn"
            className="inline-flex items-center space-x-2 bg-amber-450 bg-amber-400 text-emerald-950 font-bold px-8 py-4 rounded-xl text-base hover:bg-amber-500 transition-all shadow-lg select-none hover:shadow-amber-400/20 active:scale-95 border border-amber-300"
          >
            <span>Log Into Portal Interface</span>
            <ArrowRight size={18} />
          </button>
        </motion.div>
      </section>

      {/* Detailed footer */}
      <footer className="bg-slate-950 text-slate-400 text-xs py-12 px-6 border-t border-slate-900">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-4">
            <h5 className="font-bold text-white text-sm">Edu Academy</h5>
            <p className="font-light leading-relaxed text-slate-400 text-[11px]">
              An integrated, technology-first school platform built to serve accredited nursery, primary and secondary grades under full Nigerian ministry compliance.
            </p>
          </div>
          <div>
            <h5 className="font-bold text-white text-[13px] mb-4">Admissions Board</h5>
            <p className="text-slate-400 tracking-wide leading-relaxed text-[11px]">
              Registrations open from May to August for incoming terms. Admissions board coordinates physical screening and quantitative assessment loops.
            </p>
          </div>
          <div>
            <h5 className="font-bold text-white text-[13px] mb-4">Location Campus</h5>
            <p className="text-slate-400 leading-relaxed text-[11px]">
              Ozoro Campus,<br /> Edu Academy Boulevard,<br /> Ozoro, Delta State, Nigeria.
            </p>
          </div>
        </div>
        <div className="max-w-7xl mx-auto border-t border-slate-900 mt-8 pt-8 flex flex-col sm:flex-row justify-between items-center text-[10px] text-slate-500">
          <p>© 2026 Edu Academy. All Rights Reserved. Accredited under Ministry of Education Code DT/ED/5521.</p>
        </div>
      </footer>
    </div>
  );
}
