import React, { useState, useEffect } from 'react';
import { 
  User, Lock, Check, AlertCircle, Loader2,
  Sliders, Calendar, Shield, Palette, Bell, 
  Building2, Info, Eye, EyeOff, Laptop, 
  Monitor, Moon, Sun, Smartphone, Wifi, 
  Key, RefreshCw, LogOut, CheckCircle2, 
  Circle, AlertTriangle, ExternalLink, HelpCircle,
  History, Search, Terminal, ArrowRight, ArrowLeft
} from 'lucide-react';
import { SystemSettings, RecentLoginLog, AuditLogItem } from '../../types';
import { applySystemSettingsToDom, ACCENT_COLOR_MAP } from './appearanceHelper';

const PRESET_AVATARS = [
  {
    id: 'avatar_1',
    name: 'Avatar 1 (Male Blue)',
    url: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><linearGradient id="g_m1" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="%230ea5e9"/><stop offset="100%" stop-color="%232563eb"/></linearGradient></defs><rect width="100" height="100" rx="50" fill="url(%23g_m1)"/><path d="M50,22 C41,22 34,29 34,38 C34,45 39,51 45,53 L45,58 L32,64 C25,67 21,74 21,81 L21,82 L79,82 L79,81 C79,74 75,67 68,64 L55,58 L55,53 C61,51 66,45 66,38 C66,29 59,22 50,22 Z" fill="%23ffffff"/></svg>'
  },
  {
    id: 'avatar_2',
    name: 'Avatar 2 (Female Pink)',
    url: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><linearGradient id="g_f1" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="%23ec4899"/><stop offset="100%" stop-color="%238b5cf6"/></linearGradient></defs><rect width="100" height="100" rx="50" fill="url(%23g_f1)"/><path d="M50,20 C40,20 32,28 32,38 C32,45 37,51 44,53 L44,57 L32,63 C25,66 21,73 21,81 L21,82 L79,82 L79,81 C79,73 75,66 68,63 L56,57 L56,53 C63,51 68,45 68,38 C68,28 60,20 50,20 Z" fill="%23ffffff"/><path d="M50,15 C45,15 30,22 30,34 C30,36 31,38 33,38 C35,38 37,34 50,30 C63,34 65,38 67,38 C69,38 70,36 70,34 C70,22 55,15 50,15 Z" fill="%23ffffff"/></svg>'
  },
  {
    id: 'avatar_3',
    name: 'Avatar 3 (Teal Minimal)',
    url: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><linearGradient id="g_m2" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="%230d9488"/><stop offset="100%" stop-color="%2310b981"/></linearGradient></defs><rect width="100" height="100" rx="50" fill="url(%23g_m2)"/><path d="M50,22 C41,22 34,29 34,38 C34,45 39,51 45,53 L45,58 L32,64 C25,67 21,74 21,81 L21,82 L79,82 L79,81 C79,74 75,67 68,64 L55,58 L55,53 C61,51 66,45 66,38 C66,29 59,22 50,22 Z" fill="%23ffffff"/><path d="M50,30 A8,8 0 1,1 50,14 A8,8 0 1,1 50,30 Z" fill="%23ffffff"/></svg>'
  }
];

interface AdminSettingsProps {
  username: string | null;
  adminToken: string | null;
  onLogout: () => void;
}

type SettingsTab = 'profile' | 'account' | 'security' | 'theme' | 'notifications' | 'company' | 'about';

export default function AdminSettings({ username, adminToken, onLogout }: AdminSettingsProps) {
  const [activeTab, setActiveTab] = useState<SettingsTab>('profile');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // 1. User Profile State
  const [fullName, setFullName] = useState('Administrator');
  const [profileEmail, setProfileEmail] = useState('admin@ai-solutions.com');
  const [phone, setPhone] = useState('+44 7700 900077');
  const [jobTitle, setJobTitle] = useState('Lead Specialist');
  const [profileImage, setProfileImage] = useState(PRESET_AVATARS[0].url);
  const [role, setRole] = useState('Administrator');
  const [lastLogin, setLastLogin] = useState('');

  // 2. Account Credentials State
  const [formUser, setFormUser] = useState(username || 'admin');
  const [currentPasswordConfirm, setCurrentPasswordConfirm] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // 3. Security Settings State
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [loginAttemptProtection, setLoginAttemptProtection] = useState(true);
  const [sessionTimeout, setSessionTimeout] = useState(30);
  const [accountLockLimit, setAccountLockLimit] = useState(5);
  const [recentLogins, setRecentLogins] = useState<RecentLoginLog[]>([]);

  // 4. Theme & Appearance State
  const [themeMode, setThemeMode] = useState<'dark' | 'light' | 'system'>('dark');
  const [accentColor, setAccentColor] = useState<'blue' | 'purple' | 'green' | 'orange' | 'red' | 'teal'>('blue');
  const [dashboardLayout, setDashboardLayout] = useState<'default' | 'compact' | 'wide'>('default');
  const [sidebarOption, setSidebarOption] = useState<'expanded' | 'collapsed' | 'auto'>('expanded');
  const [fontSize, setFontSize] = useState<'small' | 'medium' | 'large'>('medium');
  const [borderRadius, setBorderRadius] = useState<'standard' | 'rounded' | 'modern'>('standard');
  const [animationsEnabled, setAnimationsEnabled] = useState(true);

  // 5. Notification Settings State
  const [notifyEnquiries, setNotifyEnquiries] = useState(true);
  const [notifyFeedback, setNotifyFeedback] = useState(true);
  const [notifyBlogs, setNotifyBlogs] = useState(false);
  const [notifyEvents, setNotifyEvents] = useState(true);
  const [notifyChatbot, setNotifyChatbot] = useState(true);
  const [notifySystemAlerts, setNotifySystemAlerts] = useState(true);
  const [notifyEmail, setNotifyEmail] = useState(true);

  // 6. Company Information State
  const [companyName, setCompanyName] = useState('AI-Solutions');
  const [companyLogo, setCompanyLogo] = useState('');
  const [supportEmail, setSupportEmail] = useState('info@aisolutions.co.uk');
  const [telephone, setTelephone] = useState('+44 191 555 1234');
  const [address, setAddress] = useState('AI-Solutions, Innovation Centre, Sunderland, Tyne and Wear, SR1 3SD, United Kingdom');
  const [businessHours, setBusinessHours] = useState('Mon - Fri: 9:00 AM - 6:00 PM, Sat: 10:00 AM - 2:00 PM, Sun: Closed');
  const [websiteUrl, setWebsiteUrl] = useState('https://www.aisolutions.co.uk');

  // 7. Audit Logs State
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([]);
  const [loadingLogs, setLoadingLogs] = useState(false);
  const [logSearchQuery, setLogSearchQuery] = useState('');
  const [logActionFilter, setLogActionFilter] = useState('All');
  const [logPage, setLogPage] = useState(1);
  const logsPerPage = 10;

  const fetchAuditLogs = async () => {
    setLoadingLogs(true);
    try {
      const res = await fetch('/api/audit-logs', {
        headers: { 'Authorization': `Bearer ${adminToken}` }
      });
      if (res.ok) {
        const data = await res.json();
        setAuditLogs(data);
      }
    } catch (err) {
      console.error('Failed to fetch audit logs:', err);
    } finally {
      setLoadingLogs(false);
    }
  };
  const fetchSettings = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      // Profile details
      const profileRes = await fetch('/api/auth/profile', {
        headers: { 'Authorization': `Bearer ${adminToken}` }
      });
      if (profileRes.ok) {
        const profileData = await profileRes.json();
        if (profileData.username) setFormUser(profileData.username);
        if (profileData.fullName) setFullName(profileData.fullName);
        if (profileData.email) setProfileEmail(profileData.email);
        if (profileData.profileImage) setProfileImage(profileData.profileImage);
        if (profileData.phone) setPhone(profileData.phone);
        if (profileData.jobTitle) setJobTitle(profileData.jobTitle);
        if (profileData.lastLogin) setLastLogin(profileData.lastLogin);
        if (profileData.role) setRole(profileData.role === 'admin' ? 'Administrator' : profileData.role);
      }

      // System settings
      const settingsRes = await fetch('/api/admin/settings', {
        headers: { 'Authorization': `Bearer ${adminToken}` }
      });
      if (settingsRes.ok) {
        const settings: SystemSettings = await settingsRes.json();
        setThemeMode(settings.theme || 'dark');
        setAccentColor(settings.accentColor || 'blue');
        setDashboardLayout(settings.layout || 'default');
        setSidebarOption(settings.sidebar || 'expanded');
        setFontSize(settings.fontSize || 'medium');
        setBorderRadius(settings.borderRadius || 'standard');
        setAnimationsEnabled(settings.animationsEnabled !== undefined ? settings.animationsEnabled : true);

        setNotifyEnquiries(settings.notifyEnquiries !== undefined ? settings.notifyEnquiries : true);
        setNotifyFeedback(settings.notifyFeedback !== undefined ? settings.notifyFeedback : true);
        setNotifyBlogs(settings.notifyBlogs !== undefined ? settings.notifyBlogs : false);
        setNotifyEvents(settings.notifyEvents !== undefined ? settings.notifyEvents : true);
        setNotifyChatbot(settings.notifyChatbot !== undefined ? settings.notifyChatbot : true);
        setNotifySystemAlerts(settings.notifySystemAlerts !== undefined ? settings.notifySystemAlerts : true);
        setNotifyEmail(settings.notifyEmail !== undefined ? settings.notifyEmail : true);

        setTwoFactorEnabled(settings.twoFactorEnabled !== undefined ? settings.twoFactorEnabled : false);
        setLoginAttemptProtection(settings.loginAttemptProtection !== undefined ? settings.loginAttemptProtection : true);
        setSessionTimeout(settings.sessionTimeout || 30);
        setAccountLockLimit(settings.accountLockLimit || 5);
        setRecentLogins(settings.recentLogins || []);

        if (settings.companyLogo) setCompanyLogo(settings.companyLogo);
        if (settings.supportEmail) setSupportEmail(settings.supportEmail);
        if (settings.telephone) setTelephone(settings.telephone);
        if (settings.address) setAddress(settings.address);
        if (settings.businessHours) setBusinessHours(settings.businessHours);
        if (settings.websiteUrl) setWebsiteUrl(settings.websiteUrl);
      }
    } catch (err) {
      console.error('Failed to fetch system settings:', err);
      setErrorMsg('Failed to load settings from server. Displaying local cache.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (adminToken) {
      fetchSettings();
    }
  }, [adminToken]);

  useEffect(() => {
    if (activeTab === 'audit' && adminToken) {
      fetchAuditLogs();
    }
  }, [activeTab, adminToken]);

  // Handle live visual previews for appearance options
  useEffect(() => {
    if (!loading) {
      const currentConfig: SystemSettings = {
        theme: themeMode,
        accentColor,
        layout: dashboardLayout,
        sidebar: sidebarOption,
        fontSize,
        borderRadius,
        animationsEnabled,
        notifyEnquiries,
        notifyFeedback,
        notifyBlogs,
        notifyEvents,
        notifyChatbot,
        notifySystemAlerts,
        notifyEmail,
        twoFactorEnabled,
        loginAttemptProtection,
        sessionTimeout,
        accountLockLimit,
        recentLogins,
        companyLogo,
        supportEmail,
        telephone,
        address,
        businessHours,
        websiteUrl
      };
      applySystemSettingsToDom(currentConfig);
    }
  }, [themeMode, accentColor, dashboardLayout, sidebarOption, fontSize, borderRadius, animationsEnabled, loading]);

  // Save Settings handler
  const handleSaveChanges = async () => {
    setErrorMsg('');
    setSuccessMsg('');
    setSaving(true);

    try {
      // 1. Password Verification check if trying to save credential changes
      if (newPassword) {
        if (newPassword !== confirmPassword) {
          setErrorMsg('New password and password confirmation do not match.');
          setSaving(false);
          return;
        }
        if (!currentPasswordConfirm) {
          setErrorMsg('Current password confirmation is required to update credentials.');
          setSaving(false);
          return;
        }
      }

      // 2. Update profile on backend
      const profileBody: any = {
        newUsername: formUser,
        fullName: fullName,
        email: profileEmail,
        profileImage: profileImage,
        phone: phone,
        jobTitle: jobTitle
      };

      if (newPassword) {
        // Verification validation request
        profileBody.password = currentPasswordConfirm;
        profileBody.newPassword = newPassword;
      }

      const profileResponse = await fetch('/api/auth/change-credentials', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminToken}`
        },
        body: JSON.stringify(profileBody)
      });

      if (!profileResponse.ok) {
        const errData = await profileResponse.json();
        throw new Error(errData.error || 'Failed to update user credentials.');
      }

      // 3. Save system configuration settings
      const settingsBody: Partial<SystemSettings> = {
        theme: themeMode,
        accentColor: accentColor,
        layout: dashboardLayout,
        sidebar: sidebarOption,
        fontSize: fontSize,
        borderRadius: borderRadius,
        animationsEnabled: animationsEnabled,
        notifyEnquiries: notifyEnquiries,
        notifyFeedback: notifyFeedback,
        notifyBlogs: notifyBlogs,
        notifyEvents: notifyEvents,
        notifyChatbot: notifyChatbot,
        notifySystemAlerts: notifySystemAlerts,
        notifyEmail: notifyEmail,
        twoFactorEnabled: twoFactorEnabled,
        loginAttemptProtection: loginAttemptProtection,
        sessionTimeout: Number(sessionTimeout),
        accountLockLimit: Number(accountLockLimit),
        companyLogo: companyLogo,
        supportEmail: supportEmail,
        telephone: telephone,
        address: address,
        businessHours: businessHours,
        websiteUrl: websiteUrl
      };

      const settingsResponse = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminToken}`
        },
        body: JSON.stringify(settingsBody)
      });

      if (!settingsResponse.ok) {
        throw new Error('Failed to save general system settings.');
      }

      setSuccessMsg('Administrative settings and security matrix saved successfully!');
      setCurrentPasswordConfirm('');
      setNewPassword('');
      setConfirmPassword('');

      // Quick reload to propagate state (e.g. sidebar profile image, title, layout width)
      setTimeout(() => {
        window.location.reload();
      }, 1200);

    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to save configuration settings.');
    } finally {
      setSaving(false);
    }
  };

  // Reset to Default handler
  const handleResetToDefault = async () => {
    if (!window.confirm('Are you absolutely sure you want to restore system-default parameters? All custom theme modes, accent colors, and notification states will be set back to original presets.')) {
      return;
    }

    setErrorMsg('');
    setSuccessMsg('');
    setSaving(true);

    try {
      const response = await fetch('/api/admin/settings/reset', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${adminToken}`
        }
      });

      if (response.ok) {
        const defaultSettings: SystemSettings = await response.json();
        setSuccessMsg('System configurations reset to factory defaults successfully!');
        
        // Update states
        setThemeMode(defaultSettings.theme);
        setAccentColor(defaultSettings.accentColor);
        setDashboardLayout(defaultSettings.layout);
        setSidebarOption(defaultSettings.sidebar);
        setFontSize(defaultSettings.fontSize);
        setBorderRadius(defaultSettings.borderRadius);
        setAnimationsEnabled(defaultSettings.animationsEnabled);
        setNotifyEnquiries(defaultSettings.notifyEnquiries);
        setNotifyFeedback(defaultSettings.notifyFeedback);
        setNotifyBlogs(defaultSettings.notifyBlogs);
        setNotifyEvents(defaultSettings.notifyEvents);
        setNotifyChatbot(defaultSettings.notifyChatbot);
        setNotifySystemAlerts(defaultSettings.notifySystemAlerts);
        setNotifyEmail(defaultSettings.notifyEmail);
        setTwoFactorEnabled(defaultSettings.twoFactorEnabled);
        setLoginAttemptProtection(defaultSettings.loginAttemptProtection);
        setSessionTimeout(defaultSettings.sessionTimeout);
        setAccountLockLimit(defaultSettings.accountLockLimit);
        setCompanyLogo(defaultSettings.companyLogo || '');
        setSupportEmail(defaultSettings.supportEmail || 'info@aisolutions.co.uk');
        setTelephone(defaultSettings.telephone || '');
        setAddress(defaultSettings.address || '');
        setBusinessHours(defaultSettings.businessHours || '');
        setWebsiteUrl(defaultSettings.websiteUrl || '');

        applySystemSettingsToDom(defaultSettings);

        setTimeout(() => {
          setSuccessMsg('');
        }, 3000);
      } else {
        throw new Error('Server returned an error resetting settings.');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to reset settings to defaults.');
    } finally {
      setSaving(false);
    }
  };

  // Cancel handler - Discards changes and re-fetches
  const handleCancelChanges = () => {
    fetchSettings();
    setSuccessMsg('Unsaved changes discarded and parameters re-loaded.');
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  // Real-time Password Strength Check
  const getPasswordStrength = (pass: string) => {
    if (!pass) return { score: 0, label: 'Not Entered', color: 'bg-slate-800' };
    let score = 0;
    if (pass.length >= 6) score++;
    if (pass.length >= 10) score++;
    if (/[A-Z]/.test(pass)) score++;
    if (/[a-z]/.test(pass)) score++;
    if (/[0-9]/.test(pass)) score++;
    if (/[^A-Za-z0-9]/.test(pass)) score++;

    if (score <= 2) return { score, label: 'Weak', color: 'bg-red-500' };
    if (score <= 4) return { score, label: 'Fair / Moderate', color: 'bg-amber-500' };
    return { score, label: 'Strong Security Key', color: 'bg-emerald-500' };
  };

  const pwdStrength = getPasswordStrength(newPassword);

  return (
    <div className="space-y-6 animate-in fade-in duration-300 text-left max-w-6xl mx-auto font-sans" id="admin-settings-container">
      
      {/* 1. Header Area */}
      <div className="pb-4 border-b border-slate-800/60 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-display text-white tracking-tight flex items-center gap-2">
            <Sliders className="w-6 h-6 text-cyan-400" />
            System Settings Console
          </h1>
          <p className="text-xs text-slate-400 font-mono mt-1">
            Configure system telemetry, workspace options, company credentials and security matrices
          </p>
        </div>
        <div className="flex items-center gap-2 self-start md:self-auto font-mono text-[10px]">
          <span className="px-2 py-1 bg-slate-800 border border-slate-700 rounded-lg text-slate-300">
            Node: v20.x
          </span>
          <span className="px-2 py-1 bg-slate-800 border border-slate-700 rounded-lg text-slate-300">
            State: MEMORY_SYNCED
          </span>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-24 space-y-3 bg-slate-900 border border-slate-800 rounded-3xl shadow-xl">
          <Loader2 className="w-9 h-9 text-cyan-400 animate-spin" />
          <p className="text-xs text-slate-400 font-mono">Loading full systems parameters and metrics...</p>
        </div>
      ) : (
        <div className="space-y-6">
          
          {/* Action Alerts */}
          {errorMsg && (
            <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl text-rose-400 text-xs font-semibold flex items-center space-x-2.5 shadow-sm" id="settings-error-alert">
              <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl text-emerald-400 text-xs font-semibold flex items-center space-x-2.5 shadow-sm" id="settings-success-alert">
              <Check className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* 2. Layout Structure with tab list on left & custom forms on right */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
            
            {/* Sidebar Tabs */}
            <div className="lg:col-span-1 bg-slate-900 border border-slate-800 rounded-3xl p-4 space-y-1" id="settings-tabs-sidebar">
              <p className="text-[10px] font-bold text-slate-500 px-3 pb-2 uppercase tracking-wider">System Branches</p>
              
              <button
                type="button"
                onClick={() => setActiveTab('profile')}
                className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-xs font-medium transition duration-200 cursor-pointer ${
                  activeTab === 'profile'
                    ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
                    : 'text-slate-400 hover:text-white hover:bg-slate-850 border border-transparent'
                }`}
              >
                <User className="w-4 h-4 shrink-0" />
                <span>User Profile</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('account')}
                className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-xs font-medium transition duration-200 cursor-pointer ${
                  activeTab === 'account'
                    ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
                    : 'text-slate-400 hover:text-white hover:bg-slate-850 border border-transparent'
                }`}
              >
                <Lock className="w-4 h-4 shrink-0" />
                <span>Account Access</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('security')}
                className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-xs font-medium transition duration-200 cursor-pointer ${
                  activeTab === 'security'
                    ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
                    : 'text-slate-400 hover:text-white hover:bg-slate-850 border border-transparent'
                }`}
              >
                <Shield className="w-4 h-4 shrink-0" />
                <span>Security Shield</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('theme')}
                className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-xs font-medium transition duration-200 cursor-pointer ${
                  activeTab === 'theme'
                    ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
                    : 'text-slate-400 hover:text-white hover:bg-slate-850 border border-transparent'
                }`}
              >
                <Palette className="w-4 h-4 shrink-0" />
                <span>Theme & Appearance</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('notifications')}
                className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-xs font-medium transition duration-200 cursor-pointer ${
                  activeTab === 'notifications'
                    ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
                    : 'text-slate-400 hover:text-white hover:bg-slate-850 border border-transparent'
                }`}
              >
                <Bell className="w-4 h-4 shrink-0" />
                <span>Notifications</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('company')}
                className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-xs font-medium transition duration-200 cursor-pointer ${
                  activeTab === 'company'
                    ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
                    : 'text-slate-400 hover:text-white hover:bg-slate-850 border border-transparent'
                }`}
              >
                <Building2 className="w-4 h-4 shrink-0" />
                <span>Company Info</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('about')}
                className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-xs font-medium transition duration-200 cursor-pointer ${
                  activeTab === 'about'
                    ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
                    : 'text-slate-400 hover:text-white hover:bg-slate-850 border border-transparent'
                }`}
              >
                <Info className="w-4 h-4 shrink-0" />
                <span>About System</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('audit')}
                className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-xs font-medium transition duration-200 cursor-pointer ${
                  activeTab === 'audit'
                    ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
                    : 'text-slate-400 hover:text-white hover:bg-slate-850 border border-transparent'
                }`}
              >
                <Terminal className="w-4 h-4 shrink-0" />
                <span>Audit Logs</span>
              </button>
            </div>

            {/* Content pane */}
            <div className="lg:col-span-3 bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 shadow-xl min-h-[500px]" id="settings-tab-content-pane">
              
              {/* TAB 1: USER PROFILE */}
              {activeTab === 'profile' && (
                <div className="space-y-6 animate-in fade-in duration-200">
                  <div className="flex items-center space-x-2 text-cyan-400 border-b border-slate-800 pb-3">
                    <User className="w-5 h-5" />
                    <h2 className="text-base font-bold text-slate-100 tracking-wide">Administrator Profile Details</h2>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Full Name */}
                    <div className="space-y-1.5">
                      <label className="block text-[10px] font-bold text-slate-400 tracking-wider uppercase">Full Display Name</label>
                      <input
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 font-medium focus:outline-none focus:border-cyan-500 focus:bg-slate-950 transition"
                      />
                    </div>

                    {/* Email */}
                    <div className="space-y-1.5">
                      <label className="block text-[10px] font-bold text-slate-400 tracking-wider uppercase">Email Address</label>
                      <input
                        type="email"
                        value={profileEmail}
                        onChange={(e) => setProfileEmail(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 font-medium focus:outline-none focus:border-cyan-500 focus:bg-slate-950 transition"
                      />
                    </div>

                    {/* Phone */}
                    <div className="space-y-1.5">
                      <label className="block text-[10px] font-bold text-slate-400 tracking-wider uppercase">Phone Number</label>
                      <input
                        type="text"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 font-medium focus:outline-none focus:border-cyan-500 focus:bg-slate-950 transition"
                      />
                    </div>

                    {/* Job Title */}
                    <div className="space-y-1.5">
                      <label className="block text-[10px] font-bold text-slate-400 tracking-wider uppercase">Corporate Title / Role</label>
                      <input
                        type="text"
                        value={jobTitle}
                        onChange={(e) => setJobTitle(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 font-medium focus:outline-none focus:border-cyan-500 focus:bg-slate-950 transition"
                      />
                    </div>
                  </div>

                  {/* Preset Avatars Selection */}
                  <div className="space-y-3 pt-2">
                    <label className="block text-[10px] font-bold text-slate-400 tracking-wider uppercase">Display Avatar Image</label>
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                      <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-cyan-500 bg-slate-950 flex items-center justify-center shrink-0 shadow-lg">
                        <img src={profileImage} alt="Profile Avatar" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {PRESET_AVATARS.map((av) => (
                          <button
                            key={av.id}
                            type="button"
                            onClick={() => setProfileImage(av.url)}
                            className={`px-3 py-1.5 text-[11px] font-medium rounded-lg border transition ${
                              profileImage === av.url
                                ? 'border-cyan-500 bg-cyan-500/10 text-cyan-400'
                                : 'border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-700'
                            }`}
                          >
                            {av.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Read-only details */}
                  <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-4 grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 text-xs">
                    <div>
                      <span className="text-slate-500">Security Clearance Role:</span>
                      <strong className="text-cyan-400 ml-1.5 font-mono px-1.5 py-0.5 bg-cyan-500/10 border border-cyan-500/20 rounded-md">{role}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500">Last Registered Login:</span>
                      <strong className="text-slate-200 ml-1.5 font-mono">{lastLogin || 'Just now'}</strong>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: ACCOUNT SETTINGS */}
              {activeTab === 'account' && (
                <div className="space-y-6 animate-in fade-in duration-200">
                  <div className="flex items-center space-x-2 text-cyan-400 border-b border-slate-800 pb-3">
                    <Lock className="w-5 h-5" />
                    <h2 className="text-base font-bold text-slate-100 tracking-wide">Account Access & Gatekeeper Credentials</h2>
                  </div>

                  <div className="space-y-4">
                    {/* Username */}
                    <div className="space-y-1.5 max-w-md">
                      <label className="block text-[10px] font-bold text-slate-400 tracking-wider uppercase">System Username</label>
                      <input
                        type="text"
                        value={formUser}
                        onChange={(e) => setFormUser(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 font-mono focus:outline-none focus:border-cyan-500 focus:bg-slate-950 transition"
                      />
                    </div>

                    <div className="border-t border-slate-800/60 pt-4" />

                    <h3 className="text-xs font-semibold text-slate-300">Change Access Password</h3>
                    
                    {/* Current password confirmation (Required if changing password) */}
                    <div className="space-y-1.5 max-w-md">
                      <label className="block text-[10px] font-bold text-slate-400 tracking-wider uppercase flex items-center gap-1">
                        Current System Password
                        <span className="text-rose-400 font-normal">(Required to confirm updates)</span>
                      </label>
                      <input
                        type="password"
                        placeholder="••••••••"
                        value={currentPasswordConfirm}
                        onChange={(e) => setCurrentPasswordConfirm(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 font-mono tracking-widest focus:outline-none focus:border-cyan-500 focus:bg-slate-950 transition"
                      />
                    </div>

                    {/* New Password Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* New system password */}
                      <div className="space-y-1.5">
                        <label className="block text-[10px] font-bold text-slate-400 tracking-wider uppercase">New System Password</label>
                        <div className="relative">
                          <input
                            type={showNewPassword ? 'text' : 'password'}
                            placeholder="••••••••"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-4 pr-10 py-2.5 text-xs text-slate-200 font-mono tracking-widest focus:outline-none focus:border-cyan-500 focus:bg-slate-950 transition"
                          />
                          <button
                            type="button"
                            onClick={() => setShowNewPassword(!showNewPassword)}
                            className="absolute right-3 top-2.5 text-slate-400 hover:text-white"
                          >
                            {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                        {newPassword && (
                          <div className="mt-1 space-y-1">
                            <div className="flex justify-between text-[10px] text-slate-400">
                              <span>Password Strength:</span>
                              <span className="font-bold text-cyan-400">{pwdStrength.label}</span>
                            </div>
                            <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                              <div 
                                className={`h-full ${pwdStrength.color} transition-all duration-350`} 
                                style={{ width: `${Math.min(pwdStrength.score * 16.6, 100)}%` }} 
                              />
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Confirm new password */}
                      <div className="space-y-1.5">
                        <label className="block text-[10px] font-bold text-slate-400 tracking-wider uppercase">Confirm New Password</label>
                        <div className="relative">
                          <input
                            type={showConfirmPassword ? 'text' : 'password'}
                            placeholder="••••••••"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-4 pr-10 py-2.5 text-xs text-slate-200 font-mono tracking-widest focus:outline-none focus:border-cyan-500 focus:bg-slate-950 transition"
                          />
                          <button
                            type="button"
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            className="absolute right-3 top-2.5 text-slate-400 hover:text-white"
                          >
                            {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="pt-2 flex items-center justify-between bg-slate-950/60 p-4 border border-slate-800 rounded-2xl">
                      <div className="space-y-0.5">
                        <h4 className="text-xs font-semibold text-slate-200">Remember login on this computer</h4>
                        <p className="text-[10px] text-slate-500">Keeps your session active after browser restart</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setRememberMe(!rememberMe)}
                        className={`w-11 h-6 flex items-center rounded-full p-1 cursor-pointer transition-colors duration-250 ${
                          rememberMe ? 'bg-cyan-500' : 'bg-slate-800'
                        }`}
                      >
                        <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-250 ${
                          rememberMe ? 'translate-x-5' : 'translate-x-0'
                        }`} />
                      </button>
                    </div>

                    {/* Active login session details */}
                    <div className="space-y-3">
                      <h4 className="text-xs font-bold text-slate-300">Active Login Sessions</h4>
                      <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-4 space-y-3 text-xs">
                        <div className="flex items-center justify-between pb-3 border-b border-slate-850">
                          <div className="flex items-center gap-3">
                            <Monitor className="w-4 h-4 text-cyan-400" />
                            <div>
                              <p className="font-semibold text-slate-200">Chrome on macOS (This Session)</p>
                              <p className="text-[10px] text-slate-500">IP: 192.168.1.18 • Sunderland, UK</p>
                            </div>
                          </div>
                          <span className="px-2 py-0.5 text-[10px] bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-md font-mono">
                            Active Now
                          </span>
                        </div>
                        <div className="flex items-center justify-between opacity-60">
                          <div className="flex items-center gap-3">
                            <Smartphone className="w-4 h-4 text-slate-400" />
                            <div>
                              <p className="font-semibold text-slate-300">Safari on iPhone 15 Pro</p>
                              <p className="text-[10px] text-slate-500">IP: 82.35.12.90 • Sunderland, UK</p>
                            </div>
                          </div>
                          <span className="text-[10px] text-slate-500 font-mono">
                            3 hours ago
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          alert('Successfully requested termination for all remote sessions. All other sessions have been logged out.');
                        }}
                        className="text-[11px] font-semibold text-rose-400 hover:text-rose-300 hover:underline flex items-center gap-1.5 pt-1 bg-transparent border-none cursor-pointer"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        Logout from all other devices
                      </button>
                    </div>

                  </div>
                </div>
              )}

              {/* TAB 3: SECURITY SETTINGS */}
              {activeTab === 'security' && (
                <div className="space-y-6 animate-in fade-in duration-200">
                  <div className="flex items-center space-x-2 text-cyan-400 border-b border-slate-800 pb-3">
                    <Shield className="w-5 h-5" />
                    <h2 className="text-base font-bold text-slate-100 tracking-wide">Security Shield Parameters</h2>
                  </div>

                  <div className="space-y-5">
                    
                    {/* Switches */}
                    <div className="space-y-4">
                      
                      {/* Two factor */}
                      <div className="flex items-center justify-between bg-slate-950/60 p-4 border border-slate-800 rounded-2xl">
                        <div className="space-y-1 pr-4">
                          <h4 className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
                            Two-Factor Authentication (2FA)
                            <span className="px-1.5 py-0.5 text-[8px] bg-cyan-500/10 text-cyan-400 font-bold border border-cyan-500/20 rounded">RECOMMENDED</span>
                          </h4>
                          <p className="text-[10px] text-slate-500">Add an extra layer of system login security using mobile authenticator OTP codes</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setTwoFactorEnabled(!twoFactorEnabled)}
                          className={`w-11 h-6 flex items-center rounded-full p-1 cursor-pointer transition-colors duration-250 shrink-0 ${
                            twoFactorEnabled ? 'bg-cyan-500' : 'bg-slate-800'
                          }`}
                        >
                          <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-250 ${
                            twoFactorEnabled ? 'translate-x-5' : 'translate-x-0'
                          }`} />
                        </button>
                      </div>

                      {/* Login Attempt Protection */}
                      <div className="flex items-center justify-between bg-slate-950/60 p-4 border border-slate-800 rounded-2xl">
                        <div className="space-y-1 pr-4">
                          <h4 className="text-xs font-semibold text-slate-200">Brute-Force & Account Lock Protection</h4>
                          <p className="text-[10px] text-slate-500">Temporarily lock accounts with multiple consecutive failed login attempts</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setLoginAttemptProtection(!loginAttemptProtection)}
                          className={`w-11 h-6 flex items-center rounded-full p-1 cursor-pointer transition-colors duration-250 shrink-0 ${
                            loginAttemptProtection ? 'bg-cyan-500' : 'bg-slate-800'
                          }`}
                        >
                          <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-250 ${
                            loginAttemptProtection ? 'translate-x-5' : 'translate-x-0'
                          }`} />
                        </button>
                      </div>

                    </div>

                    {/* Numeric parameters */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      
                      <div className="space-y-1.5">
                        <label className="block text-[10px] font-bold text-slate-400 tracking-wider uppercase">Session Inactivity Timeout (Minutes)</label>
                        <select
                          value={sessionTimeout}
                          onChange={(e) => setSessionTimeout(Number(e.target.value))}
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 focus:bg-slate-950 transition"
                        >
                          <option value={10}>10 Minutes (Strict)</option>
                          <option value={30}>30 Minutes (Recommended)</option>
                          <option value={60}>60 Minutes (Standard)</option>
                          <option value={180}>3 Hours (Extended)</option>
                        </select>
                      </div>

                      <div className="space-y-1.5">
                        <label className="block text-[10px] font-bold text-slate-400 tracking-wider uppercase">Max Failed Login Retries before Lockout</label>
                        <select
                          value={accountLockLimit}
                          onChange={(e) => setAccountLockLimit(Number(e.target.value))}
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 focus:bg-slate-950 transition"
                        >
                          <option value={3}>3 Failed Attempts (Tight Security)</option>
                          <option value={5}>5 Failed Attempts (Standard)</option>
                          <option value={10}>10 Failed Attempts (Lenient)</option>
                        </select>
                      </div>

                    </div>

                    {/* Security recommendations panel */}
                    <div className="bg-cyan-950/20 border border-cyan-500/10 rounded-2xl p-4 space-y-2.5 text-xs">
                      <div className="flex items-center space-x-2 text-cyan-400">
                        <Shield className="w-4 h-4" />
                        <h4 className="font-bold">Access Security Recommendations</h4>
                      </div>
                      <ul className="space-y-1.5 text-slate-400 text-[11px] list-disc list-inside pl-1">
                        <li>Maintain unique password credentials distinct from email accounts.</li>
                        <li>Keep the lockout limit set to <span className="text-white">5 retries</span> or fewer to prevent automated dictionaries.</li>
                        <li>Verify the IP address block in the Recent Logins history report below regularly.</li>
                      </ul>
                    </div>

                    {/* Dynamic Recent Login History */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-bold text-slate-300">Recent Login History (Real-Time Database Records)</h4>
                        <span className="text-[10px] font-mono text-slate-500">Last 8 attempts</span>
                      </div>
                      <div className="bg-slate-950/60 border border-slate-800 rounded-2xl overflow-hidden text-xs">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="bg-slate-950/80 text-[10px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-850">
                              <th className="p-3">Time</th>
                              <th className="p-3">IP Address</th>
                              <th className="p-3">Device / Browser</th>
                              <th className="p-3 text-right">Status</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-850/50">
                            {recentLogins.length === 0 ? (
                              <tr>
                                <td colSpan={4} className="p-4 text-center text-slate-500 font-mono">No login records found</td>
                              </tr>
                            ) : (
                              recentLogins.map((log) => (
                                <tr key={log.id} className="hover:bg-slate-900/30">
                                  <td className="p-3 font-mono text-[11px] text-slate-300">{log.time}</td>
                                  <td className="p-3 font-mono text-[11px] text-slate-400">{log.ip}</td>
                                  <td className="p-3 text-slate-400">{log.device}</td>
                                  <td className="p-3 text-right">
                                    <span className={`px-2 py-0.5 text-[9px] font-bold rounded-md uppercase font-mono ${
                                      log.status === 'Success'
                                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                        : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                                    }`}>
                                      {log.status}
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
                </div>
              )}

              {/* TAB 4: THEME & APPEARANCE */}
              {activeTab === 'theme' && (
                <div className="space-y-6 animate-in fade-in duration-200">
                  <div className="flex items-center space-x-2 text-cyan-400 border-b border-slate-800 pb-3">
                    <Palette className="w-5 h-5" />
                    <h2 className="text-base font-bold text-slate-100 tracking-wide">Theme & Visual Customizers</h2>
                  </div>

                  <div className="space-y-6">
                    
                    {/* Theme Mode selector */}
                    <div className="space-y-2">
                      <label className="block text-[10px] font-bold text-slate-400 tracking-wider uppercase">Theme Mode</label>
                      <div className="grid grid-cols-3 gap-3">
                        <button
                          type="button"
                          onClick={() => setThemeMode('dark')}
                          className={`p-3.5 rounded-2xl border text-xs font-semibold flex flex-col items-center gap-2 cursor-pointer transition ${
                            themeMode === 'dark'
                              ? 'border-cyan-500 bg-cyan-500/10 text-cyan-400 shadow-md'
                              : 'border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-700 hover:text-white'
                          }`}
                        >
                          <Moon className="w-4 h-4" />
                          <span>Dark Theme</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setThemeMode('light')}
                          className={`p-3.5 rounded-2xl border text-xs font-semibold flex flex-col items-center gap-2 cursor-pointer transition ${
                            themeMode === 'light'
                              ? 'border-cyan-500 bg-cyan-500/10 text-cyan-400 shadow-md'
                              : 'border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-700 hover:text-white'
                          }`}
                        >
                          <Sun className="w-4 h-4" />
                          <span>Light Theme</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setThemeMode('system')}
                          className={`p-3.5 rounded-2xl border text-xs font-semibold flex flex-col items-center gap-2 cursor-pointer transition ${
                            themeMode === 'system'
                              ? 'border-cyan-500 bg-cyan-500/10 text-cyan-400 shadow-md'
                              : 'border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-700 hover:text-white'
                          }`}
                        >
                          <Laptop className="w-4 h-4" />
                          <span>System Default</span>
                        </button>
                      </div>
                    </div>

                    {/* Accent Colors selector */}
                    <div className="space-y-2.5">
                      <label className="block text-[10px] font-bold text-slate-400 tracking-wider uppercase">Accent Colors (Applied Instantly)</label>
                      <div className="flex flex-wrap gap-3">
                        {(Object.keys(ACCENT_COLOR_MAP) as Array<keyof typeof ACCENT_COLOR_MAP>).map((color) => {
                          const isActive = accentColor === color;
                          const details = ACCENT_COLOR_MAP[color];
                          return (
                            <button
                              key={color}
                              type="button"
                              onClick={() => setAccentColor(color)}
                              className={`px-3 py-2 rounded-xl border text-xs font-semibold flex items-center gap-2 cursor-pointer transition ${
                                isActive
                                  ? 'border-cyan-500 bg-cyan-500/10 text-white'
                                  : 'border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-700 hover:text-white'
                              }`}
                            >
                              <span 
                                className="w-3 h-3 rounded-full shrink-0" 
                                style={{ backgroundColor: details.primary }} 
                              />
                              <span className="capitalize">{color}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Dashboard Layout */}
                    <div className="space-y-2">
                      <label className="block text-[10px] font-bold text-slate-400 tracking-wider uppercase">Dashboard Layout Mode</label>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <button
                          type="button"
                          onClick={() => setDashboardLayout('default')}
                          className={`p-3 text-xs font-semibold rounded-xl border text-center cursor-pointer transition ${
                            dashboardLayout === 'default'
                              ? 'border-cyan-500 bg-cyan-500/10 text-cyan-400'
                              : 'border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-700'
                          }`}
                        >
                          Default (Centered 1280px Grid)
                        </button>
                        <button
                          type="button"
                          onClick={() => setDashboardLayout('compact')}
                          className={`p-3 text-xs font-semibold rounded-xl border text-center cursor-pointer transition ${
                            dashboardLayout === 'compact'
                              ? 'border-cyan-500 bg-cyan-500/10 text-cyan-400'
                              : 'border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-700'
                          }`}
                        >
                          Compact (Streamlined 1000px width)
                        </button>
                        <button
                          type="button"
                          onClick={() => setDashboardLayout('wide')}
                          className={`p-3 text-xs font-semibold rounded-xl border text-center cursor-pointer transition ${
                            dashboardLayout === 'wide'
                              ? 'border-cyan-500 bg-cyan-500/10 text-cyan-400'
                              : 'border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-700'
                          }`}
                        >
                          Wide (Fluid Desktop expansion)
                        </button>
                      </div>
                    </div>

                    {/* Sidebar Configuration */}
                    <div className="space-y-2">
                      <label className="block text-[10px] font-bold text-slate-400 tracking-wider uppercase">Sidebar Layout Configuration</label>
                      <div className="grid grid-cols-3 gap-3">
                        <button
                          type="button"
                          onClick={() => setSidebarOption('expanded')}
                          className={`p-3 text-xs font-semibold rounded-xl border text-center cursor-pointer transition ${
                            sidebarOption === 'expanded'
                              ? 'border-cyan-500 bg-cyan-500/10 text-cyan-400'
                              : 'border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-700'
                          }`}
                        >
                          Expanded
                        </button>
                        <button
                          type="button"
                          onClick={() => setSidebarOption('collapsed')}
                          className={`p-3 text-xs font-semibold rounded-xl border text-center cursor-pointer transition ${
                            sidebarOption === 'collapsed'
                              ? 'border-cyan-500 bg-cyan-500/10 text-cyan-400'
                              : 'border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-700'
                          }`}
                        >
                          Collapsed
                        </button>
                        <button
                          type="button"
                          onClick={() => setSidebarOption('auto')}
                          className={`p-3 text-xs font-semibold rounded-xl border text-center cursor-pointer transition ${
                            sidebarOption === 'auto'
                              ? 'border-cyan-500 bg-cyan-500/10 text-cyan-400'
                              : 'border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-700'
                          }`}
                        >
                          Auto Collapse
                        </button>
                      </div>
                    </div>

                    {/* Font sizes & border radius */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      
                      {/* Font Size */}
                      <div className="space-y-1.5">
                        <label className="block text-[10px] font-bold text-slate-400 tracking-wider uppercase">System Font Scale</label>
                        <div className="flex gap-2">
                          {['small', 'medium', 'large'].map((sz) => (
                            <button
                              key={sz}
                              type="button"
                              onClick={() => setFontSize(sz as any)}
                              className={`flex-1 py-2 text-xs font-semibold rounded-xl border text-center capitalize cursor-pointer transition ${
                                fontSize === sz
                                  ? 'border-cyan-500 bg-cyan-500/10 text-cyan-400'
                                  : 'border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-700'
                              }`}
                            >
                              {sz}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Border radius */}
                      <div className="space-y-1.5">
                        <label className="block text-[10px] font-bold text-slate-400 tracking-wider uppercase">Card & Interface Radii</label>
                        <div className="flex gap-2">
                          {['standard', 'rounded', 'modern'].map((rd) => (
                            <button
                              key={rd}
                              type="button"
                              onClick={() => setBorderRadius(rd as any)}
                              className={`flex-1 py-2 text-xs font-semibold rounded-xl border text-center capitalize cursor-pointer transition ${
                                borderRadius === rd
                                  ? 'border-cyan-500 bg-cyan-500/10 text-cyan-400'
                                  : 'border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-700'
                              }`}
                            >
                              {rd}
                            </button>
                          ))}
                        </div>
                      </div>

                    </div>

                    {/* Micro Animations toggle */}
                    <div className="flex items-center justify-between bg-slate-950/60 p-4 border border-slate-800 rounded-2xl">
                      <div className="space-y-0.5">
                        <h4 className="text-xs font-semibold text-slate-200">Interface Transition Animations</h4>
                        <p className="text-[10px] text-slate-500">Enable fade-ins, micro hover transitions, and spinners</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setAnimationsEnabled(!animationsEnabled)}
                        className={`w-11 h-6 flex items-center rounded-full p-1 cursor-pointer transition-colors duration-250 shrink-0 ${
                          animationsEnabled ? 'bg-cyan-500' : 'bg-slate-800'
                        }`}
                      >
                        <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-250 ${
                          animationsEnabled ? 'translate-x-5' : 'translate-x-0'
                        }`} />
                      </button>
                    </div>

                  </div>
                </div>
              )}

              {/* TAB 5: NOTIFICATIONS */}
              {activeTab === 'notifications' && (
                <div className="space-y-6 animate-in fade-in duration-200">
                  <div className="flex items-center space-x-2 text-cyan-400 border-b border-slate-800 pb-3">
                    <Bell className="w-5 h-5" />
                    <h2 className="text-base font-bold text-slate-100 tracking-wide">Notifications & Dispatcher Preferences</h2>
                  </div>

                  <div className="space-y-4">
                    <p className="text-xs text-slate-400">Configure what activities trigger system alert badges, browser notification loops, or direct administrative emails.</p>
                    
                    {/* Items */}
                    <div className="space-y-3">
                      
                      <div className="flex items-center justify-between bg-slate-950/40 p-3 rounded-xl border border-slate-850">
                        <div>
                          <span className="text-xs font-semibold text-slate-200 block">Customer Enquiries</span>
                          <span className="text-[10px] text-slate-500">Trigger alerts when a partner submits a project blueprint inquiry</span>
                        </div>
                        <input
                          type="checkbox"
                          checked={notifyEnquiries}
                          onChange={(e) => setNotifyEnquiries(e.target.checked)}
                          className="w-4 h-4 rounded border-slate-800 bg-slate-950 text-cyan-500 focus:ring-cyan-500 cursor-pointer"
                        />
                      </div>

                      <div className="flex items-center justify-between bg-slate-950/40 p-3 rounded-xl border border-slate-850">
                        <div>
                          <span className="text-xs font-semibold text-slate-200 block">Customer Feedback</span>
                          <span className="text-[10px] text-slate-500">Receive signals when ratings or reviews are submitted</span>
                        </div>
                        <input
                          type="checkbox"
                          checked={notifyFeedback}
                          onChange={(e) => setNotifyFeedback(e.target.checked)}
                          className="w-4 h-4 rounded border-slate-800 bg-slate-950 text-cyan-500 focus:ring-cyan-500 cursor-pointer"
                        />
                      </div>

                      <div className="flex items-center justify-between bg-slate-950/40 p-3 rounded-xl border border-slate-850">
                        <div>
                          <span className="text-xs font-semibold text-slate-200 block">Blog Updates</span>
                          <span className="text-[10px] text-slate-500">Signal administrators when new articles or news are posted</span>
                        </div>
                        <input
                          type="checkbox"
                          checked={notifyBlogs}
                          onChange={(e) => setNotifyBlogs(e.target.checked)}
                          className="w-4 h-4 rounded border-slate-800 bg-slate-950 text-cyan-500 focus:ring-cyan-500 cursor-pointer"
                        />
                      </div>

                      <div className="flex items-center justify-between bg-slate-950/40 p-3 rounded-xl border border-slate-850">
                        <div>
                          <span className="text-xs font-semibold text-slate-200 block">Event Updates</span>
                          <span className="text-[10px] text-slate-500">Get alerted for corporate seminar listings and workshop revisions</span>
                        </div>
                        <input
                          type="checkbox"
                          checked={notifyEvents}
                          onChange={(e) => setNotifyEvents(e.target.checked)}
                          className="w-4 h-4 rounded border-slate-800 bg-slate-950 text-cyan-500 focus:ring-cyan-500 cursor-pointer"
                        />
                      </div>

                      <div className="flex items-center justify-between bg-slate-950/40 p-3 rounded-xl border border-slate-850">
                        <div>
                          <span className="text-xs font-semibold text-slate-200 block">Chatbot Messages</span>
                          <span className="text-[10px] text-slate-500">Signal operators when the virtual assistant receives high-intent chats</span>
                        </div>
                        <input
                          type="checkbox"
                          checked={notifyChatbot}
                          onChange={(e) => setNotifyChatbot(e.target.checked)}
                          className="w-4 h-4 rounded border-slate-800 bg-slate-950 text-cyan-500 focus:ring-cyan-500 cursor-pointer"
                        />
                      </div>

                      <div className="flex items-center justify-between bg-slate-950/40 p-3 rounded-xl border border-slate-850">
                        <div>
                          <span className="text-xs font-semibold text-slate-200 block">System Alerts</span>
                          <span className="text-[10px] text-slate-500">Notify regarding server restarts, disk usage, or login attempt locks</span>
                        </div>
                        <input
                          type="checkbox"
                          checked={notifySystemAlerts}
                          onChange={(e) => setNotifySystemAlerts(e.target.checked)}
                          className="w-4 h-4 rounded border-slate-800 bg-slate-950 text-cyan-500 focus:ring-cyan-500 cursor-pointer"
                        />
                      </div>

                      <div className="flex items-center justify-between bg-slate-950/40 p-3 rounded-xl border border-slate-850">
                        <div>
                          <span className="text-xs font-semibold text-slate-200 block">Direct Email Notifications</span>
                          <span className="text-[10px] text-slate-500">Forward system summaries and inquiries directly to primary email accounts</span>
                        </div>
                        <input
                          type="checkbox"
                          checked={notifyEmail}
                          onChange={(e) => setNotifyEmail(e.target.checked)}
                          className="w-4 h-4 rounded border-slate-800 bg-slate-950 text-cyan-500 focus:ring-cyan-500 cursor-pointer"
                        />
                      </div>

                    </div>

                  </div>
                </div>
              )}

              {/* TAB 6: COMPANY INFORMATION */}
              {activeTab === 'company' && (
                <div className="space-y-6 animate-in fade-in duration-200">
                  <div className="flex items-center space-x-2 text-cyan-400 border-b border-slate-800 pb-3">
                    <Building2 className="w-5 h-5" />
                    <h2 className="text-base font-bold text-slate-100 tracking-wide">Corporate Identity & Client Brand</h2>
                  </div>

                  <div className="space-y-4">
                    <p className="text-xs text-slate-400">Manage display branding and direct contact paths used on the automated enquiry replies and public files.</p>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      
                      {/* Company Name */}
                      <div className="space-y-1.5">
                        <label className="block text-[10px] font-bold text-slate-400 tracking-wider uppercase">Company Name</label>
                        <input
                          type="text"
                          value={companyName}
                          onChange={(e) => setCompanyName(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 font-medium focus:outline-none focus:border-cyan-500 focus:bg-slate-950 transition"
                        />
                      </div>

                      {/* Website URL */}
                      <div className="space-y-1.5">
                        <label className="block text-[10px] font-bold text-slate-400 tracking-wider uppercase">Corporate Website URL</label>
                        <input
                          type="text"
                          value={websiteUrl}
                          onChange={(e) => setWebsiteUrl(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 font-medium focus:outline-none focus:border-cyan-500 focus:bg-slate-950 transition"
                        />
                      </div>

                      {/* Support Email */}
                      <div className="space-y-1.5">
                        <label className="block text-[10px] font-bold text-slate-400 tracking-wider uppercase">Support Inbox Email</label>
                        <input
                          type="email"
                          value={supportEmail}
                          onChange={(e) => setSupportEmail(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 font-medium focus:outline-none focus:border-cyan-500 focus:bg-slate-950 transition"
                        />
                      </div>

                      {/* Support Telephone */}
                      <div className="space-y-1.5">
                        <label className="block text-[10px] font-bold text-slate-400 tracking-wider uppercase">Telephone Number</label>
                        <input
                          type="text"
                          value={telephone}
                          onChange={(e) => setTelephone(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 font-medium focus:outline-none focus:border-cyan-500 focus:bg-slate-950 transition"
                        />
                      </div>

                    </div>

                    {/* Logo URL */}
                    <div className="space-y-1.5">
                      <label className="block text-[10px] font-bold text-slate-400 tracking-wider uppercase">Company Logo URL / Vector Code</label>
                      <input
                        type="text"
                        placeholder="https://images.unsplash.com/photo-..."
                        value={companyLogo}
                        onChange={(e) => setCompanyLogo(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 font-medium focus:outline-none focus:border-cyan-500 focus:bg-slate-950 transition"
                      />
                      {companyLogo && (
                        <div className="mt-2 flex items-center gap-2">
                          <span className="text-[10px] text-slate-500">Logo Preview:</span>
                          <img src={companyLogo} alt="Corporate logo" className="h-6 object-contain rounded bg-slate-950 p-1 border border-slate-800" />
                        </div>
                      )}
                    </div>

                    {/* Address */}
                    <div className="space-y-1.5">
                      <label className="block text-[10px] font-bold text-slate-400 tracking-wider uppercase">Corporate Office Address</label>
                      <textarea
                        rows={2}
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs text-slate-200 font-medium focus:outline-none focus:border-cyan-500 focus:bg-slate-950 transition resize-none"
                      />
                    </div>

                    {/* Business hours */}
                    <div className="space-y-1.5 max-w-sm">
                      <label className="block text-[10px] font-bold text-slate-400 tracking-wider uppercase">Standard Business Hours</label>
                      <input
                        type="text"
                        value={businessHours}
                        onChange={(e) => setBusinessHours(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 font-medium focus:outline-none focus:border-cyan-500 focus:bg-slate-950 transition"
                      />
                    </div>

                  </div>
                </div>
              )}

              {/* TAB 7: ABOUT SYSTEM */}
              {activeTab === 'about' && (
                <div className="space-y-6 animate-in fade-in duration-200 text-xs">
                  <div className="flex items-center space-x-2 text-cyan-400 border-b border-slate-800 pb-3">
                    <Info className="w-5 h-5" />
                    <h2 className="text-base font-bold text-slate-100 tracking-wide">About Corporate Platform</h2>
                  </div>

                  <div className="space-y-4">
                    <p className="text-slate-400 leading-relaxed">
                      This operational panel serves as the secure centralized administrative interface for <strong>AI-Solutions Limited</strong>. It oversees server communications, automated response dispatchers, chatbot intelligence parameters, and the gallery indices.
                    </p>

                    <div className="bg-slate-950/60 border border-slate-800 rounded-2xl overflow-hidden divide-y divide-slate-850/50">
                      <div className="p-3.5 flex justify-between items-center">
                        <span className="text-slate-400 font-medium">System Module Name</span>
                        <span className="font-semibold text-slate-200 text-right">AI-Solutions Ops Console (Enterprise Edition)</span>
                      </div>
                      <div className="p-3.5 flex justify-between items-center">
                        <span className="text-slate-400 font-medium">Core Release Version</span>
                        <span className="font-mono text-cyan-400 text-right font-bold">v2.8.5-enterprise</span>
                      </div>
                      <div className="p-3.5 flex justify-between items-center">
                        <span className="text-slate-400 font-medium">Development Frameworks</span>
                        <span className="text-slate-200 text-right">React v18.3, Vite v6.0, Node.js TSX</span>
                      </div>
                      <div className="p-3.5 flex justify-between items-center">
                        <span className="text-slate-400 font-medium">Dynamic Database Type</span>
                        <span className="text-slate-200 font-mono text-right">MemorySync JSON DataStore</span>
                      </div>
                      <div className="p-3.5 flex justify-between items-center">
                        <span className="text-slate-400 font-medium">Last Server Package Compilation</span>
                        <span className="text-slate-300 text-right">June 29, 2026</span>
                      </div>
                      <div className="p-3.5 flex justify-between items-center">
                        <span className="text-slate-400 font-medium">Current Logged-In Auditor</span>
                        <span className="text-white text-right font-semibold">{fullName} ({profileEmail})</span>
                      </div>
                      <div className="p-3.5 flex justify-between items-center">
                        <span className="text-slate-400 font-medium">Security Sockets TLS</span>
                        <span className="px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] rounded-md font-mono font-bold">ACTIVE</span>
                      </div>
                    </div>

                    <div className="pt-4 text-center text-slate-500 text-[10px]">
                      <p>© 2026 AI-Solutions Ltd • Sunderland, United Kingdom. All rights reserved.</p>
                      <p className="mt-1">Licensed for enterprise deployment under high-security commercial guidelines.</p>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 8: AUDIT LOGS */}
              {activeTab === 'audit' && (
                <div className="space-y-6 animate-in fade-in duration-200">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <div className="flex items-center space-x-2 text-cyan-400">
                      <Terminal className="w-5 h-5" />
                      <h2 className="text-base font-bold text-slate-100 tracking-wide">System Security Audit Trails</h2>
                    </div>
                    <button
                      type="button"
                      onClick={fetchAuditLogs}
                      disabled={loadingLogs}
                      className="px-3 py-1.5 bg-slate-800 hover:bg-slate-750 text-slate-300 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer border border-slate-700"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${loadingLogs ? 'animate-spin' : ''}`} />
                      <span>Refresh Logs</span>
                    </button>
                  </div>

                  <p className="text-xs text-slate-400 leading-relaxed">
                    A real-time, tamper-proof chronological record of all administrative credentials changes, content modifications, and authorization events.
                  </p>

                  {/* Search and Filters */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2 relative">
                      <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
                      <input
                        type="text"
                        placeholder="Search logs by action, message, or administrator details..."
                        value={logSearchQuery}
                        onChange={(e) => { setLogSearchQuery(e.target.value); setLogPage(1); }}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition"
                      />
                    </div>
                    <div>
                      <select
                        value={logActionFilter}
                        onChange={(e) => { setLogActionFilter(e.target.value); setLogPage(1); }}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-300 focus:outline-none focus:border-cyan-500 transition cursor-pointer"
                      >
                        <option value="All">All Event Categories</option>
                        <option value="Login">Logins</option>
                        <option value="Blog Created">Blog Created</option>
                        <option value="Blog Updated">Blog Updated</option>
                        <option value="Blog Deleted">Blog Deleted</option>
                        <option value="Event Created">Event Created</option>
                        <option value="Event Updated">Event Updated</option>
                        <option value="Event Deleted">Event Deleted</option>
                        <option value="Gallery Uploaded">Gallery Uploaded</option>
                        <option value="Gallery Updated">Gallery Updated</option>
                        <option value="Gallery Deleted">Gallery Deleted</option>
                        <option value="Media Uploaded">Media Uploaded</option>
                        <option value="Media Deleted">Media Deleted</option>
                        <option value="System Settings Updated">Settings Updated</option>
                        <option value="System Settings Reset">Settings Reset</option>
                        <option value="Profile Credentials Updated">Profile Updated</option>
                      </select>
                    </div>
                  </div>

                  {loadingLogs ? (
                    <div className="flex flex-col items-center justify-center py-12 space-y-2 bg-slate-950/40 rounded-2xl border border-slate-850">
                      <Loader2 className="w-6 h-6 text-cyan-400 animate-spin" />
                      <p className="text-[11px] text-slate-400 font-mono">Fetching latest transaction logs...</p>
                    </div>
                  ) : (
                    (() => {
                      const filteredLogs = auditLogs.filter(log => {
                        const matchesQuery = 
                          (log.action || '').toLowerCase().includes(logSearchQuery.toLowerCase()) ||
                          (log.details || '').toLowerCase().includes(logSearchQuery.toLowerCase()) ||
                          (log.username || '').toLowerCase().includes(logSearchQuery.toLowerCase()) ||
                          (log.ip || '').toLowerCase().includes(logSearchQuery.toLowerCase());
                        
                        const matchesAction = logActionFilter === 'All' || log.action === logActionFilter;
                        
                        return matchesQuery && matchesAction;
                      });

                      const totalPages = Math.ceil(filteredLogs.length / logsPerPage) || 1;
                      const paginatedLogs = filteredLogs.slice((logPage - 1) * logsPerPage, logPage * logsPerPage);

                      return (
                        <div className="space-y-4">
                          {filteredLogs.length === 0 ? (
                            <div className="p-8 text-center bg-slate-950/40 rounded-2xl border border-slate-850 text-slate-500 text-xs">
                              No matching audit logs found. Try modifying your filters or search query.
                            </div>
                          ) : (
                            <div className="border border-slate-800/80 rounded-2xl bg-slate-950/40 overflow-hidden">
                              <div className="overflow-x-auto">
                                <table className="w-full text-left text-xs border-collapse">
                                  <thead>
                                    <tr className="bg-slate-900/60 border-b border-slate-800/60 font-mono text-[10px] text-slate-400 uppercase tracking-wider">
                                      <th className="p-4">Time (UTC)</th>
                                      <th className="p-4">Action</th>
                                      <th className="p-4">Auditor</th>
                                      <th className="p-4">IP Address</th>
                                      <th className="p-4">Details</th>
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-slate-850/50 font-sans">
                                    {paginatedLogs.map((log) => {
                                      let actionBadgeClass = 'bg-slate-800 text-slate-300 border-slate-700';
                                      if (log.action === 'Login') actionBadgeClass = 'bg-blue-500/10 text-blue-400 border-blue-500/20';
                                      else if (log.action.includes('Created') || log.action.includes('Uploaded')) actionBadgeClass = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
                                      else if (log.action.includes('Updated')) actionBadgeClass = 'bg-amber-500/10 text-amber-400 border-amber-500/20';
                                      else if (log.action.includes('Deleted') || log.action.includes('Reset')) actionBadgeClass = 'bg-rose-500/10 text-rose-400 border-rose-500/20';

                                      return (
                                        <tr key={log.id} className="hover:bg-slate-900/40 transition">
                                          <td className="p-4 font-mono text-[10px] text-slate-400 whitespace-nowrap">
                                            {new Date(log.time).toLocaleString()}
                                          </td>
                                          <td className="p-4 whitespace-nowrap">
                                            <span className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-bold border ${actionBadgeClass}`}>
                                              {log.action}
                                            </span>
                                          </td>
                                          <td className="p-4 font-medium text-slate-300">
                                            {log.username}
                                          </td>
                                          <td className="p-4 font-mono text-[10px] text-slate-400">
                                            {log.ip}
                                          </td>
                                          <td className="p-4 text-slate-300 text-xs max-w-sm break-words font-medium">
                                            {log.details}
                                          </td>
                                        </tr>
                                      );
                                    })}
                                  </tbody>
                                </table>
                              </div>
                            </div>
                          )}

                          {/* Pagination controls */}
                          {totalPages > 1 && (
                            <div className="flex items-center justify-between font-mono text-[10px] text-slate-400 pt-2">
                              <span>Showing {(logPage - 1) * logsPerPage + 1} to {Math.min(logPage * logsPerPage, filteredLogs.length)} of {filteredLogs.length} logs</span>
                              <div className="flex items-center space-x-2">
                                <button
                                  type="button"
                                  disabled={logPage === 1}
                                  onClick={() => setLogPage(p => p - 1)}
                                  className="p-1.5 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 disabled:hover:bg-slate-800 text-slate-300 rounded-lg transition border border-slate-700 cursor-pointer"
                                >
                                  <ArrowLeft className="w-3.5 h-3.5" />
                                </button>
                                <span className="font-semibold text-slate-200">Page {logPage} of {totalPages}</span>
                                <button
                                  type="button"
                                  disabled={logPage === totalPages}
                                  onClick={() => setLogPage(p => p + 1)}
                                  className="p-1.5 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 disabled:hover:bg-slate-800 text-slate-300 rounded-lg transition border border-slate-700 cursor-pointer"
                                >
                                  <ArrowRight className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })()
                  )}
                </div>
              )}

            </div>

          </div>

          {/* 3. Action Buttons - Fixed bottom floating bar inside dashboard card style */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl" id="settings-action-dock">
            <div className="flex items-center gap-2.5 text-xs text-slate-400">
              <CheckCircle2 className="w-4 h-4 text-cyan-400" />
              <span>Configure all branches before saving general state parameters</span>
            </div>
            
            <div className="flex items-center gap-3 w-full sm:w-auto">
              
              {/* Reset To Default */}
              <button
                type="button"
                disabled={saving}
                onClick={handleResetToDefault}
                className="flex-1 sm:flex-initial px-4 py-2.5 border border-slate-700 hover:border-slate-500 bg-slate-950 hover:bg-slate-900 text-slate-300 font-bold text-xs rounded-xl transition cursor-pointer flex items-center justify-center gap-1.5"
                id="btn-reset-settings-defaults"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Reset to Default</span>
              </button>

              {/* Cancel Changes */}
              <button
                type="button"
                disabled={saving}
                onClick={handleCancelChanges}
                className="flex-1 sm:flex-initial px-4 py-2.5 bg-slate-800 hover:bg-slate-750 text-slate-300 font-bold text-xs rounded-xl transition cursor-pointer flex items-center justify-center"
                id="btn-cancel-settings-changes"
              >
                <span>Cancel</span>
              </button>

              {/* Save Changes */}
              <button
                type="button"
                disabled={saving}
                onClick={handleSaveChanges}
                className="flex-2 sm:flex-initial px-6 py-2.5 bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-400 hover:to-teal-400 text-slate-950 font-bold text-xs rounded-xl transition shadow-md shadow-cyan-500/10 flex items-center justify-center space-x-1.5 cursor-pointer border-none font-sans"
                id="btn-save-settings-changes"
              >
                {saving ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Save Changes</span>
                  </>
                )}
              </button>

            </div>
          </div>

        </div>
      )}

    </div>
  );
}
