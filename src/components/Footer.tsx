import React from 'react';
import { Cpu, Mail, Phone, MapPin, Twitter, Linkedin, Github } from 'lucide-react';

interface FooterProps {
  setTab: (tab: string) => void;
}

export default function Footer({ setTab }: FooterProps) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-slate-900 border-t border-slate-800 text-slate-400 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Col 1: Brand & Description */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2.5 cursor-pointer" onClick={() => setTab('home')}>
              <div className="p-2 bg-sky-600 rounded-lg text-white">
                <Cpu className="w-5 h-5" />
              </div>
              <span className="font-display font-bold text-lg text-white">
                AI-Solutions
              </span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">
              We provide professional AI Consulting, Business Automation, Data Analytics, and Custom Software Development to elevate modern corporate workflows.
            </p>
          </div>

          {/* Col 2: Quick Links */}
          <div>
            <h3 className="font-display font-medium text-white text-sm tracking-wide uppercase mb-4">
              Quick Links
            </h3>
            <ul className="space-y-2.5 text-sm">
              {[
                { id: 'home', label: 'Home' },
                { id: 'about', label: 'About Us' },
                { id: 'services', label: 'Our Services' },
                { id: 'feedback', label: 'Feedback & Budget' },
                { id: 'blog', label: 'Blog & Articles' },
                { id: 'events', label: 'Company Events' },
                { id: 'gallery', label: 'Our Gallery' },
                { id: 'contact', label: 'Contact Us' }
              ].map((item) => (
                <li key={item.id}>
                  <button
                    onClick={() => setTab(item.id)}
                    className="hover:text-sky-400 text-slate-400 transition-colors text-left font-medium"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Contact Details */}
          <div className="space-y-3 text-sm">
            <h3 className="font-display font-medium text-white text-sm tracking-wide uppercase mb-4">
              Contact Details
            </h3>
            <div className="flex items-start space-x-2.5">
              <MapPin className="w-4 h-4 text-sky-500 shrink-0 mt-0.5" />
              <span className="text-slate-400">
                AI-Solutions<br />
                Innovation Centre<br />
                Sunderland<br />
                Tyne and Wear<br />
                SR1 3SD<br />
                United Kingdom
              </span>
            </div>
            <div className="flex items-center space-x-2.5">
              <Phone className="w-4 h-4 text-sky-500 shrink-0" />
              <span>+44 191 555 1234</span>
            </div>
            <div className="flex items-center space-x-2.5">
              <Mail className="w-4 h-4 text-sky-500 shrink-0" />
              <a href="mailto:info@aisolutions.co.uk" className="hover:text-sky-400 transition-colors">
                info@aisolutions.co.uk
              </a>
            </div>
          </div>

          {/* Col 4: Social Media Icons */}
          <div className="space-y-4">
            <h3 className="font-display font-medium text-white text-sm tracking-wide uppercase mb-4">
              Follow Us
            </h3>
            <div className="flex space-x-3">
              <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className="p-2.5 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-300 hover:text-white transition">
                <Linkedin className="w-4 h-4" />
              </a>
              <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="p-2.5 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-300 hover:text-white transition">
                <Twitter className="w-4 h-4" />
              </a>
              <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="p-2.5 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-300 hover:text-white transition">
                <Github className="w-4 h-4" />
              </a>
            </div>
          </div>

        </div>

        <div className="border-t border-slate-800 mt-10 pt-8 flex flex-col md:flex-row items-center justify-between text-xs text-slate-500">
          <div>
            Copyright &copy; 2026 AI-Solutions. All Rights Reserved.
          </div>
          <div className="mt-2 md:mt-0 flex flex-wrap items-center gap-3 md:gap-4">
            <a 
              href="/admin/login.html" 
              className="text-slate-600 hover:text-sky-400 font-mono transition text-[10px] uppercase tracking-wider"
              id="admin-login-footer-link"
            >
              [ Admin Portal Login ]
            </a>
            <div className="flex items-center space-x-2 font-mono text-[10px] text-slate-550">
              <span>Security Verified</span>
              <span>&bull;</span>
              <span>SLA Guaranteed</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

