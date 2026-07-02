import React, { useState, useEffect } from 'react';
import { 
  ShieldAlert, Lock, User, Terminal, HelpCircle, LayoutDashboard, 
  BookOpen, Calendar, MessageCircle, LogOut, Loader2, Sparkles, 
  Trash2, Eye, Reply, Check, AlertCircle, RefreshCw, Layers, X,
  Image as ImageIcon, Sliders, Menu, Heart, Users
} from 'lucide-react';
import { Blog, EventItem, Inquiry, ChatMessage, DashboardStats, GalleryItem, Service, ProjectFeedback, EventRegistration } from '../types';

import AdminLogin from './admin/AdminLogin';
import AdminDashboardOverview from './admin/AdminDashboardOverview';
import AdminBlogManager from './admin/AdminBlogManager';
import AdminGalleryManager from './admin/AdminGalleryManager';
import AdminEventManager from './admin/AdminEventManager';
import AdminMessageManager from './admin/AdminMessageManager';
import AdminChatConsole from './admin/AdminChatConsole';
import AdminSettings from './admin/AdminSettings';
import AdminServiceManager from './admin/AdminServiceManager';
import AdminFeedbackManager from './admin/AdminFeedbackManager';
import AdminEventRegistrationsManager from './admin/AdminEventRegistrationsManager';
import { applySystemSettingsToDom } from './admin/appearanceHelper';

interface AdminHubProps {
  adminToken: string | null;
  username: string | null;
  onLoginSuccess: (token: string, username: string) => void;
  onLogout: () => void;
  forceView?: 'login' | 'dashboard';
}

export default function AdminHub({ 
  adminToken, 
  username, 
  onLoginSuccess, 
  onLogout,
  forceView = 'login' 
}: AdminHubProps) {
  
  // Dashboard Section Navigation Selection
  const [selectedSection, setSelectedSection] = useState<'overview' | 'blogs' | 'gallery' | 'events' | 'inquiries' | 'chats' | 'settings' | 'services' | 'feedbacks'>('overview');
  
  // Mobile UI Sidebar collapsible drawer state
  const [sidebarMobileOpen, setSidebarMobileOpen] = useState(false);

  // States loaded from dynamic endpoints
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [feedbacks, setFeedbacks] = useState<ProjectFeedback[]>([]);
  const [registrations, setRegistrations] = useState<EventRegistration[]>([]);
  const [profileImage, setProfileImage] = useState<string>('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><linearGradient id="g_m1" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="%230ea5e9"/><stop offset="100%" stop-color="%232563eb"/></linearGradient></defs><rect width="100" height="100" rx="50" fill="url(%23g_m1)"/><path d="M50,22 C41,22 34,29 34,38 C34,45 39,51 45,53 L45,58 L32,64 C25,67 21,74 21,81 L21,82 L79,82 L79,81 C79,74 75,67 68,64 L55,58 L55,53 C61,51 66,45 66,38 C66,29 59,22 50,22 Z" fill="%23ffffff"/></svg>');
  const [displayName, setDisplayName] = useState<string>(username || 'admin');
  const [adminEmail, setAdminEmail] = useState<string>('');
  const [loginTime, setLoginTime] = useState<string>('');

  // Set login timestamp when session starts
  useEffect(() => {
    if (adminToken && !loginTime) {
      const now = new Date();
      setLoginTime(now.toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true
      }));
    }
  }, [adminToken, loginTime]);

  // Orchestrator dynamic fetcher
  const syncRepository = async () => {
    if (!adminToken) return;
    setLoading(true);
    try {
      // Fetch profile details
      const profRes = await fetch('/api/auth/profile', {
        headers: { 'Authorization': `Bearer ${adminToken}` }
      });
      if (profRes.ok) {
        const profData = await profRes.json();
        if (profData.profileImage) {
          setProfileImage(profData.profileImage);
        }
        if (profData.fullName) {
          setDisplayName(profData.fullName);
        }
        if (profData.email) {
          setAdminEmail(profData.email);
        }
      }

      // 1. Fetch telemetry stats
      const statsRes = await fetch('/api/stats', {
        headers: { 'Authorization': `Bearer ${adminToken}` }
      });
      if (statsRes.ok) {
        setStats(await statsRes.json());
      }

      // 2. Fetch blogs
      const blogRes = await fetch('/api/blogs');
      if (blogRes.ok) {
        setBlogs(await blogRes.json());
      }

      // 3. Fetch events
      const evtRes = await fetch('/api/events');
      if (evtRes.ok) {
        setEvents(await evtRes.json());
      }

      // 4. Fetch dynamic gallery
      const galRes = await fetch('/api/gallery');
      if (galRes.ok) {
        setGalleryItems(await galRes.json());
      }

      // 5. Fetch secure inquiries
      const inqRes = await fetch('/api/inquiries', {
        headers: { 'Authorization': `Bearer ${adminToken}` }
      });
      if (inqRes.ok) {
        setInquiries(await inqRes.json());
      }

      // 6. Fetch live chats
      const msgRes = await fetch('/api/messages', {
        headers: { 'Authorization': `Bearer ${adminToken}` }
      });
      if (msgRes.ok) {
        setMessages(await msgRes.json());
      }

      // 7. Fetch corporate services list
      const svcRes = await fetch('/api/services');
      if (svcRes.ok) {
        setServices(await svcRes.json());
      }

      // 8. Fetch feedbacks
      const fbRes = await fetch('/api/feedbacks');
      if (fbRes.ok) {
        setFeedbacks(await fbRes.json());
      }

      // 8.5. Fetch event registrations
      const regRes = await fetch('/api/registrations', {
        headers: { 'Authorization': `Bearer ${adminToken}` }
      });
      if (regRes.ok) {
        setRegistrations(await regRes.json());
      }

      // 9. Fetch system settings and apply immediately
      const settingsRes = await fetch('/api/admin/settings', {
        headers: { 'Authorization': `Bearer ${adminToken}` }
      });
      if (settingsRes.ok) {
        const settingsData = await settingsRes.json();
        applySystemSettingsToDom(settingsData);
      }

    } catch (err) {
      console.warn('Network or API latency syncing files. Using local memory caches.', err);
    } finally {
      setLoading(false);
    }
  };

  // Sync caches on auth token triggers
  useEffect(() => {
    if (adminToken) {
      syncRepository();
    }
  }, [adminToken]);

  // Sidebar components directory
  const menuItems = [
    { id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard },
    { id: 'blogs', label: 'Blog Management', icon: BookOpen },
    { id: 'services', label: 'Services', icon: Layers },
    { id: 'feedbacks', label: 'Client Feedbacks', icon: Heart },
    { id: 'gallery', label: 'Gallery Management', icon: ImageIcon },
    { id: 'events', label: 'Event Management', icon: Calendar },
    { id: 'event_registrations', label: 'Event Registrations', icon: Users },
    { id: 'inquiries', label: 'Client Inquiries', icon: Terminal },
    { id: 'chats', label: 'Customer Live Chat', icon: MessageCircle },
    { id: 'settings', label: 'System Settings', icon: Sliders },
  ];

  // Guard Clause - Render Login if strictly not authenticated or requested
  if (!adminToken || forceView === 'login') {
    return <AdminLogin onLoginSuccess={onLoginSuccess} />;
  }

  return (
    <div className="py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 font-sans text-left space-y-6">
      
      {/* 1. Header Banner */}
      <div className="flex flex-col md:flex-row items-center justify-between p-5 bg-slate-900 border border-slate-800/80 text-white rounded-3xl shadow-xl gap-4">
        <div className="flex items-center space-x-4">
          {/* Mobile hamburger button */}
          <button
            onClick={() => setSidebarMobileOpen(!sidebarMobileOpen)}
            className="p-2 bg-slate-950 border border-slate-800 hover:text-cyan-400 rounded-xl transition md:hidden"
            title="Toggle Sidebar drawer"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="relative w-11 h-11 rounded-full overflow-hidden bg-slate-950 border border-cyan-500/40 flex items-center justify-center shrink-0 shadow-lg shadow-cyan-500/10">
            <img 
              src={profileImage} 
              alt="Active Admin User Profile" 
              referrerPolicy="no-referrer" 
              className="w-full h-full object-cover" 
            />
          </div>
          <div>
            <span className="text-[8px] font-mono uppercase bg-cyan-500/15 text-cyan-400 px-2.5 py-1 rounded-full font-bold border border-cyan-400/25">
              SECURE ADMIN CONSOLE
            </span>
            <h1 className="font-display font-medium text-base text-white mt-1.5 leading-snug">
              Welcome back, <span className="text-cyan-400 font-mono font-bold">{displayName}</span>
            </h1>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-slate-400 font-mono mt-1">
              <span>Role: <strong className="text-emerald-400">Administrator</strong></span>
              <span className="text-slate-700">|</span>
              <span>User: <strong className="text-slate-250">{username || 'admin'}</strong></span>
              {adminEmail && (
                <>
                  <span className="text-slate-700">|</span>
                  <span>Email: <strong className="text-slate-250">{adminEmail}</strong></span>
                </>
              )}
              {loginTime && (
                <>
                  <span className="text-slate-700">|</span>
                  <span>Session: <strong className="text-slate-250">{loginTime}</strong></span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Sync & Logout Controls */}
        <div className="flex items-center space-x-2.5 w-full md:w-auto justify-end">
          <button
            onClick={syncRepository}
            disabled={loading}
            title="Force synchronization"
            className="p-2.5 bg-slate-950 hover:bg-slate-850 text-slate-400 hover:text-white rounded-xl border border-slate-850 hover:border-slate-800 transition cursor-pointer"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
          </button>
          
          <button
            onClick={onLogout}
            className="flex items-center space-x-1.5 px-4 py-2.5 bg-rose-600 hover:bg-rose-500 active:bg-rose-700 text-white font-bold text-xs rounded-xl transition cursor-pointer font-sans shadow-lg shadow-rose-600/15 border border-rose-550"
            id="btn-logout"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out Session</span>
          </button>
        </div>
      </div>

      {/* 2. Main Workstation grids */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start relative select-none">
        
        {/* DESKTOP SIDEBAR PANEL */}
        <nav className="hidden md:block md:col-span-3 bg-slate-900 border border-slate-800/80 p-5 rounded-3xl h-full space-y-4 shadow-xl select-none">
          <h3 className="text-slate-550 font-mono uppercase tracking-widest text-[8px] px-3 font-semibold">
            Operational Modules
          </h3>
          <div className="space-y-1.5">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const active = selectedSection === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setSelectedSection(item.id as any)}
                  className={`w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-all cursor-pointer ${
                    active
                      ? 'bg-cyan-500 text-slate-950 shadow-lg shadow-cyan-500/10 font-bold'
                      : 'text-slate-400 hover:bg-slate-950 hover:text-white'
                  }`}
                  id={`btn-menu-${item.id}`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* MOBILE SIDEBAR MODAL DRAWER */}
        {sidebarMobileOpen && (
          <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex md:hidden items-start justify-start">
            <div className="w-64 max-w-sm bg-slate-900 border-r border-slate-800 h-full p-5 space-y-5 shadow-2xl animate-in slide-in-from-left duration-250">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <span className="text-[9px] font-mono text-cyan-400 font-bold uppercase tracking-widest">Select Panel</span>
                <button
                  onClick={() => setSidebarMobileOpen(false)}
                  className="p-1 rounded-lg text-slate-500 hover:text-white transition"
                  title="Close sidebar panel"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-1.5 select-none text-left">
                {menuItems.map((item) => {
                  const Icon = item.icon;
                  const active = selectedSection === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => { setSelectedSection(item.id as any); setSidebarMobileOpen(false); }}
                      className={`w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition ${
                        active
                          ? 'bg-cyan-500 text-slate-950 font-bold'
                          : 'text-slate-400 hover:bg-slate-950 hover:text-white'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
            {/* Click backdrop to exit */}
            <div className="flex-1 h-full" onClick={() => setSidebarMobileOpen(false)} />
          </div>
        )}

        {/* 3. CENTER VIEW WORKSTATION PANEL */}
        <main className="md:col-span-9 space-y-6">
          
          {selectedSection === 'overview' && (
            <AdminDashboardOverview 
              stats={stats}
              blogsCount={blogs.length}
              eventsCount={events.length}
              inquiriesCount={inquiries.length}
              messagesCount={messages.length}
              galleryCount={galleryItems.length}
              feedbacksCount={feedbacks.length}
              blogs={blogs}
              events={events}
              inquiries={inquiries}
              messages={messages}
              galleryItems={galleryItems}
              feedbacks={feedbacks}
              onSelectSection={setSelectedSection}
            />
          )}

          {selectedSection === 'blogs' && (
            <AdminBlogManager 
              blogs={blogs}
              adminToken={adminToken}
              onRefresh={syncRepository}
            />
          )}

          {selectedSection === 'gallery' && (
            <AdminGalleryManager 
              galleryItems={galleryItems}
              adminToken={adminToken}
              onRefresh={syncRepository}
            />
          )}

          {selectedSection === 'events' && (
            <AdminEventManager 
              events={events}
              adminToken={adminToken}
              onRefresh={syncRepository}
            />
          )}

          {selectedSection === 'inquiries' && (
            <AdminMessageManager 
              inquiries={inquiries}
              adminToken={adminToken}
              adminName={displayName}
              onRefresh={syncRepository}
            />
          )}

          {selectedSection === 'chats' && (
            <AdminChatConsole 
              messages={messages}
              adminToken={adminToken}
              onRefresh={syncRepository}
            />
          )}

          {selectedSection === 'services' && (
            <AdminServiceManager 
              services={services}
              adminToken={adminToken}
              onRefresh={syncRepository}
            />
          )}

          {selectedSection === 'feedbacks' && (
            <AdminFeedbackManager 
              feedbacks={feedbacks}
              adminToken={adminToken}
              onRefresh={syncRepository}
            />
          )}

          {selectedSection === 'event_registrations' && (
            <AdminEventRegistrationsManager 
              registrations={registrations}
              adminToken={adminToken}
              onRefresh={syncRepository}
            />
          )}

          {selectedSection === 'settings' && (
            <AdminSettings 
              username={username}
              adminToken={adminToken}
              onLogout={onLogout}
            />
          )}

        </main>

      </div>

    </div>
  );
}
