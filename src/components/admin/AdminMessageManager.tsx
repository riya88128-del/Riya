import React, { useState } from 'react';
import { 
  Layers, Trash2, Eye, X, Loader2, CheckCircle2, 
  Search, Filter, Reply, Calendar, User, Mail, 
  Phone, Globe, Briefcase, ChevronRight, MessageSquare,
  Edit, FileText, FileSpreadsheet, FileDown, Printer, Check
} from 'lucide-react';
import { Inquiry } from '../../types';
import { exportToCSV } from './exportUtils';

interface AdminMessageManagerProps {
  inquiries: Inquiry[];
  adminToken: string | null;
  adminName?: string;
  onRefresh: () => void;
}

const generateEmailTemplate = (inquiry: Inquiry, adminName: string) => {
  const customerName = inquiry.fullName || 'Valued Partner';
  const companyPart = inquiry.company ? ` of ${inquiry.company}` : '';
  const dateFormatted = inquiry.createdAt ? new Date(inquiry.createdAt).toLocaleDateString(undefined, { dateStyle: 'long' }) : 'recently';
  const refId = inquiry.quotationRef || inquiry.inquiryId || inquiry.id;
  const admin = adminName || 'Admin Specialist';

  return `Dear ${customerName}${companyPart},

Thank you for contacting AI-Solutions. We successfully received your project inquiry submission on ${dateFormatted}.

We have successfully reviewed your parameters and requirements (Reference: ${refId}) and appreciate the opportunity to co-design with you.

Our technical Systems Panel is currently evaluating your specifications to determine the most suitable software automation solution. If additional hardware target details are needed, one of our specialists will contact you.

Should you have any further questions, please feel free to reply directly to this email.

Kind regards,

${admin}
AI-Solutions
info@ai-solutions.sunderland.uk
Sunderland Enterprise Hub
Sunderland, United Kingdom`;
};

export default function AdminMessageManager({ inquiries, adminToken, adminName = 'admin', onRefresh }: AdminMessageManagerProps) {
  const [activeInquiry, setActiveInquiry] = useState<Inquiry | null>(null);
  const [editingInquiry, setEditingInquiry] = useState<Inquiry | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [savingInquiry, setSavingInquiry] = useState(false);
  
  // Search and Filtering states
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  
  // Response states
  const [replySubject, setReplySubject] = useState('');
  const [replyText, setReplyText] = useState('');
  const [sendingReply, setSendingReply] = useState(false);
  const [replySuccessMessage, setReplySuccessMessage] = useState<string | null>(null);

  // Email expand state
  const [expandedReplyId, setExpandedReplyId] = useState<string | null>(null);

  // Toast State
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Status list options
  const statusOptions = ['All', 'New', 'In Progress', 'Responded', 'Closed', 'Pending', 'Completed'];

  // Parse total estimated revenue dynamically for report meta
  const totalRevenue = React.useMemo(() => {
    return inquiries.reduce((sum, inq) => {
      if (!inq.estimatedBudget) return sum;
      const matches = inq.estimatedBudget.replace(/,/g, '').match(/\d+/g);
      if (matches && matches.length > 0) {
        const vals = matches.map(Number);
        const maxVal = Math.max(...vals);
        return sum + maxVal;
      }
      return sum;
    }, 0);
  }, [inquiries]);

  // Export 1: CSV Export
  const handleExportCSV = () => {
    const headers = [
      'ID', 'Inquiry ID', 'Quotation Reference', 'Customer Name', 'Email', 'Phone Number',
      'Company Name', 'Country', 'Job Title', 'Selected Service', 'Estimated Budget',
      'Estimated Delivery Time', 'Project Requirements', 'Hardware Requirements',
      'Inquiry Status', 'Follow-up Status', 'Date Submitted'
    ];
    const keyMap: Record<string, string> = {
      'ID': 'id',
      'Inquiry ID': 'inquiryId',
      'Quotation Reference': 'quotationRef',
      'Customer Name': 'fullName',
      'Email': 'email',
      'Phone Number': 'phone',
      'Company Name': 'company',
      'Country': 'country',
      'Job Title': 'jobTitle',
      'Selected Service': 'selectedService',
      'Estimated Budget': 'estimatedBudget',
      'Estimated Delivery Time': 'estimatedDeliveryTime',
      'Project Requirements': 'jobRequirement',
      'Hardware Requirements': 'hardwareRequirements',
      'Inquiry Status': 'status',
      'Follow-up Status': 'followUpStatus',
      'Date Submitted': 'createdAt'
    };
    
    // Format hardware requirements specifically for CSV row representation
    const formattedData = inquiries.map(inq => {
      let hwStr = '';
      if (inq.hardwareRequirements) {
        hwStr = `Processor: ${inq.hardwareRequirements.processor || 'N/A'}, RAM: ${inq.hardwareRequirements.ram || 'N/A'}, Storage: ${inq.hardwareRequirements.storage || 'N/A'}, OS: ${inq.hardwareRequirements.os || 'N/A'}`;
      }
      return {
        ...inq,
        hardwareRequirements: hwStr
      };
    });
    
    exportToCSV(formattedData, headers, keyMap, 'customer-inquiries-export.csv');
  };

  // Export 2: Excel Export (Formatted XLS HTML)
  const handleExportExcel = () => {
    const headers = [
      'Inquiry ID', 'Quotation Reference', 'Customer Name', 'Email', 'Phone',
      'Company', 'Country', 'Job Title', 'Selected Service', 'Estimated Budget',
      'Estimated Delivery Time', 'Project Requirements', 'Hardware Requirements',
      'Inquiry Status', 'Follow-up Status', 'Date Submitted'
    ];
    
    let xlsContent = '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">';
    xlsContent += '<head><meta charset="utf-8" /><style>table { border-collapse: collapse; } th { background-color: #0c4a6e; color: #ffffff; font-weight: bold; } td, th { border: 1px solid #cbd5e1; padding: 6px; text-align: left; font-family: sans-serif; }</style></head><body>';
    xlsContent += '<table><thead><tr>';
    headers.forEach(h => { xlsContent += `<th>${h}</th>`; });
    xlsContent += '</tr></thead><tbody>';
    
    inquiries.forEach(inq => {
      const hwStr = inq.hardwareRequirements ? `Processor: ${inq.hardwareRequirements.processor || 'N/A'}, RAM: ${inq.hardwareRequirements.ram || 'N/A'}, Storage: ${inq.hardwareRequirements.storage || 'N/A'}, OS: ${inq.hardwareRequirements.os || 'N/A'}` : 'N/A';
      xlsContent += '<tr>';
      xlsContent += `<td>${inq.inquiryId || 'N/A'}</td>`;
      xlsContent += `<td>${inq.quotationRef || 'N/A'}</td>`;
      xlsContent += `<td>${inq.fullName || 'N/A'}</td>`;
      xlsContent += `<td>${inq.email || 'N/A'}</td>`;
      xlsContent += `<td>${inq.phone || 'N/A'}</td>`;
      xlsContent += `<td>${inq.company || 'N/A'}</td>`;
      xlsContent += `<td>${inq.country || 'N/A'}</td>`;
      xlsContent += `<td>${inq.jobTitle || 'N/A'}</td>`;
      xlsContent += `<td>${inq.selectedService || 'N/A'}</td>`;
      xlsContent += `<td>${inq.estimatedBudget || 'N/A'}</td>`;
      xlsContent += `<td>${inq.estimatedDeliveryTime || 'N/A'}</td>`;
      xlsContent += `<td>${(inq.jobRequirement || '').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</td>`;
      xlsContent += `<td>${hwStr}</td>`;
      xlsContent += `<td>${inq.status || 'New'}</td>`;
      xlsContent += `<td>${inq.followUpStatus || 'None'}</td>`;
      xlsContent += `<td>${new Date(inq.createdAt || new Date()).toLocaleString()}</td>`;
      xlsContent += '</tr>';
    });
    
    xlsContent += '</tbody></table></body></html>';
    
    const blob = new Blob([xlsContent], { type: 'application/vnd.ms-excel' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'customer-inquiries-export.xls';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Export 3: PDF Printable Document Window
  const handleExportPDF = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('Popup blocker prevented PDF generation. Please enable popups.');
      return;
    }
    
    let html = `
      <html>
        <head>
          <title>AI-Solutions Official Inquiries Report</title>
          <style>
            body { font-family: 'Segoe UI', Arial, sans-serif; color: #1e293b; padding: 40px; }
            .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 3px solid #0ea5e9; padding-bottom: 20px; margin-bottom: 30px; }
            .logo { font-size: 24px; font-weight: bold; }
            .logo span { color: #0ea5e9; }
            .title { font-size: 14px; text-transform: uppercase; letter-spacing: 1px; color: #64748b; font-weight: bold; }
            .meta-grid { display: grid; grid-template-cols: 1fr 1fr; gap: 20px; margin-bottom: 30px; background-color: #f8fafc; padding: 20px; border-radius: 12px; border: 1px solid #e2e8f0; }
            .meta-item { font-size: 13px; line-height: 1.6; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; font-size: 11px; }
            th { background-color: #0f172a; color: #ffffff; text-transform: uppercase; font-size: 10px; font-weight: bold; letter-spacing: 0.5px; padding: 10px; text-align: left; }
            td { border: 1px solid #cbd5e1; padding: 10px; text-align: left; }
            tr:nth-child(even) { background-color: #f8fafc; }
            .footer { margin-top: 50px; text-align: center; font-size: 11px; color: #94a3b8; border-top: 1px solid #e2e8f0; padding-top: 20px; }
            @media print {
              button { display: none; }
              body { padding: 0; }
            }
          </style>
        </head>
        <body>
          <div style="text-align: right; margin-bottom: 20px;">
            <button onclick="window.print()" style="padding: 8px 16px; background-color: #0ea5e9; color: white; border: none; font-weight: bold; border-radius: 6px; cursor: pointer;">Print / Save as PDF</button>
          </div>
          <div class="header">
            <div class="logo">AI<span>-Solutions</span></div>
            <div class="title">Corporate Inquiries & Quotations Registry</div>
          </div>
          <div class="meta-grid">
            <div class="meta-item">
              <strong>Report Scope:</strong> Active Corporate Inbound Leads<br/>
              <strong>Total Registry Items:</strong> ${inquiries.length}<br/>
              <strong>Total Estimated Revenue:</strong> £${totalRevenue.toLocaleString()}
            </div>
            <div class="meta-item" style="text-align: right;">
              <strong>Date Generated:</strong> ${new Date().toLocaleString()}<br/>
               <strong>Authorized by:</strong> Systems Panel Administrator
            </div>
          </div>
          <table>
            <thead>
              <tr>
                <th>Ref / ID</th>
                <th>Customer Details</th>
                <th>Designation</th>
                <th>Service & Budget</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
    `;
    
    inquiries.forEach(inq => {
      const refNo = inq.quotationRef || inq.inquiryId || inq.id;
      const designStr = inq.company ? `${inq.jobTitle || 'Rep'} @ ${inq.company}` : 'Private Enterprise';
      const svcStr = inq.selectedService ? `${inq.selectedService} (${inq.estimatedBudget || 'N/A'})` : 'Standard Inquiry';
      html += `
        <tr>
          <td><strong>${refNo}</strong></td>
          <td><strong>${inq.fullName}</strong><br/>${inq.email}<br/>${inq.phone || 'N/A'}</td>
          <td>${designStr}<br/>${inq.country || 'N/A'}</td>
          <td>${svcStr}<br/>Delivery: ${inq.estimatedDeliveryTime || 'N/A'}</td>
          <td><span style="font-weight: bold; text-transform: uppercase;">${inq.status || 'New'}</span><br/>Follow-Up: ${inq.followUpStatus || 'None'}</td>
        </tr>
      `;
    });
    
    html += `
            </tbody>
          </table>
          <div class="footer">
            <p>© ${new Date().getFullYear()} AI-Solutions. Sunderland Enterprise Hub, UK. Confidential Corporate Intel Report.</p>
          </div>
        </body>
      </html>
    `;
    
    printWindow.document.write(html);
    printWindow.document.close();
  };

  const getStatusBadgeClass = (status?: string) => {
    switch (status) {
      case 'New':
        return 'bg-cyan-500/15 text-cyan-400 border-cyan-500/30';
      case 'In Progress':
        return 'bg-amber-500/15 text-amber-400 border-amber-500/30';
      case 'Responded':
        return 'bg-blue-500/15 text-blue-400 border-blue-500/30';
      case 'Closed':
        return 'bg-rose-500/15 text-rose-400 border-rose-500/30';
      case 'Completed':
        return 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30';
      default:
        return 'bg-slate-500/15 text-slate-400 border-slate-500/30';
    }
  };

  const handleStatusChange = async (inqID: string, nextStatus: string) => {
    setUpdatingId(inqID);
    try {
      const response = await fetch(`/api/inquiries/${inqID}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminToken}`
        },
        body: JSON.stringify({ status: nextStatus })
      });
      if (response.ok) {
        const updatedInq = await response.json();
        onRefresh();
        if (activeInquiry && activeInquiry.id === inqID) {
          setActiveInquiry(updatedInq);
        }
        setToast({
          type: 'success',
          message: `Inquiry status modified to "${nextStatus}"`
        });
        setTimeout(() => setToast(null), 4000);
      }
    } catch (err) {
      console.error('Error modifying status:', err);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleApprovalChange = async (inqID: string, nextApprovalStatus: string) => {
    setUpdatingId(inqID);
    try {
      const response = await fetch(`/api/inquiries/${inqID}/approval`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminToken}`
        },
        body: JSON.stringify({ approvalStatus: nextApprovalStatus })
      });
      if (response.ok) {
        const data = await response.json();
        onRefresh();
        if (activeInquiry && activeInquiry.id === inqID) {
          setActiveInquiry({
            ...activeInquiry,
            approvalStatus: data.approvalStatus
          });
        }
        setToast({
          type: 'success',
          message: `Service registration approval status modified to "${nextApprovalStatus}"`
        });
        setTimeout(() => setToast(null), 4000);
      }
    } catch (err) {
      console.error('Error modifying approval status:', err);
    } finally {
      setUpdatingId(null);
    }
  };

  // Convert a standard inquiry into a formal quotation
  const handleGenerateQuotation = async (inq: Inquiry) => {
    setUpdatingId(inq.id);
    const year = new Date().getFullYear();
    const randNum = Math.floor(1000 + Math.random() * 9000);
    const mockRef = `QUO-${year}-${randNum}`;

    try {
      const response = await fetch(`/api/inquiries/${inq.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminToken}`
        },
        body: JSON.stringify({
          quotationRef: mockRef,
          estimatedBudget: inq.estimatedBudget || '£1,500 – £3,500',
          estimatedDeliveryTime: inq.estimatedDeliveryTime || '3–5 Weeks',
          isQuotation: true,
          status: 'In Progress'
        })
      });

      if (response.ok) {
        const updated = await response.json();
        onRefresh();
        if (activeInquiry && activeInquiry.id === inq.id) {
          setActiveInquiry(updated);
        }
        setToast({
          type: 'success',
          message: `Formal Quotation Reference generated: ${mockRef}. Lead upgraded.`
        });
        setTimeout(() => setToast(null), 5000);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim() || !replySubject.trim() || !activeInquiry) return;

    // Basic email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!activeInquiry.email || !emailRegex.test(activeInquiry.email.trim())) {
      setToast({
        type: 'error',
        message: 'Invalid or missing customer email address. Cannot transmit reply.'
      });
      setTimeout(() => setToast(null), 5000);
      return;
    }

    setSendingReply(true);
    setReplySuccessMessage(null);
    try {
      const response = await fetch(`/api/inquiries/${activeInquiry.id}/reply`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminToken}`
        },
        body: JSON.stringify({ 
          message: replyText.trim(),
          subject: replySubject.trim(),
          recipientEmail: activeInquiry.email,
          status: 'Sent'
        })
      });

      if (response.ok) {
        const data = await response.json();
        // Update local active modal view with the new status and replies list
        if (data && data.inquiry) {
          setActiveInquiry(data.inquiry);
        }
        setReplyText('');
        setReplySubject('');
        setReplySuccessMessage('Reply logged and simulation email transmitted successfully!');
        
        // Dispatch success Toast
        setToast({
          type: 'success',
          message: `Follow-up email sent successfully to ${activeInquiry.email}.`
        });
        setTimeout(() => setToast(null), 5000);

        onRefresh();
        setTimeout(() => setReplySuccessMessage(null), 4000);
      } else {
        throw new Error('Server rejected reply dispatch.');
      }
    } catch (err) {
      console.error(err);
      setToast({
        type: 'error',
        message: 'Email delivery failed. Please try again.'
      });
      setTimeout(() => setToast(null), 5000);
    } finally {
      setSendingReply(false);
    }
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingInquiry) return;

    setSavingInquiry(true);
    try {
      const response = await fetch(`/api/inquiries/${editingInquiry.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminToken}`
        },
        body: JSON.stringify(editingInquiry)
      });

      if (response.ok) {
        const updated = await response.json();
        onRefresh();
        if (activeInquiry && activeInquiry.id === editingInquiry.id) {
          setActiveInquiry(updated);
        }
        setEditingInquiry(null);
        setToast({
          type: 'success',
          message: `Inquiry settings updated successfully.`
        });
        setTimeout(() => setToast(null), 4000);
      } else {
        throw new Error('Edit failed');
      }
    } catch (err) {
      console.error(err);
      alert('Failed to save inquiry changes.');
    } finally {
      setSavingInquiry(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Purge customer inquiry logs permanently?')) return;
    try {
      const response = await fetch(`/api/inquiries/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${adminToken}`
        }
      });
      if (response.ok) {
        onRefresh();
        setActiveInquiry(null);
        setToast({
          type: 'success',
          message: 'Client logs deleted from systems panels.'
        });
        setTimeout(() => setToast(null), 4000);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Filter inquiries based on searches & selected status tabs
  const filteredInquiries = inquiries.filter(inq => {
    const term = searchQuery.toLowerCase();
    const matchesSearch = 
      inq.fullName.toLowerCase().includes(term) ||
      inq.email.toLowerCase().includes(term) ||
      (inq.inquiryId && inq.inquiryId.toLowerCase().includes(term)) ||
      (inq.quotationRef && inq.quotationRef.toLowerCase().includes(term)) ||
      (inq.company && inq.company.toLowerCase().includes(term)) ||
      (inq.jobTitle && inq.jobTitle.toLowerCase().includes(term)) ||
      (inq.jobRequirement && inq.jobRequirement.toLowerCase().includes(term));

    const matchesStatus = statusFilter === 'All' || inq.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-lg space-y-6">
      
      {/* Toast Notification Container */}
      {toast && (
        <div className="fixed top-5 right-5 z-[100] max-w-sm w-full bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-4 flex items-start space-x-3 animate-in slide-in-from-top-5 duration-300 text-left">
          <div className="shrink-0 mt-0.5">
            {toast.type === 'success' ? (
              <div className="p-1.5 bg-emerald-500/10 rounded-lg text-emerald-400 border border-emerald-500/20">
                <CheckCircle2 className="w-4 h-4" />
              </div>
            ) : (
              <div className="p-1.5 bg-rose-500/10 rounded-lg text-rose-400 border border-rose-500/20">
                <X className="w-4 h-4" />
              </div>
            )}
          </div>
          <div className="flex-1 text-left">
            <h4 className="text-xs font-bold text-white uppercase tracking-wide font-mono">
              {toast.type === 'success' ? 'Admin Log Notification' : 'Delivery Failure'}
            </h4>
            <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">{toast.message}</p>
          </div>
          <button 
            onClick={() => setToast(null)}
            className="text-slate-500 hover:text-slate-300 transition shrink-0 self-start"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Header Info */}
      <div className="border-b border-slate-800 pb-5 text-left w-full flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h3 className="text-white font-display font-semibold text-sm uppercase tracking-wider flex items-center space-x-2">
            <Layers className="w-4 h-4 text-cyan-400" />
            <span>Customer Inquiries & Quotations Logs</span>
          </h3>
          <p className="text-[10px] text-slate-500 font-mono mt-0.5">Review customer specifications, hardware setups, cost proposals, and co-design requests.</p>
        </div>
        
        {/* Statistics Summary */}
        <div className="flex flex-wrap items-center gap-3 text-[10px] font-mono text-slate-400">
          <span>Inquiries: <strong className="text-white">{inquiries.filter(i => !i.quotationRef).length}</strong></span>
          <span className="text-slate-800">•</span>
          <span>Quotations: <strong className="text-cyan-400">{inquiries.filter(i => !!i.quotationRef).length}</strong></span>
          <span className="text-slate-800">•</span>
          <span>Revenue: <strong className="text-emerald-400">£{totalRevenue.toLocaleString()}</strong></span>
          <span className="text-slate-800">•</span>
          <div className="flex items-center space-x-1">
            <button
              onClick={handleExportCSV}
              className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-755 text-slate-200 border border-slate-700 rounded-lg transition font-bold text-[9px] uppercase tracking-wider cursor-pointer"
              title="Export as CSV"
            >
              CSV
            </button>
            <button
              onClick={handleExportExcel}
              className="px-2.5 py-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 rounded-lg transition font-bold text-[9px] uppercase tracking-wider cursor-pointer"
              title="Export as Excel"
            >
              Excel
            </button>
            <button
              onClick={handleExportPDF}
              className="px-2.5 py-1.5 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 border border-cyan-500/20 rounded-lg transition font-bold text-[9px] uppercase tracking-wider cursor-pointer"
              title="Export as Printable PDF"
            >
              Print PDF
            </button>
          </div>
        </div>
      </div>

      {/* Advanced Search & Filter Bar */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
        {/* Search Input */}
        <div className="md:col-span-7 relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search inquiries by name, email, ID, quotation reference, hardware description..."
            className="w-full bg-slate-950/80 border border-slate-800/80 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500/50 transition-colors"
          />
        </div>

        {/* Status Filter Dropdown */}
        <div className="md:col-span-5 relative flex items-center space-x-2 bg-slate-950/80 border border-slate-800/80 rounded-xl px-3 py-1">
          <Filter className="w-3.5 h-3.5 text-slate-550 shrink-0" />
          <span className="text-[10px] font-mono text-slate-500 uppercase shrink-0">Status:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full bg-transparent text-xs text-slate-200 outline-none cursor-pointer font-semibold py-1.5"
          >
            {statusOptions.map(opt => (
              <option key={opt} value={opt} className="bg-slate-950 text-slate-200">{opt}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Inquiry Logs list & table */}
      <div className="overflow-x-auto border border-slate-800 rounded-xl">
        <table className="w-full text-left text-xs border-collapse font-sans">
          <thead className="bg-slate-950/80 text-cyan-400 font-mono border-b border-slate-800 uppercase tracking-widest text-[9px] font-bold">
            <tr>
              <th className="p-4">Reference / Name</th>
              <th className="p-4">Enterprise / Location</th>
              <th className="p-4">Selected Service & Budget</th>
              <th className="p-4">Operational Status</th>
              <th className="p-4 text-right">Gate Operations</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {filteredInquiries.length > 0 ? (
              filteredInquiries.map((inq) => {
                const refNo = inq.quotationRef || inq.inquiryId || inq.id;
                const isQuo = !!inq.quotationRef;
                return (
                  <tr key={inq.id} className="hover:bg-slate-950/30 text-slate-300 transition-colors">
                    <td className="p-4 font-semibold text-white">
                      <div className="flex flex-col">
                        <span className="flex items-center gap-1.5">
                          {inq.fullName}
                          {isQuo ? (
                            <span className="px-1.5 py-0.2 bg-indigo-500/10 text-indigo-400 text-[8px] border border-indigo-500/20 font-mono uppercase tracking-widest rounded">Quotation</span>
                          ) : (
                            <span className="px-1.5 py-0.2 bg-cyan-500/10 text-cyan-400 text-[8px] border border-cyan-500/20 font-mono uppercase tracking-widest rounded">Inquiry</span>
                          )}
                        </span>
                        <span className="text-[9px] font-mono text-slate-550 font-semibold mt-0.5">{refNo}</span>
                      </div>
                    </td>
                    <td className="p-4 font-mono text-[11px] text-slate-400">
                      <div className="flex flex-col">
                        <span>{inq.company ? `${inq.jobTitle || 'Representative'} @ ${inq.company}` : 'Private Enterprise'}</span>
                        <span className="text-[9px] text-slate-500">{inq.country || 'No Location'} &bull; {inq.email}</span>
                      </div>
                    </td>
                    <td className="p-4 text-[11px]">
                      <div className="flex flex-col">
                        <span className="font-semibold text-slate-200">{inq.selectedService || 'Standard Audit'}</span>
                        <span className="text-[9px] font-mono text-sky-400 mt-0.5">{inq.estimatedBudget || 'N/A'} &bull; Delivery: {inq.estimatedDeliveryTime || 'N/A'}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <select
                        value={inq.status || 'New'}
                        disabled={updatingId === inq.id}
                        onChange={(e) => handleStatusChange(inq.id, e.target.value)}
                        className={`font-mono text-[10px] font-bold px-2.5 py-1 rounded border uppercase tracking-wider bg-transparent cursor-pointer transition ${getStatusBadgeClass(inq.status || 'New')}`}
                        title="Click to change status"
                      >
                        {statusOptions.filter(o => o !== 'All').map(opt => (
                          <option key={opt} value={opt} className="bg-slate-950 text-slate-200">{opt}</option>
                        ))}
                      </select>
                    </td>
                    <td className="p-4 text-right space-x-1.5 whitespace-nowrap">
                      <button
                        onClick={() => {
                          setActiveInquiry(inq);
                          setReplySubject(`AI-Solutions – Follow-Up Regarding Your Lead Reference: ${refNo}`);
                          setReplyText(generateEmailTemplate(inq, adminName));
                          setExpandedReplyId(null);
                        }}
                        className="p-1.5 text-slate-400 hover:text-cyan-400 hover:bg-slate-850 rounded-lg transition"
                        title="Inspect details, view hardware target, and log reply"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setEditingInquiry(inq)}
                        className="p-1.5 text-slate-400 hover:text-indigo-400 hover:bg-slate-850 rounded-lg transition"
                        title="Edit specifications or hardware specs"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      {!isQuo && (
                        <button
                          onClick={() => handleGenerateQuotation(inq)}
                          className="px-2 py-1 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 border border-indigo-500/20 rounded font-mono text-[9px] font-bold transition uppercase"
                          title="Generate quotation reference and cost parameters"
                        >
                          Quotation+
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(inq.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-slate-850 rounded-lg transition"
                        title="Purge record permanently"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={5} className="p-10 text-center text-slate-500 font-mono text-xs">
                  No customer inquiries matched the active filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* DETAIL INSPECTION & REPLY MODAL */}
      {activeInquiry && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-850 rounded-3xl max-w-3xl w-full overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200 text-left flex flex-col max-h-[90vh]">
            
            {/* Modal Header */}
            <div className="px-6 py-4.5 bg-slate-950 border-b border-slate-850 flex items-center justify-between">
              <div>
                <h3 className="font-display font-semibold text-xs text-white uppercase tracking-wider flex items-center space-x-2">
                  <span className="w-2 h-2 rounded-full bg-cyan-500 animate-pulse"></span>
                  <span>Specification Sheet & Follow-Up System</span>
                </h3>
                <p className="text-[10px] text-slate-500 font-mono mt-0.5">Reference: {activeInquiry.quotationRef || activeInquiry.inquiryId || activeInquiry.id} • Submitted: {new Date(activeInquiry.createdAt || '').toLocaleString()}</p>
              </div>
              <button 
                onClick={() => {
                  setActiveInquiry(null);
                  setReplyText('');
                  setReplySubject('');
                  setReplySuccessMessage(null);
                }} 
                className="p-1 rounded-lg text-slate-400 hover:text-white transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Scrollable Content */}
            <div className="p-6 space-y-5 overflow-y-auto flex-1">
              
              {/* Profile Details Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-950/50 p-4 rounded-2xl border border-slate-850 text-xs">
                <div className="space-y-2.5">
                  <div className="flex items-center space-x-2 text-slate-400">
                    <User className="w-3.5 h-3.5 text-slate-550" />
                    <span className="font-mono text-[9px] uppercase font-bold tracking-wider w-24">Client Name:</span>
                    <strong className="text-white font-sans">{activeInquiry.fullName}</strong>
                  </div>
                  <div className="flex items-center space-x-2 text-slate-400">
                    <Mail className="w-3.5 h-3.5 text-slate-550" />
                    <span className="font-mono text-[9px] uppercase font-bold tracking-wider w-24">Email:</span>
                    <strong className="text-sky-400 select-all font-mono">{activeInquiry.email}</strong>
                  </div>
                  <div className="flex items-center space-x-2 text-slate-400">
                    <Phone className="w-3.5 h-3.5 text-slate-550" />
                    <span className="font-mono text-[9px] uppercase font-bold tracking-wider w-24">Phone:</span>
                    <strong className="text-slate-200 select-all font-mono">{activeInquiry.phone || 'N/A'}</strong>
                  </div>
                  <div className="flex items-center space-x-2 text-slate-400">
                    <Globe className="w-3.5 h-3.5 text-slate-550" />
                    <span className="font-mono text-[9px] uppercase font-bold tracking-wider w-24">Location:</span>
                    <strong className="text-slate-200">{activeInquiry.country || 'N/A'}</strong>
                  </div>
                </div>

                <div className="space-y-2.5 border-t md:border-t-0 md:border-l border-slate-800/80 pt-2.5 md:pt-0 md:pl-4">
                  <div className="flex items-center space-x-2 text-slate-400">
                    <Briefcase className="w-3.5 h-3.5 text-slate-550" />
                    <span className="font-mono text-[9px] uppercase font-bold tracking-wider w-24">Company:</span>
                    <strong className="text-slate-200">{activeInquiry.company || 'Private Enterprise'}</strong>
                  </div>
                  <div className="flex items-center space-x-2 text-slate-400">
                    <ChevronRight className="w-3.5 h-3.5 text-slate-550" />
                    <span className="font-mono text-[9px] uppercase font-bold tracking-wider w-24">Job Title:</span>
                    <strong className="text-slate-300">{activeInquiry.jobTitle || 'N/A'}</strong>
                  </div>
                  <div className="flex items-center space-x-2 text-slate-400">
                    <Layers className="w-3.5 h-3.5 text-slate-550" />
                    <span className="font-mono text-[9px] uppercase font-bold tracking-wider w-24">Service:</span>
                    <strong className="text-slate-200">{activeInquiry.selectedService || 'Standard Audit'}</strong>
                  </div>
                  <div className="flex items-center space-x-2 text-slate-400">
                    <FileText className="w-3.5 h-3.5 text-slate-550" />
                    <span className="font-mono text-[9px] uppercase font-bold tracking-wider w-24">Budget:</span>
                    <strong className="text-amber-400 font-mono">{activeInquiry.estimatedBudget || 'N/A'}</strong>
                  </div>
                </div>
              </div>

              {/* Hardware specifications section if set */}
              {activeInquiry.hardwareRequirements && (
                <div className="bg-slate-950/40 p-4 border border-slate-850 rounded-2xl space-y-3">
                  <h4 className="text-[10px] font-mono font-bold text-slate-550 uppercase tracking-widest block">Client Hardware Specifications:</h4>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                    <div>
                      <span className="text-[9px] font-mono text-slate-500 uppercase block">Processor</span>
                      <strong className="text-slate-300">{activeInquiry.hardwareRequirements.processor || 'N/A'}</strong>
                    </div>
                    <div>
                      <span className="text-[9px] font-mono text-slate-500 uppercase block">RAM Spec</span>
                      <strong className="text-slate-300">{activeInquiry.hardwareRequirements.ram || 'N/A'}</strong>
                    </div>
                    <div>
                      <span className="text-[9px] font-mono text-slate-500 uppercase block">Storage Target</span>
                      <strong className="text-slate-300">{activeInquiry.hardwareRequirements.storage || 'N/A'}</strong>
                    </div>
                    <div>
                      <span className="text-[9px] font-mono text-slate-500 uppercase block">Operating System</span>
                      <strong className="text-slate-300">{activeInquiry.hardwareRequirements.os || 'N/A'}</strong>
                    </div>
                  </div>
                </div>
              )}

              {/* Requirement Text */}
              <div className="space-y-1.5">
                <span className="text-slate-500 uppercase text-[9px] font-bold font-mono block">Original Project Specifications & Requirements:</span>
                <div className="bg-slate-950 border border-slate-850 p-4 rounded-2xl text-slate-300 font-sans whitespace-pre-line leading-relaxed text-[11px] max-h-40 overflow-y-auto">
                  {activeInquiry.jobRequirement}
                </div>
              </div>

              {/* Quick Status actions inside drawer */}
              <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-950/40 p-4 border border-slate-850 rounded-2xl">
                <div className="flex items-center space-x-2">
                  <span className="text-[10px] font-mono text-slate-500 uppercase">Process Status:</span>
                  <span className={`font-mono text-[9px] font-bold px-2 py-0.5 rounded border uppercase tracking-wider ${getStatusBadgeClass(activeInquiry.status || 'New')}`}>
                    {activeInquiry.status || 'New'}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => handleStatusChange(activeInquiry.id, 'Responded')}
                    className="px-2.5 py-1.5 bg-sky-500/10 hover:bg-sky-500/20 text-sky-400 rounded-lg text-[10px] font-mono font-bold transition border border-sky-500/10 cursor-pointer"
                  >
                    Mark as Contacted
                  </button>
                  <button
                    onClick={() => handleStatusChange(activeInquiry.id, 'In Progress')}
                    className="px-2.5 py-1.5 bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 rounded-lg text-[10px] font-mono font-bold transition border border-amber-500/10 cursor-pointer"
                  >
                    Mark as In Progress
                  </button>
                  <button
                    onClick={() => handleStatusChange(activeInquiry.id, 'Completed')}
                    className="px-2.5 py-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 rounded-lg text-[10px] font-mono font-bold transition border border-emerald-500/10 cursor-pointer"
                  >
                    Mark as Completed
                  </button>
                </div>
              </div>

              {/* Service Registration Approval Status Panel */}
              <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-950/40 p-4 border border-slate-850 rounded-2xl">
                <div className="flex flex-col space-y-1">
                  <span className="text-[10px] font-mono text-slate-500 uppercase">Service Registration Verification Code:</span>
                  <div className="flex items-center space-x-2">
                    <span className="font-mono text-[11px] font-bold text-sky-400 bg-sky-950/30 border border-sky-900/40 px-2 py-0.5 rounded tracking-wider select-all">
                      {activeInquiry.verificationCode || 'N/A'}
                    </span>
                    <span className={`font-mono text-[9px] font-bold px-2 py-0.5 rounded border uppercase tracking-wider ${
                      activeInquiry.approvalStatus === 'Approved' ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' :
                      activeInquiry.approvalStatus === 'Rejected' ? 'bg-rose-500/15 text-rose-400 border-rose-500/30' :
                      activeInquiry.approvalStatus === 'Revoked' ? 'bg-amber-500/15 text-amber-400 border-amber-500/30' :
                      'bg-slate-500/15 text-slate-400 border-slate-500/30'
                    }`}>
                      {activeInquiry.approvalStatus || 'Pending'}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => handleApprovalChange(activeInquiry.id, 'Approved')}
                    className="px-2.5 py-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 rounded-lg text-[10px] font-mono font-bold transition border border-emerald-500/10 cursor-pointer"
                  >
                    Approve Registration
                  </button>
                  <button
                    onClick={() => handleApprovalChange(activeInquiry.id, 'Rejected')}
                    className="px-2.5 py-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 rounded-lg text-[10px] font-mono font-bold transition border border-rose-500/10 cursor-pointer"
                  >
                    Reject/Revoke
                  </button>
                </div>
              </div>

              {/* Response History Stream */}
              <div className="space-y-2 border-t border-slate-800/60 pt-4 text-left">
                <span className="text-slate-500 uppercase text-[9px] font-bold font-mono block">Follow-Up Email History:</span>
                {activeInquiry.replies && activeInquiry.replies.length > 0 ? (
                  <div className="space-y-3 max-h-52 overflow-y-auto pr-1">
                    {activeInquiry.replies.map((reply: any) => {
                      const isExpanded = expandedReplyId === reply.id;
                      return (
                        <div key={reply.id} className="bg-slate-950 p-3.5 rounded-xl border border-slate-850 space-y-2">
                          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-[10px] font-mono">
                            <span className="text-cyan-400 font-bold flex items-center space-x-1.5">
                              <span className="w-1.5 h-1.5 bg-cyan-500 rounded-full"></span>
                              <span>Admin: {reply.adminUsername}</span>
                            </span>
                            <span className="text-slate-500">{new Date(reply.createdAt).toLocaleString()}</span>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-[10px] font-mono text-slate-400 bg-slate-900/50 p-2 rounded-lg border border-slate-850/50">
                            <div>
                              <span className="text-slate-550">Recipient: </span>
                              <span className="text-sky-300 font-medium select-all">{reply.recipientEmail || activeInquiry.email}</span>
                            </div>
                            <div>
                              <span className="text-slate-550">Delivery Status: </span>
                              <span className="text-emerald-400 font-bold bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20 text-[9px]">
                                {reply.status || 'Sent'}
                              </span>
                            </div>
                            <div className="sm:col-span-2 mt-1">
                              <span className="text-slate-550">Subject Line: </span>
                              <span className="text-slate-300 font-semibold">{reply.subject || 'Follow-Up Response'}</span>
                            </div>
                          </div>

                          <div className="flex justify-between items-center pt-1">
                            <button
                              type="button"
                              onClick={() => setExpandedReplyId(isExpanded ? null : reply.id)}
                              className="text-[10px] text-cyan-400 hover:text-cyan-300 hover:underline font-mono"
                            >
                              {isExpanded ? 'Hide Email Content ↑' : 'Expand & View Email Content ↓'}
                            </button>
                          </div>

                          {isExpanded && (
                            <div className="mt-2 bg-slate-900 p-3 rounded-lg border border-slate-800 text-[11px] text-slate-300 font-mono whitespace-pre-wrap leading-relaxed max-h-48 overflow-y-auto">
                              {reply.message}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-[10px] font-mono text-slate-600 italic">No previous follow-up response emails logged for this client.</p>
                )}
              </div>

              {/* Alert Status */}
              {replySuccessMessage && (
                <div className="p-3 bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-xs rounded-xl font-medium flex items-center space-x-2 animate-in fade-in">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>{replySuccessMessage}</span>
                </div>
              )}

              {/* Reply Form */}
              <form onSubmit={handleSendReply} className="space-y-3.5 border-t border-slate-800/60 pt-4 text-left">
                <span className="text-slate-500 uppercase text-[9px] font-bold font-mono block">Draft Professional Follow-Up Email:</span>
                
                {/* Subject field */}
                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-slate-400">Email Subject Line:</label>
                  <input
                    type="text"
                    value={replySubject}
                    onChange={(e) => setReplySubject(e.target.value)}
                    required
                    placeholder="Enter email subject..."
                    className="w-full bg-slate-950 text-white border border-slate-800 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-cyan-500/50 font-sans font-semibold"
                  />
                </div>

                {/* Body Textarea field */}
                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-slate-400">Email Body Message:</label>
                  <textarea
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Type architectural details, scheduling options, or specific inquiries to send to the customer's email..."
                    rows={8}
                    required
                    className="w-full bg-slate-950 text-white border border-slate-800 rounded-xl p-3 text-xs placeholder-slate-600 focus:outline-none focus:border-cyan-500/50 transition-all font-sans leading-relaxed"
                  />
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    type="submit"
                    disabled={sendingReply || !replyText.trim() || !replySubject.trim()}
                    className="px-5 py-2.5 bg-cyan-500 hover:bg-cyan-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-bold text-xs rounded-xl transition flex items-center space-x-2 cursor-pointer"
                  >
                    {sendingReply ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Transmitting Email...</span>
                      </>
                    ) : (
                      <>
                        <Reply className="w-3.5 h-3.5" />
                        <span>Transmit Email Reply</span>
                      </>
                    )}
                  </button>
                </div>
              </form>

            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 bg-slate-950 border-t border-slate-850 flex items-center justify-between shrink-0">
              <button
                type="button"
                onClick={() => {
                  if (confirm('Delete this inquiry from system archives?')) {
                    handleDelete(activeInquiry.id);
                  }
                }}
                className="px-4 py-2 bg-rose-950/40 border border-rose-900/30 text-rose-400 hover:text-rose-300 font-bold text-xs rounded-xl"
              >
                Delete Log
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveInquiry(null);
                  setReplyText('');
                  setReplySubject('');
                  setReplySuccessMessage(null);
                }}
                className="px-5 py-2 bg-slate-800 hover:bg-slate-755 text-white font-extrabold text-xs rounded-xl transition cursor-pointer"
              >
                Dismiss Sheet
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ================= EDIT MODAL: SPECS & HARDWARE ================= */}
      {editingInquiry && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-850 rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200 text-left flex flex-col max-h-[90vh]">
            
            <div className="px-6 py-4 bg-slate-950 border-b border-slate-850 flex items-center justify-between">
              <div>
                <h3 className="font-sans font-bold text-sm text-white uppercase tracking-wider">
                  Modify Specifications: {editingInquiry.fullName}
                </h3>
                <p className="text-[9px] font-mono text-slate-500 mt-0.5">Edit budget limits, hardware architecture, and location tags</p>
              </div>
              <button onClick={() => setEditingInquiry(null)} className="p-1 rounded text-slate-400 hover:text-white transition">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="p-6 space-y-4 overflow-y-auto flex-1 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-slate-400 font-mono text-[10px] uppercase">Full Name</label>
                  <input
                    type="text"
                    required
                    value={editingInquiry.fullName || ''}
                    onChange={e => setEditingInquiry({...editingInquiry, fullName: e.target.value})}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-slate-400 font-mono text-[10px] uppercase">Email</label>
                  <input
                    type="email"
                    required
                    value={editingInquiry.email || ''}
                    onChange={e => setEditingInquiry({...editingInquiry, email: e.target.value})}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-slate-400 font-mono text-[10px] uppercase">Phone</label>
                  <input
                    type="text"
                    value={editingInquiry.phone || ''}
                    onChange={e => setEditingInquiry({...editingInquiry, phone: e.target.value})}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-slate-400 font-mono text-[10px] uppercase">Company</label>
                  <input
                    type="text"
                    value={editingInquiry.company || ''}
                    onChange={e => setEditingInquiry({...editingInquiry, company: e.target.value})}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-slate-400 font-mono text-[10px] uppercase">Country</label>
                  <input
                    type="text"
                    value={editingInquiry.country || ''}
                    onChange={e => setEditingInquiry({...editingInquiry, country: e.target.value})}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-slate-400 font-mono text-[10px] uppercase">Job Title</label>
                  <input
                    type="text"
                    value={editingInquiry.jobTitle || ''}
                    onChange={e => setEditingInquiry({...editingInquiry, jobTitle: e.target.value})}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-slate-400 font-mono text-[10px] uppercase">Estimated Budget</label>
                  <input
                    type="text"
                    value={editingInquiry.estimatedBudget || ''}
                    onChange={e => setEditingInquiry({...editingInquiry, estimatedBudget: e.target.value})}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-slate-400 font-mono text-[10px] uppercase">Estimated Delivery Time</label>
                  <input
                    type="text"
                    value={editingInquiry.estimatedDeliveryTime || ''}
                    onChange={e => setEditingInquiry({...editingInquiry, estimatedDeliveryTime: e.target.value})}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                  />
                </div>
              </div>

              {/* Hardware Edit subset */}
              <div className="bg-slate-950/40 p-4 border border-slate-850 rounded-2xl space-y-3">
                <h4 className="font-mono text-[9px] font-bold text-slate-500 uppercase tracking-wider">Hardware Target Parameters:</h4>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-slate-500 font-mono text-[9px]">Processor Spec</label>
                    <input
                      type="text"
                      value={editingInquiry.hardwareRequirements?.processor || ''}
                      onChange={e => setEditingInquiry({
                        ...editingInquiry,
                        hardwareRequirements: {
                          ...(editingInquiry.hardwareRequirements || {processor:'', ram:'', storage:'', os:''}),
                          processor: e.target.value
                        }
                      })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-slate-500 font-mono text-[9px]">RAM Size</label>
                    <input
                      type="text"
                      value={editingInquiry.hardwareRequirements?.ram || ''}
                      onChange={e => setEditingInquiry({
                        ...editingInquiry,
                        hardwareRequirements: {
                          ...(editingInquiry.hardwareRequirements || {processor:'', ram:'', storage:'', os:''}),
                          ram: e.target.value
                        }
                      })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-slate-500 font-mono text-[9px]">Storage Spec</label>
                    <input
                      type="text"
                      value={editingInquiry.hardwareRequirements?.storage || ''}
                      onChange={e => setEditingInquiry({
                        ...editingInquiry,
                        hardwareRequirements: {
                          ...(editingInquiry.hardwareRequirements || {processor:'', ram:'', storage:'', os:''}),
                          storage: e.target.value
                        }
                      })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-slate-500 font-mono text-[9px]">Operating System</label>
                    <input
                      type="text"
                      value={editingInquiry.hardwareRequirements?.os || ''}
                      onChange={e => setEditingInquiry({
                        ...editingInquiry,
                        hardwareRequirements: {
                          ...(editingInquiry.hardwareRequirements || {processor:'', ram:'', storage:'', os:''}),
                          os: e.target.value
                        }
                      })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-white"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-slate-400 font-mono text-[10px] uppercase">Specifications / Requirements Text</label>
                <textarea
                  rows={4}
                  value={editingInquiry.jobRequirement || ''}
                  onChange={e => setEditingInquiry({...editingInquiry, jobRequirement: e.target.value})}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                />
              </div>

              <div className="pt-4 border-t border-slate-800 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditingInquiry(null)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-755 text-slate-300 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingInquiry}
                  className="px-5 py-2 bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white font-bold rounded-xl transition flex items-center gap-1.5 cursor-pointer"
                >
                  {savingInquiry ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <>
                      <Check className="w-3.5 h-3.5" />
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
