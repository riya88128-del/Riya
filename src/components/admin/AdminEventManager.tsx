import React, { useState } from 'react';
import { Calendar, Search, Plus, Trash2, Edit2, Eye, X, Loader2, Sparkles, MapPin, Info } from 'lucide-react';
import { EventItem } from '../../types';
import MediaLibraryModal from './MediaLibraryModal';

interface AdminEventManagerProps {
  events: EventItem[];
  adminToken: string | null;
  onRefresh: () => void;
}

export default function AdminEventManager({ events, adminToken, onRefresh }: AdminEventManagerProps) {
  // Query
  const [query, setQuery] = useState('');

  // Modals
  const [addOpen, setAddOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [activeEvent, setActiveEvent] = useState<EventItem | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);

  // Form parameters
  const [formTitle, setFormTitle] = useState('');
  const [formDate, setFormDate] = useState('');
  const [formLocation, setFormLocation] = useState('');
  const [formImage, setFormImage] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formStatus, setFormStatus] = useState<'Draft' | 'Published' | 'Archived' | 'Cancelled'>('Published');
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [mediaLibraryOpen, setMediaLibraryOpen] = useState(false);

  // Filter
  const filteredEvents = events.filter(e => {
    return e.title.toLowerCase().includes(query.toLowerCase()) ||
           e.location.toLowerCase().includes(query.toLowerCase()) ||
           e.description.toLowerCase().includes(query.toLowerCase());
  });

  const openAddForm = () => {
    setFormTitle('');
    setFormDate(new Date().toISOString().split('T')[0]);
    setFormLocation('Cambridge Campus, Lecture Room B');
    setFormImage('https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&q=80&w=1200');
    setFormDescription('');
    setFormStatus('Published');
    setErrorMsg('');
    setAddOpen(true);
  };

  const openEditForm = (ev: EventItem) => {
    setActiveEvent(ev);
    setFormTitle(ev.title);
    setFormDate(ev.date);
    setFormLocation(ev.location);
    setFormImage(ev.image);
    setFormDescription(ev.description);
    setFormStatus(ev.status || 'Published');
    setErrorMsg('');
    setEditOpen(true);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim() || !formLocation.trim() || !formDescription.trim()) {
      setErrorMsg('Please specify all required fields.');
      return;
    }
    setErrorMsg('');
    setSaving(true);
    try {
      const response = await fetch('/api/events', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminToken}`
        },
        body: JSON.stringify({
          title: formTitle,
          date: formDate,
          location: formLocation,
          image: formImage,
          description: formDescription,
          status: formStatus
        })
      });

      if (!response.ok) {
        const d = await response.json();
        throw new Error(d.error || 'Failed to create event log.');
      }

      setAddOpen(false);
      onRefresh();
    } catch (err: any) {
      setErrorMsg(err.message || 'Verification failure');
    } finally {
      setSaving(false);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeEvent) return;
    setErrorMsg('');
    setSaving(true);
    try {
      const response = await fetch(`/api/events/${activeEvent.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminToken}`
        },
        body: JSON.stringify({
          title: formTitle,
          date: formDate,
          location: formLocation,
          image: formImage,
          description: formDescription,
          status: formStatus
        })
      });

      if (!response.ok) {
        const d = await response.json();
        throw new Error(d.error || 'Failed to update event log.');
      }

      setEditOpen(false);
      onRefresh();
    } catch (err: any) {
      setErrorMsg(err.message || 'Audit failed');
    } finally {
      setSaving(false);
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
        alert(d.error || 'Delete failed.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-lg space-y-6 text-left">
      
      {/* Header row */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div className="text-left w-full">
          <h3 className="text-white font-display font-semibold text-sm uppercase tracking-wider flex items-center space-x-2">
            <Calendar className="w-4 h-4 text-indigo-400" />
            <span>Operational Symposium and Event Desk</span>
          </h3>
          <p className="text-[10px] text-slate-550 font-mono">Record, archive, or modify symposium exhibition details and dates.</p>
        </div>

        <button
          onClick={openAddForm}
          className="w-full md:w-auto px-4 py-2 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white font-bold text-xs rounded-xl flex items-center justify-center space-x-2 transition shadow-lg shadow-indigo-600/15 shrink-0 cursor-pointer animate-none"
        >
          <Plus className="w-4 h-4" />
          <span>Record Exhibition</span>
        </button>
      </div>

      {/* Query Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-550 w-4 h-4" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search prior symposia by name, physical locations, descriptions..."
          className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3.5 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 font-sans font-medium"
        />
      </div>

      {/* Document table list */}
      <div className="overflow-x-auto border border-slate-800 rounded-xl">
        <table className="w-full text-left text-xs border-collapse font-sans">
          <thead className="bg-[#110e20] text-indigo-400 font-mono border-b border-slate-800 uppercase tracking-widest text-[9px] font-bold">
            <tr>
              <th className="p-4">Symposium Title</th>
              <th className="p-4">Conducted Date</th>
              <th className="p-4">Arena Location</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Gate Action Operations</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/80">
            {filteredEvents.length > 0 ? (
              filteredEvents.map((ev) => (
                <tr key={ev.id} className="hover:bg-slate-950/40 text-slate-300">
                  <td className="p-4 font-semibold text-white max-w-xs truncate">{ev.title}</td>
                  <td className="p-4 font-mono text-indigo-400 select-all font-bold">{ev.date}</td>
                  <td className="p-4 font-medium max-w-[180px] truncate text-slate-400">{ev.location}</td>
                  <td className="p-4">
                    <span className={`font-mono text-[9px] px-2.5 py-1 rounded border uppercase tracking-wider font-bold ${
                      ev.status === 'Draft' ? 'bg-amber-500/10 text-amber-400 border-amber-500/15' :
                      ev.status === 'Archived' ? 'bg-slate-500/10 text-slate-400 border-slate-500/15' :
                      ev.status === 'Cancelled' ? 'bg-rose-500/10 text-rose-400 border-rose-500/15' :
                      'bg-emerald-500/10 text-emerald-400 border-emerald-500/15'
                    }`}>
                      {ev.status || 'Published'}
                    </span>
                  </td>
                  <td className="p-4 text-right space-x-1 shrink-0">
                    <button
                      onClick={() => { setActiveEvent(ev); setPreviewOpen(true); }}
                      className="p-1.5 text-slate-400 hover:text-indigo-400 rounded-lg transition-colors cursor-pointer"
                      title="Inspect event details"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => openEditForm(ev)}
                      className="p-1.5 text-slate-400 hover:text-indigo-400 rounded-lg transition-colors cursor-pointer"
                      title="Edit symposium info"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(ev.id)}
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
                  Zero exhibitions registered matching search location vectors.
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
            <div className="px-6 py-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between font-sans">
              <h3 className="font-display font-medium text-xs text-white uppercase tracking-wider">Record Exhibition Event</h3>
              <button onClick={() => setAddOpen(false)} className="p-1 rounded-lg text-slate-400 hover:text-white transition cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="p-6 space-y-4 text-xs text-slate-300 font-sans">
              {errorMsg && <div className="p-3 bg-rose-500/15 text-rose-400 border border-rose-500/20 rounded-xl font-mono">{errorMsg}</div>}

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-400">Exhibition Title Label *</label>
                <input type="text" required value={formTitle} onChange={(e) => setFormTitle(e.target.value)} placeholder="e.g. European AI Co-Design Showcase" className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-slate-400">Symposium Date *</label>
                  <input type="text" required value={formDate} onChange={(e) => setFormDate(e.target.value)} placeholder="e.g. June 19, 2026" className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none" />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-slate-400">Exhibition Banner URL *</label>
                  <div className="flex gap-2">
                    <input type="text" required value={formImage} onChange={(e) => setFormImage(e.target.value)} className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none" />
                    <button
                      type="button"
                      onClick={() => setMediaLibraryOpen(true)}
                      className="px-3 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white rounded-xl text-xs font-semibold transition border border-slate-700 cursor-pointer whitespace-nowrap"
                    >
                      Browse
                    </button>
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-400">Physical Arena Location *</label>
                <input type="text" required value={formLocation} onChange={(e) => setFormLocation(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none" />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-400">Status *</label>
                <select value={formStatus} onChange={(e) => setFormStatus(e.target.value as any)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-300 focus:outline-none focus:border-indigo-500 font-mono">
                  <option value="Draft">Draft</option>
                  <option value="Published">Published</option>
                  <option value="Archived">Archived</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-400">Full Description details *</label>
                <textarea required rows={4} value={formDescription} onChange={(e) => setFormDescription(e.target.value)} placeholder="Specify physical benchmarks and microcontrollers demonstrated..." className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none leading-relaxed" />
              </div>

              <div className="flex justify-end space-x-2 pt-3 border-t border-slate-800">
                <button type="button" onClick={() => setAddOpen(false)} className="px-4.5 py-2 bg-slate-950 border border-slate-800 hover:text-white rounded-xl transition cursor-pointer">Cancel</button>
                <button type="submit" disabled={saving} className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white rounded-xl font-bold transition flex items-center space-x-1.5 shadow-lg shadow-indigo-600/10 cursor-pointer">
                  {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                  <span>Record Event</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT DIALOG */}
      {editOpen && activeEvent && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 text-left">
            <div className="px-6 py-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between font-sans">
              <h3 className="font-display font-medium text-xs text-white uppercase tracking-wider">Modify Extant Exhibition</h3>
              <button onClick={() => setEditOpen(false)} className="p-1 rounded-lg text-slate-400 hover:text-white transition cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdate} className="p-6 space-y-4 text-xs text-slate-300 font-sans">
              {errorMsg && <div className="p-3 bg-rose-500/15 text-rose-400 border border-rose-500/20 rounded-xl font-mono">{errorMsg}</div>}

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-400">Exhibition Title Label *</label>
                <input type="text" required value={formTitle} onChange={(e) => setFormTitle(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-slate-400">Symposium Date *</label>
                  <input type="text" required value={formDate} onChange={(e) => setFormDate(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none" />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-slate-400">Exhibition Banner URL *</label>
                  <div className="flex gap-2">
                    <input type="text" required value={formImage} onChange={(e) => setFormImage(e.target.value)} className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none" />
                    <button
                      type="button"
                      onClick={() => setMediaLibraryOpen(true)}
                      className="px-3 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white rounded-xl text-xs font-semibold transition border border-slate-700 cursor-pointer whitespace-nowrap"
                    >
                      Browse
                    </button>
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-400">Physical Arena Location *</label>
                <input type="text" required value={formLocation} onChange={(e) => setFormLocation(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none" />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-400">Status *</label>
                <select value={formStatus} onChange={(e) => setFormStatus(e.target.value as any)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-300 focus:outline-none focus:border-indigo-500 font-mono">
                  <option value="Draft">Draft</option>
                  <option value="Published">Published</option>
                  <option value="Archived">Archived</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-400">Full Description details *</label>
                <textarea required rows={4} value={formDescription} onChange={(e) => setFormDescription(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none leading-relaxed" />
              </div>

              <div className="flex justify-end space-x-2 pt-3 border-t border-slate-800">
                <button type="button" onClick={() => setEditOpen(false)} className="px-4.5 py-2 bg-slate-950 border border-slate-800 hover:text-white rounded-xl transition cursor-pointer">Cancel</button>
                <button type="submit" disabled={saving} className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white rounded-xl font-bold transition flex items-center space-x-1.5 shadow-lg shadow-indigo-600/10 cursor-pointer">
                  {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                  <span>Save Changes</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* INSPECT DETAILS */}
      {previewOpen && activeEvent && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-150 text-left">
            
            <div className="aspect-[16/10] w-full relative overflow-hidden bg-slate-950">
              <img src={activeEvent.image} alt={activeEvent.title} referrerPolicy="no-referrer" className="w-full h-full object-cover opacity-75" />
              <div className="absolute top-4 left-4">
                <span className="bg-indigo-600 text-white font-mono text-[9px] px-2.5 py-1 rounded font-bold uppercase tracking-wider flex items-center space-x-1">
                  <Calendar className="w-3 h-3 text-slate-100" />
                  <span>{activeEvent.date}</span>
                </span>
              </div>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <h3 className="text-white font-display font-semibold text-sm leading-snug">{activeEvent.title}</h3>
                <div className="flex items-center space-x-1.5 text-[10px] font-mono text-slate-400 mt-2">
                  <MapPin className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                  <span>{activeEvent.location}</span>
                </div>
              </div>

              <div className="text-xs text-slate-400 leading-relaxed font-sans bg-slate-950/30 p-4 border border-slate-850 rounded-xl">
                {activeEvent.description}
              </div>

              <div className="flex justify-end pt-2 border-t border-slate-850">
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
          setMediaLibraryOpen(false);
        }}
        adminToken={adminToken}
      />

    </div>
  );
}
