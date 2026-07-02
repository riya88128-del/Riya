import React from 'react';
import { 
  Target, 
  Eye, 
  Compass, 
  ShieldCheck, 
  Milestone, 
  Users, 
  Award, 
  Lightbulb, 
  Zap, 
  Building 
} from 'lucide-react';

interface AboutViewProps {
  setTab?: (tab: string) => void;
}

export default function AboutView({ setTab }: AboutViewProps) {
  const whyChooseUs = [
    {
      title: 'Experienced Team',
      desc: 'Our professional staff has years of hands-on expertise in custom software development.',
      icon: <Users className="w-5 h-5 text-emerald-600" />
    },
    {
      title: 'Innovative Solutions',
      desc: 'We deliver modern digital transformation tools tailored to your specific commercial goals.',
      icon: <Lightbulb className="w-5 h-5 text-indigo-600" />
    },
    {
      title: 'Customer Satisfaction',
      desc: 'We work alongside our local partners to guarantee smooth and reliable everyday operations.',
      icon: <ShieldCheck className="w-5 h-5 text-sky-600" />
    },
    {
      title: 'Reliable Support',
      desc: 'We provide responsive post-deployment advice to keep your computer systems safe.',
      icon: <Zap className="w-5 h-5 text-amber-600" />
    }
  ];

  const coreValues = [
    { 
      title: 'Innovation', 
      desc: 'We continuously explore new software tools to provide modern and efficient solutions.' 
    },
    { 
      title: 'Integrity', 
      desc: 'Our partnerships are built on complete trust, clear communications, and complete honesty.' 
    },
    { 
      title: 'Quality', 
      desc: 'We design and test our custom applications to operate smoothly and reliably.' 
    },
    { 
      title: 'Customer Focus', 
      desc: 'We prioritize your business needs and provide tailored support for your success.' 
    },
    { 
      title: 'Teamwork', 
      desc: 'Our developers and business advisors work closely to deliver unified digital portals.' 
    }
  ];

  const timelineItems = [
    { 
      year: 'September 2024', 
      title: 'Corporate Solutions Inception', 
      desc: 'Initiated our service operations in Sunderland to support local and international businesses with digital transformation.' 
    },
    { 
      year: 'January 2025', 
      title: 'Secure Database Integrations', 
      desc: 'Developed secure information retrieval processes to help corporate partners access business records instantly.' 
    },
    { 
      year: 'April 2025', 
      title: 'Virtual Assistant Demonstration', 
      desc: 'Launched our helpful conversational AI chat widget, answering routine service questions immediately.' 
    },
    { 
      year: 'June 2026', 
      title: 'Unified Corporate Platform', 
      desc: 'Consolidated admin portals, client analytics, and company booking workflows into a single system.' 
    }
  ];

  const teamMembers = [
    { 
      name: 'Evelyn Carter', 
      role: 'Managing Director', 
      bio: 'Evelyn leads our corporate strategy and guides the delivery of our custom business solutions.', 
      img: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=400' 
    },
    { 
      name: 'Marcus Vance', 
      role: 'Technical Director', 
      bio: 'Marcus oversees our software standards, ensuring that client applications are safe and reliable.', 
      img: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=400' 
    },
    { 
      name: 'Sarah Jenkins', 
      role: 'Lead Software Developer', 
      bio: 'Sarah manages the development of secure customer portals and responsive graphical frontends.', 
      img: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&q=80&w=400' 
    }
  ];

  return (
    <div className="space-y-24 py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-left font-sans animate-in fade-in duration-300">
      
      {/* 1. Hero Section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-7 space-y-6">
          <div className="inline-flex items-center space-x-1.5 bg-gradient-to-r from-sky-500/10 to-indigo-500/10 text-sky-600 font-mono text-[10px] uppercase font-bold tracking-wider py-1 px-3.5 rounded-full border border-sky-500/20">
            <Compass className="w-3.5 h-3.5" />
            <span>Company biography</span>
          </div>
          <h1 className="font-display font-black text-4xl sm:text-5xl text-slate-900 tracking-tight leading-tight">
            About <span className="bg-gradient-to-r from-sky-500 to-indigo-600 bg-clip-text text-transparent">AI-Solutions</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-sans mt-2">
            AI-Solutions is a fictitious start-up company based in Sunderland, United Kingdom, providing AI-powered software solutions that improve the digital employee experience, accelerate innovation, and support businesses through intelligent technology. We specialize in designing and delivering user-friendly AI consulting, business automation dashboards, and reliable custom digital tools that help local and global partners streamline operations and achieve digital growth.
          </p>

        </div>
        <div className="lg:col-span-5 rounded-3xl overflow-hidden shadow-2xl border border-slate-200/80 group">
          <img
            src="https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=1000"
            alt="Collaborative meeting in AI-Solutions headquarters"
            className="w-full h-80 object-cover group-hover:scale-105 transition-transform duration-500"
            referrerPolicy="no-referrer"
          />
        </div>
      </section>

      {/* 2. Company Overview Section */}
      <section id="company-overview-section" className="bg-white border border-slate-200/80 rounded-3xl p-8 sm:p-10 space-y-4 hover:shadow-2xl hover:shadow-slate-900/5 transition-all duration-300">
        <div className="inline-flex items-center space-x-1.5 bg-indigo-50 text-indigo-700 font-mono text-[10px] uppercase font-bold tracking-wider py-1.5 px-3 rounded-full border border-indigo-100">
          <Building className="w-3.5 h-3.5" />
          <span>Company Overview</span>
        </div>
        <h2 className="font-display font-bold text-2xl text-slate-900 tracking-tight">
          Who We Are &amp; What We Do
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-sans">
          AI-Solutions is a trusted technology partner dedicated to helping modern businesses thrive through tailored digital transformation. Based in Sunderland, we specialize in delivering user-friendly business automation tools, clear data analysis systems, and professional AI consulting. By optimizing manual workflows and securing commercial information, we enable local and international teams to improve daily efficiency, make informed decisions, and achieve sustained growth.
        </p>
      </section>

      {/* 3. Grid: Mission & Vision */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Mission Card */}
        <div className="group bg-white border border-slate-200/80 hover:border-sky-500/30 hover:shadow-2xl hover:shadow-sky-500/5 p-8 rounded-3xl transition-all duration-300 transform hover:-translate-y-1 flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div className="p-3 w-12 h-12 bg-gradient-to-br from-slate-50 to-slate-100 text-sky-600 rounded-2xl flex items-center justify-center border border-slate-200/60 transition-transform group-hover:scale-105">
              <Target className="w-6 h-6" />
            </div>
            <h3 className="font-display font-bold text-lg text-slate-900">Mission</h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-sans">
              To provide innovative AI solutions that help businesses improve efficiency and achieve digital growth.
            </p>
          </div>
          <div className="text-[10px] text-sky-500 font-mono uppercase tracking-widest font-bold flex items-center space-x-1">
            <span className="w-1.5 h-1.5 rounded-full bg-sky-500 inline-block"></span>
            <span>Delivering Client Progress</span>
          </div>
        </div>

        {/* Vision Card */}
        <div className="group bg-white border border-slate-200/80 hover:border-indigo-500/30 hover:shadow-2xl hover:shadow-indigo-500/5 p-8 rounded-3xl transition-all duration-300 transform hover:-translate-y-1 flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div className="p-3 w-12 h-12 bg-gradient-to-br from-slate-50 to-slate-100 text-indigo-600 rounded-2xl flex items-center justify-center border border-slate-200/60 transition-transform group-hover:scale-105">
              <Eye className="w-6 h-6" />
            </div>
            <h3 className="font-display font-bold text-lg text-slate-900">Vision</h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-sans">
              To become a trusted technology partner by delivering reliable and user-friendly AI solutions.
            </p>
          </div>
          <div className="text-[10px] text-indigo-500 font-mono uppercase tracking-widest font-bold flex items-center space-x-1">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 inline-block"></span>
            <span>Your Trusted Tech Partner</span>
          </div>
        </div>

      </section>

      {/* 4. Core Values Section */}
      <section className="bg-slate-50 -mx-4 sm:-mx-6 lg:-mx-8 py-16 px-4 sm:px-6 lg:px-8 border-y border-slate-200/60">
        <div className="max-w-7xl mx-auto space-y-10">
          <div className="text-center md:text-left">
            <h2 className="font-display font-bold text-2xl text-slate-900">
              Core Values
            </h2>
            <p className="text-xs text-slate-500 mt-1">Our team operates under five founding values to support your business success.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
            {coreValues.map((val, i) => (
              <div key={i} className="bg-white border border-slate-200 p-6 rounded-xl shadow-xs space-y-3">
                <div className="text-[10px] font-mono text-sky-600 font-bold uppercase tracking-wider">
                  0{i + 1} &bull; VALUE
                </div>
                <h4 className="font-display font-semibold text-xs sm:text-sm text-slate-800">
                  {val.title}
                </h4>
                <p className="text-xs text-slate-500 leading-relaxed font-sans">
                  {val.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Why Choose Us Section */}
      <section className="space-y-10" id="why-choose-us">
        <div className="text-left space-y-2">
          <div className="text-xs text-indigo-600 font-mono tracking-wider uppercase font-bold">
            Key Advantages
          </div>
          <h2 className="font-display font-bold text-2xl text-slate-900">
            Why Choose Us
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {whyChooseUs.map((item, idx) => (
            <div key={idx} className="bg-white border border-slate-200 p-6 rounded-2xl shadow-xs flex space-x-4 text-left">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-150 h-fit shrink-0">
                {item.icon}
              </div>
              <div className="space-y-1">
                <h4 className="font-display font-semibold text-xs sm:text-sm text-slate-850">{item.title}</h4>
                <p className="text-xs text-slate-500 leading-relaxed font-sans">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Company Timeline (Progress timeline) */}
      <section className="space-y-8" id="company-timeline">
        <div className="text-left space-y-2">
          <h2 className="font-display font-bold text-2xl text-slate-900 flex items-center space-x-2">
            <Milestone className="w-6 h-6 text-indigo-500" />
            <span>Company Progress Timeline</span>
          </h2>
          <p className="text-xs text-slate-500">Milestones achieved on our journey of delivering stable business software.</p>
        </div>

        <div className="border-l border-slate-200 ml-4 pl-6 space-y-8 relative">
          {timelineItems.map((item, idx) => (
            <div key={idx} className="relative">
              {/* Dot indicator */}
              <div className="absolute -left-[30px] top-1.5 w-2 h-2 rounded-full bg-indigo-650 border-4 border-slate-50 flex items-center justify-center"></div>
              
              <div className="space-y-1">
                <span className="text-[10px] font-mono text-indigo-600 font-bold uppercase tracking-wider block">
                  {item.year}
                </span>
                <h3 className="font-display font-bold text-sm text-slate-800">
                  {item.title}
                </h3>
                <p className="text-xs text-slate-500 max-w-xl leading-relaxed font-sans">
                  {item.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 7. Office Workspace Section */}
      <section className="bg-slate-50 -mx-4 sm:-mx-6 lg:-mx-8 py-16 px-4 sm:px-6 lg:px-8 border-y border-slate-200/60" id="innovation-lab-focus">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-12 xl:col-span-5 rounded-2xl overflow-hidden shadow-md border border-slate-205">
            <img
              src="https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&q=80&w=1000"
              alt="Advanced systems innovation laboratory"
              className="w-full h-80 object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="lg:col-span-12 xl:col-span-7 space-y-5 text-left font-sans">
            <div className="text-xs text-sky-655 font-mono uppercase font-bold tracking-wider">
              Our Workspace
            </div>
            <h3 className="font-display font-bold text-2xl text-slate-900 leading-snug">
              Professional Office & Customer Studio
            </h3>
            <p className="text-xs sm:text-sm text-slate-650 leading-relaxed font-sans">
              Inside our professional office in Sunderland, we focus on delivering reliable, everyday digital solutions. Our work includes building clean software layouts, designing straightforward customer databases, and ensuring fast website speeds. By combining modern practices with dedicated support, we deliver tailored software that fits your exact commercial goals.
            </p>
          </div>
        </div>
      </section>

      {/* 8. Leadership Team */}
      <section className="space-y-8" id="team-members">
        <div className="text-left space-y-2">
          <h2 className="font-display font-bold text-2xl text-slate-900 flex items-center space-x-2">
            <Users className="w-6 h-6 text-sky-500" />
            <span>Meet Our Team</span>
          </h2>
          <p className="text-xs text-slate-500 font-sans">Our experienced leaders guide our daily custom software development operations.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {teamMembers.map((member, idx) => (
            <div key={idx} className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs hover:shadow transition">
              <img
                src={member.img}
                alt={member.name}
                className="w-full h-56 object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="p-5 space-y-2">
                <div>
                  <h4 className="font-display font-bold text-sm text-slate-900 tracking-tight">{member.name}</h4>
                  <p className="text-[10px] text-indigo-700 font-bold uppercase tracking-widest">{member.role}</p>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed font-sans">
                  {member.bio}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

    </div>
  );
}
