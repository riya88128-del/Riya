import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { 
  ArrowRight, 
  Terminal, 
  Server, 
  Cpu, 
  Database, 
  Briefcase, 
  ShieldCheck, 
  Workflow, 
  Activity, 
  Lightbulb, 
  Clock, 
  Layers, 
  Mail, 
  CheckCircle2, 
  MessageSquare, 
  ChevronDown, 
  Star 
} from 'lucide-react';
import { Blog, EventItem, DashboardStats } from '../types';

interface HomeViewProps {
  setTab: (tab: string) => void;
}

export default function HomeView({ setTab }: HomeViewProps) {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [dbStats, setDbStats] = useState<Partial<DashboardStats>>({
    totalBlogs: 10,
    totalEvents: 6,
    totalInquiries: 2,
    totalMessages: 15
  });

  // Newsletter state
  const [email, setEmail] = useState('');
  const [submittedEmail, setSubmittedEmail] = useState(false);
  const [emailError, setEmailError] = useState('');

  // FAQ interactive state
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const [dynamicServices, setDynamicServices] = useState<any[]>([]);

  useEffect(() => {
    // Collect Blogs and Events
    fetch('/api/blogs')
      .then(res => res.json())
      .then(data => setBlogs(data.slice(0, 3)))
      .catch(err => console.debug('Offline mock buffer blogs', err));

    fetch('/api/events')
      .then(res => res.json())
      .then(data => setEvents(data.slice(0, 3)))
      .catch(err => console.debug('Offline mock buffer events', err));

    fetch('/api/services')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          setDynamicServices(data);
        }
      })
      .catch(err => console.debug('Offline mock buffer services', err));

    // Try to catch updated system telemetry
    const token = localStorage.getItem('admin_token');
    if (token) {
      fetch('/api/stats', {
        headers: { 'Authorization': `Bearer ${token}` }
      })
        .then(res => res.json())
        .then(data => setDbStats(data))
        .catch(err => console.debug('Stats load skipped', err));
    }
  }, []);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      setEmailError('Please enter a valid business email address.');
      return;
    }
    setEmailError('');
    setSubmittedEmail(true);
    setTimeout(() => {
      setEmail('');
      setSubmittedEmail(false);
    }, 4500);
  };

  const services = [
    {
      title: 'AI Consulting',
      id: 'ai-consulting',
      icon: <Lightbulb className="w-5 h-5 text-sky-500" />,
      desc: 'Expert strategic planning, custom business roadmaps, and helpful training workshops designed to help your team implement intelligent digital helpers safely.',
      tech: 'AI Roadmaps, Strategy Planning, Data Safety'
    },
    {
      title: 'Business Automation',
      id: 'business-automation',
      icon: <Workflow className="w-5 h-5 text-amber-500" />,
      desc: 'Sleek administrative assistant tools and automated client registers that sort support messages and requests instantly to lower customer waiting times.',
      tech: 'Automated Workflows, Virtual Help, Process Optimization'
    },
    {
      title: 'Data Analytics',
      id: 'data-analytics',
      icon: <Activity className="w-5 h-5 text-emerald-500" />,
      desc: 'Custom online workspaces and easy-to-read charts that organize operation logs into elegant visual summaries for quick and comfortable decision-making.',
      tech: 'Custom Dashboards, Performance Reports, Operation Metrics'
    },
    {
      title: 'Custom Software Development',
      id: 'custom-software',
      icon: <Layers className="w-5 h-5 text-teal-500" />,
      desc: 'Responsive web portals, secure login controls, and tailored office forms constructed with high-quality industry design standards.',
      tech: 'TypeScript, Secure Backends, React Layouts'
    }
  ];

  const getServiceIcon = (name: string) => {
    switch (name) {
      case 'Lightbulb': return <Lightbulb className="w-5 h-5 text-sky-500" />;
      case 'Workflow': return <Workflow className="w-5 h-5 text-amber-500" />;
      case 'Activity': return <Activity className="w-5 h-5 text-emerald-500" />;
      case 'Layers': return <Layers className="w-5 h-5 text-teal-500" />;
      case 'ShieldCheck':
      case 'Shield': return <ShieldCheck className="w-5 h-5 text-indigo-500" />;
      case 'Cpu': return <Cpu className="w-5 h-5 text-purple-500" />;
      case 'Briefcase': return <Briefcase className="w-5 h-5 text-blue-500" />;
      case 'Terminal': return <Terminal className="w-5 h-5 text-rose-500" />;
      case 'Server': return <Server className="w-5 h-5 text-violet-500" />;
      default: return <Briefcase className="w-5 h-5 text-sky-500" />;
    }
  };

  const displayedServices = dynamicServices.length > 0 
    ? dynamicServices.map(s => ({
        id: s.id,
        title: s.title,
        desc: s.desc,
        tech: s.tech,
        icon: getServiceIcon(s.iconName || 'Briefcase')
      }))
    : services;

  const benefits = [
    {
      title: "Reliable Performance",
      desc: "Our software applications process office records smoothly, ensuring responsive speeds for everyday customer interactions.",
      icon: <Clock className="w-5 h-5 text-sky-550" />
    },
    {
      title: "Secure Verification",
      desc: "All active sessions are verified with standard encryption, preventing unauthorized access and securing user entries.",
      icon: <ShieldCheck className="w-5 h-5 text-emerald-555" />
    },
    {
      title: "Local Database Safety",
      desc: "Deploy files and records securely in local cloud containers matching international information safety rules.",
      icon: <Server className="w-5 h-5 text-indigo-555" />
    },
    {
      title: "Professional Standards",
      desc: "Our production guidelines align with professional software practices, guaranteeing premium results for your organization.",
      icon: <Briefcase className="w-5 h-5 text-amber-555" />
    }
  ];

  const faqs = [
    {
      q: 'How does AI-Solutions secure our commercial data?',
      a: 'We prioritize customer privacy. All personal databases and files are stored in highly secure cloud architectures with restricted access controls, preventing any leaks or training exposure on public networks.'
    },
    {
      q: 'What is the main service focus of AI-Solutions?',
      a: 'We specialize in AI Consulting, Business Automation, Data Analytics, and Custom Software Development, providing tailored, easy-to-use platforms to boost corporate productivity.'
    },
    {
      q: 'Can we automate our customer messaging systems?',
      a: 'Yes, our custom virtual chat assistants handle routine customer queries instantly, seamlessly handing off complicated cases to your human operators with complete logs.'
    },
    {
      q: 'Where is AI-Solutions located and how can we meet?',
      a: 'Our primary design office is located at the Innovation Centre in Sunderland, UK. You can contact us through the online form or schedule an in-person meeting.'
    },
    {
      q: 'Do you offer custom staff training for the new systems?',
      a: 'Yes, every software deployment is accompanied by step-by-step user manuals, recorded video walkthroughs, and hands-on staff workshops to ensure easy adoption.'
    }
  ];

  const previewGalleryImages = [
    {
      id: 'gal_1',
      title: 'Sleek Sunderland Office Base',
      category: 'Headquarters',
      img: 'https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&q=80&w=600'
    },
    {
      id: 'gal_2',
      title: 'AI Consulting Workshop',
      category: 'Consulting',
      img: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&q=80&w=600'
    },
    {
      id: 'gal_3',
      title: 'Strategic Client Operations',
      category: 'Meeting',
      img: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&q=80&w=600'
    },
    {
      id: 'gal_4',
      title: 'Business Automation Desk',
      category: 'Workspace',
      img: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&q=80&w=600'
    },
    {
      id: 'gal_5',
      title: 'Modern Workspace Lounge',
      category: 'Office Environment',
      img: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=600'
    },
    {
      id: 'gal_6',
      title: 'Corporate Presentation Hall',
      category: 'Events',
      img: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=600'
    }
  ];

  const testimonials = [
    {
      quote: "AI-Solutions has completely transformed our business operations. Creative assistants and simple automated customer registers cut response times by forty percent while keeping data secure.",
      author: "Dr. Evelyn Carter",
      role: "Managing Director, Sunderland Systems",
      img: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=200"
    },
    {
      quote: "The virtual help desk is superb. Clients receive rapid, accurate assistance from our light chatbot assistant, while files are safely recorded in our local database directories.",
      author: "Marcus Vance",
      role: "Director of Operations, Infotech Partners",
      img: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200"
    },
    {
      quote: "Excellent commitment to our custom software requirements. The layout is beautiful, the security is absolute, and operations remain stable under heavy customer queries.",
      author: "Sarah Jenkins",
      role: "Executive Officer, Himalayan Exports",
      img: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200"
    }
  ];

  return (
    <div className="space-y-24 pb-20 overflow-hidden">
      
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 text-white pt-24 pb-20 md:pt-32 md:pb-28">
        {/* Advanced ambient mesh lighting and grid lines */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff03_1px,transparent_1px),linear-gradient(to_bottom,#ffffff03_1px,transparent_1px)] bg-[size:4rem_4rem] pointer-events-none"></div>
        <div className="absolute top-1/4 -left-32 w-[500px] h-[500px] bg-sky-500/10 rounded-full blur-[120px] pointer-events-none animate-pulse"></div>
        <div className="absolute bottom-1/4 -right-32 w-[500px] h-[500px] bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none animate-pulse"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-12 items-center">
            
            <motion.div 
              className="md:col-span-7 space-y-6 text-left" 
              id="hero-content"
              initial={{ opacity: 0, x: -40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            >
              {/* Badge */}
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1, duration: 0.4 }}
                className="inline-flex items-center space-x-2 bg-gradient-to-r from-sky-500/10 to-indigo-500/10 border border-sky-500/20 px-3.5 py-1.5 rounded-full text-xs text-sky-400 font-mono tracking-wide uppercase"
              >
                <Terminal className="w-3.5 h-3.5 text-sky-400" />
                <span>AI-Solutions Private Limited • Sunderland, United Kingdom</span>
              </motion.div>

              <h1 className="font-display font-black text-4xl sm:text-5xl lg:text-6xl tracking-tight leading-tight">
                Empowering Businesses with <br />
                <span className="bg-gradient-to-r from-sky-400 via-indigo-300 to-teal-300 bg-clip-text text-transparent">
                  Custom AI Solutions
                </span>
              </h1>

              {/* Mobile-only responsive photograph near the heading */}
              <div className="block md:hidden my-6">
                <div className="relative mx-auto w-full max-w-sm aspect-square rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl overflow-hidden">
                  <img
                    src="https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&q=80&w=800"
                    alt="AI technology meeting and business automation collaboration"
                    className="w-full h-full object-cover rounded-2xl"
                    referrerPolicy="no-referrer"
                  />
                </div>
              </div>

              <p className="text-base sm:text-lg text-slate-300 max-w-xl font-sans leading-relaxed">
                We build easy-to-use business automation tools, custom data analytics dashboards, and professional custom software tailored for organizations in Sunderland, United Kingdom and globally. Optimize your daily productivity with our reliable expertise.
              </p>

              <div className="flex flex-wrap gap-4 pt-2">
                <button
                  onClick={() => {
                    const el = document.getElementById('company-services');
                    el?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="px-6 py-3.5 bg-sky-600 hover:bg-sky-500 text-white rounded-xl font-semibold text-xs flex items-center space-x-2 transition shadow-lg shadow-sky-600/20 transform hover:-translate-y-0.5 cursor-pointer"
                  id="btn-hero-explore"
                >
                  <span>Learn More</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setTab('contact')}
                  className="px-6 py-3.5 bg-slate-800/80 hover:bg-slate-700 border border-slate-700 text-slate-200 hover:text-white rounded-xl font-semibold text-xs transition transform hover:-translate-y-0.5 cursor-pointer"
                  id="btn-hero-contact"
                >
                  Contact Us
                </button>
              </div>
            </motion.div>

            {/* Hero Professional Image Block (Desktop/Tablet-only) */}
            <motion.div 
              className="hidden md:block md:col-span-5 relative group" 
              id="hero-image-pane"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              <div className="absolute -inset-0.5 bg-gradient-to-r from-sky-500 to-indigo-500 rounded-2xl blur-xl opacity-20 group-hover:opacity-30 transition pointer-events-none"></div>
              <motion.div 
                animate={{ y: [0, -8, 0] }}
                transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }}
                className="relative mx-auto w-full max-w-sm aspect-square rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl overflow-hidden"
              >
                <img
                  src="https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&q=80&w=800"
                  alt="Business technology professionals analyzing software and data strategy"
                  className="w-full h-full object-cover rounded-2xl transform group-hover:scale-105 transition-transform duration-500"
                  referrerPolicy="no-referrer"
                />
              </motion.div>
            </motion.div>

          </div>

        </div>
      </section>

      {/* 2. Statistics Bar */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-20 relative z-30" id="statistics-section">
        <div className="glass-panel rounded-3xl shadow-2xl shadow-slate-900/10 p-8 md:p-10 border border-white/80 transition-all duration-300 hover:shadow-sky-500/5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 divide-y lg:divide-y-0 lg:divide-x divide-slate-200/60">
            
            <div className="text-center pt-4 lg:pt-0 flex flex-col justify-center">
              <div className="text-5xl font-display font-black bg-gradient-to-br from-slate-900 to-slate-700 bg-clip-text text-transparent">
                150+
              </div>
              <div className="text-[10px] font-mono tracking-widest uppercase font-bold text-slate-400 mt-2">
                Projects Completed
              </div>
            </div>

            <div className="text-center pt-4 lg:pt-0 flex flex-col justify-center">
              <div className="text-5xl font-display font-black bg-gradient-to-r from-sky-600 to-indigo-600 bg-clip-text text-transparent">
                99.2%
              </div>
              <div className="text-[10px] font-mono tracking-widest uppercase font-bold text-slate-400 mt-2">
                Client Satisfaction
              </div>
            </div>

            <div className="text-center pt-4 lg:pt-0 flex flex-col justify-center">
              <div className="text-5xl font-display font-black bg-gradient-to-br from-slate-900 to-slate-700 bg-clip-text text-transparent">
                15+
              </div>
              <div className="text-[10px] font-mono tracking-widest uppercase font-bold text-slate-400 mt-2">
                AI Consultants
              </div>
            </div>

            <div className="text-center pt-4 lg:pt-0 flex flex-col justify-center">
              <div className="text-5xl font-display font-black bg-gradient-to-r from-indigo-600 to-sky-600 bg-clip-text text-transparent">
                5+
              </div>
              <div className="text-[10px] font-mono tracking-widest uppercase font-bold text-slate-400 mt-2">
                Years of Excellence
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 3. Corporate Introduction */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-left" id="corporate-intro">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          <div className="lg:col-span-12 xl:col-span-5 rounded-2xl overflow-hidden shadow-md border border-slate-200">
            <img
              src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&q=80&w=1000"
              alt="Systems Team Work"
              className="w-full h-80 object-cover hover:scale-103 transition-transform duration-300"
            />
          </div>

          <div className="lg:col-span-12 xl:col-span-7 space-y-5">
            <div className="text-xs text-indigo-600 font-mono tracking-wider uppercase font-bold">
              Corporate Introduction
            </div>
            <h2 className="font-display font-bold text-3xl text-slate-900 tracking-tight leading-snug">
              Delivering Reliable Technology Support to Growing Businesses
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed font-sans">
              Founded with the mission to assist companies in Sunderland and globally, AI-Solutions provides professional technology consultations, custom business automation, and highly secure information systems. Our team focuses on safe implementations, custom digital dashboards, and responsive, ready-to-use software products that support your everyday office workflow.
            </p>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="flex items-start space-x-3">
                <div className="p-2 bg-emerald-50 rounded-xl text-emerald-600 border border-emerald-100">
                  <Database className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-display font-semibold text-xs text-slate-800">Secure Data Safes</h4>
                  <p className="text-[11px] text-slate-500">Durable information records stored with reliable privacy protection schemes.</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="p-2 bg-sky-50 rounded-xl text-sky-600 border border-sky-100">
                  <Server className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-display font-semibold text-xs text-slate-800">Helpful Assistant Chatbots</h4>
                  <p className="text-[11px] text-slate-500">Intelligent virtual answers that guide customers to relevant contacts.</p>
                </div>
              </div>
            </div>

            <div className="pt-2">
              <button
                onClick={() => setTab('about')}
                className="inline-flex items-center space-x-1 text-xs font-bold text-sky-600 hover:text-sky-700 hover:underline transition"
              >
                <span>Review Core Story & Team Timeline</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

        </div>
      </section>      {/* 4. Featured Services Section */}
      <section className="bg-slate-50 border-y border-slate-200/50 py-20" id="company-services">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-left space-y-12">
          
          <div className="max-w-2xl">
            <div className="text-xs text-sky-600 font-mono tracking-wider uppercase font-bold">
              Featured Services
            </div>
            <h2 className="font-display font-bold text-3xl text-slate-900 tracking-tight leading-snug mt-1">
              Tailored AI & Software Solutions
            </h2>
            <p className="text-xs text-slate-500 mt-1 max-w-lg font-sans">
              We provide secure, reliable, and user-friendly digital tools to optimize your business operations and team efficiency.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {displayedServices.map((svc) => (
              <div 
                key={svc.id} 
                className="group bg-white border border-slate-200/80 hover:border-sky-500/35 hover:shadow-xl hover:shadow-sky-500/5 rounded-3xl p-6 sm:p-7 flex flex-col justify-between space-y-6 transition-all duration-300 transform hover:-translate-y-1"
              >
                <div className="space-y-4">
                  <div className="p-3 bg-gradient-to-br from-slate-50 to-slate-100 inline-block rounded-2xl border border-slate-200/60 transition-transform duration-300 group-hover:scale-105">
                    {svc.icon}
                  </div>
                  <h3 className="font-display font-bold text-base text-slate-900 tracking-tight group-hover:text-sky-600 transition-colors">
                    {svc.title}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed font-sans">
                    {svc.desc}
                  </p>
                </div>

                <div className="pt-5 border-t border-slate-100 space-y-3">
                  <div className="text-[10px] text-slate-400 font-mono flex items-center space-x-1.5">
                    <span className="font-bold text-indigo-500 uppercase tracking-wider">Scope:</span>
                    <span className="text-slate-600">{svc.tech}</span>
                  </div>
                  <button 
                    onClick={() => {
                      setTab('services');
                    }}
                    className="inline-flex items-center space-x-1.5 text-[10px] font-bold text-sky-600 hover:text-indigo-600 uppercase tracking-widest cursor-pointer mt-1"
                  >
                    <span>Inspect Deliverables</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                  </button>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* 5. Why Choose Us (Bento-like layout) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-left space-y-12" id="why-choose-us">
        
        <div className="max-w-2xl">
          <div className="text-xs text-indigo-600 font-mono tracking-wider uppercase font-bold">
            Professional Benefits
          </div>
          <h2 className="font-display font-bold text-3xl text-slate-900 tracking-tight leading-snug mt-1">
            Designed for Stability & Safety
          </h2>
          <p className="text-xs text-slate-500 mt-1 max-w-lg">
            Our custom applications operate smoothly to support your everyday business needs without delays.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {benefits.map((b, idx) => (
            <div 
              key={idx}
              className="group bg-white border border-slate-200/80 hover:border-indigo-500/35 hover:shadow-2xl hover:shadow-indigo-500/5 rounded-3xl p-6.5 space-y-4 transition-all duration-300 transform hover:-translate-y-1 text-left flex flex-col justify-between"
            >
              <div className="space-y-3.5">
                <div className="p-2.5 bg-slate-50 inline-block rounded-2xl border border-slate-150 transition-transform group-hover:scale-105">
                  {b.icon}
                </div>
                <h3 className="font-display font-bold text-xs text-slate-900 tracking-tight">
                  {b.title}
                </h3>
                <p className="text-[11px] text-slate-500 leading-relaxed font-sans">
                  {b.desc}
                </p>
              </div>
              
              <div className="pt-3 text-[9px] font-mono text-indigo-500 font-bold uppercase tracking-widest leading-none flex items-center space-x-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block"></span>
                <span>Enterprise Safe</span>
              </div>
            </div>
          ))}
        </div>

      </section>

      {/* 6. Dynamic Insights (Latest 3 Blogs) */}
      <section className="bg-slate-50 border-y border-slate-200/50 py-20" id="latest-insights">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-left space-y-10">
          
          <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4">
            <div>
              <div className="text-xs text-sky-600 font-mono tracking-wider uppercase font-bold">
                Company Blog
              </div>
              <h2 className="font-display font-bold text-3xl text-slate-900 tracking-tight leading-snug mt-1.5">
                Latest Insights & News
              </h2>
            </div>
            <button
              onClick={() => setTab('blog')}
              className="px-4 py-2 border border-slate-250 hover:bg-slate-200 rounded-xl text-xs font-semibold text-slate-700 bg-white transition cursor-pointer"
              id="btn-view-all-blogs"
            >
              Read All Blog Posts
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {blogs.length > 0 ? (
              blogs.map((b) => (
                <article key={b.id} className="bg-white border border-slate-200 rounded-2xl shadow-xs hover:shadow-md transition flex flex-col h-full overflow-hidden justify-between">
                  <div>
                    <div className="relative aspect-1.4 overflow-hidden bg-slate-50">
                      <img
                        src={b.image}
                        alt={b.title}
                        className="w-full h-full object-cover border-b border-slate-100"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div className="p-5 space-y-3">
                      <div className="flex items-center justify-between text-[10px] font-mono">
                        <span className="uppercase text-sky-655 font-bold tracking-wide">{b.category}</span>
                        <span className="text-slate-400">{b.date}</span>
                      </div>
                      <h3 
                        className="font-display font-bold text-sm text-slate-800 leading-snug line-clamp-2 hover:text-sky-600 cursor-pointer" 
                        onClick={() => setTab('blog')}
                      >
                        {b.title}
                      </h3>
                      <p className="text-[11px] text-slate-500 leading-relaxed line-clamp-3 font-sans">
                        {b.content}
                      </p>
                    </div>
                  </div>
                  
                  <div className="px-5 pb-5 pt-3.5 border-t border-slate-50 flex items-center justify-between text-[10px] font-mono text-slate-400 bg-slate-50/10">
                    <span>By {b.author}</span>
                    <button onClick={() => setTab('blog')} className="text-sky-600 font-semibold hover:underline cursor-pointer">
                      Read Full Article &gt;
                    </button>
                  </div>
                </article>
              ))
            ) : (
              <div className="col-span-3 text-center py-10 text-slate-400 text-xs font-mono">
                Loading insights... Please wait.
              </div>
            )}
          </div>

        </div>
      </section>

      {/* 7. Gallery Preview Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-left space-y-10" id="gallery-preview">
        
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4">
          <div>
            <div className="text-xs text-indigo-600 font-mono tracking-wider uppercase font-bold">
              Company Workspace
            </div>
            <h2 className="font-display font-bold text-3xl text-slate-900 tracking-tight leading-snug mt-1">
              Our Professional Office In Sunderland
            </h2>
          </div>
          <button
            onClick={() => setTab('gallery')}
            className="px-4.5 py-2.5 bg-slate-950 hover:bg-slate-900 text-white font-semibold text-xs rounded-xl flex items-center space-x-1.5 transition cursor-pointer"
          >
            <span>View Gallery</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {previewGalleryImages.map((p) => (
            <div 
              key={p.id}
              onClick={() => setTab('gallery')}
              className="group relative aspect-1.2 rounded-2xl overflow-hidden border border-slate-200 shadow-sm cursor-pointer"
            >
              <img
                src={p.img}
                alt={p.title}
                className="w-full h-full object-cover group-hover:scale-104 transition duration-350"
              />
              <div className="absolute inset-0 bg-slate-950/60 opacity-0 group-hover:opacity-100 transition duration-300 flex flex-col justify-end p-4">
                <span className="text-[9px] font-mono text-sky-400 uppercase tracking-widest">{p.category}</span>
                <span className="font-display font-semibold text-white text-xs leading-snug line-clamp-1">{p.title}</span>
              </div>
            </div>
          ))}
        </div>

      </section>      {/* 8. Events Archive Preview */}
      <section className="bg-slate-50 border-y border-slate-200/50 py-20" id="events-preview">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-left space-y-10">
          
          <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4">
            <div>
              <div className="text-xs text-indigo-600 font-mono tracking-wider uppercase font-bold">
                Conducted Events
              </div>
              <h2 className="font-display font-bold text-3xl text-slate-900 tracking-tight mt-1">
                Our Seminars & Workshops
              </h2>
            </div>
            <button
              onClick={() => setTab('events')}
              className="px-4 py-2 border border-slate-250 hover:bg-slate-200 rounded-xl text-xs font-semibold text-slate-700 bg-white transition cursor-pointer"
            >
              View All Events
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {events.length > 0 ? (
              events.map((e) => (
                <div key={e.id} className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs flex flex-col justify-between">
                  <div>
                    <img
                      src={e.image}
                      alt={e.title}
                      className="w-full h-44 object-cover"
                      referrerPolicy="no-referrer"
                    />
                    <div className="p-5 space-y-2">
                      <div className="text-[10px] text-amber-600 font-bold font-mono tracking-wider uppercase">
                        PAST EVENT RECORD
                      </div>
                      <h3 className="font-display font-bold text-sm text-slate-850 tracking-tight leading-snug">
                        {e.title}
                      </h3>
                      <p className="text-[11px] text-slate-500 leading-normal line-clamp-3">
                        {e.description}
                      </p>
                    </div>
                  </div>
                  <div className="px-5 pb-5 pt-3 border-t border-slate-50 bg-slate-50/40 flex justify-between items-center text-[10px] font-mono text-slate-400">
                    <div>
                      <span>{e.date}</span>
                      <br />
                      <span className="text-slate-500 truncate max-w-[150px] inline-block">{e.location}</span>
                    </div>
                    <button
                      onClick={() => setTab('events')}
                      className="px-3 py-1.5 bg-slate-200 hover:bg-slate-350 text-slate-700 font-semibold rounded-lg text-[9px] transition uppercase tracking-wider cursor-pointer"
                    >
                      View Details
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-3 text-center py-10 text-slate-400 text-xs font-mono">
                Loading past events...
              </div>
            )}
          </div>

        </div>
      </section>

      {/* 9. Verified Client Testimonials */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-left space-y-12" id="testimonials">
        
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <div className="text-xs text-sky-655 font-mono tracking-wider uppercase font-bold">
            Client Testimonials
          </div>
          <h2 className="font-display font-bold text-3xl text-slate-900 tracking-tight">
            Trusted by Local & Global Partners
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((t, idx) => (
            <div 
              key={idx}
              className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between space-y-6 shadow-xs relative"
            >
              {/* Quote marks */}
              <div className="absolute top-5 right-5 text-sky-200/50 text-4xl font-serif font-bold pointer-events-none select-none">
                &ldquo;
              </div>

              <div className="space-y-4">
                <div className="flex space-x-1">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-current text-amber-500" />
                  ))}
                </div>
                <p className="text-xs text-slate-650 leading-relaxed font-sans italic">
                  "{t.quote}"
                </p>
              </div>

              <div className="flex items-center space-x-3.5 pt-4 border-t border-slate-50">
                <img
                  src={t.img}
                  alt={t.author}
                  className="w-10 h-10 rounded-full object-cover border border-slate-150"
                />
                <div>
                  <h4 className="font-display font-bold text-xs text-slate-950">{t.author}</h4>
                  <p className="text-[10px] text-slate-400 font-mono">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>      </section>

      {/* 11. Centered Call-to-Action */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center pb-20" id="cta-newsletter-box">
        <div className="bg-gradient-to-br from-slate-950 to-indigo-950 text-white rounded-3xl p-8 sm:p-12 relative overflow-hidden shadow-2xl border border-slate-800">
          
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-sky-400 via-indigo-400 to-indigo-600"></div>
          <div className="absolute -top-32 -left-32 w-80 h-80 bg-sky-500/10 rounded-full blur-3xl pointer-events-none"></div>
          <div className="absolute -bottom-32 -right-32 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>

          <div className="relative z-10 max-w-2xl mx-auto space-y-5 text-center">
            <h2 className="font-display font-bold text-2xl sm:text-3xl lg:text-4xl tracking-tight leading-tight">
              Grow Your Business with AI Today
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 font-sans leading-relaxed">
              Partner with us to implement secure business automation, intuitive data analytics, and professional software solutions constructed for your success.
            </p>
            
            <div className="pt-2 flex justify-center">
              <button
                onClick={() => setTab('contact')}
                className="px-6 py-3.5 bg-sky-600 hover:bg-sky-500 text-white rounded-xl font-bold text-xs flex items-center space-x-2 transition shadow-lg shadow-sky-600/15 cursor-pointer mx-auto"
                id="btn-cta-bottom"
              >
                <span>Get In Touch With Us</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
