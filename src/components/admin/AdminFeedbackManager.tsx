import React, { useState } from 'react';
import { 
  Layers, Trash2, Eye, Edit, X, Star, Heart, CheckCircle2, XCircle,
  Search, Filter, Loader2, Download, FileText, Check, AlertCircle
} from 'lucide-react';
import { ProjectFeedback } from '../../types';
import { exportToCSV } from './exportUtils';

interface AdminFeedbackManagerProps {
  feedbacks: ProjectFeedback[];
  adminToken: string | null;
  onRefresh: () => void;
}

export default function AdminFeedbackManager({ feedbacks, adminToken, onRefresh }: AdminFeedbackManagerProps) {
  const [activeFeedback, setActiveFeedback] = useState<ProjectFeedback | null>(null);
  const [editingFeedback, setEditingFeedback] = useState<ProjectFeedback | null>(null);
  
  // Loading and action states
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);

  // Edit fields state
  const [editFullName, setEditFullName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editCompany, setEditCompany] = useState('');
  const [editService, setEditService] = useState('');
  const [editRating, setEditRating] = useState<number>(5);
  const [editComment, setEditComment] = useState('');

  // Search & Filtering States
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [ratingFilter, setRatingFilter] = useState<string>('All');
  const [serviceFilter, setServiceFilter] = useState<string>('All');

  // Gather unique services dynamically
  const uniqueServices = Array.from(
    new Set(
      feedbacks.map(f => f.service || f.projectScope || '').filter(Boolean)
    )
  );

  const handleStatusUpdate = async (fbId: string, nextStatus: 'Approved' | 'Pending' | 'Rejected' | 'New' | 'Reviewed') => {
    setUpdatingId(fbId);
    try {
      const response = await fetch(`/api/feedbacks/${fbId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminToken}`
        },
        body: JSON.stringify({ status: nextStatus })
      });
      if (response.ok) {
        onRefresh();
        if (activeFeedback && activeFeedback.id === fbId) {
          setActiveFeedback({ ...activeFeedback, status: nextStatus });
        }
      }
    } catch (err) {
      console.error('Error updating feedback status:', err);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this client feedback review permanently? This action cannot be undone.')) return;
    setDeletingId(id);
    try {
      const response = await fetch(`/api/feedbacks/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${adminToken}`
        }
      });
      if (response.ok) {
        onRefresh();
        if (activeFeedback && activeFeedback.id === id) {
          setActiveFeedback(null);
        }
      }
    } catch (err) {
      console.error('Error deleting feedback:', err);
    } finally {
      setDeletingId(null);
    }
  };

  const handleStartEdit = (fb: ProjectFeedback) => {
    setEditingFeedback(fb);
    setEditFullName(fb.fullName || fb.userName || '');
    setEditEmail(fb.email || fb.userEmail || '');
    setEditCompany(fb.company || '');
    setEditService(fb.service || fb.projectScope || '');
    setEditRating(fb.rating || 5);
    setEditComment(fb.comment || fb.feedbackText || '');
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingFeedback) return;
    if (!editFullName.trim() || !editEmail.trim() || !editComment.trim()) {
      alert('Name, Email and Feedback Comment are required fields.');
      return;
    }

    setSavingEdit(true);
    try {
      const response = await fetch(`/api/feedbacks/${editingFeedback.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminToken}`
        },
        body: JSON.stringify({
          fullName: editFullName.trim(),
          userName: editFullName.trim(), // legacy sync
          email: editEmail.trim(),
          userEmail: editEmail.trim(), // legacy sync
          company: editCompany.trim(),
          service: editService.trim(),
          projectScope: editService.trim(), // legacy sync
          rating: Number(editRating),
          comment: editComment.trim(),
          feedbackText: editComment.trim() // legacy sync
        })
      });

      if (response.ok) {
        const updated = await response.json();
        onRefresh();
        setEditingFeedback(null);
        if (activeFeedback && activeFeedback.id === editingFeedback.id) {
          setActiveFeedback(updated);
        }
      } else {
        alert('Failed to save changes.');
      }
    } catch (err) {
      console.error('Error editing feedback record:', err);
    } finally {
      setSavingEdit(false);
    }
  };

  // EXPORT UTILITIES
  const handleExportCSV = () => {
    const headers = [
      'Feedback ID', 'Verification Code', 'Customer Name', 'Email Address', 
      'Company Name', 'Selected Service', 'Rating', 'Comment', 
      'Submission Date', 'Approval Status'
    ];
    const keyMap: Record<string, string> = {
      'Feedback ID': 'id',
      'Verification Code': 'verificationCode',
      'Customer Name': 'fullName',
      'Email Address': 'email',
      'Company Name': 'company',
      'Selected Service': 'service',
      'Rating': 'rating',
      'Comment': 'comment',
      'Submission Date': 'createdAt',
      'Approval Status': 'status'
    };
    
    // Fallback sync for rows
    const sanitizedFeedbacks = filteredFeedbacks.map(f => ({
      ...f,
      fullName: f.fullName || f.userName || 'N/A',
      email: f.email || f.userEmail || 'N/A',
      comment: f.comment || f.feedbackText || 'N/A',
      service: f.service || f.projectScope || 'N/A'
    }));

    exportToCSV(sanitizedFeedbacks, headers, keyMap, 'ai-solutions-feedback-report.csv');
  };

  const handleExportExcel = () => {
    // Excel supports standard CSV fine, but we configure custom naming and use Excel extension for transparency
    const headers = [
      'Feedback ID', 'Verification Code', 'Customer Name', 'Email Address', 
      'Company Name', 'Selected Service', 'Rating', 'Comment', 
      'Submission Date', 'Approval Status'
    ];
    const keyMap: Record<string, string> = {
      'Feedback ID': 'id',
      'Verification Code': 'verificationCode',
      'Customer Name': 'fullName',
      'Email Address': 'email',
      'Company Name': 'company',
      'Selected Service': 'service',
      'Rating': 'rating',
      'Comment': 'comment',
      'Submission Date': 'createdAt',
      'Approval Status': 'status'
    };

    const sanitizedFeedbacks = filteredFeedbacks.map(f => ({
      ...f,
      fullName: f.fullName || f.userName || 'N/A',
      email: f.email || f.userEmail || 'N/A',
      comment: f.comment || f.feedbackText || 'N/A',
      service: f.service || f.projectScope || 'N/A'
    }));

    exportToCSV(sanitizedFeedbacks, headers, keyMap, 'ai-solutions-feedback-excel-export.csv');
  };

  const handleExportPDF = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    const rowsHtml = filteredFeedbacks.map(fb => `
      <tr style="border-bottom: 1px solid #e2e8f0; font-size: 11px;">
        <td style="padding: 10px; font-family: monospace; font-size: 10px; color: #64748b;">${fb.id}</td>
        <td style="padding: 10px; font-family: monospace; font-weight: bold; color: #4338ca;">${fb.verificationCode || 'N/A'}</td>
        <td style="padding: 10px;">
          <div style="font-weight: bold; color: #1e293b;">${fb.fullName || fb.userName || 'N/A'}</div>
          <div style="font-size: 10px; color: #64748b; font-family: monospace;">${fb.email || fb.userEmail || 'N/A'}</div>
        </td>
        <td style="padding: 10px; font-weight: 500; color: #334155;">${fb.company || 'N/A'}</td>
        <td style="padding: 10px; color: #475569;">${fb.service || fb.projectScope || 'N/A'}</td>
        <td style="padding: 10px; text-align: center; color: #f59e0b; font-weight: bold; font-size: 12px;">${fb.rating} ★</td>
        <td style="padding: 10px; font-style: italic; color: #475569; max-width: 250px;">"${fb.comment || fb.feedbackText || ''}"</td>
        <td style="padding: 10px; font-size: 10px; color: #64748b;">${new Date(fb.createdAt).toLocaleDateString()}</td>
        <td style="padding: 10px;">
          <span style="
            display: inline-block;
            padding: 2px 8px;
            font-size: 9px;
            font-weight: bold;
            font-family: monospace;
            border-radius: 4px;
            text-transform: uppercase;
            ${
              fb.status === 'Approved' ? 'background-color: #d1fae5; color: #065f46;' :
              fb.status === 'Rejected' ? 'background-color: #fee2e2; color: #991b1b;' :
              fb.status === 'Pending' ? 'background-color: #fef3c7; color: #92400e;' :
              'background-color: #e0f2fe; color: #075985;'
            }
          ">${fb.status || 'New'}</span>
        </td>
      </tr>
    `).join('');

    printWindow.document.write(`
      <html>
        <head>
          <title>AI-Solutions Feedback & Budget Reports</title>
          <style>
            body { font-family: 'Segoe UI', Arial, sans-serif; color: #1e293b; margin: 40px; }
            .header-container { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #4338ca; padding-bottom: 12px; margin-bottom: 20px; }
            .title { font-size: 22px; font-weight: 800; color: #1e1b4b; }
            .meta { font-size: 11px; color: #64748b; font-family: monospace; }
            table { width: 100%; border-collapse: collapse; margin-top: 10px; }
            th { background-color: #f8fafc; text-align: left; padding: 10px; font-size: 10px; text-transform: uppercase; color: #475569; border-bottom: 2px solid #cbd5e1; }
          </style>
        </head>
        <body>
          <div class="header-container">
            <div class="title">AI-Solutions — Client Feedback Executive Report</div>
            <div class="meta">Generated: ${new Date().toLocaleString()}</div>
          </div>
          <div style="font-size: 12px; margin-bottom: 15px; font-weight: 500;">
            Report Criteria: Total Records Found: <b>${filteredFeedbacks.length}</b>
          </div>
          <table>
            <thead>
              <tr>
                <th>Feedback ID</th>
                <th>Verification Code</th>
                <th>Client Info</th>
                <th>Company</th>
                <th>Service</th>
                <th style="text-align: center;">Rating</th>
                <th>Comments</th>
                <th>Submitted</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
          </table>
          <script>
            window.onload = function() {
              window.print();
              setTimeout(function() { window.close(); }, 500);
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const getStatusBadgeClass = (status?: string) => {
    switch (status) {
      case 'Approved':
        return 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30';
      case 'Rejected':
        return 'bg-rose-500/15 text-rose-400 border-rose-500/30';
      case 'Pending':
        return 'bg-amber-500/15 text-amber-400 border-amber-500/30';
      case 'Reviewed':
        return 'bg-indigo-500/15 text-indigo-400 border-indigo-500/30';
      case 'New':
      default:
        return 'bg-cyan-500/15 text-cyan-400 border-cyan-500/30';
    }
  };

  // Filter feedbacks securely based on search, service, rating, and status
  const filteredFeedbacks = feedbacks.filter(fb => {
    const name = fb.fullName || fb.userName || '';
    const email = fb.email || fb.userEmail || '';
    const comments = fb.comment || fb.feedbackText || '';
    const service = fb.service || fb.projectScope || '';
    const code = fb.verificationCode || '';
    const fId = fb.id || '';

    const matchesSearch = 
      name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      comments.toLowerCase().includes(searchQuery.toLowerCase()) ||
      service.toLowerCase().includes(searchQuery.toLowerCase()) ||
      code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      fId.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === 'All' || (fb.status || 'New') === statusFilter;

    let matchesRating = true;
    if (ratingFilter !== 'All') {
      matchesRating = fb.rating === parseInt(ratingFilter, 10);
    }

    const matchesService = serviceFilter === 'All' || service === serviceFilter;

    return matchesSearch && matchesStatus && matchesRating && matchesService;
  });

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-lg space-y-6 text-left">
      
      {/* Header Info */}
      <div className="border-b border-slate-800 pb-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h3 className="text-white font-display font-semibold text-sm uppercase tracking-wider flex items-center space-x-2">
            <Heart className="w-4 h-4 text-rose-500" />
            <span>Client Feedback Reviews Panel</span>
          </h3>
          <p className="text-[10px] text-slate-500 font-mono mt-0.5">
            Approve, reject, inspect, or edit verified reviews before they publish to the website stream.
          </p>
        </div>

        {/* Action Controls & Export */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleExportPDF}
            className="px-2.5 py-1.5 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 hover:text-indigo-300 border border-indigo-500/20 rounded-xl transition font-mono font-bold text-[9px] uppercase tracking-wider cursor-pointer flex items-center space-x-1"
            title="Export list to PDF / Print Report"
          >
            <FileText className="w-3 h-3" />
            <span>Export PDF</span>
          </button>
          
          <button
            onClick={handleExportExcel}
            className="px-2.5 py-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 hover:text-emerald-300 border border-emerald-500/20 rounded-xl transition font-mono font-bold text-[9px] uppercase tracking-wider cursor-pointer flex items-center space-x-1"
            title="Export for Microsoft Excel"
          >
            <Download className="w-3 h-3" />
            <span>Export Excel</span>
          </button>

          <button
            onClick={handleExportCSV}
            className="px-2.5 py-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 hover:text-rose-300 border border-rose-500/20 rounded-xl transition font-mono font-bold text-[9px] uppercase tracking-wider cursor-pointer flex items-center space-x-1"
          >
            <Layers className="w-3 h-3" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Advanced Search & Filter Bar */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
        {/* Search */}
        <div className="md:col-span-3 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search feedback..."
            className="w-full bg-slate-950/80 border border-slate-800/80 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500/50"
          />
        </div>

        {/* Service Filter */}
        <div className="md:col-span-3 relative flex items-center space-x-2 bg-slate-950/80 border border-slate-800/80 rounded-xl px-2.5">
          <Layers className="w-3.5 h-3.5 text-slate-550 shrink-0" />
          <span className="text-[9px] font-mono text-slate-500 uppercase">Service:</span>
          <select
            value={serviceFilter}
            onChange={(e) => setServiceFilter(e.target.value)}
            className="w-full bg-transparent text-xs text-slate-200 outline-none cursor-pointer py-1.5"
          >
            <option value="All" className="bg-slate-950">All Services</option>
            {uniqueServices.map(srv => (
              <option key={srv} value={srv} className="bg-slate-950">{srv}</option>
            ))}
          </select>
        </div>

        {/* Status Filter */}
        <div className="md:col-span-3 relative flex items-center space-x-2 bg-slate-950/80 border border-slate-800/80 rounded-xl px-2.5">
          <Filter className="w-3.5 h-3.5 text-slate-550 shrink-0" />
          <span className="text-[9px] font-mono text-slate-500 uppercase">Status:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full bg-transparent text-xs text-slate-200 outline-none cursor-pointer py-1.5"
          >
            <option value="All" className="bg-slate-950">All Statuses</option>
            <option value="New" className="bg-slate-950">New</option>
            <option value="Pending" className="bg-slate-950">Pending</option>
            <option value="Approved" className="bg-slate-950">Approved</option>
            <option value="Rejected" className="bg-slate-950">Rejected</option>
            <option value="Reviewed" className="bg-slate-950">Reviewed</option>
          </select>
        </div>

        {/* Rating Filter */}
        <div className="md:col-span-3 relative flex items-center space-x-2 bg-slate-950/80 border border-slate-800/80 rounded-xl px-2.5">
          <Star className="w-3.5 h-3.5 text-slate-550 shrink-0" />
          <span className="text-[9px] font-mono text-slate-500 uppercase">Rating:</span>
          <select
            value={ratingFilter}
            onChange={(e) => setRatingFilter(e.target.value)}
            className="w-full bg-transparent text-xs text-slate-200 outline-none cursor-pointer py-1.5"
          >
            <option value="All" className="bg-slate-950">All Ratings</option>
            <option value="5" className="bg-slate-950">5 Stars</option>
            <option value="4" className="bg-slate-950">4 Stars</option>
            <option value="3" className="bg-slate-950">3 Stars</option>
            <option value="2" className="bg-slate-950">2 Stars</option>
            <option value="1" className="bg-slate-950">1 Star</option>
          </select>
        </div>
      </div>

      {/* Feedbacks Stream Table */}
      <div className="overflow-x-auto border border-slate-800 rounded-xl">
        <table className="w-full text-left text-xs border-collapse font-sans">
          <thead className="bg-slate-950/80 text-indigo-400 font-mono border-b border-slate-800 uppercase tracking-widest text-[9px] font-bold">
            <tr>
              <th className="p-4">ID &amp; Code</th>
              <th className="p-4">Client Profile</th>
              <th className="p-4">Service &amp; Company</th>
              <th className="p-4">Rating</th>
              <th className="p-4">Approval Status</th>
              <th className="p-4 text-center">Approve / Reject</th>
              <th className="p-4 text-right">Operations</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {filteredFeedbacks.length > 0 ? (
              filteredFeedbacks.map((fb) => (
                <tr key={fb.id} className="hover:bg-slate-950/30 text-slate-300 transition-colors">
                  <td className="p-4">
                    <div className="font-mono text-[9px] text-slate-500 uppercase">{fb.id}</div>
                    <div className="font-mono text-[10px] text-indigo-400 font-bold tracking-tight select-all mt-0.5">{fb.verificationCode || 'N/A'}</div>
                  </td>
                  <td className="p-4">
                    <div className="font-semibold text-white">{fb.fullName || fb.userName}</div>
                    <div className="text-[10px] text-slate-500 font-mono select-all mt-0.5">{fb.email || fb.userEmail}</div>
                  </td>
                  <td className="p-4 font-sans text-[11px] max-w-[200px]">
                    <div className="font-medium text-slate-200 truncate" title={fb.service || fb.projectScope}>
                      {fb.service || fb.projectScope}
                    </div>
                    <div className="text-[10px] text-slate-500 mt-0.5 truncate">{fb.company || 'N/A'}</div>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center space-x-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star 
                           key={i} 
                           className={`w-3.5 h-3.5 ${
                             i < fb.rating 
                               ? 'fill-amber-400 text-amber-500' 
                               : 'text-slate-700'
                           }`} 
                        />
                      ))}
                    </div>
                  </td>
                  <td className="p-4">
                    <span className={`font-mono text-[9px] font-bold px-2 py-0.5 rounded border uppercase tracking-wider ${getStatusBadgeClass(fb.status || 'New')}`}>
                      {fb.status || 'New'}
                    </span>
                  </td>
                  
                  {/* Approve / Reject Actions */}
                  <td className="p-4 text-center">
                    <div className="inline-flex items-center space-x-1">
                      <button
                        onClick={() => handleStatusUpdate(fb.id, 'Approved')}
                        disabled={updatingId === fb.id}
                        className="p-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 rounded-lg transition border border-emerald-500/25 cursor-pointer disabled:opacity-50"
                        title="Approve Review"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleStatusUpdate(fb.id, 'Rejected')}
                        disabled={updatingId === fb.id}
                        className="p-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 rounded-lg transition border border-rose-500/25 cursor-pointer disabled:opacity-50"
                        title="Reject Review"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>

                  <td className="p-4 text-right space-x-1 whitespace-nowrap">
                    <button
                      onClick={() => setActiveFeedback(fb)}
                      className="p-1.5 text-slate-400 hover:text-cyan-400 rounded-lg transition inline-flex cursor-pointer"
                      title="Inspect full feedback details"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleStartEdit(fb)}
                      className="p-1.5 text-slate-400 hover:text-indigo-400 rounded-lg transition inline-flex cursor-pointer"
                      title="Edit feedback record"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(fb.id)}
                      disabled={deletingId === fb.id}
                      className="p-1.5 text-slate-400 hover:text-rose-500 rounded-lg transition inline-flex cursor-pointer"
                      title="Delete feedback review permanently"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={7} className="p-10 text-center text-slate-500 font-mono text-xs">
                  No feedback records matched the active filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* DETAIL DIALOG POPUP */}
      {activeFeedback && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-150 text-left">
            
            <div className="px-6 py-4.5 bg-slate-950 border-b border-slate-850 flex items-center justify-between">
              <div>
                <h3 className="font-display font-semibold text-xs text-indigo-400 uppercase tracking-wider">Client Feedback Detail</h3>
                <p className="text-[10px] text-slate-500 font-mono mt-0.5">
                  Logged: {new Date(activeFeedback.createdAt).toLocaleString()}
                </p>
              </div>
              <button
                onClick={() => setActiveFeedback(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white transition hover:bg-slate-850"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              
              {/* Client Info Block */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-950/45 p-3 rounded-xl border border-slate-850">
                  <div className="text-[9px] uppercase font-mono text-slate-500">Corporate Client</div>
                  <div className="text-xs font-bold text-white mt-1">{activeFeedback.fullName || activeFeedback.userName}</div>
                  <div className="text-[10px] text-slate-400 font-mono mt-0.5 select-all">{activeFeedback.email || activeFeedback.userEmail}</div>
                  <div className="text-[8px] text-indigo-400 font-mono mt-1 select-all">Code: {activeFeedback.verificationCode || 'N/A'}</div>
                </div>

                <div className="bg-slate-950/45 p-3 rounded-xl border border-slate-850">
                  <div className="text-[9px] uppercase font-mono text-slate-500">Company Affiliation</div>
                  <div className="text-xs font-bold text-white mt-1">{activeFeedback.company || 'N/A'}</div>
                  <div className="text-[10px] text-teal-400 font-mono font-bold mt-1">Budget: ${Number(activeFeedback.budget).toLocaleString()}</div>
                </div>
              </div>

              {/* Project Scope name */}
              <div className="space-y-1">
                <div className="text-[9px] uppercase font-mono text-slate-400">Assigned Deliverable Scope</div>
                <div className="text-xs font-semibold text-slate-200 bg-slate-950/40 p-2.5 rounded-lg border border-slate-850 font-mono">
                  {activeFeedback.service || activeFeedback.projectScope}
                </div>
              </div>

              {/* Review Comments Box */}
              <div className="space-y-1.5">
                <div className="text-[9px] uppercase font-mono text-slate-450">Client Review Comments</div>
                <p className="text-xs text-slate-350 leading-relaxed italic bg-slate-950/60 p-4 rounded-2xl border border-slate-850">
                  "{activeFeedback.comment || activeFeedback.feedbackText}"
                </p>
              </div>

              {/* Status and quick approvals */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-slate-950/40 p-3.5 border border-slate-850 rounded-2xl">
                <div className="flex items-center space-x-2">
                  <span className="text-[10px] font-mono text-slate-500 uppercase">Status:</span>
                  <span className={`font-mono text-[9px] font-bold px-2 py-0.5 rounded border uppercase tracking-wider ${getStatusBadgeClass(activeFeedback.status || 'New')}`}>
                    {activeFeedback.status || 'New'}
                  </span>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => handleStatusUpdate(activeFeedback.id, 'Approved')}
                    className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-mono text-[9px] font-bold rounded uppercase transition cursor-pointer"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => handleStatusUpdate(activeFeedback.id, 'Rejected')}
                    className="px-2.5 py-1 bg-rose-600 hover:bg-rose-500 text-white font-mono text-[9px] font-bold rounded uppercase transition cursor-pointer"
                  >
                    Reject
                  </button>
                </div>
              </div>

            </div>

            <div className="px-6 py-4 bg-slate-950 border-t border-slate-850 flex justify-end space-x-2">
              <button
                onClick={() => {
                  setActiveFeedback(null);
                  handleStartEdit(activeFeedback);
                }}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl transition cursor-pointer"
              >
                Edit Records
              </button>
              <button
                onClick={() => setActiveFeedback(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-750 text-slate-200 font-bold text-xs rounded-xl transition cursor-pointer"
              >
                Close View
              </button>
            </div>

          </div>
        </div>
      )}

      {/* EDIT MODAL DIALOG */}
      {editingFeedback && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-150 text-left">
            
            <form onSubmit={handleSaveEdit}>
              <div className="px-6 py-4.5 bg-slate-950 border-b border-slate-850 flex items-center justify-between">
                <div>
                  <h3 className="font-display font-semibold text-xs text-indigo-400 uppercase tracking-wider">Edit Client Feedback</h3>
                  <p className="text-[10px] text-slate-500 font-mono mt-0.5">
                    Modifying review data for ID: {editingFeedback.id}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingFeedback(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white transition hover:bg-slate-850"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-6 space-y-4">
                {/* Full name & Email */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-mono uppercase text-slate-400">Customer Name</label>
                    <input
                      type="text"
                      value={editFullName}
                      onChange={(e) => setEditFullName(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-mono uppercase text-slate-400">Email Address</label>
                    <input
                      type="email"
                      value={editEmail}
                      onChange={(e) => setEditEmail(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                {/* Company & Service */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-mono uppercase text-slate-400">Company Name</label>
                    <input
                      type="text"
                      value={editCompany}
                      onChange={(e) => setEditCompany(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-mono uppercase text-slate-400">Selected Service</label>
                    <input
                      type="text"
                      value={editService}
                      onChange={(e) => setEditService(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                {/* Rating */}
                <div className="space-y-1.5">
                  <label className="text-[9px] font-mono uppercase text-slate-400 block">Rating</label>
                  <select
                    value={editRating}
                    onChange={(e) => setEditRating(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value={5}>5 Stars - Outstanding</option>
                    <option value={4}>4 Stars - Very Good</option>
                    <option value={3}>3 Stars - Satisfactory</option>
                    <option value={2}>2 Stars - Needs Improvement</option>
                    <option value={1}>1 Star - Poor</option>
                  </select>
                </div>

                {/* Comments */}
                <div className="space-y-1.5">
                  <label className="text-[9px] font-mono uppercase text-slate-400">Comment Text</label>
                  <textarea
                    rows={3}
                    value={editComment}
                    onChange={(e) => setEditComment(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-850 rounded-xl p-3 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 resize-none"
                  />
                </div>
              </div>

              <div className="px-6 py-4 bg-slate-950 border-t border-slate-850 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setEditingFeedback(null)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-750 text-slate-200 font-bold text-xs rounded-xl transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl transition cursor-pointer flex items-center space-x-1.5"
                >
                  {savingEdit ? (
                    <>
                      <Loader2 className="w-3 h-3 animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <>
                      <Check className="w-3 h-3" />
                      <span>Save Changes</span>
                    </>
                  )}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
}
