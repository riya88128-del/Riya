import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ChatWidget from './components/ChatWidget';
import HomeView from './components/HomeView';
import AboutView from './components/AboutView';
import BlogView from './components/BlogView';
import EventsView from './components/EventsView';
import ContactView from './components/ContactView';
import GalleryView from './components/GalleryView';
import AdminHub from './components/AdminHub';
import ServicesView from './components/ServicesView';
import FeedbackView from './components/FeedbackView';

/**
 * Root App Container orchestrating tabs, paths, and backend tokens
 * Suitable for Systems Product Development presentation.
 */
export default function App() {
  const [currentTab, setTab] = useState<string>('home');
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [username, setUsername] = useState<string | null>(null);
  const [authChecked, setAuthChecked] = useState<boolean>(false);

  const [prefilledSubject, setPrefilledSubject] = useState<string>('');
  const [prefilledMessage, setPrefilledMessage] = useState<string>('');

  const changeTab = (tabId: string) => {
    if (tabId !== 'contact') {
      setPrefilledSubject('');
      setPrefilledMessage('');
    }
    setTab(tabId);
  };

  const handleSetPrefill = (subject: string, message: string) => {
    setPrefilledSubject(subject);
    setPrefilledMessage(message);
  };

  // Administrative path detection
  const isLoginPage = window.location.pathname === '/admin/login.html';
  const isDashboardPage = window.location.pathname === '/admin/dashboard.html';
  const isAdminRoute = isLoginPage || isDashboardPage;

  // Auto detect previous token on mount
  useEffect(() => {
    const savedToken = localStorage.getItem('admin_token');
    const savedUser = localStorage.getItem('admin_username');

    const verifyAuth = async () => {
      if (savedToken && savedUser) {
        try {
          const res = await fetch('/api/auth/me', {
            headers: {
              'Authorization': `Bearer ${savedToken}`
            }
          });
          if (res.ok) {
            setAdminToken(savedToken);
            setUsername(savedUser);
          } else {
            // Token expired, purge
            localStorage.removeItem('admin_token');
            localStorage.removeItem('admin_username');
            if (isDashboardPage) {
              window.location.href = '/admin/login.html';
              return;
            }
          }
        } catch (err) {
          console.warn('Network offline or core API delayed, preserving local session token');
          setAdminToken(savedToken);
          setUsername(savedUser);
        }
      } else {
        if (isDashboardPage) {
          window.location.href = '/admin/login.html';
          return;
        }
      }
      setAuthChecked(true);
    };

    verifyAuth();
  }, [isDashboardPage]);

  // Handle successful login
  const handleLoginSuccess = (token: string, user: string) => {
    setAdminToken(token);
    setUsername(user);
    localStorage.setItem('admin_token', token);
    localStorage.setItem('admin_username', user);
    // Secure redirect to administrative virtual file
    window.location.href = '/admin/dashboard.html';
  };

  // Handle Logout
  const handleLogout = () => {
    setAdminToken(null);
    setUsername(null);
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_username');
    if (isAdminRoute) {
      window.location.href = '/admin/login.html';
    } else {
      setTab('home');
    }
  };

  // If in admin path, bypass public website components entirely (Complete separation)
  if (isAdminRoute) {
    if (!authChecked) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-400 font-mono">
          <div className="flex flex-col items-center space-y-4">
            <div className="w-12 h-12 border-4 border-sky-500 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-xs tracking-widest text-sky-400 uppercase">SYS_SEC_GATEWAY: VERIFYING PRIVILEGES...</p>
          </div>
        </div>
      );
    }

    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col antialiased">
        <main className="flex-1">
          <AdminHub 
            adminToken={adminToken} 
            username={username}
            onLoginSuccess={handleLoginSuccess}
            onLogout={handleLogout}
            forceView={isLoginPage ? 'login' : 'dashboard'}
          />
        </main>
      </div>
    );
  }

  // Otherwise render public corporate website cleanly
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans selection:bg-sky-500/20 selection:text-sky-900">
      
      {/* 1. Global Navigation Bar */}
      <Navbar 
        currentTab={currentTab} 
        setTab={changeTab} 
        adminToken={adminToken}
        username={username}
        onLogout={handleLogout}
      />

      {/* 2. Primary Page Router View */}
      <main className="flex-1 overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentTab}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22, ease: "easeInOut" }}
            className="w-full h-full"
          >
            {currentTab === 'home' && <HomeView setTab={changeTab} />}
            {currentTab === 'about' && <AboutView setTab={changeTab} />}
            {currentTab === 'services' && <ServicesView setTab={changeTab} setPrefill={handleSetPrefill} />}
            {currentTab === 'feedback' && <FeedbackView />}
            {currentTab === 'blog' && <BlogView adminToken={adminToken} />}
            {currentTab === 'events' && <EventsView adminToken={adminToken} setTab={changeTab} />}
            {currentTab === 'gallery' && <GalleryView />}
            {currentTab === 'contact' && <ContactView prefilledSubject={prefilledSubject} prefilledMessage={prefilledMessage} />}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* 3. Global Floating Support Chat widget */}
      <ChatWidget />

      {/* 4. Global Corporate Footer */}
      <Footer setTab={changeTab} />

    </div>
  );
}
