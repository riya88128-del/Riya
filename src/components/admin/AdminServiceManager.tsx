import React, { useState } from 'react';
import { 
  Search, Plus, Trash2, Edit2, X, Loader2, Sparkles, Info,
  Lightbulb, Workflow, Activity, Layers, Shield, Cpu, 
  Briefcase, Terminal, Server, HelpCircle 
} from 'lucide-react';
import { Service } from '../../types';

interface AdminServiceManagerProps {
  services: Service[];
  adminToken: string | null;
  onRefresh: () => void;
}

const AVAILABLE_ICONS = [
  { value: 'Lightbulb', label: 'Consulting / Lightbulb' },
  { value: 'Workflow', label: 'Automation / Workflow' },
  { value: 'Activity', label: 'Analytics / Activity' },
  { value: 'Layers', label: 'Software / Layers' },
  { value: 'Shield', label: 'Security / Shield' },
  { value: 'Cpu', label: 'Intelligent / Cpu' },
  { value: 'Briefcase', label: 'Enterprise / Briefcase' },
  { value: 'Terminal', label: 'Console / Terminal' },
  { value: 'Server', label: 'Systems / Server' }
];

const getIconComponent = (name: string) => {
  switch (name) {
    case 'Lightbulb': return Lightbulb;
    case 'Workflow': return Workflow;
    case 'Activity': return Activity;
    case 'Layers': return Layers;
    case 'Shield': return Shield;
    case 'Cpu': return Cpu;
    case 'Briefcase': return Briefcase;
    case 'Terminal': return Terminal;
    case 'Server': return Server;
    default: return HelpCircle;
  }
};

export default function AdminServiceManager({ services = [], adminToken, onRefresh }: AdminServiceManagerProps) {
  // Query for searching
  const [query, setQuery] = useState('');

  // Modals state
  const [addOpen, setAddOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [activeService, setActiveService] = useState<Service | null>(null);

  // Form parameters
  const [formTitle, setFormTitle] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formTech, setFormTech] = useState('');
  const [formIconName, setFormIconName] = useState('Briefcase');
  
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Search filter
  const filteredServices = services.filter(s => {
    return s.title.toLowerCase().includes(query.toLowerCase()) ||
           s.desc.toLowerCase().includes(query.toLowerCase()) ||
           s.tech.toLowerCase().includes(query.toLowerCase());
  });

  const openAddForm = () => {
    setFormTitle('');
    setFormDesc('');
    setFormTech('');
    setFormIconName('Briefcase');
    setErrorMsg('');
    setAddOpen(true);
  };

  const openEditForm = (svc: Service) => {
    setActiveService(svc);
    setFormTitle(svc.title);
    setFormDesc(svc.desc);
    setFormTech(svc.tech);
    setFormIconName(svc.iconName || 'Briefcase');
    setErrorMsg('');
    setEditOpen(true);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim() || !formDesc.trim() || !formTech.trim()) {
      setErrorMsg('Please specify all required fields.');
      return;
    }
    setErrorMsg('');
    setSaving(true);
    try {
      const response = await fetch('/api/services', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminToken}`
        },
        body: JSON.stringify({
          title: formTitle,
          desc: formDesc,
          tech: formTech,
          iconName: formIconName
        })
      });

      if (!response.ok) {
        const d = await response.json();
        throw new Error(d.error || 'Failed to create service registry.');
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
    if (!activeService) return;
    if (!formTitle.trim() || !formDesc.trim() || !formTech.trim()) {
      setErrorMsg('Please specify all required fields.');
      return;
    }
    setErrorMsg('');
    setSaving(true);
    try {
      const response = await fetch(`/api/services/${activeService.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminToken}`
        },
        body: JSON.stringify({
          title: formTitle,
          desc: formDesc,
          tech: formTech,
          iconName: formIconName
        })
      });

      if (!response.ok) {
        const d = await response.json();
        throw new Error(d.error || 'Failed to update service.');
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
    if (!window.confirm('Are you absolutely sure you want to delete this corporate service item?')) {
      return;
    }
    try {
      const response = await fetch(`/api/services/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${adminToken}`
        }
      });
      if (response.ok) {
        onRefresh();
      } else {
        const d = await response.json();
        alert(d.error || 'Deletion request failed');
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300 text-left font-sans">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-6 bg-slate-900 border border-slate-800 rounded-3xl shadow-xl gap-4">
        <div>
          <h2 className="text-white font-sans font-bold text-base tracking-wide flex items-center space-x-2">
            <Layers className="w-5 h-5 text-cyan-400" />
            <span>Corporate Services Catalog</span>
          </h2>
          <p className="text-[10px] text-slate-500 font-mono mt-0.5">Manage the primary featured services published on the homepage</p>
        </div>
        <button
          onClick={openAddForm}
          className="flex items-center space-x-1.5 px-4 py-2.5 bg-cyan-500 hover:bg-cyan-400 active:bg-cyan-600 text-slate-950 font-bold text-xs rounded-xl transition cursor-pointer shadow-lg shadow-cyan-500/10"
        >
          <Plus className="w-4 h-4 shrink-0" />
          <span>Add Service</span>
        </button>
      </div>

      {/* Filter and search utilities */}
      <div className="flex items-center bg-slate-900 border border-slate-800 rounded-2xl px-4 py-3 shadow-xl max-w-md">
        <Search className="w-4 h-4 text-slate-500 mr-2.5 shrink-0" />
        <input
          type="text"
          placeholder="Filter services by title, description or technology stack..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="bg-transparent text-slate-200 placeholder-slate-550 text-xs focus:outline-hidden w-full font-sans"
        />
        {query && (
          <button 
            onClick={() => setQuery('')} 
            className="text-slate-500 hover:text-slate-300 font-bold text-xs ml-1"
          >
            Clear
          </button>
        )}
      </div>

      {/* Grid List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredServices.length > 0 ? (
          filteredServices.map((svc) => {
            const Icon = getIconComponent(svc.iconName);
            return (
              <div 
                key={svc.id} 
                className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col justify-between space-y-5 hover:border-slate-700/80 transition duration-200 relative group"
                id={`service-card-${svc.id}`}
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between">
                    <div className="p-3 bg-slate-950 border border-slate-850/80 rounded-2xl text-cyan-400 shrink-0 shadow-lg group-hover:scale-105 transition-transform duration-200">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="flex items-center space-x-1.5 opacity-80 group-hover:opacity-100 transition">
                      <button
                        onClick={() => openEditForm(svc)}
                        title="Edit service details"
                        className="p-2 bg-slate-950 hover:bg-slate-800 border border-slate-850/80 text-slate-400 hover:text-cyan-400 rounded-xl transition"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(svc.id)}
                        title="Delete service item"
                        className="p-2 bg-slate-950 hover:bg-red-950/40 border border-slate-850/80 text-slate-400 hover:text-red-400 rounded-xl transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5 text-left">
                    <h4 className="text-white font-sans font-bold text-sm tracking-wide">
                      {svc.title}
                    </h4>
                    <p className="text-xs text-slate-400 font-sans leading-relaxed">
                      {svc.desc}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-850/60 flex items-center justify-between">
                  <span className="text-[9px] font-mono uppercase text-slate-500 tracking-wider">Tech Stack</span>
                  <span className="text-[10px] font-mono text-cyan-400 truncate max-w-[200px]" title={svc.tech}>
                    {svc.tech}
                  </span>
                </div>
              </div>
            );
          })
        ) : (
          <div className="md:col-span-2 py-16 bg-slate-900 border border-slate-800 rounded-3xl text-center text-slate-500 text-xs font-mono">
            No services match the current filter query.
          </div>
        )}
      </div>

      {/* ADD SERVICE MODAL */}
      {addOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-850">
              <div className="flex items-center space-x-2">
                <Sparkles className="w-4 h-4 text-cyan-400" />
                <span className="font-sans font-bold text-sm text-white">Create New Corporate Service</span>
              </div>
              <button 
                onClick={() => setAddOpen(false)} 
                className="text-slate-500 hover:text-white transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="p-6 space-y-4">
              {errorMsg && (
                <div className="p-3 bg-red-950/30 border border-red-500/20 rounded-xl text-xs text-red-400 flex items-start space-x-2">
                  <Info className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block">Service Title</label>
                <input
                  type="text"
                  required
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="e.g. AI-Powered Workflow Optimization"
                  className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 placeholder-slate-600 focus:outline-hidden focus:border-cyan-500/40"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block">Core Technologies</label>
                  <input
                    type="text"
                    required
                    value={formTech}
                    onChange={(e) => setFormTech(e.target.value)}
                    placeholder="e.g. Python, NLP, PyTorch"
                    className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 placeholder-slate-600 focus:outline-hidden focus:border-cyan-500/40"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block">Visual Icon</label>
                  <select
                    value={formIconName}
                    onChange={(e) => setFormIconName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 focus:outline-hidden focus:border-cyan-500/40"
                  >
                    {AVAILABLE_ICONS.map((ico) => (
                      <option key={ico.value} value={ico.value} className="bg-slate-900">
                        {ico.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block">Detailed Description</label>
                <textarea
                  required
                  rows={4}
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                  placeholder="Detail what this service entails, how it benefits corporate clients and the value proposition..."
                  className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 placeholder-slate-600 focus:outline-hidden focus:border-cyan-500/40"
                />
              </div>

              <div className="pt-4 border-t border-slate-850 flex items-center justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setAddOpen(false)}
                  className="px-4 py-2 bg-slate-950 hover:bg-slate-850 border border-slate-850 text-slate-400 hover:text-white text-xs font-bold rounded-xl transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center space-x-1.5 px-5 py-2 bg-cyan-500 hover:bg-cyan-400 disabled:bg-slate-800 text-slate-950 text-xs font-bold rounded-xl transition cursor-pointer"
                >
                  {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
                  <span>Publish Service</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT SERVICE MODAL */}
      {editOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-850">
              <div className="flex items-center space-x-2">
                <Edit2 className="w-4 h-4 text-cyan-400" />
                <span className="font-sans font-bold text-sm text-white">Edit Service Item</span>
              </div>
              <button 
                onClick={() => setEditOpen(false)} 
                className="text-slate-500 hover:text-white transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdate} className="p-6 space-y-4">
              {errorMsg && (
                <div className="p-3 bg-red-950/30 border border-red-500/20 rounded-xl text-xs text-red-400 flex items-start space-x-2">
                  <Info className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block">Service Title</label>
                <input
                  type="text"
                  required
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="e.g. AI-Powered Workflow Optimization"
                  className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 placeholder-slate-600 focus:outline-hidden focus:border-cyan-500/40"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block">Core Technologies</label>
                  <input
                    type="text"
                    required
                    value={formTech}
                    onChange={(e) => setFormTech(e.target.value)}
                    placeholder="e.g. Python, NLP, PyTorch"
                    className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 placeholder-slate-600 focus:outline-hidden focus:border-cyan-500/40"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block">Visual Icon</label>
                  <select
                    value={formIconName}
                    onChange={(e) => setFormIconName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 focus:outline-hidden focus:border-cyan-500/40"
                  >
                    {AVAILABLE_ICONS.map((ico) => (
                      <option key={ico.value} value={ico.value} className="bg-slate-900">
                        {ico.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block">Detailed Description</label>
                <textarea
                  required
                  rows={4}
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                  placeholder="Detail what this service entails, how it benefits corporate clients and the value proposition..."
                  className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 placeholder-slate-600 focus:outline-hidden focus:border-cyan-500/40"
                />
              </div>

              <div className="pt-4 border-t border-slate-850 flex items-center justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setEditOpen(false)}
                  className="px-4 py-2 bg-slate-950 hover:bg-slate-850 border border-slate-850 text-slate-400 hover:text-white text-xs font-bold rounded-xl transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center space-x-1.5 px-5 py-2 bg-cyan-500 hover:bg-cyan-400 disabled:bg-slate-800 text-slate-950 text-xs font-bold rounded-xl transition cursor-pointer"
                >
                  {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
                  <span>Save Changes</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
