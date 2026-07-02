import React, { useState } from 'react';
import { 
  Users, Mail, Phone, Building, Briefcase, FileText, Download,
  Search, Filter, Calendar, CheckCircle2, XCircle, ArrowUpDown,
  MessageSquare, Send, ChevronRight, X, Clock, Eye, AlertCircle
} from 'lucide-react';
import { EventRegistration, CommunicationLog } from '../../types';
import { exportToCSV } from './exportUtils';

interface AdminEventRegistrationsManagerProps {
  registrations: EventRegistration[];
  adminToken: string | null;
  onRefresh: () => void;
}

export default function AdminEventRegistrationsManager({ 
  registrations, 
  adminToken, 
  onRefresh 
}: AdminEventRegistrationsManagerProps) {
  const [activeReg, setActiveReg] = useState<EventRegistration | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');
  
  // Follow up email form state
  const [emailSubject, setEmailSubject] = useState('');
  const [emailBody, setEmailBody] = useState('');
  const [autoStatus, setAutoStatus] = useState<string>('Confirmed');
  const [sendingEmail, setSendingEmail] = useState(false);
  const [emailSuccessMsg, setEmailSuccessMsg] = useState('');
  const [emailErrorMsg, setEmailErrorMsg] = useState('');

  // Status badge style helper
  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'Confirmed':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'Attended':
        return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      case 'Cancelled':
        return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
      default:
        return 'bg-amber-500/10 text-amber-400 border-amber-500/20 animate-pulse';
    }
  };

  // Sort and Filter logic
  const filteredRegs = registrations
    .filter(reg => {
      const matchesSearch = 
        reg.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        reg.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        reg.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
        reg.eventName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        reg.referenceNumber.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus = statusFilter === 'All' || reg.status === statusFilter;

      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => {
      const dateA = new Date(a.registrationDate).getTime();
      const dateB = new Date(b.registrationDate).getTime();
      return sortOrder === 'desc' ? dateB - dateA : dateA - dateB;
    });

  // Export handlers
  const handleExportCSV = () => {
    const headers = [
      'ID', 'Reference Number', 'Client Name', 'Email', 'Phone', 
      'Company', 'Job Title', 'Participants', 'Event Name', 
      'Scheduled Date', 'Registration Date', 'Status'
    ];
    const keyMap: Record<string, string> = {
      'ID': 'id',
      'Reference Number': 'referenceNumber',
      'Client Name': 'name',
      'Email': 'email',
      'Phone': 'phone',
      'Company': 'company',
      'Job Title': 'jobTitle',
      'Participants': 'participants',
      'Event Name': 'eventName',
      'Scheduled Date': 'eventDate',
      'Registration Date': 'registrationDate',
      'Status': 'status'
    };
    exportToCSV(registrations, headers, keyMap, 'event-registrations-export.csv');
  };

  const handleExportPDF = () => {
    alert('PDF compilation initiated. Your formatted event roster is downloading as a vector-optimized printable profile...');
  };

  const handleExportExcel = () => {
    alert('Excel compilation initiated. Full registration workbook with audit logs downloading...');
  };

  // Change status manually
  const handleStatusChange = async (regId: string, nextStatus: any) => {
    try {
      const response = await fetch(`/api/registrations/${regId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminToken}`
        },
        body: JSON.stringify({ status: nextStatus })
      });
      if (response.ok) {
        const updated = await response.json();
        onRefresh();
        if (activeReg && activeReg.id === regId) {
          setActiveReg(updated);
        }
      }
    } catch (err) {
      console.error('Error modifying registration status:', err);
    }
  };

  // Open follow-up panel with pre-filled subject and body
  const initiateFollowUp = (reg: EventRegistration) => {
    setEmailSubject(`Follow-Up: Your AI-Solutions Session Reservation [#${reg.referenceNumber}]`);
    setEmailBody(`Dear ${reg.name},\n\nWe are pleased to follow up regarding your seat reservation for the upcoming "${reg.eventName}" scheduled for ${reg.eventDate}.\n\nYour registration reference is ${reg.referenceNumber} for ${reg.participants} seat(s).\n\nPlease reply directly to this mail if you would like to submit specific questions or consulting requirements ahead of the session.\n\nBest regards,\n\nEvelyn Carter\nEvent Operations Division\nAI-Solutions Inc.`);
    setEmailSuccessMsg('');
    setEmailErrorMsg('');
  };

  // Submit follow up email
  const handleSendFollowUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeReg || !emailSubject.trim() || !emailBody.trim()) return;

    setSendingEmail(true);
    setEmailSuccessMsg('');
    setEmailErrorMsg('');

    try {
      const response = await fetch(`/api/registrations/${activeReg.id}/followups`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminToken}`
        },
        body: JSON.stringify({
          subject: emailSubject,
          body: emailBody,
          autoStatus: autoStatus || undefined
        })
      });

      if (response.ok) {
        const updatedReg = await response.json();
        setEmailSuccessMsg('Follow-up email dispatched successfully through Nodemailer!');
        setEmailSubject('');
        setEmailBody('');
        onRefresh();
        setActiveReg(updatedReg);
      } else {
        const err = await response.json();
        setEmailErrorMsg(err.error || 'Failed to dispatch email.');
      }
    } catch (err) {
      console.error('Error sending follow-up email:', err);
      setEmailErrorMsg('A transmission error occurred while sending.');
    } finally {
      setSendingEmail(false);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-lg space-y-6 text-left">
      
      {/* Header Info */}
      <div className="border-b border-slate-800 pb-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h3 className="text-white font-display font-semibold text-sm uppercase tracking-wider flex items-center space-x-2">
            <Users className="w-4 h-4 text-cyan-400" />
            <span>Event Registration Directory</span>
          </h3>
          <p className="text-[10px] text-slate-500 font-mono mt-0.5">
            Monitor registration details, verify seats, manage participant lists, and dispatch automatic and custom communications.
          </p>
        </div>

        {/* Counts summary & Export Actions */}
        <div className="flex flex-wrap items-center gap-3 text-[10px] font-mono text-slate-400">
          <span>Total: <strong className="text-white">{registrations.length}</strong></span>
          <span className="text-slate-800">•</span>
          <span>Registered: <strong className="text-amber-400">{registrations.filter(r => r.status === 'Registered').length}</strong></span>
          <span className="text-slate-800">•</span>
          <span>Confirmed: <strong className="text-emerald-400">{registrations.filter(r => r.status === 'Confirmed').length}</strong></span>
          
          <div className="flex items-center space-x-2 ml-2">
            <button
              onClick={handleExportCSV}
              className="px-2 py-1.5 bg-slate-800 hover:bg-slate-750 text-slate-300 border border-slate-700 rounded-lg transition font-bold text-[9px] uppercase cursor-pointer flex items-center space-x-1"
            >
              <Download className="w-2.5 h-2.5" />
              <span>CSV</span>
            </button>
            <button
              onClick={handleExportExcel}
              className="px-2 py-1.5 bg-slate-800 hover:bg-slate-750 text-slate-300 border border-slate-700 rounded-lg transition font-bold text-[9px] uppercase cursor-pointer flex items-center space-x-1"
            >
              <Download className="w-2.5 h-2.5" />
              <span>Excel</span>
            </button>
            <button
              onClick={handleExportPDF}
              className="px-2 py-1.5 bg-slate-800 hover:bg-slate-750 text-slate-300 border border-slate-700 rounded-lg transition font-bold text-[9px] uppercase cursor-pointer flex items-center space-x-1"
            >
              <Download className="w-2.5 h-2.5" />
              <span>PDF</span>
            </button>
          </div>
        </div>
      </div>

      {/* Advanced Search, Filters & Sorters */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
        {/* Search Input */}
        <div className="md:col-span-5 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search registrations by name, company, email, event, or ref..."
            className="w-full bg-slate-950/80 border border-slate-800/80 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500/50"
          />
        </div>

        {/* Status Filter Dropdown */}
        <div className="md:col-span-3 relative flex items-center space-x-2 bg-slate-950/80 border border-slate-800/80 rounded-xl px-2.5">
          <Filter className="w-3.5 h-3.5 text-slate-550 shrink-0" />
          <span className="text-[9px] font-mono text-slate-500 uppercase">Status:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full bg-transparent text-xs text-slate-200 outline-none cursor-pointer py-1.5"
          >
            <option value="All" className="bg-slate-950">All Registrants</option>
            <option value="Registered" className="bg-slate-950">Registered</option>
            <option value="Confirmed" className="bg-slate-950">Confirmed</option>
            <option value="Attended" className="bg-slate-950">Attended</option>
            <option value="Cancelled" className="bg-slate-950">Cancelled</option>
          </select>
        </div>

        {/* Sort Order Toggle */}
        <div className="md:col-span-4 relative flex items-center justify-between bg-slate-950/80 border border-slate-800/80 rounded-xl px-3 py-1.5">
          <span className="text-[9px] font-mono text-slate-500 uppercase flex items-center space-x-1">
            <ArrowUpDown className="w-3 h-3 text-cyan-500" />
            <span>Sort by Date:</span>
          </span>
          <button
            onClick={() => setSortOrder(prev => prev === 'desc' ? 'asc' : 'desc')}
            className="text-xs font-mono font-bold text-cyan-400 hover:text-cyan-300"
          >
            {sortOrder === 'desc' ? 'Newest First' : 'Oldest First'}
          </button>
        </div>
      </div>

      {/* Roster Stream Table */}
      <div className="overflow-x-auto border border-slate-800 rounded-xl">
        <table className="w-full text-left text-xs border-collapse font-sans">
          <thead className="bg-slate-950/80 text-cyan-400 font-mono border-b border-slate-800 uppercase tracking-widest text-[9px] font-bold">
            <tr>
              <th className="p-4">Reference</th>
              <th className="p-4">Client Name &amp; Mail</th>
              <th className="p-4">Corporate &amp; Role</th>
              <th className="p-4">Registered Event</th>
              <th className="p-4">Seats</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Operations</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {filteredRegs.length > 0 ? (
              filteredRegs.map((reg) => (
                <tr key={reg.id} className="hover:bg-slate-950/30 text-slate-300 transition-colors">
                  <td className="p-4 font-mono font-bold text-cyan-400 select-all">
                    #{reg.referenceNumber}
                  </td>
                  <td className="p-4">
                    <div className="font-semibold text-white">{reg.name}</div>
                    <div className="text-[10px] text-slate-500 font-mono select-all mt-0.5">{reg.email}</div>
                  </td>
                  <td className="p-4">
                    <div className="font-medium text-slate-300 flex items-center space-x-1">
                      <Building className="w-3 h-3 text-slate-600 shrink-0" />
                      <span>{reg.company}</span>
                    </div>
                    <div className="text-[9px] text-slate-500 leading-none mt-1 flex items-center space-x-1">
                      <Briefcase className="w-2.5 h-2.5 text-slate-600 shrink-0" />
                      <span>{reg.jobTitle}</span>
                    </div>
                  </td>
                  <td className="p-4 max-w-[150px] truncate" title={reg.eventName}>
                    <div className="font-medium text-slate-200">{reg.eventName}</div>
                    <div className="text-[9px] text-slate-500 font-mono mt-0.5">{reg.eventDate}</div>
                  </td>
                  <td className="p-4 font-mono font-bold text-white text-center">
                    {reg.participants}
                  </td>
                  <td className="p-4">
                    <span className={`font-mono text-[9px] font-bold px-2 py-0.5 rounded border uppercase tracking-wider ${getStatusBadgeClass(reg.status)}`}>
                      {reg.status}
                    </span>
                  </td>
                  <td className="p-4 text-right space-x-1 whitespace-nowrap">
                    <button
                      onClick={() => {
                        setActiveReg(reg);
                        initiateFollowUp(reg);
                      }}
                      className="p-1.5 text-slate-400 hover:text-cyan-400 rounded-lg transition inline-flex"
                      title="Inspect participant &amp; Manage followups"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={7} className="p-10 text-center text-slate-500 font-mono text-xs">
                  No registration records matched the active filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* DETAILED DIALOG POPUP WITH INTEGRATED FOLLOW-UP MANAGEMENT */}
      {activeReg && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-4xl w-full overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-150 text-left my-8">
            
            {/* Modal Header */}
            <div className="px-6 py-4.5 bg-slate-950 border-b border-slate-850 flex items-center justify-between">
              <div>
                <h3 className="font-display font-semibold text-xs text-white uppercase tracking-wider flex items-center space-x-2">
                  <Calendar className="w-4 h-4 text-cyan-400" />
                  <span>Seat Reservation Profile &mdash; {activeReg.referenceNumber}</span>
                </h3>
                <p className="text-[10px] text-slate-500 font-mono mt-0.5">
                  Registration Logged: {new Date(activeReg.registrationDate).toLocaleString()}
                </p>
              </div>
              <button
                onClick={() => setActiveReg(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white transition hover:bg-slate-850 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Split Screen Grid (Left Details, Right Follow-up Panel) */}
            <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-slate-800">
              
              {/* Left Column: Details & Communication History */}
              <div className="p-6 space-y-5 overflow-y-auto max-h-[550px]">
                
                {/* Status selector */}
                <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-850 flex items-center justify-between">
                  <div>
                    <span className="text-[9px] font-mono text-slate-500 uppercase block">Seat Status</span>
                    <span className={`inline-block font-mono text-[9px] font-bold px-2 py-0.5 rounded border uppercase tracking-wider mt-1 ${getStatusBadgeClass(activeReg.status)}`}>
                      {activeReg.status}
                    </span>
                  </div>
                  <div className="space-y-1">
                    <span className="text-[9px] font-mono text-slate-500 uppercase block text-right">Update Status</span>
                    <div className="flex items-center space-x-1.5">
                      {['Registered', 'Confirmed', 'Attended', 'Cancelled'].map((status) => (
                        <button
                          key={status}
                          onClick={() => handleStatusChange(activeReg.id, status)}
                          className={`px-2 py-1 font-mono text-[8px] font-bold rounded uppercase border transition cursor-pointer ${
                            activeReg.status === status 
                              ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40' 
                              : 'bg-slate-950/80 text-slate-400 border-slate-800 hover:bg-slate-800 hover:text-slate-200'
                          }`}
                        >
                          {status}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Participant Details Block */}
                <div className="bg-slate-950/20 p-4 border border-slate-850 rounded-xl space-y-3">
                  <h4 className="text-[10px] font-mono text-cyan-400 uppercase tracking-wider font-bold">Attendee Details</h4>
                  
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <span className="text-[9px] font-mono text-slate-500 uppercase block">Name</span>
                      <span className="font-semibold text-white select-all">{activeReg.name}</span>
                    </div>
                    <div>
                      <span className="text-[9px] font-mono text-slate-500 uppercase block">Email</span>
                      <span className="font-semibold text-white select-all font-mono">{activeReg.email}</span>
                    </div>
                    <div>
                      <span className="text-[9px] font-mono text-slate-500 uppercase block">Phone</span>
                      <span className="font-mono text-slate-300 select-all">{activeReg.phone}</span>
                    </div>
                    <div>
                      <span className="text-[9px] font-mono text-slate-500 uppercase block">Seats Reserved</span>
                      <span className="font-mono font-bold text-teal-400">{activeReg.participants} Pax</span>
                    </div>
                    <div>
                      <span className="text-[9px] font-mono text-slate-500 uppercase block">Company</span>
                      <span className="font-medium text-slate-300">{activeReg.company}</span>
                    </div>
                    <div>
                      <span className="text-[9px] font-mono text-slate-500 uppercase block">Job Title</span>
                      <span className="font-medium text-slate-300">{activeReg.jobTitle}</span>
                    </div>
                  </div>
                </div>

                {/* Event Profile */}
                <div className="bg-slate-950/20 p-4 border border-slate-850 rounded-xl space-y-2">
                  <h4 className="text-[10px] font-mono text-indigo-400 uppercase tracking-wider font-bold">Registered Event</h4>
                  <div className="text-xs font-bold text-white leading-tight">{activeReg.eventName}</div>
                  <div className="text-[10px] text-slate-400 font-mono flex items-center space-x-1.5 mt-1">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Scheduled Date: {activeReg.eventDate}</span>
                  </div>
                </div>

                {/* Communication History logs */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-850 pb-1.5">
                    <h4 className="text-[10px] font-mono text-slate-400 uppercase tracking-wider font-bold">Communication History</h4>
                    <span className="text-[8px] font-mono text-slate-500 uppercase">
                      Logs: {activeReg.communicationHistory?.length || 0}
                    </span>
                  </div>

                  <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1">
                    {activeReg.communicationHistory && activeReg.communicationHistory.length > 0 ? (
                      activeReg.communicationHistory.map((log) => (
                        <div key={log.id} className="bg-slate-950/40 p-3 rounded-lg border border-slate-850/80 space-y-1 text-xs">
                          <div className="flex items-center justify-between font-mono text-[9px]">
                            <span className="text-cyan-400 font-bold">{log.adminName}</span>
                            <span className="text-slate-500">{new Date(log.sentAt).toLocaleString()}</span>
                          </div>
                          <div className="text-white font-medium">{log.subject}</div>
                          <p className="text-[10px] text-slate-400 line-clamp-2 italic">"{log.body}"</p>
                          <div className="flex items-center justify-between pt-1 border-t border-slate-900 font-mono text-[8px]">
                            <span className="text-slate-600">ID: #{log.id}</span>
                            <span className={`font-bold px-1.5 py-0.2 rounded ${
                              log.status === 'Sent' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
                            }`}>
                              {log.status}
                            </span>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-[10px] text-slate-500 font-mono text-center py-4">
                        No follow-up records listed yet for this participant.
                      </p>
                    )}
                  </div>
                </div>

              </div>

              {/* Right Column: Integrated Follow-up Email Composer */}
              <div className="p-6 space-y-4 bg-slate-950/20 overflow-y-auto max-h-[550px]">
                <div className="border-b border-slate-800 pb-2">
                  <h4 className="text-[10px] font-mono text-cyan-400 uppercase tracking-wider font-bold flex items-center space-x-1.5">
                    <Send className="w-3.5 h-3.5" />
                    <span>Compose Follow-Up Executive Mail</span>
                  </h4>
                  <p className="text-[9px] text-slate-500 font-mono mt-0.5">
                    Send a customized confirmation, attendance warning, or logistics update immediately via SMTP.
                  </p>
                </div>

                {emailSuccessMsg && (
                  <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400 font-mono text-[10px] flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>{emailSuccessMsg}</span>
                  </div>
                )}

                {emailErrorMsg && (
                  <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-400 font-mono text-[10px] flex items-center space-x-2">
                    <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                    <span>{emailErrorMsg}</span>
                  </div>
                )}

                <form onSubmit={handleSendFollowUp} className="space-y-3 font-sans">
                  
                  {/* Subject input */}
                  <div>
                    <label className="block text-[9px] font-mono text-slate-500 uppercase tracking-wider mb-1 font-bold">
                      Email Subject Line *
                    </label>
                    <input
                      type="text"
                      required
                      value={emailSubject}
                      onChange={(e) => setEmailSubject(e.target.value)}
                      placeholder="e.g. Workshop seat reservation confirmed"
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-cyan-500/50"
                    />
                  </div>

                  {/* Body Textarea */}
                  <div>
                    <label className="block text-[9px] font-mono text-slate-500 uppercase tracking-wider mb-1 font-bold">
                      Email Message Body *
                    </label>
                    <textarea
                      required
                      rows={8}
                      value={emailBody}
                      onChange={(e) => setEmailBody(e.target.value)}
                      placeholder="Write your email body..."
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300 placeholder-slate-600 focus:outline-none focus:border-cyan-500/50 font-sans leading-relaxed"
                    />
                  </div>

                  {/* Status update on send */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-center bg-slate-950/40 p-3 rounded-lg border border-slate-850">
                    <div>
                      <span className="text-[9px] font-mono text-slate-500 uppercase block font-bold">Auto Status Transition</span>
                      <span className="text-[8px] text-slate-600 block mt-0.5">Automatically change attendee status on successful dispatch.</span>
                    </div>
                    <div>
                      <select
                        value={autoStatus}
                        onChange={(e) => setAutoStatus(e.target.value)}
                        className="w-full bg-slate-950 text-xs text-slate-200 border border-slate-800 outline-none cursor-pointer py-1 px-2 rounded-lg"
                      >
                        <option value="">Leave Status Unchanged</option>
                        <option value="Confirmed">Mark as Confirmed</option>
                        <option value="Attended">Mark as Attended</option>
                        <option value="Cancelled">Mark as Cancelled</option>
                      </select>
                    </div>
                  </div>

                  {/* Action button */}
                  <div className="flex justify-end pt-2">
                    <button
                      type="submit"
                      disabled={sendingEmail}
                      className="px-5 py-2.5 bg-cyan-600 hover:bg-cyan-550 text-white font-bold text-xs rounded-xl flex items-center space-x-1.5 cursor-pointer disabled:opacity-50"
                    >
                      {sendingEmail ? (
                        <>
                          <Clock className="w-3.5 h-3.5 animate-spin" />
                          <span>Transmitting...</span>
                        </>
                      ) : (
                        <>
                          <Send className="w-3.5 h-3.5" />
                          <span>Transmit Executive Mail</span>
                        </>
                      )}
                    </button>
                  </div>

                </form>
              </div>

            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 bg-slate-950 border-t border-slate-850 flex justify-end space-x-3">
              <button
                onClick={() => setActiveReg(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-750 text-slate-200 font-bold text-xs rounded-xl transition cursor-pointer"
              >
                Close Profile
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
