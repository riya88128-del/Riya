import { SystemSettings } from '../../types';

export const ACCENT_COLOR_MAP = {
  blue: {
    primary: '#0ea5e9',
    secondary: '#2563eb',
    hover: '#0284c7',
    glow: 'rgba(14, 165, 233, 0.15)'
  },
  purple: {
    primary: '#a855f7',
    secondary: '#7c3aed',
    hover: '#8b5cf6',
    glow: 'rgba(168, 85, 247, 0.15)'
  },
  green: {
    primary: '#10b981',
    secondary: '#059669',
    hover: '#34d399',
    glow: 'rgba(16, 185, 129, 0.15)'
  },
  orange: {
    primary: '#f97316',
    secondary: '#ea580c',
    hover: '#fb923c',
    glow: 'rgba(249, 115, 22, 0.15)'
  },
  red: {
    primary: '#f43f5e',
    secondary: '#e11d48',
    hover: '#fb7185',
    glow: 'rgba(244, 63, 94, 0.15)'
  },
  teal: {
    primary: '#14b8a6',
    secondary: '#0d9488',
    hover: '#2dd4bf',
    glow: 'rgba(20, 184, 166, 0.15)'
  }
};

export const applySystemSettingsToDom = (settings: SystemSettings) => {
  if (typeof window === 'undefined') return;

  const root = document.documentElement;
  
  // 1. Accent Color
  const accent = ACCENT_COLOR_MAP[settings.accentColor] || ACCENT_COLOR_MAP.blue;
  root.style.setProperty('--accent-primary', accent.primary);
  root.style.setProperty('--accent-primary-hover', accent.hover);
  root.style.setProperty('--accent-primary-secondary', accent.secondary);
  root.style.setProperty('--accent-glow', accent.glow);

  // 2. Font Size
  let fontSizeBase = '14px';
  if (settings.fontSize === 'small') {
    fontSizeBase = '13px';
  } else if (settings.fontSize === 'large') {
    fontSizeBase = '16px';
  }
  root.style.setProperty('--font-size-base', fontSizeBase);

  // 3. Border Radius
  let r3xl = '1.5rem', r2xl = '1rem', rxl = '0.75rem', rlg = '0.5rem';
  if (settings.borderRadius === 'rounded') {
    r3xl = '0.75rem'; r2xl = '0.5rem'; rxl = '0.375rem'; rlg = '0.25rem';
  } else if (settings.borderRadius === 'modern') {
    r3xl = '2.25rem'; r2xl = '1.75rem'; rxl = '1.25rem'; rlg = '0.875rem';
  }
  root.style.setProperty('--radius-3xl', r3xl);
  root.style.setProperty('--radius-2xl', r2xl);
  root.style.setProperty('--radius-xl', rxl);
  root.style.setProperty('--radius-lg', rlg);

  // 4. Animations
  const speed = settings.animationsEnabled ? '1s' : '0s';
  const duration = settings.animationsEnabled ? '300ms' : '0s';
  root.style.setProperty('--animation-speed', speed);
  root.style.setProperty('--animation-duration', duration);

  // Remove existing styles if any
  const oldStyle = document.getElementById('dynamic-appearance-styles');
  if (oldStyle) oldStyle.remove();

  // Create stylesheet
  const stylesheet = document.createElement('style');
  stylesheet.id = 'dynamic-appearance-styles';
  
  let overrideCss = `
    :root {
      --font-size-base: ${fontSizeBase};
    }
    
    /* Global font scaling */
    html, body {
      font-size: var(--font-size-base) !important;
    }

    /* Accent color overrides */
    .text-cyan-400 { color: var(--accent-primary) !important; }
    .text-sky-500 { color: var(--accent-primary) !important; }
    .text-cyan-500 { color: var(--accent-primary) !important; }
    .hover\\:text-cyan-300:hover { color: var(--accent-primary-hover) !important; }
    .hover\\:text-cyan-400:hover { color: var(--accent-primary-hover) !important; }
    .hover\\:text-white:hover { color: #ffffff !important; }
    
    /* Border overrides */
    .border-cyan-500 { border-color: var(--accent-primary) !important; }
    .border-cyan-500\\/30 { border-color: rgba(var(--accent-primary), 0.3) !important; }
    .focus\\:border-cyan-500:focus { border-color: var(--accent-primary) !important; }
    .focus\\:border-sky-500:focus { border-color: var(--accent-primary) !important; }
    .group:hover .group-hover\\:border-cyan-500 { border-color: var(--accent-primary) !important; }
    
    /* Ring and focus overrides */
    .focus\\:ring-cyan-500\\/20:focus { box-shadow: 0 0 0 4px var(--accent-glow) !important; }
    .focus\\:ring-cyan-500:focus { box-shadow: 0 0 0 4px var(--accent-glow) !important; }
    .focus\\:ring-sky-500\\/50:focus { box-shadow: 0 0 0 4px var(--accent-glow) !important; }
    
    /* Background and badge overrides */
    .bg-cyan-500 { background-color: var(--accent-primary) !important; }
    .bg-cyan-600 { background-color: var(--accent-primary-secondary) !important; }
    .bg-sky-500 { background-color: var(--accent-primary) !important; }
    .bg-sky-600 { background-color: var(--accent-primary-secondary) !important; }
    .bg-cyan-500\\/10 { background-color: var(--accent-glow) !important; }
    .bg-sky-500\\/10 { background-color: var(--accent-glow) !important; }
    .bg-cyan-950\\/30 { background-color: var(--accent-glow) !important; }
    .hover\\:bg-cyan-500\\/20:hover { background-color: var(--accent-glow) !important; }
    
    /* Gradient overrides */
    .from-cyan-500.to-teal-500 {
      background-image: linear-gradient(to right, var(--accent-primary), var(--accent-primary-secondary)) !important;
    }
    .from-sky-500.to-indigo-600 {
      background-image: linear-gradient(to right, var(--accent-primary), var(--accent-primary-secondary)) !important;
    }
    .from-blue-600.to-cyan-500 {
      background-image: linear-gradient(to right, var(--accent-primary-secondary), var(--accent-primary)) !important;
    }

    /* Border radius overrides */
    .rounded-3xl { border-radius: var(--radius-3xl) !important; }
    .rounded-2xl { border-radius: var(--radius-2xl) !important; }
    .rounded-xl { border-radius: var(--radius-xl) !important; }
    .rounded-lg { border-radius: var(--radius-lg) !important; }

    /* Animation modifiers */
    .animate-spin {
      animation: spin var(--animation-speed) linear infinite !important;
    }
    .animate-in {
      animation-duration: var(--animation-duration) !important;
    }
  `;

  // 5. Animations disabled logic
  if (!settings.animationsEnabled) {
    overrideCss += `
      * {
        animation-delay: 0s !important;
        animation-duration: 0s !important;
        transition-delay: 0s !important;
        transition-duration: 0s !important;
      }
    `;
  }

  // 6. Theme Mode Override (Light Theme Override for Admin Panel)
  const isLight = settings.theme === 'light' || (settings.theme === 'system' && window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches);
  const container = document.getElementById('admin-layout-root') || document.body;

  if (isLight) {
    container.classList.add('admin-light-mode');
    overrideCss += `
      .admin-light-mode {
        background-color: #f1f5f9 !important;
        color: #1e293b !important;
      }
      .admin-light-mode #admin-sidebar-nav {
        background-color: #ffffff !important;
        border-right: 1px solid #e2e8f0 !important;
      }
      .admin-light-mode .bg-slate-900, 
      .admin-light-mode .bg-slate-900\\/50, 
      .admin-light-mode .bg-slate-900\\/80 {
        background-color: #ffffff !important;
        border-color: #e2e8f0 !important;
      }
      .admin-light-mode .bg-slate-950,
      .admin-light-mode .bg-slate-950\\/80 {
        background-color: #f8fafc !important;
        border-color: #cbd5e1 !important;
      }
      .admin-light-mode .bg-slate-950\\/30 {
        background-color: rgba(241, 245, 249, 0.8) !important;
      }
      .admin-light-mode .border-slate-800,
      .admin-light-mode .border-slate-800\\/60 {
        border-color: #e2e8f0 !important;
      }
      .admin-light-mode .text-slate-400,
      .admin-light-mode .text-slate-500 {
        color: #64748b !important;
      }
      .admin-light-mode .text-slate-200,
      .admin-light-mode .text-slate-300 {
        color: #334155 !important;
      }
      .admin-light-mode .text-white,
      .admin-light-mode .text-slate-100 {
        color: #0f172a !important;
      }
      .admin-light-mode input,
      .admin-light-mode textarea,
      .admin-light-mode select {
        background-color: #ffffff !important;
        border-color: #cbd5e1 !important;
        color: #0f172a !important;
      }
      .admin-light-mode input:focus,
      .admin-light-mode textarea:focus,
      .admin-light-mode select:focus {
        border-color: var(--accent-primary) !important;
        background-color: #ffffff !important;
      }
      .admin-light-mode .hover\\:bg-slate-800\\/50:hover,
      .admin-light-mode .hover\\:bg-slate-850:hover {
        background-color: #f1f5f9 !important;
      }
      .admin-light-mode .bg-slate-850 {
        background-color: #f1f5f9 !important;
        border-color: #cbd5e1 !important;
      }
      .admin-light-mode .border-slate-800 {
        border-color: #cbd5e1 !important;
      }
      .admin-light-mode .shadow-xl {
        box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.05), 0 4px 6px -2px rgba(0, 0, 0, 0.02) !important;
      }
    `;
  } else {
    container.classList.remove('admin-light-mode');
  }

  // 7. Dashboard Layout width overrides
  if (settings.layout === 'compact') {
    overrideCss += `
      #admin-main-content-area {
        max-width: 1000px !important;
        padding-left: 1rem !important;
        padding-right: 1rem !important;
      }
    `;
  } else if (settings.layout === 'wide') {
    overrideCss += `
      #admin-main-content-area {
        max-width: 95% !important;
      }
    `;
  }

  stylesheet.innerHTML = overrideCss;
  document.head.appendChild(stylesheet);
};
