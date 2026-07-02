import React, { useState, useEffect } from 'react';
import { 
  Layers, Lightbulb, Workflow, Activity, Shield, Cpu, Briefcase, Terminal, Server,
  ArrowRight, Sparkles, Check, Info, HelpCircle, ArrowUpRight, Zap, Target, Sliders,
  Mail, X, CheckCircle2, FileText, Database, Settings, Clock
} from 'lucide-react';
import { Service } from '../types';

interface ServicesViewProps {
  setTab: (tab: string) => void;
  setPrefill?: (subject: string, message: string) => void;
}

// Initial fallback services with pre-configured budget, delivery, and key features
const FALLBACK_SERVICES: Service[] = [
  {
    id: 'ai-consulting',
    title: 'AI Consulting & Strategy',
    desc: 'Expert strategic planning, custom business roadmaps, and helpful training workshops designed to help your team implement intelligent digital helpers safely.',
    tech: 'AI Roadmaps, Strategy Planning, Data Safety',
    iconName: 'Lightbulb',
    budget: '£800 – £2,000',
    deliveryTime: '2–3 Weeks',
    features: ['Strategic Technology Audits', 'Prompt Engineering Workshops', 'Data Safety Guidelines']
  },
  {
    id: 'business-automation',
    title: 'Business Automation Solutions',
    desc: 'Sleek administrative assistant tools and automated client registers that sort support messages and requests instantly to lower customer waiting times.',
    tech: 'Automated Workflows, Virtual Help, Process Optimization',
    iconName: 'Workflow',
    budget: '£1,500 – £3,500',
    deliveryTime: '3–5 Weeks',
    features: ['Support Queue Automation', 'Smart Email Triage Gates', 'Administrative Workflow Triggers']
  },
  {
    id: 'data-analytics',
    title: 'Data Analytics & Insights',
    desc: 'Custom online workspaces and easy-to-read charts that organize operation logs into elegant visual summaries for quick and comfortable decision-making.',
    tech: 'Custom Dashboards, Performance Reports, Operation Metrics',
    iconName: 'Activity',
    budget: '£2,000 – £5,000',
    deliveryTime: '4–6 Weeks',
    features: ['Dynamic Chart Environments', 'Spreadsheet Integration Engines', 'Operation Log Summarizers']
  },
  {
    id: 'custom-software',
    title: 'Custom Software Development',
    desc: 'Responsive web portals, secure login controls, and tailored office forms constructed with high-quality industry design standards.',
    tech: 'TypeScript, Secure Backends, React Layouts',
    iconName: 'Layers',
    budget: '£3,500 – £10,000',
    deliveryTime: '6–12 Weeks',
    features: ['Bespoke Enterprise Web Portals', 'Role-Based Permission Controls', 'Confidential Cloud Database Integration']
  }
];

export default function ServicesView({ setTab, setPrefill }: ServicesViewProps) {
  const [services, setServices] = useState<Service[]>(FALLBACK_SERVICES);
  const [loading, setLoading] = useState(true);

  // Modal active states
  const [activeQuotationService, setActiveQuotationService] = useState<Service | null>(null);
  const [activeInquiryService, setActiveInquiryService] = useState<Service | null>(null);

  // Unique IDs for active modal view
  const [generatedQuoRef, setGeneratedQuoRef] = useState<string>('');
  const [generatedInqId, setGeneratedInqId] = useState<string>('');

  // Form submission and success feedback states
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);

  // Form states
  const [quoForm, setQuoForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    companyName: '',
    country: '',
    jobTitle: '',
    companySize: '1-10',
    projectRequirements: '',
    requiredFeatures: '',
    processor: '',
    ram: '',
    storage: '',
    os: '',
    preferredCompletionDate: '',
    additionalNotes: ''
  });

  const [inqForm, setInqForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    companyName: '',
    country: '',
    jobTitle: '',
    projectRequirements: ''
  });

  useEffect(() => {
    fetch('/api/services')
      .then(res => {
        if (res.ok) return res.json();
        throw new Error('API failure');
      })
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          // Merge with FALLBACK_SERVICES details (budget, deliveryTime, features) if they are not in the database
          const merged = data.map(item => {
            const fallback = FALLBACK_SERVICES.find(fb => fb.id === item.id || fb.title.toLowerCase() === item.title.toLowerCase());
            return {
              ...fallback,
              ...item,
              budget: item.budget || fallback?.budget || '£1,000 – £5,000',
              deliveryTime: item.deliveryTime || fallback?.deliveryTime || '2–4 Weeks',
              features: item.features || fallback?.features || ['Professional Setup', '24/7 Technical Support', 'High Compliance Security']
            };
          });
          setServices(merged);
        }
        setLoading(false);
      })
      .catch(err => {
        console.debug('Using fallback pre-seeded services:', err);
        setLoading(false);
      });
  }, []);

  const getIconComponent = (name: string) => {
    switch (name) {
      case 'Lightbulb': return <Lightbulb className="w-6 h-6 text-sky-500" />;
      case 'Workflow': return <Workflow className="w-6 h-6 text-amber-500" />;
      case 'Activity': return <Activity className="w-6 h-6 text-emerald-500" />;
      case 'Layers': return <Layers className="w-6 h-6 text-teal-500" />;
      case 'Shield': return <Shield className="w-6 h-6 text-indigo-500" />;
      case 'Cpu': return <Cpu className="w-6 h-6 text-purple-500" />;
      case 'Briefcase': return <Briefcase className="w-6 h-6 text-blue-500" />;
      case 'Terminal': return <Terminal className="w-6 h-6 text-rose-500" />;
      case 'Server': return <Server className="w-6 h-6 text-violet-500" />;
      default: return <Briefcase className="w-6 h-6 text-sky-500" />;
    }
  };

  // Helper to generate formatted reference strings
  const generateReferenceString = (prefix: 'QUO' | 'INQ') => {
    const year = new Date().getFullYear();
    const randNum = Math.floor(1000 + Math.random() * 9000); // Dynamic random 4-digit serial
    return `${prefix}-${year}-${randNum}`;
  };

  const handleOpenQuotation = (svc: Service) => {
    setActiveQuotationService(svc);
    const ref = generateReferenceString('QUO');
    setGeneratedQuoRef(ref);
    setSubmitSuccess(null);
    setSubmitting(false);
    setQuoForm({
      fullName: '',
      email: '',
      phone: '',
      companyName: '',
      country: '',
      jobTitle: '',
      companySize: '1-10',
      projectRequirements: '',
      requiredFeatures: svc.features ? svc.features.join(', ') : '',
      processor: '',
      ram: '',
      storage: '',
      os: '',
      preferredCompletionDate: '',
      additionalNotes: ''
    });
  };

  const handleOpenInquiry = (svc: Service) => {
    setActiveInquiryService(svc);
    const ref = generateReferenceString('INQ');
    setGeneratedInqId(ref);
    setSubmitSuccess(null);
    setSubmitting(false);
    setInqForm({
      fullName: '',
      email: '',
      phone: '',
      companyName: '',
      country: '',
      jobTitle: '',
      projectRequirements: ''
    });
  };

  const handleQuotationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quoForm.fullName.trim() || !quoForm.email.trim()) {
      alert('Please fill out all required fields.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        fullName: quoForm.fullName,
        email: quoForm.email,
        phone: quoForm.phone,
        company: quoForm.companyName,
        country: quoForm.country,
        jobTitle: quoForm.jobTitle,
        companySize: quoForm.companySize,
        jobRequirement: quoForm.projectRequirements || 'Quotation requested for ' + activeQuotationService?.title,
        projectRequirements: quoForm.projectRequirements,
        requiredFeatures: quoForm.requiredFeatures,
        hardwareRequirements: {
          processor: quoForm.processor,
          ram: quoForm.ram,
          storage: quoForm.storage,
          os: quoForm.os
        },
        preferredCompletionDate: quoForm.preferredCompletionDate,
        additionalNotes: quoForm.additionalNotes,
        selectedService: activeQuotationService?.title,
        estimatedBudget: activeQuotationService?.budget,
        estimatedDeliveryTime: activeQuotationService?.deliveryTime,
        quotationRef: generatedQuoRef,
        isQuotation: true
      };

      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        setSubmitSuccess(`Your quotation request has been processed successfully under Reference: ${generatedQuoRef}. A confirmation email has been dispatched.`);
      } else {
        throw new Error('Server error');
      }
    } catch (err) {
      console.error(err);
      alert('Failed to submit quotation request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inqForm.fullName.trim() || !inqForm.email.trim()) {
      alert('Please fill out all required fields.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        fullName: inqForm.fullName,
        email: inqForm.email,
        phone: inqForm.phone,
        company: inqForm.companyName,
        country: inqForm.country,
        jobTitle: inqForm.jobTitle,
        jobRequirement: inqForm.projectRequirements || 'Inquiry regarding ' + activeInquiryService?.title,
        projectRequirements: inqForm.projectRequirements,
        selectedService: activeInquiryService?.title,
        estimatedBudget: activeInquiryService?.budget,
        estimatedDeliveryTime: activeInquiryService?.deliveryTime,
        inquiryId: generatedInqId,
        isQuotation: false
      };

      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        setSubmitSuccess(`Your inquiry has been submitted successfully with ID: ${generatedInqId}. A confirmation email has been dispatched.`);
      } else {
        throw new Error('Server error');
      }
    } catch (err) {
      console.error(err);
      alert('Failed to submit inquiry. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const engagementProcess = [
    {
      step: '01',
      title: 'Discovery & Consultation',
      desc: 'We start by learning about your daily operational tasks, team struggles, and custom database requirements.'
    },
    {
      step: '02',
      title: 'Strategic Blueprinting',
      desc: 'Our team designs a bespoke software flow diagram detailing recommended technology tools and data safety measures.'
    },
    {
      step: '03',
      title: 'Agile Implementation',
      desc: 'We construct your custom platform using robust TypeScript structures, beautiful React elements, and secure backend routing.'
    },
    {
      step: '04',
      title: 'Deployment & Support',
      desc: 'We deploy your secure corporate portal to local or cloud runtimes and provide helpful hand-off training.'
    }
  ];

  return (
    <div className="space-y-20 py-12 text-left font-sans animate-in fade-in duration-300">
      
      {/* SECTION 1: HERO */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 text-white rounded-3xl p-10 sm:p-14 lg:p-16 relative overflow-hidden shadow-2xl border border-slate-800/80">
          {/* Subtle decorative background gradient */}
          <div className="absolute top-0 right-0 w-[450px] h-[450px] bg-sky-500/10 rounded-full blur-3xl -mr-32 -mt-32 animate-pulse pointer-events-none"></div>
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl -ml-20 -mb-20 pointer-events-none"></div>
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff03_1px,transparent_1px),linear-gradient(to_bottom,#ffffff03_1px,transparent_1px)] bg-[size:3rem_3rem] pointer-events-none"></div>

          <div className="relative z-10 max-w-3xl space-y-6">
            <div className="inline-flex items-center space-x-2 bg-gradient-to-r from-sky-500/15 to-indigo-500/15 text-sky-400 font-mono text-[10px] uppercase font-bold tracking-widest py-1.5 px-4 rounded-full border border-sky-500/20">
              <Sparkles className="w-3.5 h-3.5 animate-pulse" />
              <span>AI-driven Enterprise solutions</span>
            </div>
            
            <h1 className="font-display font-black text-4xl sm:text-5xl lg:text-6xl text-white tracking-tight leading-tight">
              Streamline Operations <br className="hidden sm:inline" />
              <span className="bg-gradient-to-r from-sky-400 via-indigo-300 to-teal-300 bg-clip-text text-transparent">
                With Expert Software Engineering
              </span>
            </h1>

            <p className="text-slate-300 text-xs sm:text-sm md:text-base leading-relaxed max-w-2xl font-sans font-medium">
              We engineer custom digital portals, automated workflow triggers, and intelligent analytics environments built with modern security standards to increase Sunderland business productivity.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <button
                onClick={() => {
                  const el = document.getElementById('services-grid');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }}
                className="px-6 py-3.5 bg-gradient-to-r from-sky-500 to-indigo-500 hover:from-sky-400 hover:to-indigo-400 text-white font-bold text-xs rounded-xl shadow-lg shadow-sky-500/25 transition-transform duration-300 hover:-translate-y-0.5 text-center cursor-pointer"
              >
                Browse Portfolios & Services
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: DYNAMIC SERVICES CATALOG */}
      <section id="services-grid" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <div className="inline-block px-3 py-1 bg-sky-50 text-sky-700 font-mono text-[10px] uppercase font-bold tracking-wider rounded-full border border-sky-100">
            Primary Portfolios
          </div>
          <h2 className="font-display font-bold text-3xl text-slate-900 tracking-tight">
            Our Core Corporate Offerings
          </h2>
          <p className="text-slate-500 text-xs sm:text-sm font-sans">
            Tailored digital transformation services that replace repetitive administrative tasks with high-performance automated software.
          </p>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-4">
            <div className="w-10 h-10 border-4 border-sky-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-slate-400 font-mono text-xs">Syncing real-time corporate service data...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {services.map((svc) => (
              <div 
                key={svc.id} 
                className="bg-white border border-slate-200/80 hover:border-sky-500/30 hover:shadow-xl rounded-3xl p-8 flex flex-col justify-between space-y-6 transition duration-300 relative group"
              >
                <div className="space-y-5">
                  {/* Icon & Title */}
                  <div className="flex items-start justify-between">
                    <div className="p-3.5 bg-slate-50 border border-slate-100 rounded-2xl group-hover:scale-105 transition-transform duration-200">
                      {getIconComponent(svc.iconName)}
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] font-mono uppercase text-slate-400 block tracking-wider">Estimated Budget</span>
                      <span className="text-sm font-bold text-slate-900 font-sans">{svc.budget || '£800 - £2,000'}</span>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-slate-900 font-sans font-bold text-xl tracking-tight group-hover:text-sky-600 transition-colors">
                      {svc.title}
                    </h3>
                    <p className="text-slate-650 text-xs sm:text-sm leading-relaxed mt-2 font-sans">
                      {svc.desc}
                    </p>
                  </div>

                  {/* Key Features */}
                  {svc.features && svc.features.length > 0 && (
                    <div className="space-y-2 pt-2">
                      <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest block">Key Features</span>
                      <ul className="grid grid-cols-1 gap-1.5">
                        {svc.features.map((feat, idx) => (
                          <li key={idx} className="flex items-center space-x-2 text-xs text-slate-700">
                            <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Delivery Time & Tech */}
                  <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-100 text-xs">
                    <div>
                      <span className="text-[9px] uppercase font-mono text-slate-400 block tracking-wider">Delivery Time</span>
                      <span className="font-semibold text-slate-800 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-slate-450" />
                        {svc.deliveryTime || '2-3 Weeks'}
                      </span>
                    </div>
                    <div>
                      <span className="text-[9px] uppercase font-mono text-slate-400 block tracking-wider">Tech Stack</span>
                      <span className="font-semibold font-mono text-indigo-600 tracking-tight block truncate" title={svc.tech}>{svc.tech}</span>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="pt-4 border-t border-slate-100 flex items-center gap-3">
                  <button
                    onClick={() => handleOpenQuotation(svc)}
                    className="flex-1 px-4 py-2.5 bg-gradient-to-r from-sky-500 to-sky-600 hover:from-sky-450 hover:to-sky-550 text-white font-bold text-xs rounded-xl shadow-md transition transform hover:-translate-y-0.5 cursor-pointer text-center"
                  >
                    Get Quotation
                  </button>
                  <button
                    onClick={() => handleOpenInquiry(svc)}
                    className="flex-1 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl transition transform hover:-translate-y-0.5 cursor-pointer text-center"
                  >
                    Inquire Now
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* SECTION 3: ENGAGEMENT FRAMEWORK */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center max-w-xl mx-auto space-y-3">
          <div className="inline-block px-3 py-1 bg-sky-50 text-sky-700 font-mono text-[10px] uppercase font-bold tracking-wider rounded-full border border-sky-100">
            Systematic Delivery
          </div>
          <h2 className="font-display font-bold text-3xl text-slate-900 tracking-tight">
            Our Implementation Process
          </h2>
          <p className="text-slate-550 text-xs sm:text-sm font-sans">
            How we translate corporate requirements into production-ready software systems with robust local support.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-5xl mx-auto">
          {engagementProcess.map((step) => (
            <div 
              key={step.step}
              className="bg-white border border-slate-200/60 rounded-2xl p-6 relative flex flex-col justify-between hover:shadow-md transition duration-200 text-left"
            >
              <div className="space-y-4">
                <span className="text-4xl font-display font-extrabold text-slate-100 absolute top-4 right-4 leading-none">
                  {step.step}
                </span>
                <h3 className="font-sans font-bold text-sm text-slate-900 relative z-10 pt-2">
                  {step.title}
                </h3>
                <p className="text-slate-500 text-xs leading-relaxed font-sans relative z-10">
                  {step.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 4: SAFETY & RELIABILITY FOOTER PORTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-br from-slate-900 to-indigo-950 text-white rounded-3xl p-8 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-8 border border-indigo-950">
          <div className="space-y-4 max-w-2xl text-left">
            <h3 className="text-white font-display font-bold text-xl sm:text-2xl tracking-tight flex items-center space-x-2">
              <Shield className="w-5 h-5 text-emerald-400 shrink-0" />
              <span>Reliable Data Policies & High Compliance</span>
            </h3>
            <p className="text-slate-300 text-xs sm:text-sm leading-relaxed font-sans">
              All of our dynamic custom platforms are engineered with strict encryption layers, local database options for confidential business records, and restricted role-based permission profiles to ensure absolute data stability.
            </p>
          </div>
          <button
            onClick={() => setTab('contact')}
            className="px-6 py-3 bg-white hover:bg-slate-100 text-slate-950 font-bold text-xs rounded-xl shadow-lg transition duration-150 shrink-0 cursor-pointer"
          >
            Request Enterprise Auditing
          </button>
        </div>
      </section>

      {/* ================= MODAL: GET QUOTATION ================= */}
      {activeQuotationService && (
        <div className="fixed inset-0 bg-slate-950/75 flex items-center justify-center p-4 z-50 overflow-y-auto backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl w-full max-w-3xl shadow-2xl overflow-hidden border border-slate-100 my-8">
            {/* Header portion */}
            <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950 text-white p-6 relative flex justify-between items-center border-b border-slate-800">
              <div className="space-y-1">
                <span className="text-[10px] font-mono text-sky-400 uppercase tracking-wider block font-bold">
                  Reference: {generatedQuoRef}
                </span>
                <h3 className="text-lg font-bold font-sans">
                  Get Quotation: {activeQuotationService.title}
                </h3>
                <p className="text-xs text-slate-300">
                  Pre-assigned Cost: <strong className="text-white">{activeQuotationService.budget}</strong> &bull; Estimated Delivery: <strong className="text-white">{activeQuotationService.deliveryTime}</strong>
                </p>
              </div>
              <button 
                onClick={() => setActiveQuotationService(null)}
                className="p-1.5 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 transition cursor-pointer self-start"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {submitSuccess ? (
              <div className="p-12 text-center space-y-6">
                <div className="w-16 h-16 bg-emerald-50 text-emerald-500 rounded-full flex items-center justify-center mx-auto border border-emerald-100">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <div className="space-y-2 max-w-md mx-auto">
                  <h4 className="font-bold text-lg text-slate-900 font-sans">Request Completed</h4>
                  <p className="text-xs text-slate-600 leading-relaxed font-sans">
                    {submitSuccess}
                  </p>
                </div>
                <button
                  onClick={() => setActiveQuotationService(null)}
                  className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-semibold text-xs transition cursor-pointer"
                >
                  Return to Portfolios
                </button>
              </div>
            ) : (
              <form onSubmit={handleQuotationSubmit} className="max-h-[70vh] overflow-y-auto p-6 space-y-6">
                
                {/* Section 1: Contact details */}
                <div className="space-y-3">
                  <h4 className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                    <UserIcon className="w-4 h-4 text-sky-500" />
                    <span>1. Client Information</span>
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-sans">
                    <div className="space-y-1">
                      <label className="block font-medium text-slate-700">Full Name <span className="text-rose-500">*</span></label>
                      <input
                        type="text"
                        required
                        value={quoForm.fullName}
                        onChange={e => setQuoForm({...quoForm, fullName: e.target.value})}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-sky-500"
                        placeholder="John Doe"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block font-medium text-slate-700">Email Address <span className="text-rose-500">*</span></label>
                      <input
                        type="email"
                        required
                        value={quoForm.email}
                        onChange={e => setQuoForm({...quoForm, email: e.target.value})}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-sky-500"
                        placeholder="john@enterprise.com"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block font-medium text-slate-700">Phone Number</label>
                      <input
                        type="text"
                        value={quoForm.phone}
                        onChange={e => setQuoForm({...quoForm, phone: e.target.value})}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-sky-500"
                        placeholder="+44 7123 456789"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block font-medium text-slate-700">Company Name</label>
                      <input
                        type="text"
                        value={quoForm.companyName}
                        onChange={e => setQuoForm({...quoForm, companyName: e.target.value})}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-sky-500"
                        placeholder="Enterprise Ltd"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block font-medium text-slate-700">Country</label>
                      <input
                        type="text"
                        value={quoForm.country}
                        onChange={e => setQuoForm({...quoForm, country: e.target.value})}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-sky-500"
                        placeholder="United Kingdom"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block font-medium text-slate-700">Job Title</label>
                      <input
                        type="text"
                        value={quoForm.jobTitle}
                        onChange={e => setQuoForm({...quoForm, jobTitle: e.target.value})}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-sky-500"
                        placeholder="Chief Systems Officer"
                      />
                    </div>
                    <div className="space-y-1 sm:col-span-2">
                      <label className="block font-medium text-slate-700">Company Size</label>
                      <select
                        value={quoForm.companySize}
                        onChange={e => setQuoForm({...quoForm, companySize: e.target.value})}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-sky-500"
                      >
                        <option value="1-10">Startup / Small (1-10 Employees)</option>
                        <option value="11-50">Mid-Market (11-50 Employees)</option>
                        <option value="51-200">Medium Corporate (51-200 Employees)</option>
                        <option value="200+">Global Enterprise (200+ Employees)</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Section 2: Requirements */}
                <div className="space-y-3">
                  <h4 className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-sky-500" />
                    <span>2. Specifications & Requirements</span>
                  </h4>
                  <div className="space-y-3 text-xs font-sans">
                    <div className="space-y-1">
                      <label className="block font-medium text-slate-700">Project Requirements <span className="text-rose-500">*</span></label>
                      <textarea
                        required
                        rows={3}
                        value={quoForm.projectRequirements}
                        onChange={e => setQuoForm({...quoForm, projectRequirements: e.target.value})}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-sky-500"
                        placeholder="Detail your corporate systems targets, daily struggles, or expected integration flows..."
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block font-medium text-slate-700">Required Features</label>
                      <input
                        type="text"
                        value={quoForm.requiredFeatures}
                        onChange={e => setQuoForm({...quoForm, requiredFeatures: e.target.value})}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-sky-500"
                        placeholder="e.g. Automated Email Alerts, Secure Admin Dashboards"
                      />
                    </div>
                  </div>
                </div>

                {/* Section 3: Hardware specs */}
                <div className="space-y-3 bg-slate-50/50 p-4 border border-slate-100 rounded-2xl">
                  <h4 className="text-xs font-mono font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                    <Database className="w-4 h-4 text-indigo-500" />
                    <span>3. Client Hardware Setup Target</span>
                  </h4>
                  <div className="grid grid-cols-2 gap-4 text-xs font-sans">
                    <div className="space-y-1">
                      <label className="block font-medium text-slate-700">Processor Requirements</label>
                      <input
                        type="text"
                        value={quoForm.processor}
                        onChange={e => setQuoForm({...quoForm, processor: e.target.value})}
                        className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:border-sky-500"
                        placeholder="Intel Xeon / AMD EPYC"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block font-medium text-slate-700">RAM Target</label>
                      <input
                        type="text"
                        value={quoForm.ram}
                        onChange={e => setQuoForm({...quoForm, ram: e.target.value})}
                        className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:border-sky-500"
                        placeholder="e.g. 16 GB, 64 GB"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block font-medium text-slate-700">Storage Target</label>
                      <input
                        type="text"
                        value={quoForm.storage}
                        onChange={e => setQuoForm({...quoForm, storage: e.target.value})}
                        className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:border-sky-500"
                        placeholder="e.g. 1TB SSD"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block font-medium text-slate-700">Operating System</label>
                      <input
                        type="text"
                        value={quoForm.os}
                        onChange={e => setQuoForm({...quoForm, os: e.target.value})}
                        className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:border-sky-500"
                        placeholder="Ubuntu Server / Windows Server"
                      />
                    </div>
                  </div>
                </div>

                {/* Section 4: Extra info */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-sans pt-2">
                  <div className="space-y-1">
                    <label className="block font-medium text-slate-700">Preferred Completion Date</label>
                    <input
                      type="date"
                      value={quoForm.preferredCompletionDate}
                      onChange={e => setQuoForm({...quoForm, preferredCompletionDate: e.target.value})}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-sky-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block font-medium text-slate-700">Additional Notes</label>
                    <input
                      type="text"
                      value={quoForm.additionalNotes}
                      onChange={e => setQuoForm({...quoForm, additionalNotes: e.target.value})}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-sky-500"
                      placeholder="Special timelines or cloud runtime considerations..."
                    />
                  </div>
                </div>

                {/* Actions */}
                <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveQuotationService(null)}
                    className="px-5 py-2.5 border border-slate-250 hover:bg-slate-50 text-slate-600 font-semibold text-xs rounded-xl cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-6 py-2.5 bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition disabled:opacity-70 cursor-pointer"
                  >
                    {submitting ? (
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                    ) : (
                      <>
                        <Zap className="w-3.5 h-3.5" />
                        <span>Request Quotation</span>
                      </>
                    )}
                  </button>
                </div>

              </form>
            )}

          </div>
        </div>
      )}

      {/* ================= MODAL: INQUIRE NOW ================= */}
      {activeInquiryService && (
        <div className="fixed inset-0 bg-slate-950/75 flex items-center justify-center p-4 z-50 overflow-y-auto backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl w-full max-w-2xl shadow-2xl overflow-hidden border border-slate-100 my-8">
            
            <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950 text-white p-6 relative flex justify-between items-center border-b border-slate-800">
              <div className="space-y-1">
                <span className="text-[10px] font-mono text-amber-400 uppercase tracking-wider block font-bold">
                  Inquiry ID: {generatedInqId}
                </span>
                <h3 className="text-lg font-bold font-sans">
                  Inquire Now: {activeInquiryService.title}
                </h3>
                <p className="text-xs text-slate-300">
                  Pre-assigned Cost: <strong className="text-white">{activeInquiryService.budget}</strong> &bull; Delivery: <strong className="text-white">{activeInquiryService.deliveryTime}</strong>
                </p>
              </div>
              <button 
                onClick={() => setActiveInquiryService(null)}
                className="p-1.5 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 transition cursor-pointer self-start"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {submitSuccess ? (
              <div className="p-12 text-center space-y-6">
                <div className="w-16 h-16 bg-emerald-50 text-emerald-500 rounded-full flex items-center justify-center mx-auto border border-emerald-100">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <div className="space-y-2 max-w-md mx-auto">
                  <h4 className="font-bold text-lg text-slate-900 font-sans">Inquiry Received</h4>
                  <p className="text-xs text-slate-600 leading-relaxed font-sans">
                    {submitSuccess}
                  </p>
                </div>
                <button
                  onClick={() => setActiveInquiryService(null)}
                  className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-semibold text-xs transition cursor-pointer"
                >
                  Return to Portfolios
                </button>
              </div>
            ) : (
              <form onSubmit={handleInquirySubmit} className="p-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-sans">
                  <div className="space-y-1">
                    <label className="block font-medium text-slate-700">Full Name <span className="text-rose-500">*</span></label>
                    <input
                      type="text"
                      required
                      value={inqForm.fullName}
                      onChange={e => setInqForm({...inqForm, fullName: e.target.value})}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-sky-500"
                      placeholder="John Doe"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block font-medium text-slate-700">Email Address <span className="text-rose-500">*</span></label>
                    <input
                      type="email"
                      required
                      value={inqForm.email}
                      onChange={e => setInqForm({...inqForm, email: e.target.value})}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-sky-500"
                      placeholder="john@enterprise.com"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block font-medium text-slate-700">Phone Number</label>
                    <input
                      type="text"
                      value={inqForm.phone}
                      onChange={e => setInqForm({...inqForm, phone: e.target.value})}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-sky-500"
                      placeholder="+44 7123 456789"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block font-medium text-slate-700">Company Name</label>
                    <input
                      type="text"
                      value={inqForm.companyName}
                      onChange={e => setInqForm({...inqForm, companyName: e.target.value})}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-sky-500"
                      placeholder="Enterprise Ltd"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block font-medium text-slate-700">Country</label>
                    <input
                      type="text"
                      value={inqForm.country}
                      onChange={e => setInqForm({...inqForm, country: e.target.value})}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-sky-500"
                      placeholder="United Kingdom"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block font-medium text-slate-700">Job Title</label>
                    <input
                      type="text"
                      value={inqForm.jobTitle}
                      onChange={e => setInqForm({...inqForm, jobTitle: e.target.value})}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-sky-500"
                      placeholder="Systems Manager"
                    />
                  </div>
                  <div className="space-y-1 sm:col-span-2">
                    <label className="block font-medium text-slate-700">Project Requirements <span className="text-rose-500">*</span></label>
                    <textarea
                      required
                      rows={4}
                      value={inqForm.projectRequirements}
                      onChange={e => setInqForm({...inqForm, projectRequirements: e.target.value})}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-sky-500"
                      placeholder="Briefly state your operational challenges, database issues, or custom software targets..."
                    />
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveInquiryService(null)}
                    className="px-5 py-2.5 border border-slate-250 hover:bg-slate-50 text-slate-600 font-semibold text-xs rounded-xl cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition disabled:opacity-70 cursor-pointer"
                  >
                    {submitting ? (
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                    ) : (
                      <>
                        <Mail className="w-3.5 h-3.5 text-sky-400" />
                        <span>Submit Inquiry</span>
                      </>
                    )}
                  </button>
                </div>

              </form>
            )}

          </div>
        </div>
      )}

    </div>
  );
}

// Inline minimalist UserIcon to avoid import mismatches
function UserIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}
