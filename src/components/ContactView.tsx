import React, { useState } from 'react';
import { 
  Mail, Phone, MapPin, Send, CheckCircle2, Clock, 
  Linkedin, Twitter, Github, ChevronDown, ChevronUp, Copy, Check, Info
} from 'lucide-react';

interface ContactViewProps {
  prefilledSubject?: string;
  prefilledMessage?: string;
}

export default function ContactView({ prefilledSubject = '', prefilledMessage = '' }: ContactViewProps = {}) {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [copiedType, setCopiedType] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    company: '',
    jobTitle: prefilledSubject, // Subject
    jobRequirement: prefilledMessage, // Message
    country: 'United Kingdom'
  });

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [transmitError, setTransmitError] = useState('');
  const [createdRefNo, setCreatedRefNo] = useState('');

  const triggerCopy = (text: string, type: string) => {
    navigator.clipboard.writeText(text);
    setCopiedType(type);
    setTimeout(() => setCopiedType(null), 2000);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    if (formErrors[name]) {
      setFormErrors({ ...formErrors, [name]: '' });
    }
  };

  const validate = (): boolean => {
    const errors: Record<string, string> = {};

    if (!formData.fullName.trim()) {
      errors.fullName = 'Full name is required.';
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim()) {
      errors.email = 'Email address is required.';
    } else if (!emailRegex.test(formData.email)) {
      errors.email = 'Please introduce a valid email format.';
    }

    if (!formData.jobTitle.trim()) {
      errors.jobTitle = 'Subject is required.';
    }

    if (!formData.jobRequirement.trim()) {
      errors.jobRequirement = 'Message is required.';
    } else if (formData.jobRequirement.trim().length < 10) {
      errors.jobRequirement = 'Message must be at least 10 characters.';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setTransmitError('');
    try {
      const response = await fetch('/api/inquiries', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      if (!response.ok) {
        throw new Error('Message submission error');
      }

      const savedData = await response.json();
      if (savedData && savedData.id) {
        setCreatedRefNo(savedData.id);
      }

      setSuccess(true);
      setFormData({
        fullName: '',
        email: '',
        phone: '',
        company: '',
        jobTitle: '',
        jobRequirement: '',
        country: 'United Kingdom'
      });
    } catch (err) {
      setTransmitError('Failed to send message. Please check your network connection.');
    } finally {
      setSubmitting(false);
    }
  };

  const faqItems = [
    {
      q: 'What is your typical response time?',
      a: 'We aim to respond to all incoming inquiries within 24 business hours. Our representatives will get back to you directly via the email or phone number provided.'
    },
    {
      q: 'How can I schedule a personal meeting with your team?',
      a: 'Simply send us a message using the form describing what you need. A consultant will review your request and send over a calendar link for a custom video or physical sync.'
    },
    {
      q: 'Where is your office located?',
      a: 'Our corporate headquarters are located at the Innovation Centre, Sunderland, Tyne and Wear, SR1 3SD, United Kingdom. Client visits are by prior appointment only.'
    },
    {
      q: 'Is there urgent support available on weekends?',
      a: 'We operate regular support on Saturdays from 10:00 AM to 2:00 PM. For enterprise customers with private support contract agreements, 24/7 priority response coordinates are active.'
    }
  ];

  return (
    <div className="py-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-left font-sans space-y-16">
      
      {/* 1. Header Splash Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 text-white p-10 sm:p-14 lg:p-16 border border-slate-800/80 shadow-2xl">
        {/* Subtle decorative background gradient */}
        <div className="absolute top-0 right-0 w-[450px] h-[450px] bg-sky-500/10 rounded-full blur-3xl -mr-32 -mt-32 animate-pulse pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl -ml-20 -mb-20 pointer-events-none"></div>
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff03_1px,transparent_1px),linear-gradient(to_bottom,#ffffff03_1px,transparent_1px)] bg-[size:3rem_3rem] pointer-events-none"></div>

        <div className="relative z-10 max-w-3xl space-y-4">
          <h1 id="contact-us-heading" className="font-display font-black text-4xl sm:text-5xl lg:text-6xl tracking-tight leading-tight text-white">
            Contact <span className="bg-gradient-to-r from-sky-400 via-indigo-300 to-teal-300 bg-clip-text text-transparent">Our Team</span>
          </h1>
          <p className="text-slate-300 text-xs sm:text-sm leading-relaxed max-w-2xl font-sans font-medium">
            Have a question or need strategic assistance? Our team is ready to help you implement intelligent enterprise solutions. Send us a secure message and we will reply directly within 24 hours.
          </p>
        </div>
      </section>

      {/* 2. Main Workspace Split Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        
        {/* Left Side: Simplified Elegantly Validated Form Card */}
        <section className="lg:col-span-7 bg-white border border-slate-200/80 p-6 sm:p-10 rounded-3xl shadow-xs space-y-8 relative">
          <div className="absolute top-0 right-10 h-1.5 w-24 bg-sky-500 rounded-b-full"></div>
          
          <div>
            <h3 className="font-display font-bold text-2xl text-slate-900 tracking-tight">
              Send Us a Message
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Field inputs marked with * are required to process your request safely.
            </p>
          </div>

          {success ? (
            <div className="p-8 bg-emerald-50/70 border border-emerald-200 text-slate-800 rounded-2xl space-y-4 animate-in fade-in zoom-in-95 duration-300 text-center">
              <div className="inline-flex p-3 bg-emerald-100 rounded-full text-emerald-600 mb-2">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h4 className="font-display font-bold text-lg text-slate-900">Enquiry Registered Safely!</h4>
              <p className="text-xs text-slate-600 leading-relaxed max-w-md mx-auto">
                Thank you for your message. Your enquiry has been registered under reference <span className="font-mono bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded font-bold">{createdRefNo ? `#${createdRefNo}` : 'Pending'}</span>.
              </p>
              <p className="text-xs text-slate-500 leading-relaxed max-w-md mx-auto">
                A professional acknowledgement email has been sent to your provided address. Our technology consulting experts will review your project requirements and follow up within business hours (9:00 AM - 6:00 PM, Monday to Friday).
              </p>
              <button
                type="button"
                onClick={() => {
                  setSuccess(false);
                  setCreatedRefNo('');
                }}
                className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs rounded-xl shadow-xs transition duration-200 cursor-pointer inline-flex items-center space-x-2"
              >
                <span>Submit Another Inquiry</span>
              </button>
            </div>
          ) : (
            <form onSubmit={handleFormSubmit} className="space-y-5" id="corporate-inquiry-form-refined">
              
              {transmitError && (
                <div className="p-3.5 bg-amber-50 border border-amber-200 text-amber-900 rounded-xl text-xs font-sans flex items-start space-x-2">
                  <Info className="w-4 h-4 text-amber-550 shrink-0 mt-0.5" />
                  <span>{transmitError}</span>
                </div>
              )}

              {/* Form Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                {/* Full name input */}
                <div>
                  <label className="block text-[10px] font-mono text-slate-500 uppercase tracking-wider mb-1.5 font-bold">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleInputChange}
                    placeholder="Enter your full name"
                    className={`w-full bg-slate-50 border rounded-xl px-4 py-2.5 text-xs text-slate-850 focus:outline-none focus:bg-white focus:ring-2 focus:ring-sky-100 transition ${
                      formErrors.fullName ? 'border-rose-400 focus:ring-rose-50' : 'border-slate-250 focus:border-sky-500'
                    }`}
                  />
                  {formErrors.fullName && (
                    <p className="text-[10px] text-rose-500 mt-1 font-sans font-medium">
                      {formErrors.fullName}
                    </p>
                  )}
                </div>

                {/* Email address input */}
                <div>
                  <label className="block text-[10px] font-mono text-slate-500 uppercase tracking-wider mb-1.5 font-bold">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder="Enter your email address"
                    className={`w-full bg-slate-50 border rounded-xl px-4 py-2.5 text-xs text-slate-850 focus:outline-none focus:bg-white focus:ring-2 focus:ring-sky-100 transition ${
                      formErrors.email ? 'border-rose-400 focus:ring-rose-50' : 'border-slate-250 focus:border-sky-500'
                    }`}
                  />
                  {formErrors.email && (
                    <p className="text-[10px] text-rose-500 mt-1 font-sans font-medium">
                      {formErrors.email}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                {/* Phone Selector with UK country code and placeholder examples */}
                <div>
                  <label className="block text-[10px] font-mono text-slate-500 uppercase tracking-wider mb-1.5 font-bold">
                    Phone Number (Optional)
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    placeholder="e.g. +44 191 555 1234"
                    className="w-full bg-slate-50 border border-slate-250 focus:border-sky-500 rounded-xl px-4 py-2.5 text-xs text-slate-850 focus:outline-none focus:bg-white focus:ring-2 focus:ring-sky-100 transition"
                  />
                </div>

                {/* Company field */}
                <div>
                  <label className="block text-[10px] font-mono text-slate-500 uppercase tracking-wider mb-1.5 font-bold">
                    Company Registered (Optional)
                  </label>
                  <input
                    type="text"
                    name="company"
                    value={formData.company}
                    onChange={handleInputChange}
                    placeholder="e.g. My Company"
                    className="w-full bg-slate-50 border border-slate-250 focus:border-sky-500 rounded-xl px-4 py-2.5 text-xs text-slate-850 focus:outline-none focus:bg-white focus:ring-2 focus:ring-sky-100 transition"
                  />
                </div>
              </div>

              {/* Subject field */}
              <div>
                <label className="block text-[10px] font-mono text-slate-500 uppercase tracking-wider mb-1.5 font-bold">
                  Subject *
                </label>
                <input
                  type="text"
                  name="jobTitle"
                  value={formData.jobTitle}
                  onChange={handleInputChange}
                  placeholder="e.g. Query regarding custom integration"
                  className={`w-full bg-slate-50 border rounded-xl px-4 py-2.5 text-xs text-slate-850 focus:outline-none focus:bg-white focus:ring-2 focus:ring-sky-100 transition ${
                    formErrors.jobTitle ? 'border-rose-400 focus:ring-rose-50' : 'border-slate-250 focus:border-sky-500'
                  }`}
                />
                {formErrors.jobTitle && (
                  <p className="text-[10px] text-rose-500 mt-1 font-sans font-medium">
                    {formErrors.jobTitle}
                  </p>
                )}
              </div>

              {/* Message Description */}
              <div>
                <label className="block text-[10px] font-mono text-slate-500 uppercase tracking-wider mb-1.5 font-bold">
                  Message *
                </label>
                <textarea
                  name="jobRequirement"
                  rows={4}
                  value={formData.jobRequirement}
                  onChange={handleInputChange}
                  placeholder="e.g. Write your message here..."
                  className={`w-full bg-slate-50 border rounded-xl px-4 py-3 text-xs text-slate-850 focus:outline-none focus:bg-white focus:ring-2 focus:ring-sky-100 font-sans transition leading-relaxed ${
                    formErrors.jobRequirement ? 'border-rose-400 focus:ring-rose-50' : 'border-slate-250 focus:border-sky-500'
                  }`}
                />
                {formErrors.jobRequirement && (
                  <p className="text-[10px] text-rose-500 mt-1 font-sans font-medium">
                    {formErrors.jobRequirement}
                  </p>
                )}
              </div>

              {/* Submit Button */}
              <div className="flex justify-end pt-3 border-t border-slate-100">
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-3 bg-sky-600 hover:bg-sky-500 disabled:bg-slate-400 text-white font-bold text-xs uppercase tracking-wider rounded-xl flex items-center justify-center space-x-2 shadow-lg shadow-sky-600/15 cursor-pointer transition duration-150 transform hover:-translate-y-0.5"
                  id="btn-submit-inquiry"
                >
                  {submitting ? 'Sending...' : 'Send Message'}
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>

            </form>
          )}
        </section>

        {/* Right Side: Corporate Address & Info Cards */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Address Card */}
          <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-xs relative group">
            <div className="flex items-start space-x-4">
              <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <span className="text-[10px] font-mono tracking-wider uppercase font-bold text-slate-400 block mb-1">Address</span>
                <div className="text-sm text-slate-800 font-sans leading-relaxed">
                  <p className="font-extrabold text-slate-900 text-base">AI-Solutions</p>
                  <p>Innovation Centre</p>
                  <p>Sunderland</p>
                  <p>Tyne and Wear</p>
                  <p>SR1 3SD</p>
                  <p>United Kingdom</p>
                </div>
              </div>
            </div>
          </div>

          {/* Direct Lines Card */}
          <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-xs relative group">
            <div className="flex items-start space-x-4">
              <div className="p-3 bg-sky-50 text-sky-600 rounded-2xl shrink-0">
                <Phone className="w-5 h-5" />
              </div>
              <div className="flex-1 space-y-4">
                <div>
                  <span className="text-[10px] font-mono tracking-wider uppercase font-bold text-slate-400 block mb-0.5">Phone</span>
                  <a href="tel:+441915551234" className="text-sm font-semibold text-slate-800 hover:text-sky-600 font-mono block">
                    +44 191 555 1234
                  </a>
                </div>
              </div>
              <div className="flex flex-col space-y-2 shrink-0">
                <button
                  type="button"
                  onClick={() => triggerCopy('+44 191 555 1234', 'phone')}
                  className="p-1.5 hover:bg-slate-100 text-slate-400 rounded-lg cursor-pointer"
                  title="Copy Phone"
                >
                  {copiedType === 'phone' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
          </div>

          {/* Email Support Card */}
          <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-xs relative group">
            <div className="flex items-start space-x-4">
              <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl shrink-0">
                <Mail className="w-5 h-5" />
              </div>
              <div className="flex-1 overflow-hidden">
                <span className="text-[10px] font-mono tracking-wider uppercase font-bold text-slate-400 block mb-0.5">Email</span>
                <a href="mailto:info@aisolutions.co.uk" className="text-sm font-semibold text-slate-800 hover:text-indigo-600 font-mono break-all block">
                  info@aisolutions.co.uk
                </a>
              </div>
              <button
                type="button"
                onClick={() => triggerCopy('info@aisolutions.co.uk', 'email')}
                className="p-1.5 hover:bg-slate-100 text-slate-400 rounded-lg shrink-0 cursor-pointer"
                title="Copy Email"
              >
                {copiedType === 'email' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          {/* Business Hours Card */}
          <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-xs">
            <div className="flex items-start space-x-4">
              <div className="p-3 bg-amber-50 text-amber-600 rounded-2xl shrink-0">
                <Clock className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <span className="text-[10px] font-mono tracking-wider uppercase font-bold text-slate-400 block mb-2">Business Hours</span>
                <div className="space-y-2 text-xs text-slate-650 font-mono font-medium">
                  <div className="flex justify-between border-b border-dashed border-slate-100 pb-1.5">
                    <span>Monday – Friday:</span>
                    <span className="text-slate-900 font-sans">9:00 AM – 6:00 PM</span>
                  </div>
                  <div className="flex justify-between border-b border-dashed border-slate-100 pb-1.5">
                    <span>Saturday:</span>
                    <span className="text-slate-900 font-sans">10:00 AM – 2:00 PM</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Sunday:</span>
                    <span className="text-rose-500 font-bold uppercase text-[10px]">Closed</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Social Links Card */}
          <div className="bg-slate-50 border border-slate-150 rounded-2xl p-5 flex items-center justify-between">
            <span className="text-[10px] font-mono text-slate-500 tracking-wider uppercase font-bold">Connect Social</span>
            <div className="flex space-x-2.5">
              <a 
                href="https://linkedin.com" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="p-2 bg-white hover:bg-slate-100 border border-slate-200 text-slate-600 hover:text-indigo-600 rounded-lg shadow-xs transition duration-150"
              >
                <Linkedin className="w-4 h-4" />
              </a>
              <a 
                href="https://twitter.com" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="p-2 bg-white hover:bg-slate-100 border border-slate-200 text-slate-600 hover:text-sky-500 rounded-lg shadow-xs transition duration-150"
              >
                <Twitter className="w-4 h-4" />
              </a>
              <a 
                href="https://github.com" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="p-2 bg-white hover:bg-slate-100 border border-slate-200 text-slate-600 hover:text-slate-950 rounded-lg shadow-xs transition duration-150"
              >
                <Github className="w-4 h-4" />
              </a>
            </div>
          </div>

        </div>

      </div>

      {/* Interactive Google Map Section */}
      <section className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-xs space-y-4">
        <div className="flex items-center space-x-3 pb-2 border-b border-slate-150">
          <div className="p-2.5 bg-sky-50 text-sky-600 rounded-xl">
            <MapPin className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-display font-bold text-lg text-slate-900">AI-Solutions Headquarters Map</h3>
            <p className="text-xs text-slate-500">Innovation Centre, Sunderland, Tyne and Wear, SR1 3SD, United Kingdom</p>
          </div>
        </div>
        <div className="relative rounded-2xl overflow-hidden border border-slate-150 h-[380px] bg-slate-50 shadow-inner">
          <iframe
            src="https://maps.google.com/maps?q=AI-Solutions%20Innovation%20Centre,%20Sunderland,%20Tyne%20and%20Wear,%20SR1%203SD,%20UK&t=&z=15&ie=UTF8&iwloc=&output=embed"
            width="100%"
            height="100%"
            style={{ border: 0 }}
            allowFullScreen={true}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            title="AI-Solutions Headquarters Map"
          ></iframe>
          <div className="absolute top-3 left-3 bg-slate-900/90 text-white text-[10px] font-mono font-bold px-3 py-1.5 rounded-lg shadow-md flex items-center space-x-1.5 backdrop-blur-xs">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>AI-Solutions Headquarters</span>
          </div>
        </div>
      </section>

      {/* 3. Small FAQ Section with 3-4 Common Questions */}
      <section className="bg-slate-50 border border-slate-200/80 rounded-3xl p-6 sm:p-12 space-y-8">
        
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-[10px] text-sky-600 font-mono font-bold tracking-wider uppercase">FAQ</span>
          <h2 className="font-display font-bold text-2xl text-slate-900 tracking-tight leading-none pt-1">
            Frequently Asked Questions
          </h2>
          <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
            Find quick answers to common questions about our corporate services and support availability.
          </p>
        </div>

        <div className="max-w-4xl mx-auto space-y-3.5">
          {faqItems.map((item, idx) => {
            const isFaqOpen = openFaq === idx;
            return (
              <div 
                key={idx} 
                className={`bg-white border rounded-2xl overflow-hidden shadow-xs transition duration-250 ${
                  isFaqOpen ? 'border-sky-350 shadow-sm' : 'border-slate-200/90'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isFaqOpen ? null : idx)}
                  className="w-full flex items-center justify-between p-5 text-left font-display font-semibold text-xs sm:text-sm text-slate-800 hover:text-sky-600 transition cursor-pointer"
                >
                  <span className="pr-4">{item.q}</span>
                  {isFaqOpen ? (
                    <ChevronUp className="w-4 h-4 text-sky-500 shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                  )}
                </button>
                {isFaqOpen && (
                  <div className="px-5 pb-5 pt-2.5 text-xs text-slate-650 leading-relaxed font-sans border-t border-slate-50 animate-in fade-in duration-200">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

    </div>
  );
}
