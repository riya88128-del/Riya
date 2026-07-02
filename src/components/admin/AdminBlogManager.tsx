import React, { useState, useRef } from 'react';
import { BookOpen, Search, Plus, Trash2, Edit2, Eye, X, Loader2, Sparkles, Filter, Upload } from 'lucide-react';
import { Blog } from '../../types';
import MediaLibraryModal from './MediaLibraryModal';

interface AdminBlogManagerProps {
  blogs: Blog[];
  adminToken: string | null;
  onRefresh: () => void;
}

export default function AdminBlogManager({ blogs, adminToken, onRefresh }: AdminBlogManagerProps) {
  // Search state
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  // Add/Edit Blog Modals
  const [addOpen, setAddOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [activeBlog, setActiveBlog] = useState<Blog | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);

  // Form states (enhanced)
  const [formTitle, setFormTitle] = useState('');
  const [formAuthor, setFormAuthor] = useState('');
  const [formCategory, setFormCategory] = useState('');
  const [formImage, setFormImage] = useState('');
  const [formReadTime, setFormReadTime] = useState('');
  const [formSummary, setFormSummary] = useState('');
  const [formContent, setFormContent] = useState('');
  const [formTags, setFormTags] = useState('');
  const [formDate, setFormDate] = useState('');
  const [formStatus, setFormStatus] = useState<'Draft' | 'Published'>('Published');
  const [formSeoTitle, setFormSeoTitle] = useState('');
  const [formMetaDescription, setFormMetaDescription] = useState('');

  // UX Feedback / Validation
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [mediaLibraryOpen, setMediaLibraryOpen] = useState(false);

  // Desktop upload state
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Drag and drop / file details
  const [isDragging, setIsDragging] = useState(false);
  const [fileMeta, setFileMeta] = useState<{ name: string; size: string } | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);

  // Extract automatic categories
  const categoriesList = ['All', 'Systems Design', 'Neural Networks', 'Embedded Labs', 'AI Research', 'Edge Systems'];

  // Filtration logic
  const filteredBlogs = blogs.filter(b => {
    const matchesSearch = b.title.toLowerCase().includes(query.toLowerCase()) || 
                          b.author.toLowerCase().includes(query.toLowerCase()) ||
                          (b.summary || '').toLowerCase().includes(query.toLowerCase());
    const matchesCategory = categoryFilter === 'All' || b.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  // Calculate pagination bounds
  const totalPages = Math.ceil(filteredBlogs.length / itemsPerPage) || 1;
  const paginatedBlogs = filteredBlogs.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  // Reset form helper - strictly empty except placeholders
  const openAddForm = () => {
    setFormTitle('');
    setFormAuthor('');
    setFormCategory('');
    setFormImage('');
    setFormReadTime('');
    setFormSummary('');
    setFormContent('');
    setFormTags('');
    setFormDate('');
    setFormStatus('Published');
    setFormSeoTitle('');
    setFormMetaDescription('');
    setSelectedFile(null);
    setFileMeta(null);
    setImagePreview('');
    setErrorMsg('');
    setSuccessMsg('');
    setValidationErrors({});
    setAddOpen(true);
  };

  const openEditForm = (blog: Blog) => {
    setActiveBlog(blog);
    setFormTitle(blog.title || '');
    setFormAuthor(blog.author || '');
    setFormCategory(blog.category || '');
    setFormImage(blog.image || '');
    setFormReadTime(blog.readTime || '');
    setFormSummary(blog.summary || '');
    setFormContent(blog.content || '');
    setFormTags((blog as any).tags || '');
    setFormDate(blog.date || '');
    setFormStatus(blog.status === 'Draft' ? 'Draft' : 'Published');
    setFormSeoTitle((blog as any).seoMetaTitle || '');
    setFormMetaDescription((blog as any).seoMetaDescription || '');
    setSelectedFile(null);
    setFileMeta(blog.image ? { name: 'Existing Image / External Source', size: 'N/A' } : null);
    setImagePreview(blog.image || '');
    setErrorMsg('');
    setSuccessMsg('');
    setValidationErrors({});
    setEditOpen(true);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleSelectedFile = (file: File) => {
    if (!['image/jpeg', 'image/png', 'image/jpg', 'image/webp'].includes(file.type)) {
      setErrorMsg('Unsupported format. Please select a JPG, JPEG, PNG, or WEBP image.');
      return;
    }
    setSelectedFile(file);
    setFileMeta({
      name: file.name,
      size: formatFileSize(file.size)
    });
    const objectUrl = URL.createObjectURL(file);
    setImagePreview(objectUrl);
    setFormImage(''); // Desktop image takes precedence, empty the URL field
    setErrorMsg('');
    
    // Clear validation error if any
    if (validationErrors.image) {
      setValidationErrors(prev => {
        const copy = { ...prev };
        delete copy.image;
        return copy;
      });
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleSelectedFile(file);
    }
  };

  const handleRemoveImage = () => {
    setSelectedFile(null);
    setFileMeta(null);
    setImagePreview('');
    setFormImage('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handlePreviewForm = () => {
    if (!formTitle.trim()) {
      setErrorMsg('Blog title required for preview.');
      setValidationErrors(prev => ({ ...prev, title: 'Title is required for preview.' }));
      return;
    }
    setErrorMsg('');
    setActiveBlog({
      id: 'preview',
      title: formTitle,
      author: formAuthor || 'Administrator',
      category: formCategory || 'General Topic',
      image: imagePreview || 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&q=80&w=1000',
      date: formDate || new Date().toISOString().split('T')[0],
      summary: formSummary,
      content: formContent,
      readTime: formReadTime || '3 min read',
      status: formStatus
    });
    setPreviewOpen(true);
  };

  const handleSaveBlog = async (status: 'Draft' | 'Published') => {
    // Client validations
    const errors: Record<string, string> = {};
    if (!formTitle.trim()) errors.title = 'Title is required.';
    if (!formCategory.trim()) errors.category = 'Category is required.';
    if (!formAuthor.trim()) errors.author = 'Author is required.';
    if (!formDate.trim()) errors.date = 'Publish date is required.';
    if (!selectedFile && !formImage.trim()) {
      errors.image = 'Featured image is required. Please upload a file or enter an external URL.';
    }
    if (!formSummary.trim()) errors.summary = 'Short description (summary) is required.';
    if (!formContent.trim()) errors.content = 'Full content text is required.';

    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      setErrorMsg('Please resolve all validation errors highlighted below.');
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
        
        // Simulating progressive upload bar feedback
        const interval = setInterval(() => {
          setUploadProgress(prev => (prev >= 85 ? 85 : prev + 15));
        }, 100);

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
          throw new Error(errData.error || 'Failed to upload selected image to server.');
        }
        const uploadData = await uploadRes.json();
        if (Array.isArray(uploadData) && uploadData.length > 0) {
          finalImageUrl = uploadData[0].url;
        } else if (uploadData.url) {
          finalImageUrl = uploadData.url;
        } else {
          throw new Error('Upload succeeded but did not return a valid URL.');
        }
        setIsUploading(false);
      } else {
        finalImageUrl = formImage;
      }

      const payload = {
        title: formTitle,
        author: formAuthor,
        category: formCategory,
        image: finalImageUrl,
        readTime: formReadTime || '3 min read',
        summary: formSummary,
        content: formContent,
        status: status,
        date: formDate,
        tags: formTags,
        seoMetaTitle: formSeoTitle,
        seoMetaDescription: formMetaDescription
      };

      const url = addOpen ? '/api/blogs' : `/api/blogs/${activeBlog?.id}`;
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
        throw new Error(d.error || 'Failed to save blog post.');
      }

      setSuccessMsg(`Blog post "${formTitle}" successfully saved as ${status}!`);
      setTimeout(() => {
        setAddOpen(false);
        setEditOpen(false);
        onRefresh();
      }, 1000);

    } catch (err: any) {
      setErrorMsg(err.message || 'Operation failed');
    } finally {
      setSaving(false);
      setIsUploading(false);
    }
  };

  const handleDeleteBlog = async (id: string) => {
    if (!window.confirm('Erase this blog post from database permanently?')) return;
    try {
      const response = await fetch(`/api/blogs/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${adminToken}`
        }
      });
      if (response.ok) {
        onRefresh();
      }
    } catch (err) {
      console.error('Core delete failure:', err);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-lg space-y-6">
      
      {/* Upper info card */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div className="text-left w-full">
          <h3 className="text-white font-display font-semibold text-sm uppercase tracking-wider flex items-center space-x-2">
            <BookOpen className="w-4 h-4 text-sky-400" />
            <span>Operational Blog Management Desk</span>
          </h3>
          <p className="text-[10px] text-slate-550 font-mono">Create, update, edit, and audit published company research papers.</p>
        </div>

        <button
          onClick={openAddForm}
          className="w-full md:w-auto px-4 py-2 bg-sky-600 hover:bg-sky-500 active:bg-sky-700 text-white font-bold text-xs rounded-xl flex items-center justify-center space-x-2 transition shadow-lg shadow-sky-600/15 shrink-0 cursor-pointer animate-none"
        >
          <Plus className="w-4 h-4" />
          <span>Create New Blog</span>
        </button>
      </div>

      {/* Query Search filters row */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="relative md:col-span-8">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-550 w-4 h-4" />
          <input
            type="text"
            value={query}
            onChange={(e) => { setQuery(e.target.value); setCurrentPage(1); }}
            placeholder="Search blogs by title, summary, content, authors..."
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3.5 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-sky-500 font-sans"
          />
        </div>

        <div className="relative md:col-span-4">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-550 w-3.5 h-3.5" />
          <select
            value={categoryFilter}
            onChange={(e) => { setCategoryFilter(e.target.value); setCurrentPage(1); }}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-sky-500 font-mono"
          >
            {categoriesList.map((c, i) => (
              <option key={i} value={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Primary table component */}
      <div className="overflow-x-auto border border-slate-800 rounded-xl">
        <table className="w-full text-left text-xs border-collapse">
          <thead className="bg-[#0b1329] text-sky-400 font-mono border-b border-slate-800 uppercase tracking-widest text-[9px] font-bold">
            <tr>
              <th className="p-4">Title</th>
              <th className="p-4">Author Details</th>
              <th className="p-4">Topic Area</th>
              <th className="p-4">Post Date</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Gate Operations</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/80">
            {paginatedBlogs.length > 0 ? (
              paginatedBlogs.map((b) => (
                <tr key={b.id} className="hover:bg-slate-950/40 text-slate-300">
                  <td className="p-4 font-semibold text-white max-w-xs truncate">{b.title}</td>
                  <td className="p-4 text-slate-400 font-medium">{b.author}</td>
                  <td className="p-4">
                    <span className="bg-sky-500/10 text-sky-400 border border-sky-500/15 font-mono text-[9px] px-2.5 py-1 rounded font-bold uppercase tracking-wider">
                      {b.category}
                    </span>
                  </td>
                  <td className="p-4 font-mono text-slate-500 text-[11px]">{b.date}</td>
                  <td className="p-4">
                    <span className={`font-mono text-[9px] px-2.5 py-1 rounded border uppercase tracking-wider font-bold ${
                      b.status === 'Draft' ? 'bg-amber-500/10 text-amber-400 border-amber-500/15' :
                      b.status === 'Archived' ? 'bg-slate-500/10 text-slate-400 border-slate-500/15' :
                      b.status === 'Unpublished' ? 'bg-rose-500/10 text-rose-400 border-rose-500/15' :
                      'bg-emerald-500/10 text-emerald-400 border-emerald-500/15'
                    }`}>
                      {b.status || 'Published'}
                    </span>
                  </td>
                  <td className="p-4 text-right space-x-1 shrink-0">
                    <button
                      onClick={() => { setActiveBlog(b); setPreviewOpen(true); }}
                      className="p-1.5 text-slate-400 hover:text-sky-400 rounded-lg transition-colors cursor-pointer"
                      title="Preview details"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => openEditForm(b)}
                      className="p-1.5 text-slate-400 hover:text-indigo-400 rounded-lg transition-colors cursor-pointer"
                      title="Modify blog content"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteBlog(b.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-500 rounded-lg transition-colors cursor-pointer"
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
                  Zero logs detected matching search parameter coordinates.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination controls row */}
      <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 border-t border-slate-800 pt-4">
        <span>Page {currentPage} of {totalPages} ({filteredBlogs.length} papers matching)</span>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg disabled:opacity-30 disabled:pointer-events-none hover:text-white transition"
          >
            Prev Log
          </button>
          <button
            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            className="px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg disabled:opacity-30 disabled:pointer-events-none hover:text-white transition"
          >
            Next Log
          </button>
        </div>
      </div>

      {/* ADD DIALOG BOX */}
      {addOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 text-left">
            <div className="px-6 py-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
              <h3 className="font-display font-medium text-xs text-sky-400 uppercase tracking-widest flex items-center space-x-2">
                <Plus className="w-4 h-4" />
                <span>Enterprise CMS Blog Publisher</span>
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
                  <span className="text-[10px] font-mono text-sky-400 font-bold uppercase tracking-wider">Section 1 – General Information</span>
                </div>

                {/* Blog Title */}
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-slate-400">Blog Title *</label>
                  <input 
                    type="text" 
                    required 
                    value={formTitle} 
                    onChange={(e) => { setFormTitle(e.target.value); if (validationErrors.title) setValidationErrors(prev => ({...prev, title: ''})); }} 
                    placeholder="e.g., Deep Dive into Neural Acceleration Architectures" 
                    className={`w-full bg-slate-950 border rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-sky-500 font-sans ${validationErrors.title ? 'border-rose-500' : 'border-slate-850'}`} 
                  />
                  {validationErrors.title && <p className="text-[10px] text-rose-400 font-mono mt-0.5">{validationErrors.title}</p>}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Category */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono uppercase text-slate-400">Category *</label>
                    <select 
                      value={formCategory} 
                      onChange={(e) => { setFormCategory(e.target.value); if (validationErrors.category) setValidationErrors(prev => ({...prev, category: ''})); }} 
                      className={`w-full bg-slate-950 border rounded-xl px-3 py-2.5 text-xs text-slate-300 focus:outline-none focus:border-sky-500 font-mono ${validationErrors.category ? 'border-rose-500' : 'border-slate-850'}`}
                    >
                      <option value="">Select a Category...</option>
                      {categoriesList.filter(c => c !== 'All').map((c, i) => (
                        <option key={i} value={c}>{c}</option>
                      ))}
                    </select>
                    {validationErrors.category && <p className="text-[10px] text-rose-400 font-mono mt-0.5">{validationErrors.category}</p>}
                  </div>
                  {/* Author */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono uppercase text-slate-400">Author Name *</label>
                    <input 
                      type="text" 
                      required 
                      value={formAuthor} 
                      onChange={(e) => { setFormAuthor(e.target.value); if (validationErrors.author) setValidationErrors(prev => ({...prev, author: ''})); }} 
                      placeholder="e.g., Dr. Evelyn Carter" 
                      className={`w-full bg-slate-950 border rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-sky-500 font-sans ${validationErrors.author ? 'border-rose-500' : 'border-slate-850'}`} 
                    />
                    {validationErrors.author && <p className="text-[10px] text-rose-400 font-mono mt-0.5">{validationErrors.author}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Publish Date */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono uppercase text-slate-400">Publish Date *</label>
                    <input 
                      type="date" 
                      required 
                      value={formDate} 
                      onChange={(e) => { setFormDate(e.target.value); if (validationErrors.date) setValidationErrors(prev => ({...prev, date: ''})); }} 
                      className={`w-full bg-slate-950 border rounded-xl px-3.5 py-2.1 text-xs text-white focus:outline-none focus:border-sky-500 font-mono ${validationErrors.date ? 'border-rose-500' : 'border-slate-850'}`} 
                    />
                    {validationErrors.date && <p className="text-[10px] text-rose-400 font-mono mt-0.5">{validationErrors.date}</p>}
                  </div>
                  {/* Reading Time */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono uppercase text-slate-400">Reading Time (Complexity)</label>
                    <input 
                      type="text" 
                      value={formReadTime} 
                      onChange={(e) => setFormReadTime(e.target.value)} 
                      placeholder="e.g., 5 min read" 
                      className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-sky-500 font-mono" 
                    />
                  </div>
                  {/* Tags */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono uppercase text-slate-400">Tags (Comma-Separated)</label>
                    <input 
                      type="text" 
                      value={formTags} 
                      onChange={(e) => setFormTags(e.target.value)} 
                      placeholder="AI, Silicon, Edge" 
                      className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-sky-500 font-mono" 
                    />
                  </div>
                </div>
              </div>

              {/* SECTION 2 - MEDIA & DESKTOP UPLOADER */}
              <div className="space-y-4 bg-slate-950/40 p-5 rounded-2xl border border-slate-800/65">
                <div className="flex items-center space-x-2 border-b border-slate-800/80 pb-2">
                  <span className="text-[10px] font-mono text-sky-400 font-bold uppercase tracking-wider">Section 2 – Media</span>
                </div>

                <div 
                  onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => { e.preventDefault(); setIsDragging(false); if (e.dataTransfer.files?.[0]) handleSelectedFile(e.dataTransfer.files[0]); }}
                  className={`flex flex-col items-center justify-center border-2 border-dashed rounded-2xl p-6 text-center transition-all min-h-[160px] ${isDragging ? 'border-sky-500 bg-sky-500/5' : 'border-slate-800 hover:border-slate-700 bg-slate-950/20'}`}
                >
                  <Upload className={`w-8 h-8 mb-2 ${isDragging ? 'text-sky-400 animate-bounce' : 'text-slate-550'}`} />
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
                    <span className="text-[10px] font-mono text-sky-400 font-bold uppercase tracking-wider">Section 3 – Image Preview</span>
                  </div>

                  <div className="flex flex-col md:flex-row items-center gap-5">
                    <div className="relative aspect-video max-w-[240px] w-full rounded-xl overflow-hidden border border-slate-800 bg-slate-950">
                      <img src={imagePreview} alt="Preview thumbnail" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                    </div>

                    <div className="flex-1 text-left space-y-2">
                      <p className="text-white font-mono font-medium truncate max-w-md">File: <span className="text-slate-400">{fileMeta?.name || 'External / Pre-existing Link'}</span></p>
                      <p className="text-slate-500 font-mono text-[10px]">Size: <span className="text-slate-400">{fileMeta?.size || 'N/A'}</span></p>
                      
                      {isUploading && (
                        <div className="space-y-1 w-full max-w-xs">
                          <div className="flex justify-between text-[10px] font-mono text-slate-400">
                            <span>Uploading Asset...</span>
                            <span>{uploadProgress}%</span>
                          </div>
                          <div className="w-full bg-slate-950 rounded-full h-1.5 overflow-hidden border border-slate-800">
                            <div className="bg-sky-500 h-full transition-all duration-300" style={{ width: `${uploadProgress}%` }}></div>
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
                  <span className="text-[10px] font-mono text-sky-400 font-bold uppercase tracking-wider">Section 4 – External Image URL (Optional)</span>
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
                    placeholder="https://images.unsplash.com/photo-example..."
                    className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-sky-500"
                  />
                  <p className="text-[10px] text-slate-500 leading-relaxed font-sans">
                    Optional: Paste an external image URL if you are not uploading an image from your computer.
                  </p>
                </div>
              </div>

              {/* SECTION 5 - PUBLISHING & SEO METADATA */}
              <div className="space-y-4 bg-slate-950/40 p-5 rounded-2xl border border-slate-800/65">
                <div className="flex items-center space-x-2 border-b border-slate-800/80 pb-2">
                  <span className="text-[10px] font-mono text-sky-400 font-bold uppercase tracking-wider">Section 5 – Publishing & SEO Settings</span>
                </div>

                {/* Executive Summary / Short Description */}
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-slate-400">Short Summary (Executive abstract) *</label>
                  <textarea 
                    required 
                    rows={2} 
                    value={formSummary} 
                    onChange={(e) => { setFormSummary(e.target.value); if (validationErrors.summary) setValidationErrors(prev => ({...prev, summary: ''})); }} 
                    placeholder="Provide a professional 1-2 sentence overview summary..." 
                    className={`w-full bg-slate-950 border rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-sky-500 font-sans ${validationErrors.summary ? 'border-rose-500' : 'border-slate-850'}`} 
                  />
                  {validationErrors.summary && <p className="text-[10px] text-rose-400 font-mono mt-0.5">{validationErrors.summary}</p>}
                </div>

                {/* Full Content */}
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-slate-400">Full Content Article (Markdown Support) *</label>
                  <textarea 
                    required 
                    rows={8} 
                    value={formContent} 
                    onChange={(e) => { setFormContent(e.target.value); if (validationErrors.content) setValidationErrors(prev => ({...prev, content: ''})); }} 
                    placeholder="Write your research content here in plain-text or markdown..." 
                    className={`w-full bg-slate-950 border rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-sky-500 font-mono ${validationErrors.content ? 'border-rose-500' : 'border-slate-850'}`} 
                  />
                  {validationErrors.content && <p className="text-[10px] text-rose-400 font-mono mt-0.5">{validationErrors.content}</p>}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                  {/* SEO Title */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono uppercase text-slate-400">SEO Meta Title (Optional)</label>
                    <input 
                      type="text" 
                      value={formSeoTitle} 
                      onChange={(e) => setFormSeoTitle(e.target.value)} 
                      placeholder="Meta title for Google search spiders" 
                      className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none" 
                    />
                  </div>
                  {/* Publish Status option */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono uppercase text-slate-400">Publish Status option *</label>
                    <select 
                      value={formStatus} 
                      onChange={(e) => setFormStatus(e.target.value as any)} 
                      className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3 py-2.5 text-xs text-slate-300"
                    >
                      <option value="Draft">Draft Mode</option>
                      <option value="Published">Published Live</option>
                    </select>
                  </div>
                </div>

                {/* SEO Description */}
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-slate-400">SEO Meta Description (Optional)</label>
                  <textarea 
                    rows={2} 
                    value={formMetaDescription} 
                    onChange={(e) => setFormMetaDescription(e.target.value)} 
                    placeholder="Search snippet description limits under 160 characters..." 
                    className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none" 
                  />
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
                    onClick={() => handleSaveBlog('Draft')} 
                    disabled={saving || isUploading} 
                    className="px-4.5 py-2 bg-slate-800 hover:bg-slate-750 text-slate-200 hover:text-white rounded-xl transition disabled:opacity-40 cursor-pointer text-xs font-semibold"
                  >
                    Save Draft
                  </button>
                  <button 
                    type="button" 
                    onClick={() => handleSaveBlog('Published')} 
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
      {editOpen && activeBlog && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-y-auto overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-150 text-left">
            <div className="px-6 py-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
              <h3 className="font-display font-medium text-xs text-indigo-400 uppercase tracking-widest flex items-center space-x-2">
                <Edit2 className="w-4 h-4" />
                <span>Enterprise CMS Blog Editor</span>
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

                {/* Blog Title */}
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-slate-400">Blog Title *</label>
                  <input 
                    type="text" 
                    required 
                    value={formTitle} 
                    onChange={(e) => { setFormTitle(e.target.value); if (validationErrors.title) setValidationErrors(prev => ({...prev, title: ''})); }} 
                    placeholder="Enter blog title" 
                    className={`w-full bg-slate-950 border rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 ${validationErrors.title ? 'border-rose-500' : 'border-slate-850'}`} 
                  />
                  {validationErrors.title && <p className="text-[10px] text-rose-400 font-mono mt-0.5">{validationErrors.title}</p>}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Category */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono uppercase text-slate-400">Category *</label>
                    <select 
                      value={formCategory} 
                      onChange={(e) => { setFormCategory(e.target.value); if (validationErrors.category) setValidationErrors(prev => ({...prev, category: ''})); }} 
                      className={`w-full bg-slate-950 border rounded-xl px-3 py-2.5 text-xs text-slate-300 focus:outline-none focus:border-indigo-500 font-mono ${validationErrors.category ? 'border-rose-500' : 'border-slate-850'}`}
                    >
                      <option value="">Select a Category...</option>
                      {categoriesList.filter(c => c !== 'All').map((c, i) => (
                        <option key={i} value={c}>{c}</option>
                      ))}
                    </select>
                    {validationErrors.category && <p className="text-[10px] text-rose-400 font-mono mt-0.5">{validationErrors.category}</p>}
                  </div>
                  {/* Author */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono uppercase text-slate-400">Author *</label>
                    <input 
                      type="text" 
                      required 
                      value={formAuthor} 
                      onChange={(e) => { setFormAuthor(e.target.value); if (validationErrors.author) setValidationErrors(prev => ({...prev, author: ''})); }} 
                      placeholder="Author Name" 
                      className={`w-full bg-slate-950 border rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 ${validationErrors.author ? 'border-rose-500' : 'border-slate-850'}`} 
                    />
                    {validationErrors.author && <p className="text-[10px] text-rose-400 font-mono mt-0.5">{validationErrors.author}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Publish Date */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono uppercase text-slate-400">Publish Date *</label>
                    <input 
                      type="date" 
                      required 
                      value={formDate} 
                      onChange={(e) => { setFormDate(e.target.value); if (validationErrors.date) setValidationErrors(prev => ({...prev, date: ''})); }} 
                      className={`w-full bg-slate-950 border rounded-xl px-3.5 py-2.1 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono ${validationErrors.date ? 'border-rose-500' : 'border-slate-850'}`} 
                    />
                    {validationErrors.date && <p className="text-[10px] text-rose-400 font-mono mt-0.5">{validationErrors.date}</p>}
                  </div>
                  {/* Reading Time */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono uppercase text-slate-400">Reading Time (Complexity)</label>
                    <input 
                      type="text" 
                      value={formReadTime} 
                      onChange={(e) => setFormReadTime(e.target.value)} 
                      placeholder="e.g. 5 min read" 
                      className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none" 
                    />
                  </div>
                  {/* Tags */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono uppercase text-slate-400">Tags</label>
                    <input 
                      type="text" 
                      value={formTags} 
                      onChange={(e) => setFormTags(e.target.value)} 
                      placeholder="AI, silicon, edge" 
                      className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none" 
                    />
                  </div>
                </div>
              </div>

              {/* SECTION 2 - MEDIA & DESKTOP UPLOADER */}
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
                  <Upload className={`w-8 h-8 mb-2 ${isDragging ? 'text-indigo-400 animate-bounce' : 'text-slate-550'}`} />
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
                    <div className="relative aspect-video max-w-[240px] w-full rounded-xl overflow-hidden border border-slate-800 bg-slate-950">
                      <img src={imagePreview} alt="Preview thumbnail" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                    </div>

                    <div className="flex-1 text-left space-y-2">
                      <p className="text-white font-mono font-medium truncate max-w-md">File: <span className="text-slate-400">{fileMeta?.name || 'External / Pre-existing Link'}</span></p>
                      <p className="text-slate-500 font-mono text-[10px]">Size: <span className="text-slate-400">{fileMeta?.size || 'N/A'}</span></p>
                      
                      {isUploading && (
                        <div className="space-y-1 w-full max-w-xs">
                          <div className="flex justify-between text-[10px] font-mono text-slate-400">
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
                    placeholder="https://images.unsplash.com/photo-example..."
                    className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                  <p className="text-[10px] text-slate-550 leading-relaxed font-sans">
                    Optional: Paste an external image URL if you are not uploading an image from your computer.
                  </p>
                </div>
              </div>

              {/* SECTION 5 - PUBLISHING & SEO METADATA */}
              <div className="space-y-4 bg-slate-950/40 p-5 rounded-2xl border border-slate-800/65">
                <div className="flex items-center space-x-2 border-b border-slate-800/80 pb-2">
                  <span className="text-[10px] font-mono text-indigo-400 font-bold uppercase tracking-wider">Section 5 – Publishing & SEO Settings</span>
                </div>

                {/* Executive Summary / Short Description */}
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-slate-400">Short Description (Executive Summary) *</label>
                  <textarea 
                    required 
                    rows={2} 
                    value={formSummary} 
                    onChange={(e) => { setFormSummary(e.target.value); if (validationErrors.summary) setValidationErrors(prev => ({...prev, summary: ''})); }} 
                    className={`w-full bg-slate-950 border rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 ${validationErrors.summary ? 'border-rose-500' : 'border-slate-850'}`} 
                  />
                  {validationErrors.summary && <p className="text-[10px] text-rose-400 font-mono mt-0.5">{validationErrors.summary}</p>}
                </div>

                {/* Full Content */}
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-slate-400">Full Content *</label>
                  <textarea 
                    required 
                    rows={8} 
                    value={formContent} 
                    onChange={(e) => { setFormContent(e.target.value); if (validationErrors.content) setValidationErrors(prev => ({...prev, content: ''})); }} 
                    className={`w-full bg-slate-950 border rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono ${validationErrors.content ? 'border-rose-500' : 'border-slate-850'}`} 
                  />
                  {validationErrors.content && <p className="text-[10px] text-rose-400 font-mono mt-0.5">{validationErrors.content}</p>}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                  {/* SEO Title */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono uppercase text-slate-400">SEO Meta Title (Optional)</label>
                    <input 
                      type="text" 
                      value={formSeoTitle} 
                      onChange={(e) => setFormSeoTitle(e.target.value)} 
                      placeholder="Optional SEO title" 
                      className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500" 
                    />
                  </div>
                  {/* Publish Status option */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono uppercase text-slate-400">Publish Status option *</label>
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

                {/* SEO Description */}
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-slate-400">SEO Meta Description (Optional)</label>
                  <textarea 
                    rows={2} 
                    value={formMetaDescription} 
                    onChange={(e) => setFormMetaDescription(e.target.value)} 
                    placeholder="Optional Meta Description" 
                    className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500" 
                  />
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
                    onClick={() => handleSaveBlog('Draft')} 
                    disabled={saving || isUploading} 
                    className="px-4.5 py-2 bg-slate-800 hover:bg-slate-750 text-slate-200 hover:text-white rounded-xl transition disabled:opacity-40 cursor-pointer text-xs font-semibold"
                  >
                    Save Draft
                  </button>
                  <button 
                    type="button" 
                    onClick={() => handleSaveBlog('Published')} 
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

      {/* PREVIEW MODAL DIALOG */}
      {previewOpen && activeBlog && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full max-h-[85vh] overflow-y-auto shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 text-left">
            <div className="absolute right-4 top-4 z-10">
              <button onClick={() => setPreviewOpen(false)} className="p-2 rounded-full bg-slate-950/80 border border-slate-800 text-slate-400 hover:text-white transition cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="aspect-video w-full relative overflow-hidden bg-slate-950">
              <img src={activeBlog.image} alt={activeBlog.title} referrerPolicy="no-referrer" className="w-full h-full object-cover opacity-60" />
              <div className="absolute bottom-6 left-6 right-6">
                <span className="bg-sky-500 text-white font-mono text-[9px] px-2.5 py-1 rounded font-bold uppercase tracking-wider">{activeBlog.category}</span>
                <h1 className="text-xl md:text-2xl font-serif font-bold text-white mt-2 leading-tight drop-shadow">{activeBlog.title}</h1>
              </div>
            </div>

            <div className="p-6 space-y-4">
              <div className="flex items-center space-x-4 text-xs font-mono text-slate-455 border-b border-slate-800 pb-3">
                <div>Author: <span className="text-white font-semibold">{activeBlog.author}</span></div>
                <div>Published: <span className="text-slate-350">{activeBlog.date}</span></div>
                <div>Complexity: <span className="text-slate-350">{activeBlog.readTime}</span></div>
              </div>

              <div className="space-y-4 text-xs text-slate-400 leading-relaxed max-w-none">
                <p className="font-semibold text-slate-200 text-sm font-sans">{activeBlog.summary}</p>
                <div className="font-mono bg-slate-950/40 border border-slate-800/80 p-4 rounded-xl text-[11px] whitespace-pre-wrap leading-relaxed">
                  {activeBlog.content}
                </div>
              </div>

              <div className="flex justify-end pt-4 border-t border-slate-800">
                <button onClick={() => setPreviewOpen(false)} className="px-5 py-2.5 bg-slate-950 text-white font-bold rounded-xl border border-slate-800 cursor-pointer">Acknowledge</button>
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

