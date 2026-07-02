import React, { useState } from 'react';
import { ShieldAlert, Lock, User, Eye, EyeOff, Loader2, AlertCircle, Sparkles, CheckCircle2 } from 'lucide-react';

interface AdminLoginProps {
  onLoginSuccess: (token: string, username: string) => void;
}

export default function AdminLogin({ onLoginSuccess }: AdminLoginProps) {
  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [errorText, setErrorText] = useState('');
  const [successText, setSuccessText] = useState('');
  const [loading, setLoading] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorText('');
    setSuccessText('');

    const trimmedUser = usernameInput.trim();
    if (!trimmedUser || !passwordInput) {
      setErrorText('Please complete all credentials prior to authentication.');
      return;
    }

    setLoading(true);
    try {
      const endpoint = '/api/auth/login';
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: trimmedUser,
          password: passwordInput,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Server rejected credentials.');
      }

      if (rememberMe) {
        localStorage.setItem('admin_remember_user', trimmedUser);
      } else {
        localStorage.removeItem('admin_remember_user');
      }
      onLoginSuccess(data.token, data.user.username);
    } catch (err: any) {
      setErrorText(err.message || 'Signal failure communicating with security gateway.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-[90vh] flex items-center justify-center p-6 bg-slate-950 overflow-hidden">
      {/* Decorative futuristic glow elements */}
      <div className="absolute top-1/4 left-1/4 -translate-y-1/2 -translate-x-1/2 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 translate-y-1/2 translate-x-1/2 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Main glassmorphic card container */}
      <div className="relative z-10 w-full max-w-md bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 rounded-3xl shadow-2xl overflow-hidden p-8 space-y-6">
        
        {/* Shield Logo & Subtitle */}
        <div className="flex flex-col items-center space-y-3 text-center">
          <div className="p-3 bg-cyan-500/10 border border-cyan-500/20 rounded-2xl text-cyan-400 shadow-inner">
            <ShieldAlert className="w-8 h-8 animate-pulse text-cyan-400" />
          </div>
          <div>
            <h2 className="font-display font-medium text-xl text-white tracking-tight">
              AI-Solutions Enterprise Gate
            </h2>
            <p className="text-[10px] text-slate-400 font-mono uppercase tracking-widest mt-1">
              JWT Signature Gateway Active
            </p>
          </div>
        </div>

        {/* Input Form */}
        <form onSubmit={handleSubmit} className="space-y-4 text-left">
          {errorText && (
            <div className="p-3.5 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-400 text-xs font-semibold flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorText}</span>
            </div>
          )}

          {successText && (
            <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400 text-xs font-semibold flex items-center space-x-2 animate-pulse">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{successText}</span>
            </div>
          )}

          {/* Username area */}
          <div className="space-y-1.5">
            <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider">
              Operator Username
            </label>
            <div className="relative">
              <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4" />
              <input
                type="text"
                required
                value={usernameInput}
                onChange={(e) => setUsernameInput(e.target.value)}
                placeholder="Enter admin name"
                className="w-full bg-slate-950/80 border border-slate-800 rounded-xl pl-10 pr-3.5 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500 transition-all font-mono"
              />
            </div>
          </div>

          {/* Password area */}
          <div className="space-y-1.5">
            <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider">
              Gate Access Key (Password)
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="Enter your Password"
                className="w-full bg-slate-950/80 border border-slate-800 rounded-xl pl-10 pr-10 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500 transition-all font-mono"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Remember me and Forgot password row */}
          <div className="flex items-center justify-between pt-1 text-[11px] text-slate-400">
            <label className="flex items-center space-x-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="rounded border-slate-800 bg-slate-950 text-cyan-500 focus:ring-0 focus:ring-offset-0 w-3.5 h-3.5 accent-cyan-500"
              />
              <span>Remember me</span>
            </label>
            <button
              type="button"
              onClick={() => setForgotOpen(true)}
              className="hover:underline hover:text-slate-200 transition cursor-pointer"
            >
              Forgot Credentials?
            </button>
          </div>

          {/* Submit button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 bg-cyan-600 hover:bg-cyan-500 active:bg-cyan-700 text-slate-950 font-medium text-xs rounded-xl flex items-center justify-center space-x-2 transition cursor-pointer font-bold shadow-lg shadow-cyan-600/20 mt-2 hover:shadow-cyan-500/30 active:scale-[0.99]"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Decrypting Gateway Handshake...</span>
              </>
            ) : (
              <span className="flex items-center space-x-2 text-white">
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>Connect Access Key</span>
              </span>
            )}
          </button>
        </form>

        {/* Technical Footer footnote */}
        <p className="text-[9px] text-slate-600 font-mono tracking-wide text-center pt-2">
          SYS_GUARD // CLOUD_SECURE_REPLICAS_INIT // SHIELD_STRICT
        </p>
      </div>

      {/* Forgot password dialog Box */}
      {forgotOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-sm w-full p-6 text-left space-y-4 shadow-2xl">
            <h3 className="font-display font-semibold text-sm text-white uppercase tracking-wider">
              Security Hash Recovery
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              For core security compliance, automated online recovery remains offline.
              <br /><br />
              The default local testing credentials represent:
              <br /><br />
              Username: <span className="text-cyan-400 font-mono font-bold bg-slate-950 px-2 py-0.5 rounded ml-1 border border-slate-800">admin</span>
              <br /><br />
              Password: <span className="text-cyan-400 font-mono font-bold bg-slate-950 px-2 py-0.5 rounded ml-1 border border-slate-800">admin123</span>
              <br /><br />
              <span className="text-[10px] text-slate-500">Please record these credentials securely. Contact your systems administrator if you require custom credentials provisioned on the backend.</span>
            </p>
            <button
              onClick={() => setForgotOpen(false)}
              className="w-full py-2.5 bg-cyan-600 hover:bg-cyan-500 active:bg-cyan-750 text-white text-xs font-bold rounded-xl transition cursor-pointer"
            >
              Acknowledge Credentials
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
