import React, { useState } from 'react';
import { BookOpen, Search, Plus, Trash2, Edit2, Eye, X, Loader2, Sparkles, Filter } from 'lucide-react';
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

  // Form states
  const [formTitle, setFormTitle] = useState('');
  const [formAuthor, setFormAuthor] = useState('');
  const [formCategory, setFormCategory] = useState('AI Tech');
  const [formImage, setFormImage] = useState('');
  const [formReadTime, setFormReadTime] = useState('');
  const [formSummary, setFormSummary] = useState('');
  const [formContent, setFormContent] = useState('');
  const [formStatus, setFormStatus] = useState<'Draft' | 'Published' | 'Archived' | 'Unpublished'>('Published');
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [mediaLibraryOpen, setMediaLibraryOpen] = useState(false);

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

  // Reset form helper
  const openAddForm = () => {
    setFormTitle('');
    setFormAuthor('System Architect');
    setFormCategory('Systems Design');
    setFormImage('https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&q=80&w=1200');
    setFormReadTime('4 min read');
    setFormSummary('');
    setFormContent('');
    setFormStatus('Published');
    setErrorMsg('');
    setAddOpen(true);
  };

  const openEditForm = (blog: Blog) => {
    setActiveBlog(blog);
    setFormTitle(blog.title);
    setFormAuthor(blog.author);
    setFormCategory(blog.category);
    setFormImage(blog.image);
    setFormReadTime(blog.readTime || '4 min read');
    setFormSummary(blog.summary || '');
    setFormContent(blog.content);
    setFormStatus(blog.status || 'Published');
    setErrorMsg('');
    setEditOpen(true);
  };

  // Submit operations
  const handleCreateBlog = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSaving(true);
    try {
      const response = await fetch('/api/blogs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminToken}`
        },
        body: JSON.stringify({
          title: formTitle,
          author: formAuthor,
          category: formCategory,
          image: formImage,
          readTime: formReadTime,
          summary: formSummary,
          content: formContent,
          status: formStatus
        })
      });

      if (!response.ok) {
        const d = await response.json();
        throw new Error(d.error || 'Failed to publish post.');
      }

      setAddOpen(false);
      onRefresh();
    } catch (err: any) {
      setErrorMsg(err.message || 'Verification failed');
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateBlog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeBlog) return;
    setErrorMsg('');
    setSaving(true);
    try {
      const response = await fetch(`/api/blogs/${activeBlog.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminToken}`
        },
        body: JSON.stringify({
          title: formTitle,
          author: formAuthor,
          category: formCategory,
          image: formImage,
          readTime: formReadTime,
          summary: formSummary,
          content: formContent,
          date: activeBlog.date,
          status: formStatus
        })
      });

      if (!response.ok) {
        const d = await response.json();
        throw new Error(d.error || 'Failed to modify post.');
      }

      setEditOpen(false);
      onRefresh();
    } catch (err: any) {
      setErrorMsg(err.message || 'Audit rejection.');
    } finally {
      setSaving(false);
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
          className="w-full md:w-auto px-4 py-2 bg-sky-600 hover:bg-sky-500 active:bg-sky-700 text-white font-bold text-xs rounded-xl flex items-center justify-center space-x-2 transition shadow-lg shadow-sky-600/15 shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Publish Paper Draft</span>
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
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-sky-500 font-mono accent-slate-950"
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
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 text-left">
            <div className="px-6 py-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
              <h3 className="font-display font-medium text-xs text-white uppercase tracking-wider">Publish New Core Blog Post</h3>
              <button onClick={() => setAddOpen(false)} className="p-1 rounded-lg text-slate-400 hover:text-white transition">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateBlog} className="p-6 space-y-4 text-xs text-slate-300 font-sans">
              {errorMsg && <div className="p-3 bg-rose-500/15 text-rose-400 border border-rose-500/20 rounded-xl font-mono">{errorMsg}</div>}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-slate-400">Post Title *</label>
                  <input type="text" required value={formTitle} onChange={(e) => setFormTitle(e.target.value)} placeholder="Neural Network Optimizations" className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-sky-500 font-serif" />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-slate-400">Author Name *</label>
                  <input type="text" required value={formAuthor} onChange={(e) => setFormAuthor(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-sky-500 font-mono" />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-slate-400">Read complexity time *</label>
                  <input type="text" required value={formReadTime} onChange={(e) => setFormReadTime(e.target.value)} placeholder="e.g. 5 min read" className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-sky-500 font-mono" />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-slate-400">Post Category *</label>
                  <select value={formCategory} onChange={(e) => setFormCategory(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-300 focus:outline-none focus:border-sky-500 font-mono">
                    {categoriesList.filter(c => c !== 'All').map((c, i) => (
                      <option key={i} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-slate-400">Status *</label>
                  <select value={formStatus} onChange={(e) => setFormStatus(e.target.value as any)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-300 focus:outline-none focus:border-sky-500 font-mono">
                    <option value="Draft">Draft</option>
                    <option value="Published">Published</option>
                    <option value="Archived">Archived</option>
                    <option value="Unpublished">Unpublished</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-slate-400">Cover Image URL *</label>
                  <div className="flex gap-2">
                    <input type="text" required value={formImage} onChange={(e) => setFormImage(e.target.value)} className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-sky-500 font-mono" />
                    <button
                      type="button"
                      onClick={() => setMediaLibraryOpen(true)}
                      className="px-3 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white rounded-xl text-xs font-semibold transition border border-slate-700 cursor-pointer whitespace-nowrap"
                    >
                      Browse Media
                    </button>
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-400">Executive Summary (Short Intro) *</label>
                <textarea required rows={2} value={formSummary} onChange={(e) => setFormSummary(e.target.value)} placeholder="Detailed summary describing compilers co-design benchmarks..." className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-sky-500 font-sans" />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-400">Full Editorial Content text *</label>
                <textarea required rows={8} value={formContent} onChange={(e) => setFormContent(e.target.value)} placeholder="Write full text using markdown/carriage returns..." className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-sky-500 font-mono" />
              </div>

              <div className="flex justify-end space-x-2 pt-3 border-t border-slate-800">
                <button type="button" onClick={() => setAddOpen(false)} className="px-4.5 py-2 bg-slate-950 border border-slate-800 hover:text-white rounded-xl transition cursor-pointer">Cancel</button>
                <button type="submit" disabled={saving} className="px-5 py-2 bg-sky-600 hover:bg-sky-500 active:bg-sky-700 text-white rounded-xl font-bold transition flex items-center space-x-1.5 shadow-lg shadow-sky-600/10 cursor-pointer">
                  {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                  <span>Publish Article</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT DIALOG BOX */}
      {editOpen && activeBlog && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-150 text-left">
            <div className="px-6 py-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
              <h3 className="font-display font-medium text-xs text-white uppercase tracking-wider">Modify Extant Blog Post</h3>
              <button onClick={() => setEditOpen(false)} className="p-1 rounded-lg text-slate-400 hover:text-white transition">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateBlog} className="p-6 space-y-4 text-xs text-slate-300 font-sans">
              {errorMsg && <div className="p-3 bg-rose-500/15 text-rose-400 border border-rose-500/20 rounded-xl font-mono">{errorMsg}</div>}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-slate-400">Post Title *</label>
                  <input type="text" required value={formTitle} onChange={(e) => setFormTitle(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none" />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-slate-400">Author Name *</label>
                  <input type="text" required value={formAuthor} onChange={(e) => setFormAuthor(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none" />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-slate-400">Read complexity time *</label>
                  <input type="text" required value={formReadTime} onChange={(e) => setFormReadTime(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none" />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-slate-400">Post Category *</label>
                  <select value={formCategory} onChange={(e) => setFormCategory(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-300">
                    {categoriesList.filter(c => c !== 'All').map((c, i) => (
                      <option key={i} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-slate-400">Status *</label>
                  <select value={formStatus} onChange={(e) => setFormStatus(e.target.value as any)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-300 focus:outline-none focus:border-sky-500 font-mono">
                    <option value="Draft">Draft</option>
                    <option value="Published">Published</option>
                    <option value="Archived">Archived</option>
                    <option value="Unpublished">Unpublished</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-slate-400">Cover Image URL *</label>
                  <div className="flex gap-2">
                    <input type="text" required value={formImage} onChange={(e) => setFormImage(e.target.value)} className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none" />
                    <button
                      type="button"
                      onClick={() => setMediaLibraryOpen(true)}
                      className="px-3 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white rounded-xl text-xs font-semibold transition border border-slate-700 cursor-pointer whitespace-nowrap"
                    >
                      Browse Media
                    </button>
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-400">Executive Summary (Short Intro) *</label>
                <textarea required rows={2} value={formSummary} onChange={(e) => setFormSummary(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none" />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-400">Full Editorial Content text *</label>
                <textarea required rows={8} value={formContent} onChange={(e) => setFormContent(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none font-mono" />
              </div>

              <div className="flex justify-end space-x-2 pt-3 border-t border-slate-800">
                <button type="button" onClick={() => setEditOpen(false)} className="px-4.5 py-2 bg-slate-950 border border-slate-800 hover:text-white rounded-xl transition cursor-pointer">Cancel</button>
                <button type="submit" disabled={saving} className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white rounded-xl font-bold transition flex items-center space-x-1.5 shadow-lg shadow-indigo-600/10 cursor-pointer">
                  {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                  <span>Apply Changes</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PREVIEW MODAL DIALOG */}
      {previewOpen && activeBlog && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full max-h-[85vh] overflow-y-auto shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 text-left">
            <div className="absolute right-4 top-4 z-10">
              <button onClick={() => setPreviewOpen(false)} className="p-2 rounded-full bg-slate-950/80 border border-slate-800 text-slate-400 hover:text-white transition">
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
              <div className="flex items-center space-x-4 text-xs font-mono text-slate-450 border-b border-slate-800/85 pb-3">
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
          setMediaLibraryOpen(false);
        }}
        adminToken={adminToken}
      />

    </div>
  );
}
