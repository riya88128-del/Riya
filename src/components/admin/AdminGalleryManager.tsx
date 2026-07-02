import React, { useState } from 'react';
import { Image, Search, Plus, Trash2, Edit2, Eye, X, Loader2, Sparkles, Filter, Calendar, MapPin } from 'lucide-react';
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

  // Form parameters
  const [formTitle, setFormTitle] = useState('');
  const [formCategory, setFormCategory] = useState('AI Tech');
  const [formImage, setFormImage] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formLocation, setFormLocation] = useState('');
  const [formDate, setFormDate] = useState('');
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [mediaLibraryOpen, setMediaLibraryOpen] = useState(false);

  const categoriesList = ['All', 'AI Tech', 'Modern Office', 'Hardware Lab', 'Enterprise Team'];

  // Filtering
  const filteredItems = galleryItems.filter(item => {
    const matchesSearch = item.title.toLowerCase().includes(query.toLowerCase()) || 
                          (item.description && item.description.toLowerCase().includes(query.toLowerCase())) ||
                          (item.location && item.location.toLowerCase().includes(query.toLowerCase()));
    const matchesCategory = categoryFilter === 'All' || item.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const openAddForm = () => {
    setFormTitle('');
    setFormCategory('AI Tech');
    setFormImage('https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&q=80&w=600');
    setFormDescription('');
    setFormLocation('Cambridge Campus, Laboratory G');
    setFormDate(new Date().toISOString().split('T')[0]);
    setErrorMsg('');
    setAddOpen(true);
  };

  const openEditForm = (item: GalleryItem) => {
    setActiveItem(item);
    setFormTitle(item.title);
    setFormCategory(item.category);
    setFormImage(item.image);
    setFormDescription(item.description || '');
    setFormLocation(item.location || '');
    setFormDate(item.date || '');
    setErrorMsg('');
    setEditOpen(true);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim() || !formImage.trim() || !formDescription.trim()) {
      setErrorMsg('Please specify all required fields.');
      return;
    }
    setErrorMsg('');
    setSaving(true);
    try {
      const response = await fetch('/api/gallery', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminToken}`
        },
        body: JSON.stringify({
          title: formTitle,
          category: formCategory,
          image: formImage,
          description: formDescription,
          location: formLocation,
          date: formDate
        })
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to upload photo details.');
      }

      setAddOpen(false);
      onRefresh();
    } catch (err: any) {
      setErrorMsg(err.message || 'Operation failure');
    } finally {
      setSaving(false);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeItem) return;
    setErrorMsg('');
    setSaving(true);
    try {
      const response = await fetch(`/api/gallery/${activeItem.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminToken}`
        },
        body: JSON.stringify({
          title: formTitle,
          category: formCategory,
          image: formImage,
          description: formDescription,
          location: formLocation,
          date: formDate
        })
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to update photo details.');
      }

      setEditOpen(false);
      onRefresh();
    } catch (err: any) {
      setErrorMsg(err.message || 'Verification failure');
    } finally {
      setSaving(false);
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
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-lg space-y-6">
      
      {/* Header section */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div className="text-left w-full">
          <h3 className="text-white font-display font-semibold text-sm uppercase tracking-wider flex items-center space-x-2">
            <Image className="w-4 h-4 text-purple-400" />
            <span>Operational Gallery Management Desk</span>
          </h3>
          <p className="text-[10px] text-slate-550 font-mono">Upload, update, edit, and classify corporate event and laboratory photographs.</p>
        </div>

        <button
          onClick={openAddForm}
          className="w-full md:w-auto px-4 py-2 bg-purple-600 hover:bg-purple-500 active:bg-purple-700 text-white font-bold text-xs rounded-xl flex items-center justify-center space-x-2 transition shadow-lg shadow-purple-600/15 shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Upload Photograph</span>
        </button>
      </div>

      {/* Query filters row */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="relative md:col-span-8">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-550 w-4 h-4" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search photographs by name, description, laboratory..."
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3.5 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-sky-500 font-sans"
          />
        </div>

        <div className="relative md:col-span-4">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-550 w-3.5 h-3.5" />
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-sky-500 font-mono"
          >
            {categoriesList.map((c, i) => (
              <option key={i} value={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Visual Table or Grid */}
      <div className="overflow-x-auto border border-slate-800 rounded-xl">
        <table className="w-full text-left text-xs border-collapse">
          <thead className="bg-[#120e29] text-purple-400 font-mono border-b border-slate-800 uppercase tracking-widest text-[9px] font-bold">
            <tr>
              <th className="p-4">Visual Thumbnail</th>
              <th className="p-4">Title Label</th>
              <th className="p-4">Laboratory Category</th>
              <th className="p-4">Telemetry Location</th>
              <th className="p-4 text-right">Operations Gate</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/80">
            {filteredItems.length > 0 ? (
              filteredItems.map((item) => (
                <tr key={item.id} className="hover:bg-slate-950/40 text-slate-300">
                  <td className="p-4">
                    <div className="w-12 h-12 bg-slate-950 rounded-lg overflow-hidden border border-slate-800 flex items-center justify-center shrink-0">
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
                  <td className="p-4 text-right space-x-1 shrink-0">
                    <button
                      onClick={() => { setActiveItem(item); setPreviewOpen(true); }}
                      className="p-1.5 text-slate-400 hover:text-purple-400 rounded-lg transition-colors cursor-pointer"
                      title="Inspect details"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => openEditForm(item)}
                      className="p-1.5 text-slate-400 hover:text-indigo-400 rounded-lg transition-colors cursor-pointer"
                      title="Edit photo info"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(item.id)}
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
                <td colSpan={5} className="p-8 text-center text-slate-500 font-mono text-xs">
                  Zero photos logged matching search coordinate parameters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* ADD DIALOG */}
      {addOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 text-left">
            <div className="px-6 py-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
              <h3 className="font-display font-medium text-xs text-white uppercase tracking-wider">Upload Photographic Record</h3>
              <button onClick={() => setAddOpen(false)} className="p-1 rounded-lg text-slate-400 hover:text-white transition">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="p-6 space-y-4 text-xs text-slate-300 font-sans">
              {errorMsg && <div className="p-3 bg-rose-500/15 text-rose-400 border border-rose-500/20 rounded-xl font-mono">{errorMsg}</div>}

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-400">Photo Title Label *</label>
                <input type="text" required value={formTitle} onChange={(e) => setFormTitle(e.target.value)} placeholder="Cambridge Tech Symposium Display" className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-purple-500" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-slate-400">Classification *</label>
                  <select value={formCategory} onChange={(e) => setFormCategory(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-300">
                    {categoriesList.filter(c => c !== 'All').map((c, i) => (
                      <option key={i} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-slate-400">Capture Date *</label>
                  <input type="date" required value={formDate} onChange={(e) => setFormDate(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.1 text-xs text-white focus:outline-none" />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-400">Telemetry Location *</label>
                <input type="text" required value={formLocation} onChange={(e) => setFormLocation(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none" />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-400">Photograph Asset Image Link *</label>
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

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-400">Description text *</label>
                <textarea required rows={3} value={formDescription} onChange={(e) => setFormDescription(e.target.value)} placeholder="Enter details about testing modules displayed..." className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none" />
              </div>

              <div className="flex justify-end space-x-2 pt-3 border-t border-slate-800">
                <button type="button" onClick={() => setAddOpen(false)} className="px-4.5 py-2 bg-slate-950 border border-slate-800 hover:text-white rounded-xl transition cursor-pointer">Cancel</button>
                <button type="submit" disabled={saving} className="px-5 py-2 bg-purple-600 hover:bg-purple-500 active:bg-purple-700 text-white rounded-xl font-bold transition flex items-center space-x-1.5 shadow-lg shadow-purple-600/10 cursor-pointer">
                  {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                  <span>Publish Asset</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT DIALOG */}
      {editOpen && activeItem && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 text-left">
            <div className="px-6 py-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
              <h3 className="font-display font-medium text-xs text-white uppercase tracking-wider">Modify Extant Photograph Reference</h3>
              <button onClick={() => setEditOpen(false)} className="p-1 rounded-lg text-slate-400 hover:text-white transition">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdate} className="p-6 space-y-4 text-xs text-slate-300 font-sans">
              {errorMsg && <div className="p-3 bg-rose-500/15 text-rose-400 border border-rose-500/20 rounded-xl font-mono">{errorMsg}</div>}

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-400">Photo Title Label *</label>
                <input type="text" required value={formTitle} onChange={(e) => setFormTitle(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-slate-400">Classification *</label>
                  <select value={formCategory} onChange={(e) => setFormCategory(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-300">
                    {categoriesList.filter(c => c !== 'All').map((c, i) => (
                      <option key={i} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-slate-400">Capture Date *</label>
                  <input type="date" required value={formDate} onChange={(e) => setFormDate(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.1 text-xs text-white focus:outline-none" />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-400">Telemetry Location *</label>
                <input type="text" required value={formLocation} onChange={(e) => setFormLocation(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none" />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-400">Photograph Asset Image Link *</label>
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

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-400">Description text *</label>
                <textarea required rows={3} value={formDescription} onChange={(e) => setFormDescription(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none" />
              </div>

              <div className="flex justify-end space-x-2 pt-3 border-t border-slate-800">
                <button type="button" onClick={() => setEditOpen(false)} className="px-4.5 py-2 bg-slate-950 border border-slate-800 hover:text-white rounded-xl transition cursor-pointer font-bold">Cancel</button>
                <button type="submit" disabled={saving} className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white rounded-xl font-bold transition flex items-center space-x-1.5 shadow-lg shadow-indigo-600/10 cursor-pointer">
                  {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                  <span>Save Changes</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* INSPECT DETAILS MODAL */}
      {previewOpen && activeItem && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-150 text-left">
            
            <div className="aspect-[4/3] w-full relative overflow-hidden bg-slate-950">
              <img src={activeItem.image} alt={activeItem.title} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
              <div className="absolute top-4 left-4">
                <span className="bg-purple-600 text-white font-mono text-[9px] px-2.5 py-1 rounded font-bold uppercase tracking-wider">{activeItem.category}</span>
              </div>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <h3 className="text-white font-display font-bold text-sm">{activeItem.title}</h3>
                <div className="flex flex-wrap items-center gap-4 text-[10px] font-mono text-slate-450 mt-2">
                  <div className="flex items-center space-x-1">
                    <MapPin className="w-3 h-3 text-slate-500" />
                    <span>{activeItem.location || 'Co-Design Hub'}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Calendar className="w-3 h-3 text-slate-500" />
                    <span>{activeItem.date || 'Extant period'}</span>
                  </div>
                </div>
              </div>

              <div className="text-xs text-slate-450 leading-relaxed font-sans bg-slate-950/40 p-4 border border-slate-850 rounded-xl leading-relaxed">
                {activeItem.description}
              </div>

              <div className="flex justify-end pt-2 border-t border-slate-850">
                <button onClick={() => setPreviewOpen(false)} className="px-5 py-2 bg-slate-950 text-white font-bold rounded-xl border border-slate-800 cursor-pointer text-xs">Dismiss</button>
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
