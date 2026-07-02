import React, { useState, useRef } from 'react';
import { Image as ImageIcon, Search, Plus, Trash2, Edit2, Eye, X, Loader2, Sparkles, Filter, Calendar, MapPin, Upload } from 'lucide-react';
import { GalleryItem } from '../../types';
import MediaLibraryModal from './MediaLibraryModal';

interface AdminGalleryManagerProps {
  galleryItems: GalleryItem[];
  adminToken: string | null;
  onRefresh: () => void;
}

export default function AdminGalleryManager({ galleryItems, adminToken, onRefresh }: AdminGalleryManagerProps) {
  // Queries
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');

  // Modals status
  const [addOpen, setAddOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [activeItem, setActiveItem] = useState<GalleryItem | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [mediaLibraryOpen, setMediaLibraryOpen] = useState(false);

  // Form parameters (Strictly empty on new item creation!)
  const [formTitle, setFormTitle] = useState('');
  const [formCategory, setFormCategory] = useState('');
  const [formLocation, setFormLocation] = useState('');
  const [formDate, setFormDate] = useState('');
  const [formDisplayOrder, setFormDisplayOrder] = useState('');
  const [formStatus, setFormStatus] = useState<'Draft' | 'Published'>('Published');
  const [formCaption, setFormCaption] = useState('');
  const [formDescription, setFormDescription] = useState('');

  // Media states
  const [formImage, setFormImage] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState('');
  const [fileMeta, setFileMeta] = useState<{ name: string; size: string } | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  // UX messaging
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  const fileInputRef = useRef<HTMLInputElement>(null);

  const categoriesList = ['All', 'AI Tech', 'Modern Office', 'Hardware Lab', 'Enterprise Team'];

  // Filtering
  const filteredItems = galleryItems.filter(item => {
    const matchesSearch = (item.title || '').toLowerCase().includes(query.toLowerCase()) || 
                          (item.description && item.description.toLowerCase().includes(query.toLowerCase())) ||
                          (item.location && item.location.toLowerCase().includes(query.toLowerCase())) ||
                          ((item as any).caption && (item as any).caption.toLowerCase().includes(query.toLowerCase()));
    const matchesCategory = categoryFilter === 'All' || item.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  // Open clean creator form
  const openAddForm = () => {
    setFormTitle('');
    setFormCategory('');
    setFormLocation('');
    setFormDate('');
    setFormDisplayOrder('');
    setFormStatus('Published');
    setFormCaption('');
    setFormDescription('');
    setFormImage('');
    setSelectedFile(null);
    setImagePreview('');
    setFileMeta(null);
    setErrorMsg('');
    setSuccessMsg('');
    setValidationErrors({});
    setAddOpen(true);
  };

  // Open modifier form with loaded records
  const openEditForm = (item: GalleryItem) => {
    setActiveItem(item);
    setFormTitle(item.title || '');
    setFormCategory(item.category || '');
    setFormLocation(item.location || '');
    setFormDate(item.date || '');
    setFormDisplayOrder((item as any).displayOrder || '');
    setFormStatus((item as any).status === 'Draft' ? 'Draft' : 'Published');
    setFormCaption((item as any).caption || '');
    setFormDescription(item.description || '');
    setFormImage(item.image || '');
    setSelectedFile(null);
    setImagePreview(item.image || '');

    if (item.image) {
      setFileMeta({ name: 'Active Exhibition Photograph', size: 'N/A' });
    } else {
      setFileMeta(null);
    }

    setErrorMsg('');
    setSuccessMsg('');
    setValidationErrors({});
    setEditOpen(true);
  };

  // Local file picker validation and preview
  const handleSelectedFile = (file: File) => {
    if (!['image/jpeg', 'image/png', 'image/jpg', 'image/webp'].includes(file.type)) {
      setValidationErrors(prev => ({ ...prev, image: 'Unsupported image format. Select JPG, JPEG, PNG, or WEBP.' }));
      return;
    }

    setValidationErrors(prev => {
      const copy = { ...prev };
      delete copy.image;
      return copy;
    });

    setSelectedFile(file);
    const sizeInMB = (file.size / (1024 * 1024)).toFixed(2) + ' MB';
    setFileMeta({ name: file.name, size: sizeInMB });

    const objectUrl = URL.createObjectURL(file);
    setImagePreview(objectUrl);
    setFormImage(''); // reset manual input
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

  // Pre-validate for preview
  const handlePreviewForm = () => {
    const errors: Record<string, string> = {};
    if (!formTitle.trim()) errors.title = 'Title label is required for preview.';
    if (!formCategory) errors.category = 'Category selection required for preview.';

    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      setErrorMsg('Please complete the required titles and classification before preview.');
      return;
    }

    setValidationErrors({});
    setErrorMsg('');

    setActiveItem({
      id: 'preview',
      title: formTitle,
      category: formCategory as any,
      image: imagePreview || 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&q=80&w=600',
      description: formDescription || 'No description entered.',
      location: formLocation || 'Global Campus',
      date: formDate || new Date().toISOString().split('T')[0],
      status: formStatus,
      displayOrder: formDisplayOrder,
      caption: formCaption
    } as any);
    setPreviewOpen(true);
  };

  // Save/Upload action
  const handleSaveGalleryItem = async (overrideStatus?: 'Draft' | 'Published') => {
    const targetStatus = overrideStatus || formStatus;

    // Comprehensive client-side validation
    const errors: Record<string, string> = {};
    if (!formTitle.trim()) errors.title = 'Photo title is required.';
    if (!formCategory) errors.category = 'Classification category is required.';
    if (!selectedFile && !formImage.trim() && !imagePreview) {
      errors.image = 'Photograph asset is required. Choose a computer file or enter a link.';
    }
    if (!formCaption.trim()) errors.caption = 'Short visual caption is required.';
    if (!formDescription.trim()) errors.description = 'Exhaustive technology description is required.';

    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      setErrorMsg('Please correct highlighted fields before submitting photograph.');
      return;
    }

    setValidationErrors({});
    setErrorMsg('');
    setSuccessMsg('');
    setSaving(true);

    try {
      let finalImageUrl = '';

      if (selectedFile) {
        setIsUploading(true);
        setUploadProgress(15);

        const interval = setInterval(() => {
          setUploadProgress(prev => (prev < 85 ? prev + 15 : prev));
        }, 120);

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
          throw new Error(errData.error || 'Failed to upload selected file to server.');
        }

        const uploadData = await uploadRes.json();
        if (Array.isArray(uploadData) && uploadData.length > 0) {
          finalImageUrl = uploadData[0].url;
        } else if (uploadData.url) {
          finalImageUrl = uploadData.url;
        } else {
          throw new Error('Upload completed successfully, but server returned empty file url.');
        }
        setIsUploading(false);
      } else {
        finalImageUrl = formImage;
      }

      const payload = {
        title: formTitle,
        category: formCategory,
        image: finalImageUrl,
        description: formDescription,
        location: formLocation,
        date: formDate,
        displayOrder: formDisplayOrder,
        caption: formCaption,
        status: targetStatus
      };

      const url = addOpen ? '/api/gallery' : `/api/gallery/${activeItem?.id}`;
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
        const data = await response.json();
        throw new Error(data.error || 'Enterprise API failed to register photograph details.');
      }

      setSuccessMsg(`Photograph "${formTitle}" saved successfully!`);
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
    if (!window.confirm('Erase this gallery image from public records permanently?')) return;
    try {
      const response = await fetch(`/api/gallery/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${adminToken}`
        }
      });
      if (response.ok) {
        onRefresh();
      } else {
        const d = await response.json();
        alert(d.error || 'Core elimination rejected.');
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
            <ImageIcon className="w-4 h-4 text-purple-400" />
            <span>Operational Gallery Management Desk</span>
          </h3>
          <p className="text-[10px] text-slate-500 font-mono mt-0.5">Upload, update, edit, and classify corporate event and laboratory photographs.</p>
        </div>

        <button
          onClick={openAddForm}
          className="w-full md:w-auto px-5 py-2.5 bg-purple-600 hover:bg-purple-500 active:bg-purple-700 text-white font-bold text-xs rounded-xl flex items-center justify-center space-x-2 transition shadow-lg shadow-purple-600/15 shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Upload Photograph</span>
        </button>
      </div>

      {/* Query filters row */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="relative md:col-span-8">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-550 w-4 h-4" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search photographs by name, description, laboratory..."
            className="w-full bg-slate-955 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-purple-500 font-sans"
          />
        </div>

        <div className="relative md:col-span-4">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-550 w-3.5 h-3.5" />
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2.5 text-xs text-slate-300 focus:outline-none focus:border-purple-500 font-mono"
          >
            {categoriesList.map((c, i) => (
              <option key={i} value={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Visual Table or Grid */}
      <div className="overflow-x-auto border border-slate-800 rounded-xl">
        <table className="w-full text-left text-xs border-collapse font-sans">
          <thead className="bg-slate-955 text-slate-400 font-mono border-b border-slate-800 uppercase tracking-widest text-[9px] font-bold">
            <tr>
              <th className="p-4">Visual Thumbnail</th>
              <th className="p-4">Title Label</th>
              <th className="p-4">Laboratory Category</th>
              <th className="p-4">Telemetry Location</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Operations Gate</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {filteredItems.length > 0 ? (
              filteredItems.map((item) => (
                <tr key={item.id} className="hover:bg-slate-955 transition-colors text-slate-300">
                  <td className="p-4">
                    <div className="w-12 h-12 bg-slate-955 rounded-xl overflow-hidden border border-slate-800 flex items-center justify-center shrink-0">
                      <img src={item.image} alt={item.title} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                    </div>
                  </td>
                  <td className="p-4 font-semibold text-white max-w-xs truncate">{item.title}</td>
                  <td className="p-4">
                    <span className="bg-purple-500/10 text-purple-400 border border-purple-500/15 font-mono text-[9px] px-2.5 py-1 rounded font-bold uppercase tracking-wider">
                      {item.category}
                    </span>
                  </td>
                  <td className="p-4 font-mono text-slate-400 text-[11px] truncate max-w-[150px]">{item.location || 'Co-Design Main'}</td>
                  <td className="p-4">
                    <span className={`font-mono text-[9px] px-2 py-0.5 rounded border uppercase tracking-wider font-bold ${
                      (item as any).status === 'Draft' ? 'bg-amber-500/10 text-amber-400 border-amber-500/15' : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/15'
                    }`}>
                      {(item as any).status || 'Published'}
                    </span>
                  </td>
                  <td className="p-4 text-right space-x-1 shrink-0">
                    <button
                      onClick={() => { setActiveItem(item); setPreviewOpen(true); }}
                      className="p-1.5 text-slate-450 hover:text-purple-400 rounded-lg transition-colors cursor-pointer"
                      title="Inspect details"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => openEditForm(item)}
                      className="p-1.5 text-slate-450 hover:text-indigo-400 rounded-lg transition-colors cursor-pointer"
                      title="Edit photo info"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(item.id)}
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
                <td colSpan={6} className="p-8 text-center text-slate-500 font-mono text-xs">
                  Zero photos logged matching search coordinate parameters.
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
              <h3 className="font-display font-medium text-xs text-purple-400 uppercase tracking-widest flex items-center space-x-2">
                <ImageIcon className="w-4 h-4" />
                <span>Upload Photographic Record</span>
              </h3>
              <button onClick={() => setAddOpen(false)} className="p-1 rounded-lg text-slate-400 hover:text-white transition cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6 text-xs text-slate-300 font-sans">
              {errorMsg && <div className="p-3 bg-rose-500/15 text-rose-400 border border-rose-500/20 rounded-xl font-mono">{errorMsg}</div>}
              {successMsg && <div className="p-3 bg-emerald-500/15 text-emerald-400 border border-emerald-500/20 rounded-xl font-mono">{successMsg}</div>}

              {/* SECTION 1 - GENERAL INFORMATION */}
              <div className="space-y-4 bg-slate-950/40 p-5 rounded-2xl border border-slate-800/65">
                <div className="flex items-center space-x-2 border-b border-slate-800/80 pb-2">
                  <span className="text-[10px] font-mono text-purple-400 font-bold uppercase tracking-wider">Section 1 – General Information</span>
                </div>

                {/* Photo Title */}
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-slate-400">Photo Title Label *</label>
                  <input 
                    type="text" 
                    required 
                    value={formTitle} 
                    onChange={(e) => { setFormTitle(e.target.value); if (validationErrors.title) setValidationErrors(prev => ({...prev, title: ''})); }} 
                    placeholder="Enter photograph title or caption summary" 
                    className={`w-full bg-slate-950 border rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-purple-500 ${validationErrors.title ? 'border-rose-500' : 'border-slate-850'}`} 
                  />
                  {validationErrors.title && <p className="text-[10px] text-rose-400 font-mono mt-0.5">{validationErrors.title}</p>}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Classification Category */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono uppercase text-slate-400">Classification Category *</label>
                    <select 
                      value={formCategory} 
                      onChange={(e) => { setFormCategory(e.target.value); if (validationErrors.category) setValidationErrors(prev => ({...prev, category: ''})); }} 
                      className={`w-full bg-slate-950 border rounded-xl px-3 py-2.5 text-xs text-slate-300 focus:outline-none focus:border-purple-500 ${validationErrors.category ? 'border-rose-500' : 'border-slate-850'}`}
                    >
                      <option value="" disabled>Select category...</option>
                      {categoriesList.filter(c => c !== 'All').map((c, i) => (
                        <option key={i} value={c}>{c}</option>
                      ))}
                    </select>
                    {validationErrors.category && <p className="text-[10px] text-rose-400 font-mono mt-0.5">{validationErrors.category}</p>}
                  </div>

                  {/* Telemetry Location */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono uppercase text-slate-400">Telemetry Location</label>
                    <input 
                      type="text" 
                      value={formLocation} 
                      onChange={(e) => setFormLocation(e.target.value)} 
                      placeholder="e.g. Cambridge Science Lab, Tower A" 
                      className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-purple-500" 
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Capture Date */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono uppercase text-slate-400">Capture Date</label>
                    <input 
                      type="date" 
                      value={formDate} 
                      onChange={(e) => setFormDate(e.target.value)} 
                      className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3.5 py-2.1 text-xs text-white focus:outline-none font-mono" 
                    />
                  </div>

                  {/* Display Order */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono uppercase text-slate-400">Display Order</label>
                    <input 
                      type="number" 
                      value={formDisplayOrder} 
                      onChange={(e) => setFormDisplayOrder(e.target.value)} 
                      placeholder="e.g. 10 (optional)" 
                      className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none" 
                    />
                  </div>

                  {/* Publish Status */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono uppercase text-slate-400">Status *</label>
                    <select 
                      value={formStatus} 
                      onChange={(e) => setFormStatus(e.target.value as any)} 
                      className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3 py-2.5 text-xs text-slate-300 focus:border-purple-500"
                    >
                      <option value="Draft">Draft Mode</option>
                      <option value="Published">Published Live</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* SECTION 2 - MEDIA */}
              <div className="space-y-4 bg-slate-955/40 p-5 rounded-2xl border border-slate-800/65">
                <div className="flex items-center space-x-2 border-b border-slate-800/80 pb-2">
                  <span className="text-[10px] font-mono text-purple-400 font-bold uppercase tracking-wider">Section 2 – Media</span>
                </div>

                <div 
                  onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => { e.preventDefault(); setIsDragging(false); if (e.dataTransfer.files?.[0]) handleSelectedFile(e.dataTransfer.files[0]); }}
                  className={`flex flex-col items-center justify-center border-2 border-dashed rounded-2xl p-6 text-center transition-all min-h-[160px] ${isDragging ? 'border-purple-500 bg-purple-500/5' : 'border-slate-800 hover:border-slate-700 bg-slate-950/20'}`}
                >
                  <Upload className={`w-8 h-8 mb-2 ${isDragging ? 'text-purple-400 animate-bounce' : 'text-slate-500'}`} />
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
                    <span className="text-[10px] font-mono text-purple-400 font-bold uppercase tracking-wider">Section 3 – Image Preview</span>
                  </div>

                  <div className="flex flex-col md:flex-row items-center gap-5">
                    <div className="relative aspect-video max-w-[240px] w-full rounded-xl overflow-hidden border border-slate-800 bg-slate-955">
                      <img src={imagePreview} alt="Preview thumbnail" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                    </div>

                    <div className="flex-1 text-left space-y-2">
                      <p className="text-white font-mono font-medium truncate max-w-md">File: <span className="text-slate-400">{fileMeta?.name || 'External / Pre-existing Link'}</span></p>
                      <p className="text-slate-500 font-mono text-[10px]">Size: <span className="text-slate-400">{fileMeta?.size || 'N/A'}</span></p>
                      
                      {isUploading && (
                        <div className="space-y-1 w-full max-w-xs">
                          <div className="flex justify-between text-[10px] font-mono text-slate-450">
                            <span>Uploading Asset...</span>
                            <span>{uploadProgress}%</span>
                          </div>
                          <div className="w-full bg-slate-955 rounded-full h-1.5 overflow-hidden border border-slate-800">
                            <div className="bg-purple-500 h-full transition-all duration-300" style={{ width: `${uploadProgress}%` }}></div>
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
                  <span className="text-[10px] font-mono text-purple-400 font-bold uppercase tracking-wider">Section 4 – External Image URL (Optional)</span>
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
                    className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-purple-500"
                  />
                  <p className="text-[10px] text-slate-550 leading-relaxed font-sans">
                    Optional: Paste an external image URL if you are not uploading an image from your computer.
                  </p>
                </div>
              </div>

              {/* SECTION 5 - DESCRIPTIONS */}
              <div className="space-y-4 bg-slate-950/40 p-5 rounded-2xl border border-slate-800/65">
                <div className="flex items-center space-x-2 border-b border-slate-800/80 pb-2">
                  <span className="text-[10px] font-mono text-purple-400 font-bold uppercase tracking-wider">Section 5 – Caption & Detailed Description</span>
                </div>

                {/* Caption */}
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-slate-400">Short Caption *</label>
                  <input 
                    type="text" 
                    required 
                    value={formCaption} 
                    onChange={(e) => { setFormCaption(e.target.value); if (validationErrors.caption) setValidationErrors(prev => ({...prev, caption: ''})); }} 
                    placeholder="Provide a concise photograph caption..."
                    className={`w-full bg-slate-950 border rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-purple-500 ${validationErrors.caption ? 'border-rose-500' : 'border-slate-850'}`} 
                  />
                  {validationErrors.caption && <p className="text-[10px] text-rose-400 font-mono mt-0.5">{validationErrors.caption}</p>}
                </div>

                {/* Long Description */}
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-slate-400">Full Description *</label>
                  <textarea 
                    required 
                    rows={5} 
                    value={formDescription} 
                    onChange={(e) => { setFormDescription(e.target.value); if (validationErrors.description) setValidationErrors(prev => ({...prev, description: ''})); }} 
                    placeholder="Describe laboratory equipment, testing modules, and demonstrational values..."
                    className={`w-full bg-slate-950 border rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-purple-500 font-mono ${validationErrors.description ? 'border-rose-500' : 'border-slate-850'}`} 
                  />
                  {validationErrors.description && <p className="text-[10px] text-rose-400 font-mono mt-0.5">{validationErrors.description}</p>}
                </div>
              </div>

              {/* Bottom buttons */}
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
                    className="px-4.5 py-2 bg-slate-955 border border-slate-800 hover:text-white rounded-xl transition cursor-pointer text-xs font-semibold"
                  >
                    Preview
                  </button>
                  <button 
                    type="button" 
                    onClick={() => handleSaveGalleryItem('Draft')} 
                    disabled={saving || isUploading} 
                    className="px-4.5 py-2 bg-slate-800 hover:bg-slate-750 text-slate-200 hover:text-white rounded-xl transition disabled:opacity-40 cursor-pointer text-xs font-semibold"
                  >
                    Save Draft
                  </button>
                  <button 
                    type="button" 
                    onClick={() => handleSaveGalleryItem('Published')} 
                    disabled={saving || isUploading} 
                    className="px-5 py-2 bg-purple-600 hover:bg-purple-500 active:bg-purple-700 text-white rounded-xl font-bold transition flex items-center space-x-1.5 shadow-lg shadow-purple-600/10 disabled:opacity-45 cursor-pointer text-xs"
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
      {editOpen && activeItem && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-y-auto overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-150 text-left">
            <div className="px-6 py-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
              <h3 className="font-display font-medium text-xs text-purple-400 uppercase tracking-widest flex items-center space-x-2">
                <Edit2 className="w-4 h-4" />
                <span>Modify Extant Photograph Reference</span>
              </h3>
              <button onClick={() => setEditOpen(false)} className="p-1 rounded-lg text-slate-400 hover:text-white transition cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6 text-xs text-slate-300 font-sans">
              {errorMsg && <div className="p-3 bg-rose-500/15 text-rose-400 border border-rose-500/20 rounded-xl font-mono">{errorMsg}</div>}
              {successMsg && <div className="p-3 bg-emerald-500/15 text-emerald-400 border border-emerald-500/20 rounded-xl font-mono">{successMsg}</div>}

              {/* SECTION 1 - GENERAL INFORMATION */}
              <div className="space-y-4 bg-slate-950/40 p-5 rounded-2xl border border-slate-800/65">
                <div className="flex items-center space-x-2 border-b border-slate-800/80 pb-2">
                  <span className="text-[10px] font-mono text-purple-400 font-bold uppercase tracking-wider">Section 1 – General Information</span>
                </div>

                {/* Photo Title */}
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-slate-400">Photo Title Label *</label>
                  <input 
                    type="text" 
                    required 
                    value={formTitle} 
                    onChange={(e) => { setFormTitle(e.target.value); if (validationErrors.title) setValidationErrors(prev => ({...prev, title: ''})); }} 
                    placeholder="Enter title" 
                    className={`w-full bg-slate-950 border rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-purple-500 ${validationErrors.title ? 'border-rose-500' : 'border-slate-850'}`} 
                  />
                  {validationErrors.title && <p className="text-[10px] text-rose-400 font-mono mt-0.5">{validationErrors.title}</p>}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Classification Category */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono uppercase text-slate-400">Classification Category *</label>
                    <select 
                      value={formCategory} 
                      onChange={(e) => { setFormCategory(e.target.value); if (validationErrors.category) setValidationErrors(prev => ({...prev, category: ''})); }} 
                      className={`w-full bg-slate-950 border rounded-xl px-3 py-2.5 text-xs text-slate-300 focus:outline-none focus:border-purple-500 ${validationErrors.category ? 'border-rose-500' : 'border-slate-850'}`}
                    >
                      <option value="" disabled>Select category...</option>
                      {categoriesList.filter(c => c !== 'All').map((c, i) => (
                        <option key={i} value={c}>{c}</option>
                      ))}
                    </select>
                    {validationErrors.category && <p className="text-[10px] text-rose-400 font-mono mt-0.5">{validationErrors.category}</p>}
                  </div>

                  {/* Telemetry Location */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono uppercase text-slate-400">Telemetry Location</label>
                    <input 
                      type="text" 
                      value={formLocation} 
                      onChange={(e) => setFormLocation(e.target.value)} 
                      placeholder="e.g. Lab G" 
                      className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-purple-500" 
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Capture Date */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono uppercase text-slate-400">Capture Date</label>
                    <input 
                      type="date" 
                      value={formDate} 
                      onChange={(e) => setFormDate(e.target.value)} 
                      className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3.5 py-2.1 text-xs text-white focus:outline-none font-mono" 
                    />
                  </div>

                  {/* Display Order */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono uppercase text-slate-400">Display Order</label>
                    <input 
                      type="number" 
                      value={formDisplayOrder} 
                      onChange={(e) => setFormDisplayOrder(e.target.value)} 
                      placeholder="e.g. 1" 
                      className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none" 
                    />
                  </div>

                  {/* Publish Status */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono uppercase text-slate-400">Status *</label>
                    <select 
                      value={formStatus} 
                      onChange={(e) => setFormStatus(e.target.value as any)} 
                      className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3 py-2.5 text-xs text-slate-300 focus:border-purple-500"
                    >
                      <option value="Draft">Draft Mode</option>
                      <option value="Published">Published Live</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* SECTION 2 - MEDIA */}
              <div className="space-y-4 bg-slate-955/40 p-5 rounded-2xl border border-slate-800/65">
                <div className="flex items-center space-x-2 border-b border-slate-800/80 pb-2">
                  <span className="text-[10px] font-mono text-purple-400 font-bold uppercase tracking-wider">Section 2 – Media</span>
                </div>

                <div 
                  onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => { e.preventDefault(); setIsDragging(false); if (e.dataTransfer.files?.[0]) handleSelectedFile(e.dataTransfer.files[0]); }}
                  className={`flex flex-col items-center justify-center border-2 border-dashed rounded-2xl p-6 text-center transition-all min-h-[160px] ${isDragging ? 'border-purple-500 bg-purple-500/5' : 'border-slate-800 hover:border-slate-700 bg-slate-950/20'}`}
                >
                  <Upload className={`w-8 h-8 mb-2 ${isDragging ? 'text-purple-400 animate-bounce' : 'text-slate-500'}`} />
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
                <div className="space-y-4 bg-slate-955/40 p-5 rounded-2xl border border-slate-800/65 animate-in fade-in duration-200">
                  <div className="flex items-center space-x-2 border-b border-slate-800/80 pb-2">
                    <span className="text-[10px] font-mono text-purple-400 font-bold uppercase tracking-wider">Section 3 – Image Preview</span>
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
                          <div className="w-full bg-slate-955 rounded-full h-1.5 overflow-hidden border border-slate-800">
                            <div className="bg-purple-500 h-full transition-all duration-300" style={{ width: `${uploadProgress}%` }}></div>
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
                  <span className="text-[10px] font-mono text-purple-400 font-bold uppercase tracking-wider">Section 4 – External Image URL (Optional)</span>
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
                    className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-purple-500"
                  />
                  <p className="text-[10px] text-slate-555 leading-relaxed font-sans">
                    Optional: Paste an external image URL if you are not uploading an image from your computer.
                  </p>
                </div>
              </div>

              {/* SECTION 5 - DESCRIPTIONS */}
              <div className="space-y-4 bg-slate-955/40 p-5 rounded-2xl border border-slate-800/65">
                <div className="flex items-center space-x-2 border-b border-slate-800/80 pb-2">
                  <span className="text-[10px] font-mono text-purple-400 font-bold uppercase tracking-wider">Section 5 – Caption & Detailed Description</span>
                </div>

                {/* Caption */}
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-slate-400">Short Caption *</label>
                  <input 
                    type="text" 
                    required 
                    value={formCaption} 
                    onChange={(e) => { setFormCaption(e.target.value); if (validationErrors.caption) setValidationErrors(prev => ({...prev, caption: ''})); }} 
                    placeholder="Provide a concise photograph caption..."
                    className={`w-full bg-slate-955 border rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-purple-500 ${validationErrors.caption ? 'border-rose-500' : 'border-slate-850'}`} 
                  />
                  {validationErrors.caption && <p className="text-[10px] text-rose-400 font-mono mt-0.5">{validationErrors.caption}</p>}
                </div>

                {/* Long Description */}
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-slate-400">Full Description *</label>
                  <textarea 
                    required 
                    rows={5} 
                    value={formDescription} 
                    onChange={(e) => { setFormDescription(e.target.value); if (validationErrors.description) setValidationErrors(prev => ({...prev, description: ''})); }} 
                    placeholder="Describe laboratory equipment, testing modules..."
                    className={`w-full bg-slate-955 border rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-purple-500 font-mono ${validationErrors.description ? 'border-rose-500' : 'border-slate-850'}`} 
                  />
                  {validationErrors.description && <p className="text-[10px] text-rose-400 font-mono mt-0.5">{validationErrors.description}</p>}
                </div>
              </div>

              {/* Bottom buttons */}
              <div className="flex flex-wrap items-center justify-between pt-4 border-t border-slate-800 gap-3">
                <button 
                  type="button" 
                  onClick={() => setEditOpen(false)} 
                  className="px-5 py-2 bg-slate-955 border border-slate-800 hover:text-white rounded-xl transition cursor-pointer text-xs font-bold"
                >
                  Cancel
                </button>

                <div className="flex items-center space-x-2">
                  <button 
                    type="button" 
                    onClick={handlePreviewForm} 
                    className="px-4.5 py-2 bg-slate-955 border border-slate-800 hover:text-white rounded-xl transition cursor-pointer text-xs font-semibold"
                  >
                    Preview
                  </button>
                  <button 
                    type="button" 
                    onClick={() => handleSaveGalleryItem('Draft')} 
                    disabled={saving || isUploading} 
                    className="px-4.5 py-2 bg-slate-855 hover:bg-slate-750 text-slate-200 hover:text-white rounded-xl transition disabled:opacity-40 cursor-pointer text-xs font-semibold"
                  >
                    Save Draft
                  </button>
                  <button 
                    type="button" 
                    onClick={() => handleSaveGalleryItem('Published')} 
                    disabled={saving || isUploading} 
                    className="px-5 py-2 bg-purple-600 hover:bg-purple-500 active:bg-purple-700 text-white rounded-xl font-bold transition flex items-center space-x-1.5 shadow-lg shadow-purple-600/10 disabled:opacity-45 cursor-pointer text-xs"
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

      {/* INSPECT DETAILS MODAL */}
      {previewOpen && activeItem && (
        <div className="fixed inset-0 z-50 bg-slate-955/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full max-h-[85vh] overflow-y-auto shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 text-left">
            <div className="absolute right-4 top-4 z-10">
              <button onClick={() => setPreviewOpen(false)} className="p-2 rounded-full bg-slate-955/80 border border-slate-800 text-slate-400 hover:text-white transition cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="aspect-video w-full relative overflow-hidden bg-slate-955">
              <img src={activeItem.image} alt={activeItem.title} referrerPolicy="no-referrer" className="w-full h-full object-cover opacity-65" />
              <div className="absolute bottom-6 left-6 right-6">
                <span className="bg-purple-600 text-white font-mono text-[9px] px-2.5 py-1 rounded font-bold uppercase tracking-wider">{activeItem.category}</span>
                <h1 className="text-xl md:text-2xl font-serif font-bold text-white mt-2 leading-tight drop-shadow">{activeItem.title}</h1>
              </div>
            </div>

            <div className="p-6 space-y-4 font-sans text-xs text-slate-300">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs font-mono text-slate-450 border-b border-slate-800 pb-3">
                <div>Capture Date: <span className="text-white font-semibold">{activeItem.date || 'N/A'}</span></div>
                <div>Location: <span className="text-slate-350">{activeItem.location || 'N/A'}</span></div>
                <div>Display Order: <span className="text-slate-350">{(activeItem as any).displayOrder || 'N/A'}</span></div>
                <div>Status: <span className="text-slate-350">{(activeItem as any).status || 'Published'}</span></div>
              </div>

              <div className="space-y-4 text-xs text-slate-400 leading-relaxed max-w-none">
                <p className="font-semibold text-slate-200 text-sm font-sans">Caption: {(activeItem as any).caption || 'No caption specified.'}</p>
                
                <div className="font-mono bg-slate-955/40 border border-slate-800/80 p-4 rounded-xl text-[11px] whitespace-pre-wrap leading-relaxed">
                  {activeItem.description}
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
