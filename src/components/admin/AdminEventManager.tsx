import React, { useState, useRef } from 'react';
import { Calendar, Search, Plus, Trash2, Edit2, Eye, X, Loader2, Sparkles, MapPin, Info, Upload, Check, Image as ImageIcon } from 'lucide-react';
import { EventItem } from '../../types';
import MediaLibraryModal from './MediaLibraryModal';

interface AdminEventManagerProps {
  events: EventItem[];
  adminToken: string | null;
  onRefresh: () => void;
}

export default function AdminEventManager({ events, adminToken, onRefresh }: AdminEventManagerProps) {
  // Query search filter
  const [query, setQuery] = useState('');

  // Modal open controllers
  const [addOpen, setAddOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [activeEvent, setActiveEvent] = useState<EventItem | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [mediaLibraryOpen, setMediaLibraryOpen] = useState(false);

  // Form states (Completely empty by default!)
  const [formTitle, setFormTitle] = useState('');
  const [formCategory, setFormCategory] = useState('');
  const [formDate, setFormDate] = useState('');
  const [formStartTime, setFormStartTime] = useState('');
  const [formEndTime, setFormEndTime] = useState('');
  const [formLocation, setFormLocation] = useState('');
  const [formMaxParticipants, setFormMaxParticipants] = useState('');
  const [formStatus, setFormStatus] = useState<'Draft' | 'Published'>('Published');
  const [formFeatured, setFormFeatured] = useState(false);
  
  // Media states
  const [formImage, setFormImage] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState('');
  const [fileMeta, setFileMeta] = useState<{ name: string; size: string } | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  // Descriptions states
  const [formShortDescription, setFormShortDescription] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formDeadline, setFormDeadline] = useState('');

  // UX messaging
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Search filter
  const filteredEvents = events.filter(e => {
    const titleMatch = (e.title || '').toLowerCase().includes(query.toLowerCase());
    const locMatch = (e.location || '').toLowerCase().includes(query.toLowerCase());
    const descMatch = (e.description || '').toLowerCase().includes(query.toLowerCase());
    const catMatch = ((e as any).category || '').toLowerCase().includes(query.toLowerCase());
    return titleMatch || locMatch || descMatch || catMatch;
  });

  // Open creation modal with strictly clean/empty states
  const openAddForm = () => {
    setFormTitle('');
    setFormCategory('');
    setFormDate('');
    setFormStartTime('');
    setFormEndTime('');
    setFormLocation('');
    setFormMaxParticipants('');
    setFormStatus('Published');
    setFormFeatured(false);
    setFormImage('');
    setSelectedFile(null);
    setImagePreview('');
    setFileMeta(null);
    setFormShortDescription('');
    setFormDescription('');
    setFormDeadline('');
    setErrorMsg('');
    setSuccessMsg('');
    setValidationErrors({});
    setAddOpen(true);
  };

  // Open edit modal with existing values
  const openEditForm = (ev: EventItem) => {
    setActiveEvent(ev);
    setFormTitle(ev.title || '');
    setFormCategory((ev as any).category || '');
    setFormDate(ev.date || '');
    setFormStartTime((ev as any).startTime || '');
    setFormEndTime((ev as any).endTime || '');
    setFormLocation(ev.location || '');
    setFormMaxParticipants((ev as any).maxParticipants || '');
    setFormStatus(ev.status === 'Draft' ? 'Draft' : 'Published');
    setFormFeatured((ev as any).featured || false);
    setFormImage(ev.image || '');
    setSelectedFile(null);
    setImagePreview(ev.image || '');
    
    if (ev.image) {
      setFileMeta({ name: 'Active Exhibition Asset', size: 'N/A' });
    } else {
      setFileMeta(null);
    }

    setFormShortDescription((ev as any).shortDescription || '');
    setFormDescription(ev.description || '');
    setFormDeadline((ev as any).registrationDeadline || '');
    setErrorMsg('');
    setSuccessMsg('');
    setValidationErrors({});
    setEditOpen(true);
  };

  // File analysis handler
  const handleSelectedFile = (file: File) => {
    if (!['image/jpeg', 'image/png', 'image/jpg', 'image/webp'].includes(file.type)) {
      setValidationErrors(prev => ({ ...prev, image: 'Unsupported format. Choose JPG, JPEG, PNG, or WEBP.' }));
      return;
    }
    
    // Clear image errors
    setValidationErrors(prev => {
      const copy = { ...prev };
      delete copy.image;
      return copy;
    });

    setSelectedFile(file);
    const readableSize = (file.size / (1024 * 1024)).toFixed(2) + ' MB';
    setFileMeta({ name: file.name, size: readableSize });

    const objectUrl = URL.createObjectURL(file);
    setImagePreview(objectUrl);
    setFormImage(''); // Reset manual field when local asset is provided
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleSelectedFile(file);
    }
  };

  const handleRemoveImage = () => {
    setSelectedFile(null);
    setImagePreview('');
    setFormImage('');
    setFileMeta(null);
  };

  // Preview form callback
  const handlePreviewForm = () => {
    const errors: Record<string, string> = {};
    if (!formTitle.trim()) errors.title = 'Event title required for preview.';
    if (!formDate.trim()) errors.date = 'Event date required for preview.';
    if (!formLocation.trim()) errors.location = 'Arena location required for preview.';

    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      setErrorMsg('Please complete all required fields before previewing.');
      return;
    }

    setValidationErrors({});
    setErrorMsg('');

    setActiveEvent({
      id: 'preview',
      title: formTitle,
      date: formDate,
      location: formLocation,
      image: imagePreview || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&q=80&w=1200',
      description: formDescription || 'No full description specified yet.',
      status: formStatus,
      category: formCategory || 'General Event',
      time: formStartTime && formEndTime ? `${formStartTime} - ${formEndTime}` : (formStartTime || 'TBD'),
      shortDescription: formShortDescription || 'No short description specified yet.',
      registrationDeadline: formDeadline,
      startTime: formStartTime,
      endTime: formEndTime,
      maxParticipants: formMaxParticipants,
      featured: formFeatured
    } as any);
    
    setPreviewOpen(true);
  };

  // Perform full form saving
  const handleSaveEvent = async (overrideStatus?: 'Draft' | 'Published') => {
    const targetStatus = overrideStatus || formStatus;
    
    // Comprehensive client-side validation
    const errors: Record<string, string> = {};
    if (!formTitle.trim()) errors.title = 'Event title is required.';
    if (!formCategory.trim()) errors.category = 'Event category is required.';
    if (!formDate.trim()) errors.date = 'Conducted event date is required.';
    if (!formLocation.trim()) errors.location = 'Arena venue location is required.';
    if (!selectedFile && !formImage.trim() && !imagePreview) {
      errors.image = 'Exhibition banner image is required. Upload a file or add a URL.';
    }
    if (!formShortDescription.trim()) errors.shortDescription = 'A short executive summary is required.';
    if (!formDescription.trim()) errors.description = 'A detailed event description is required.';

    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      setErrorMsg('Please correct the highlighted validation errors before saving.');
      return;
    }

    setValidationErrors({});
    setErrorMsg('');
    setSuccessMsg('');
    setSaving(true);

    try {
      let finalImageUrl = '';

      // Handle local asset file uploading
      if (selectedFile) {
        setIsUploading(true);
        setUploadProgress(10);
        
        const interval = setInterval(() => {
          setUploadProgress(prev => (prev < 80 ? prev + 15 : prev));
        }, 150);

        const formData = new FormData();
        formData.append('files', selectedFile);

        const uploadRes = await fetch('/api/media/upload', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${adminToken}`
          },
          body: formData
        });

        clearInterval(interval);
        setUploadProgress(100);

        if (!uploadRes.ok) {
          const errData = await uploadRes.json();
          throw new Error(errData.error || 'Failed to upload selected banner to server.');
        }

        const uploadData = await uploadRes.json();
        if (Array.isArray(uploadData) && uploadData.length > 0) {
          finalImageUrl = uploadData[0].url;
        } else if (uploadData.url) {
          finalImageUrl = uploadData.url;
        } else {
          throw new Error('Upload completed successfully, but server returned no URL endpoint.');
        }
        setIsUploading(false);
      } else {
        finalImageUrl = formImage;
      }

      // Time parameter formatting
      const computedTime = formStartTime && formEndTime ? `${formStartTime} - ${formEndTime}` : (formStartTime || 'TBD');

      const payload = {
        title: formTitle,
        category: formCategory,
        date: formDate,
        time: computedTime,
        location: formLocation,
        image: finalImageUrl,
        shortDescription: formShortDescription,
        description: formDescription,
        registrationDeadline: formDeadline,
        status: targetStatus,
        startTime: formStartTime,
        endTime: formEndTime,
        maxParticipants: formMaxParticipants,
        featured: formFeatured
      };

      const url = addOpen ? '/api/events' : `/api/events/${activeEvent?.id}`;
      const method = addOpen ? 'POST' : 'PUT';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminToken}`
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const d = await response.json();
        throw new Error(d.error || 'Enterprise API failed to commit event record.');
      }

      setSuccessMsg(`Exhibition record "${formTitle}" committed successfully!`);
      setTimeout(() => {
        setAddOpen(false);
        setEditOpen(false);
        onRefresh();
      }, 750);

    } catch (err: any) {
      setErrorMsg(err.message || 'Operation failed');
    } finally {
      setSaving(false);
      setIsUploading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this event record from history permanently?')) return;
    try {
      const response = await fetch(`/api/events/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${adminToken}`
        }
      });
      if (response.ok) {
        onRefresh();
      } else {
        const d = await response.json();
        alert(d.error || 'Delete operation failed.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-lg space-y-6 text-left">
      
      {/* Header section */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div className="text-left w-full">
          <h3 className="text-white font-display font-semibold text-sm uppercase tracking-wider flex items-center space-x-2">
            <Calendar className="w-4 h-4 text-indigo-400" />
            <span>Operational Symposium and Event Desk</span>
          </h3>
          <p className="text-[10px] text-slate-500 font-mono mt-0.5">Record, archive, and modify corporate symposia or seminar details.</p>
        </div>

        <button
          onClick={openAddForm}
          className="w-full md:w-auto px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white font-bold text-xs rounded-xl flex items-center justify-center space-x-2 transition shadow-lg shadow-indigo-600/15 shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Create New Event</span>
        </button>
      </div>

      {/* Query Search Panel */}
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search prior symposia by name, physical locations, or descriptions..."
          className="w-full bg-slate-955 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 font-sans"
        />
      </div>

      {/* Table grid */}
      <div className="overflow-x-auto border border-slate-800 rounded-xl">
        <table className="w-full text-left text-xs border-collapse font-sans">
          <thead className="bg-slate-950 text-slate-400 font-mono border-b border-slate-800 uppercase tracking-widest text-[9px] font-bold">
            <tr>
              <th className="p-4">Symposium Title</th>
              <th className="p-4">Conducted Date</th>
              <th className="p-4">Arena Location</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Gate Action Operations</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {filteredEvents.length > 0 ? (
              filteredEvents.map((ev) => (
                <tr key={ev.id} className="hover:bg-slate-955 transition-colors text-slate-300">
                  <td className="p-4 font-semibold text-white max-w-xs truncate">{ev.title}</td>
                  <td className="p-4 font-mono text-indigo-400 font-bold">{ev.date}</td>
                  <td className="p-4 font-medium max-w-[180px] truncate text-slate-400">{ev.location}</td>
                  <td className="p-4">
                    <span className={`font-mono text-[9px] px-2.5 py-1 rounded border uppercase tracking-wider font-bold ${
                      ev.status === 'Draft' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                      ev.status === 'Archived' ? 'bg-slate-500/10 text-slate-400 border-slate-500/20' :
                      ev.status === 'Cancelled' ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' :
                      'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                    }`}>
                      {ev.status || 'Published'}
                    </span>
                  </td>
                  <td className="p-4 text-right space-x-1 shrink-0">
                    <button
                      onClick={() => { setActiveEvent(ev); setPreviewOpen(true); }}
                      className="p-1.5 text-slate-450 hover:text-indigo-400 rounded-lg transition-colors cursor-pointer"
                      title="Inspect event details"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => openEditForm(ev)}
                      className="p-1.5 text-slate-450 hover:text-indigo-400 rounded-lg transition-colors cursor-pointer"
                      title="Edit symposium info"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(ev.id)}
                      className="p-1.5 text-slate-450 hover:text-rose-500 rounded-lg transition-colors cursor-pointer"
                      title="Purge record permanently"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} className="p-8 text-center text-slate-500 font-mono text-xs">
                  Zero exhibitions registered matching search location vectors.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* CREATE DIALOG BOX */}
      {addOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-y-auto overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-150 text-left">
            <div className="px-6 py-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
              <h3 className="font-display font-medium text-xs text-indigo-400 uppercase tracking-widest flex items-center space-x-2">
                <Calendar className="w-4 h-4" />
                <span>Enterprise CMS Event Creator</span>
              </h3>
              <button onClick={() => setAddOpen(false)} className="p-1 rounded-lg text-slate-400 hover:text-white transition">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6 text-xs text-slate-300 font-sans">
              {errorMsg && <div className="p-3 bg-rose-500/15 text-rose-400 border border-rose-500/20 rounded-xl font-mono">{errorMsg}</div>}
              {successMsg && <div className="p-3 bg-emerald-500/15 text-emerald-400 border border-emerald-500/20 rounded-xl font-mono">{successMsg}</div>}

              {/* SECTION 1 - GENERAL INFORMATION */}
              <div className="space-y-4 bg-slate-950/40 p-5 rounded-2xl border border-slate-800/65">
                <div className="flex items-center space-x-2 border-b border-slate-800/80 pb-2">
                  <span className="text-[10px] font-mono text-indigo-400 font-bold uppercase tracking-wider">Section 1 – General Information</span>
                </div>

                {/* Event Title */}
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-slate-400">Event Title *</label>
                  <input 
                    type="text" 
                    required 
                    value={formTitle} 
                    onChange={(e) => { setFormTitle(e.target.value); if (validationErrors.title) setValidationErrors(prev => ({...prev, title: ''})); }} 
                    placeholder="Enter event/symposium name" 
                    className={`w-full bg-slate-950 border rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 ${validationErrors.title ? 'border-rose-500' : 'border-slate-850'}`} 
                  />
                  {validationErrors.title && <p className="text-[10px] text-rose-400 font-mono mt-0.5">{validationErrors.title}</p>}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Category */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono uppercase text-slate-400">Category *</label>
                    <input 
                      type="text" 
                      required
                      value={formCategory} 
                      onChange={(e) => { setFormCategory(e.target.value); if (validationErrors.category) setValidationErrors(prev => ({...prev, category: ''})); }} 
                      placeholder="e.g. AI Exhibition, Automation Seminar" 
                      className={`w-full bg-slate-950 border rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 ${validationErrors.category ? 'border-rose-500' : 'border-slate-850'}`} 
                    />
                    {validationErrors.category && <p className="text-[10px] text-rose-400 font-mono mt-0.5">{validationErrors.category}</p>}
                  </div>
                  {/* Event Location */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono uppercase text-slate-400">Event Location *</label>
                    <input 
                      type="text" 
                      required 
                      value={formLocation} 
                      onChange={(e) => { setFormLocation(e.target.value); if (validationErrors.location) setValidationErrors(prev => ({...prev, location: ''})); }} 
                      placeholder="e.g. Sunderland Enterprise Hub, Lab G" 
                      className={`w-full bg-slate-950 border rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 ${validationErrors.location ? 'border-rose-500' : 'border-slate-850'}`} 
                    />
                    {validationErrors.location && <p className="text-[10px] text-rose-400 font-mono mt-0.5">{validationErrors.location}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Event Date */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono uppercase text-slate-400">Event Date *</label>
                    <input 
                      type="date" 
                      required 
                      value={formDate} 
                      onChange={(e) => { setFormDate(e.target.value); if (validationErrors.date) setValidationErrors(prev => ({...prev, date: ''})); }} 
                      className={`w-full bg-slate-950 border rounded-xl px-3.5 py-2.1 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono ${validationErrors.date ? 'border-rose-500' : 'border-slate-850'}`} 
                    />
                    {validationErrors.date && <p className="text-[10px] text-rose-400 font-mono mt-0.5">{validationErrors.date}</p>}
                  </div>
                  {/* Start Time Picker */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono uppercase text-slate-400">Start Time</label>
                    <input 
                      type="time" 
                      value={formStartTime} 
                      onChange={(e) => setFormStartTime(e.target.value)} 
                      className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3.5 py-2.1 text-xs text-white focus:outline-none font-mono" 
                    />
                  </div>
                  {/* End Time Picker */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono uppercase text-slate-400">End Time</label>
                    <input 
                      type="time" 
                      value={formEndTime} 
                      onChange={(e) => setFormEndTime(e.target.value)} 
                      className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3.5 py-2.1 text-xs text-white focus:outline-none font-mono" 
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Registration Deadline Calendar */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono uppercase text-slate-400">Registration Deadline</label>
                    <input 
                      type="date" 
                      value={formDeadline} 
                      onChange={(e) => setFormDeadline(e.target.value)} 
                      className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3.5 py-2.1 text-xs text-white focus:outline-none font-mono" 
                    />
                  </div>
                  {/* Max Participants */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono uppercase text-slate-400">Max Participants</label>
                    <input 
                      type="number" 
                      value={formMaxParticipants} 
                      onChange={(e) => setFormMaxParticipants(e.target.value)} 
                      placeholder="e.g. 150" 
                      className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none" 
                    />
                  </div>
                  {/* Publish Status option */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono uppercase text-slate-400">Status *</label>
                    <select 
                      value={formStatus} 
                      onChange={(e) => setFormStatus(e.target.value as any)} 
                      className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3 py-2.5 text-xs text-slate-300 focus:border-indigo-500"
                    >
                      <option value="Draft">Draft Mode</option>
                      <option value="Published">Published Live</option>
                    </select>
                  </div>
                </div>

                {/* Feature on Homepage Checkbox */}
                <div className="flex items-center space-x-2 pt-2">
                  <input 
                    type="checkbox" 
                    id="add-featured" 
                    checked={formFeatured} 
                    onChange={(e) => setFormFeatured(e.target.checked)} 
                    className="rounded border-slate-800 bg-slate-955 text-indigo-500 focus:ring-indigo-500 w-4 h-4 cursor-pointer"
                  />
                  <label htmlFor="add-featured" className="text-[10px] font-mono uppercase text-slate-400 cursor-pointer">Feature on Homepage</label>
                </div>
              </div>

              {/* SECTION 2 - MEDIA */}
              <div className="space-y-4 bg-slate-950/40 p-5 rounded-2xl border border-slate-800/65">
                <div className="flex items-center space-x-2 border-b border-slate-800/80 pb-2">
                  <span className="text-[10px] font-mono text-indigo-400 font-bold uppercase tracking-wider">Section 2 – Media</span>
                </div>

                <div 
                  onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => { e.preventDefault(); setIsDragging(false); if (e.dataTransfer.files?.[0]) handleSelectedFile(e.dataTransfer.files[0]); }}
                  className={`flex flex-col items-center justify-center border-2 border-dashed rounded-2xl p-6 text-center transition-all min-h-[160px] ${isDragging ? 'border-indigo-500 bg-indigo-500/5' : 'border-slate-800 hover:border-slate-700 bg-slate-950/20'}`}
                >
                  <Upload className={`w-8 h-8 mb-2 ${isDragging ? 'text-indigo-400 animate-bounce' : 'text-slate-500'}`} />
                  <p className="text-slate-300 font-semibold mb-1">Drag & Drop Image Here</p>
                  <p className="text-[10px] text-slate-500 font-mono mb-3">Supports JPG, JPEG, PNG, WEBP</p>
                  
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png, image/jpeg, image/jpg, image/webp"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-750 border border-slate-700 text-slate-200 hover:text-white rounded-xl text-xs font-semibold transition cursor-pointer"
                  >
                    Browse from Computer
                  </button>
                </div>
                {validationErrors.image && <p className="text-[10px] text-rose-400 font-mono">{validationErrors.image}</p>}
              </div>

              {/* SECTION 3 - IMAGE PREVIEW */}
              {imagePreview && (
                <div className="space-y-4 bg-slate-950/40 p-5 rounded-2xl border border-slate-800/65 animate-in fade-in duration-200">
                  <div className="flex items-center space-x-2 border-b border-slate-800/80 pb-2">
                    <span className="text-[10px] font-mono text-indigo-400 font-bold uppercase tracking-wider">Section 3 – Image Preview</span>
                  </div>

                  <div className="flex flex-col md:flex-row items-center gap-5">
                    <div className="relative aspect-video max-w-[240px] w-full rounded-xl overflow-hidden border border-slate-800 bg-slate-955">
                      <img src={imagePreview} alt="Preview thumbnail" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                    </div>

                    <div className="flex-1 text-left space-y-2">
                      <p className="text-white font-mono font-medium truncate max-w-md">File: <span className="text-slate-400">{fileMeta?.name || 'External Link / Pre-existing'}</span></p>
                      <p className="text-slate-500 font-mono text-[10px]">Size: <span className="text-slate-400">{fileMeta?.size || 'N/A'}</span></p>
                      
                      {isUploading && (
                        <div className="space-y-1 w-full max-w-xs">
                          <div className="flex justify-between text-[10px] font-mono text-slate-450">
                            <span>Uploading Asset...</span>
                            <span>{uploadProgress}%</span>
                          </div>
                          <div className="w-full bg-slate-950 rounded-full h-1.5 overflow-hidden border border-slate-800">
                            <div className="bg-indigo-500 h-full transition-all duration-300" style={{ width: `${uploadProgress}%` }}></div>
                          </div>
                        </div>
                      )}

                      <div className="flex items-center space-x-2 pt-1">
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-[10px] font-semibold transition cursor-pointer"
                        >
                          Replace Image
                        </button>
                        <button
                          type="button"
                          onClick={handleRemoveImage}
                          className="px-3 py-1.5 bg-rose-950/40 hover:bg-rose-900/40 border border-rose-900/30 text-rose-400 rounded-lg text-[10px] font-semibold transition cursor-pointer"
                        >
                          Remove Image
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* SECTION 4 - EXTERNAL IMAGE URL */}
              <div className="space-y-4 bg-slate-955/40 p-5 rounded-2xl border border-slate-800/65">
                <div className="flex items-center space-x-2 border-b border-slate-800/80 pb-2">
                  <span className="text-[10px] font-mono text-indigo-400 font-bold uppercase tracking-wider">Section 4 – External Image URL (Optional)</span>
                </div>

                <div className="space-y-2">
                  <input
                    type="text"
                    value={formImage}
                    onChange={(e) => {
                      setFormImage(e.target.value);
                      if (e.target.value.trim() && !selectedFile) {
                        setFileMeta({ name: 'External Resource URL', size: 'N/A' });
                        setImagePreview(e.target.value);
                      } else if (!e.target.value.trim() && !selectedFile) {
                        setImagePreview('');
                        setFileMeta(null);
                      }
                    }}
                    placeholder="https://images.unsplash.com/photo-..."
                    className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                  <p className="text-[10px] text-slate-550 leading-relaxed font-sans">
                    Optional: Paste an external image URL if you are not uploading an image from your computer.
                  </p>
                </div>
              </div>

              {/* SECTION 5 - DESCRIPTIONS */}
              <div className="space-y-4 bg-slate-950/40 p-5 rounded-2xl border border-slate-800/65">
                <div className="flex items-center space-x-2 border-b border-slate-800/80 pb-2">
                  <span className="text-[10px] font-mono text-indigo-400 font-bold uppercase tracking-wider">Section 5 – Summary & Descriptions</span>
                </div>

                {/* Short Description */}
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-slate-400">Short Description (Executive Summary) *</label>
                  <textarea 
                    required 
                    rows={2} 
                    value={formShortDescription} 
                    onChange={(e) => { setFormShortDescription(e.target.value); if (validationErrors.shortDescription) setValidationErrors(prev => ({...prev, shortDescription: ''})); }} 
                    placeholder="Provide a concise one-line abstract of the event..."
                    className={`w-full bg-slate-950 border rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 ${validationErrors.shortDescription ? 'border-rose-500' : 'border-slate-850'}`} 
                  />
                  {validationErrors.shortDescription && <p className="text-[10px] text-rose-400 font-mono mt-0.5">{validationErrors.shortDescription}</p>}
                </div>

                {/* Full Description */}
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-slate-400">Full Description *</label>
                  <textarea 
                    required 
                    rows={6} 
                    value={formDescription} 
                    onChange={(e) => { setFormDescription(e.target.value); if (validationErrors.description) setValidationErrors(prev => ({...prev, description: ''})); }} 
                    placeholder="Enter exhaustive agenda details and exhibition technology..."
                    className={`w-full bg-slate-950 border rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono ${validationErrors.description ? 'border-rose-500' : 'border-slate-850'}`} 
                  />
                  {validationErrors.description && <p className="text-[10px] text-rose-400 font-mono mt-0.5">{validationErrors.description}</p>}
                </div>
              </div>

              {/* Bottom control row */}
              <div className="flex flex-wrap items-center justify-between pt-4 border-t border-slate-800 gap-3">
                <button 
                  type="button" 
                  onClick={() => setAddOpen(false)} 
                  className="px-5 py-2 bg-slate-950 border border-slate-800 hover:text-white rounded-xl transition cursor-pointer text-xs font-bold"
                >
                  Cancel
                </button>

                <div className="flex items-center space-x-2">
                  <button 
                    type="button" 
                    onClick={handlePreviewForm} 
                    className="px-4.5 py-2 bg-slate-950 border border-slate-800 hover:text-white rounded-xl transition cursor-pointer text-xs font-semibold"
                  >
                    Preview
                  </button>
                  <button 
                    type="button" 
                    onClick={() => handleSaveEvent('Draft')} 
                    disabled={saving || isUploading} 
                    className="px-4.5 py-2 bg-slate-800 hover:bg-slate-750 text-slate-200 hover:text-white rounded-xl transition disabled:opacity-40 cursor-pointer text-xs font-semibold"
                  >
                    Save Draft
                  </button>
                  <button 
                    type="button" 
                    onClick={() => handleSaveEvent('Published')} 
                    disabled={saving || isUploading} 
                    className="px-5 py-2 bg-sky-600 hover:bg-sky-500 active:bg-sky-700 text-white rounded-xl font-bold transition flex items-center space-x-1.5 shadow-lg shadow-sky-600/10 disabled:opacity-45 cursor-pointer text-xs"
                  >
                    {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                    <span>Publish</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* EDIT DIALOG BOX */}
      {editOpen && activeEvent && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-y-auto overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-150 text-left">
            <div className="px-6 py-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
              <h3 className="font-display font-medium text-xs text-indigo-400 uppercase tracking-widest flex items-center space-x-2">
                <Edit2 className="w-4 h-4" />
                <span>Enterprise CMS Event Editor</span>
              </h3>
              <button onClick={() => setEditOpen(false)} className="p-1 rounded-lg text-slate-400 hover:text-white transition">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6 text-xs text-slate-300 font-sans">
              {errorMsg && <div className="p-3 bg-rose-500/15 text-rose-400 border border-rose-500/20 rounded-xl font-mono">{errorMsg}</div>}
              {successMsg && <div className="p-3 bg-emerald-500/15 text-emerald-400 border border-emerald-500/20 rounded-xl font-mono">{successMsg}</div>}

              {/* SECTION 1 - GENERAL INFORMATION */}
              <div className="space-y-4 bg-slate-950/40 p-5 rounded-2xl border border-slate-800/65">
                <div className="flex items-center space-x-2 border-b border-slate-800/80 pb-2">
                  <span className="text-[10px] font-mono text-indigo-400 font-bold uppercase tracking-wider">Section 1 – General Information</span>
                </div>

                {/* Event Title */}
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-slate-400">Event Title *</label>
                  <input 
                    type="text" 
                    required 
                    value={formTitle} 
                    onChange={(e) => { setFormTitle(e.target.value); if (validationErrors.title) setValidationErrors(prev => ({...prev, title: ''})); }} 
                    placeholder="Enter event name" 
                    className={`w-full bg-slate-950 border rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 ${validationErrors.title ? 'border-rose-500' : 'border-slate-850'}`} 
                  />
                  {validationErrors.title && <p className="text-[10px] text-rose-400 font-mono mt-0.5">{validationErrors.title}</p>}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Category */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono uppercase text-slate-400">Category *</label>
                    <input 
                      type="text" 
                      required
                      value={formCategory} 
                      onChange={(e) => { setFormCategory(e.target.value); if (validationErrors.category) setValidationErrors(prev => ({...prev, category: ''})); }} 
                      placeholder="e.g. AI Exhibition" 
                      className={`w-full bg-slate-950 border rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 ${validationErrors.category ? 'border-rose-500' : 'border-slate-850'}`} 
                    />
                    {validationErrors.category && <p className="text-[10px] text-rose-400 font-mono mt-0.5">{validationErrors.category}</p>}
                  </div>
                  {/* Event Location */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono uppercase text-slate-400">Event Location *</label>
                    <input 
                      type="text" 
                      required 
                      value={formLocation} 
                      onChange={(e) => { setFormLocation(e.target.value); if (validationErrors.location) setValidationErrors(prev => ({...prev, location: ''})); }} 
                      placeholder="e.g. Cambridge Campus" 
                      className={`w-full bg-slate-950 border rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 ${validationErrors.location ? 'border-rose-500' : 'border-slate-850'}`} 
                    />
                    {validationErrors.location && <p className="text-[10px] text-rose-400 font-mono mt-0.5">{validationErrors.location}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Event Date */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono uppercase text-slate-400">Event Date *</label>
                    <input 
                      type="date" 
                      required 
                      value={formDate} 
                      onChange={(e) => { setFormDate(e.target.value); if (validationErrors.date) setValidationErrors(prev => ({...prev, date: ''})); }} 
                      className={`w-full bg-slate-950 border rounded-xl px-3.5 py-2.1 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono ${validationErrors.date ? 'border-rose-500' : 'border-slate-850'}`} 
                    />
                    {validationErrors.date && <p className="text-[10px] text-rose-400 font-mono mt-0.5">{validationErrors.date}</p>}
                  </div>
                  {/* Start Time Picker */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono uppercase text-slate-400">Start Time</label>
                    <input 
                      type="time" 
                      value={formStartTime} 
                      onChange={(e) => setFormStartTime(e.target.value)} 
                      className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3.5 py-2.1 text-xs text-white focus:outline-none font-mono" 
                    />
                  </div>
                  {/* End Time Picker */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono uppercase text-slate-400">End Time</label>
                    <input 
                      type="time" 
                      value={formEndTime} 
                      onChange={(e) => setFormEndTime(e.target.value)} 
                      className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3.5 py-2.1 text-xs text-white focus:outline-none font-mono" 
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Registration Deadline Calendar */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono uppercase text-slate-400">Registration Deadline</label>
                    <input 
                      type="date" 
                      value={formDeadline} 
                      onChange={(e) => setFormDeadline(e.target.value)} 
                      className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3.5 py-2.1 text-xs text-white focus:outline-none font-mono" 
                    />
                  </div>
                  {/* Max Participants */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono uppercase text-slate-400">Max Participants</label>
                    <input 
                      type="number" 
                      value={formMaxParticipants} 
                      onChange={(e) => setFormMaxParticipants(e.target.value)} 
                      placeholder="e.g. 100" 
                      className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none" 
                    />
                  </div>
                  {/* Publish Status option */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono uppercase text-slate-400">Status *</label>
                    <select 
                      value={formStatus} 
                      onChange={(e) => setFormStatus(e.target.value as any)} 
                      className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3 py-2.5 text-xs text-slate-300 focus:border-indigo-500"
                    >
                      <option value="Draft">Draft Mode</option>
                      <option value="Published">Published Live</option>
                    </select>
                  </div>
                </div>

                {/* Feature on Homepage Checkbox */}
                <div className="flex items-center space-x-2 pt-2">
                  <input 
                    type="checkbox" 
                    id="edit-featured" 
                    checked={formFeatured} 
                    onChange={(e) => setFormFeatured(e.target.checked)} 
                    className="rounded border-slate-800 bg-slate-955 text-indigo-500 focus:ring-indigo-500 w-4 h-4 cursor-pointer"
                  />
                  <label htmlFor="edit-featured" className="text-[10px] font-mono uppercase text-slate-400 cursor-pointer">Feature on Homepage</label>
                </div>
              </div>

              {/* SECTION 2 - MEDIA */}
              <div className="space-y-4 bg-slate-950/40 p-5 rounded-2xl border border-slate-800/65">
                <div className="flex items-center space-x-2 border-b border-slate-800/80 pb-2">
                  <span className="text-[10px] font-mono text-indigo-400 font-bold uppercase tracking-wider">Section 2 – Media</span>
                </div>

                <div 
                  onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => { e.preventDefault(); setIsDragging(false); if (e.dataTransfer.files?.[0]) handleSelectedFile(e.dataTransfer.files[0]); }}
                  className={`flex flex-col items-center justify-center border-2 border-dashed rounded-2xl p-6 text-center transition-all min-h-[160px] ${isDragging ? 'border-indigo-500 bg-indigo-500/5' : 'border-slate-800 hover:border-slate-700 bg-slate-950/20'}`}
                >
                  <Upload className={`w-8 h-8 mb-2 ${isDragging ? 'text-indigo-400 animate-bounce' : 'text-slate-500'}`} />
                  <p className="text-slate-300 font-semibold mb-1">Drag & Drop Image Here</p>
                  <p className="text-[10px] text-slate-550 font-mono mb-3">Supports JPG, JPEG, PNG, WEBP</p>
                  
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png, image/jpeg, image/jpg, image/webp"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-750 border border-slate-700 text-slate-200 hover:text-white rounded-xl text-xs font-semibold transition cursor-pointer"
                  >
                    Browse from Computer
                  </button>
                </div>
                {validationErrors.image && <p className="text-[10px] text-rose-400 font-mono">{validationErrors.image}</p>}
              </div>

              {/* SECTION 3 - IMAGE PREVIEW */}
              {imagePreview && (
                <div className="space-y-4 bg-slate-950/40 p-5 rounded-2xl border border-slate-800/65 animate-in fade-in duration-200">
                  <div className="flex items-center space-x-2 border-b border-slate-800/80 pb-2">
                    <span className="text-[10px] font-mono text-indigo-400 font-bold uppercase tracking-wider">Section 3 – Image Preview</span>
                  </div>

                  <div className="flex flex-col md:flex-row items-center gap-5">
                    <div className="relative aspect-video max-w-[240px] w-full rounded-xl overflow-hidden border border-slate-800 bg-slate-955">
                      <img src={imagePreview} alt="Preview thumbnail" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                    </div>

                    <div className="flex-1 text-left space-y-2">
                      <p className="text-white font-mono font-medium truncate max-w-md">File: <span className="text-slate-400">{fileMeta?.name || 'External Link / Pre-existing'}</span></p>
                      <p className="text-slate-500 font-mono text-[10px]">Size: <span className="text-slate-400">{fileMeta?.size || 'N/A'}</span></p>
                      
                      {isUploading && (
                        <div className="space-y-1 w-full max-w-xs">
                          <div className="flex justify-between text-[10px] font-mono text-slate-450">
                            <span>Uploading Asset...</span>
                            <span>{uploadProgress}%</span>
                          </div>
                          <div className="w-full bg-slate-950 rounded-full h-1.5 overflow-hidden border border-slate-800">
                            <div className="bg-indigo-500 h-full transition-all duration-300" style={{ width: `${uploadProgress}%` }}></div>
                          </div>
                        </div>
                      )}

                      <div className="flex items-center space-x-2 pt-1">
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-[10px] font-semibold transition cursor-pointer"
                        >
                          Replace Image
                        </button>
                        <button
                          type="button"
                          onClick={handleRemoveImage}
                          className="px-3 py-1.5 bg-rose-955/40 hover:bg-rose-900/40 border border-rose-900/30 text-rose-400 rounded-lg text-[10px] font-semibold transition cursor-pointer"
                        >
                          Remove Image
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* SECTION 4 - EXTERNAL IMAGE URL */}
              <div className="space-y-4 bg-slate-955/40 p-5 rounded-2xl border border-slate-800/65">
                <div className="flex items-center space-x-2 border-b border-slate-800/80 pb-2">
                  <span className="text-[10px] font-mono text-indigo-400 font-bold uppercase tracking-wider">Section 4 – External Image URL (Optional)</span>
                </div>

                <div className="space-y-2">
                  <input
                    type="text"
                    value={formImage}
                    onChange={(e) => {
                      setFormImage(e.target.value);
                      if (e.target.value.trim() && !selectedFile) {
                        setFileMeta({ name: 'External Resource URL', size: 'N/A' });
                        setImagePreview(e.target.value);
                      } else if (!e.target.value.trim() && !selectedFile) {
                        setImagePreview('');
                        setFileMeta(null);
                      }
                    }}
                    placeholder="https://images.unsplash.com/photo-..."
                    className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                  <p className="text-[10px] text-slate-550 leading-relaxed font-sans">
                    Optional: Paste an external image URL if you are not uploading an image from your computer.
                  </p>
                </div>
              </div>

              {/* SECTION 5 - DESCRIPTIONS */}
              <div className="space-y-4 bg-slate-950/40 p-5 rounded-2xl border border-slate-800/65">
                <div className="flex items-center space-x-2 border-b border-slate-800/80 pb-2">
                  <span className="text-[10px] font-mono text-indigo-400 font-bold uppercase tracking-wider">Section 5 – Summary & Descriptions</span>
                </div>

                {/* Short Description */}
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-slate-400">Short Description (Executive Summary) *</label>
                  <textarea 
                    required 
                    rows={2} 
                    value={formShortDescription} 
                    onChange={(e) => { setFormShortDescription(e.target.value); if (validationErrors.shortDescription) setValidationErrors(prev => ({...prev, shortDescription: ''})); }} 
                    placeholder="Provide a concise summary..."
                    className={`w-full bg-slate-950 border rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 ${validationErrors.shortDescription ? 'border-rose-500' : 'border-slate-850'}`} 
                  />
                  {validationErrors.shortDescription && <p className="text-[10px] text-rose-400 font-mono mt-0.5">{validationErrors.shortDescription}</p>}
                </div>

                {/* Full Description */}
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-slate-400">Full Description *</label>
                  <textarea 
                    required 
                    rows={6} 
                    value={formDescription} 
                    onChange={(e) => { setFormDescription(e.target.value); if (validationErrors.description) setValidationErrors(prev => ({...prev, description: ''})); }} 
                    placeholder="Provide detailed exhibition scope..."
                    className={`w-full bg-slate-950 border rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono ${validationErrors.description ? 'border-rose-500' : 'border-slate-850'}`} 
                  />
                  {validationErrors.description && <p className="text-[10px] text-rose-400 font-mono mt-0.5">{validationErrors.description}</p>}
                </div>
              </div>

              {/* Bottom control row */}
              <div className="flex flex-wrap items-center justify-between pt-4 border-t border-slate-800 gap-3">
                <button 
                  type="button" 
                  onClick={() => setEditOpen(false)} 
                  className="px-5 py-2 bg-slate-950 border border-slate-800 hover:text-white rounded-xl transition cursor-pointer text-xs font-bold"
                >
                  Cancel
                </button>

                <div className="flex items-center space-x-2">
                  <button 
                    type="button" 
                    onClick={handlePreviewForm} 
                    className="px-4.5 py-2 bg-slate-950 border border-slate-800 hover:text-white rounded-xl transition cursor-pointer text-xs font-semibold"
                  >
                    Preview
                  </button>
                  <button 
                    type="button" 
                    onClick={() => handleSaveEvent('Draft')} 
                    disabled={saving || isUploading} 
                    className="px-4.5 py-2 bg-slate-800 hover:bg-slate-750 text-slate-200 hover:text-white rounded-xl transition disabled:opacity-40 cursor-pointer text-xs font-semibold"
                  >
                    Save Draft
                  </button>
                  <button 
                    type="button" 
                    onClick={() => handleSaveEvent('Published')} 
                    disabled={saving || isUploading} 
                    className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white rounded-xl font-bold transition flex items-center space-x-1.5 shadow-lg shadow-indigo-600/10 disabled:opacity-45 cursor-pointer text-xs"
                  >
                    {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                    <span>Publish</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* INSPECT DETAILS / PREVIEW */}
      {previewOpen && activeEvent && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full max-h-[85vh] overflow-y-auto shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 text-left">
            <div className="absolute right-4 top-4 z-10">
              <button onClick={() => setPreviewOpen(false)} className="p-2 rounded-full bg-slate-955/80 border border-slate-800 text-slate-400 hover:text-white transition cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="aspect-video w-full relative overflow-hidden bg-slate-955">
              <img src={activeEvent.image} alt={activeEvent.title} referrerPolicy="no-referrer" className="w-full h-full object-cover opacity-60" />
              <div className="absolute bottom-6 left-6 right-6">
                <span className="bg-indigo-600 text-white font-mono text-[9px] px-2.5 py-1 rounded font-bold uppercase tracking-wider">{activeEvent.category || 'AI Exhibition'}</span>
                <h1 className="text-xl md:text-2xl font-serif font-bold text-white mt-2 leading-tight drop-shadow">{activeEvent.title}</h1>
              </div>
            </div>

            <div className="p-6 space-y-4 font-sans text-xs text-slate-300">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs font-mono text-slate-450 border-b border-slate-800 pb-3">
                <div>Conducted: <span className="text-white font-semibold">{activeEvent.date}</span></div>
                <div>Time Frame: <span className="text-slate-350">{(activeEvent as any).time || 'TBD'}</span></div>
                <div>Seats Cap: <span className="text-slate-350">{(activeEvent as any).maxParticipants || 'N/A'}</span></div>
                <div>Status: <span className="text-slate-350">{activeEvent.status || 'Published'}</span></div>
              </div>

              <div className="space-y-4 text-xs text-slate-400 leading-relaxed max-w-none">
                <div className="flex items-center space-x-1.5 text-[11px] text-slate-355 font-mono">
                  <MapPin className="w-4 h-4 text-indigo-400" />
                  <span>Venue: <strong className="text-white">{activeEvent.location}</strong></span>
                </div>

                <p className="font-semibold text-slate-200 text-sm font-sans">{activeEvent.shortDescription || (activeEvent as any).shortDescription}</p>
                
                <div className="font-mono bg-slate-955/40 border border-slate-800/80 p-4 rounded-xl text-[11px] whitespace-pre-wrap leading-relaxed">
                  {activeEvent.description}
                </div>
              </div>

              <div className="flex justify-end pt-4 border-t border-slate-800">
                <button onClick={() => setPreviewOpen(false)} className="px-5 py-2.5 bg-slate-950 text-white font-bold rounded-xl border border-slate-800 cursor-pointer text-xs">Dismiss</button>
              </div>
            </div>
          </div>
        </div>
      )}

      <MediaLibraryModal
        isOpen={mediaLibraryOpen}
        onClose={() => setMediaLibraryOpen(false)}
        onSelect={(url) => {
          setFormImage(url);
          setImagePreview(url);
          setFileMeta({ name: 'Media Library Selected File', size: 'N/A' });
          setSelectedFile(null); // URL input takes precedence
          setMediaLibraryOpen(false);
          if (validationErrors.image) {
            setValidationErrors(prev => {
              const copy = { ...prev };
              delete copy.image;
              return copy;
            });
          }
        }}
        adminToken={adminToken}
      />

    </div>
  );
}
