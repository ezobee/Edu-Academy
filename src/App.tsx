/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import LandingPage from './components/LandingPage';
import PortalLogin from './components/PortalLogin';
import AdminPortal from './components/AdminPortal';
import TeacherPortal from './components/TeacherPortal';
import StudentPortal from './components/StudentPortal';
import AdmissionPage from './components/AdmissionPage';
import { User } from './types';

export default function App() {
  const [currentPage, setCurrentPage] = useState<'landing' | 'login' | 'portal' | 'admission'>('landing');
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  // Persistence check - recovers session from local storage on bootstrap
  useEffect(() => {
    const savedUser = localStorage.getItem('edu_academy_session');
    if (savedUser) {
      try {
        const userObj = JSON.parse(savedUser);
        setCurrentUser(userObj);
        setCurrentPage('portal');
      } catch (err) {
        localStorage.removeItem('edu_academy_session');
      }
    }
  }, []);

  const handleLoginSuccess = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem('edu_academy_session', JSON.stringify(user));
    setCurrentPage('portal');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('edu_academy_session');
    setCurrentPage('landing');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-850 selection:bg-emerald-800 selection:text-white">
      {currentPage === 'landing' && (
        <LandingPage 
          onEnterPortal={() => setCurrentPage('login')} 
          onEnterAdmission={() => setCurrentPage('admission')}
        />
      )}

      {currentPage === 'login' && (
        <PortalLogin
          onBackToLanding={() => setCurrentPage('landing')}
          onLoginSuccess={handleLoginSuccess}
          onEnterAdmission={() => setCurrentPage('admission')}
        />
      )}

      {currentPage === 'admission' && (
        <AdmissionPage onBack={() => setCurrentPage('landing')} />
      )}

      {currentPage === 'portal' && currentUser && (
        <div>
          {currentUser.role === 'admin' && (
            <AdminPortal user={currentUser} onLogout={handleLogout} />
          )}
          {currentUser.role === 'teacher' && (
            <TeacherPortal user={currentUser} onLogout={handleLogout} />
          )}
          {currentUser.role === 'student' && (
            <StudentPortal user={currentUser} onLogout={handleLogout} />
          )}
        </div>
      )}
    </div>
  );
}

