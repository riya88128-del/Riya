import React, { useState, useEffect, useRef } from 'react';
import { 
  X, Upload, Trash2, Check, Loader2, Search, AlertCircle, FileImage, ExternalLink
} from 'lucide-react';

interface MediaItem {
  filename: string;
  url: string;
  name: string;
  size: number;
  createdAt: string;
}

interface MediaLibraryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (url: string) => void;
  adminToken: string | null;
}

export default function MediaLibraryModal({ isOpen, onClose, onSelect, adminToken }: MediaLibraryModalProps) {
  const [mediaList, setMediaList] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [selectedUrl, setSelectedUrl] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [dragActive, setDragActive] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchMedia = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/media', {
        headers: { 'Authorization': `Bearer ${adminToken}` }
      });
      if (!res.ok) {
        throw new Error('Failed to retrieve media library.');
      }
      const data = await res.json();
      setMediaList(data);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to sync with media folder.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && adminToken) {
      fetchMedia();
      setSelectedUrl(null);
    }
  }, [isOpen, adminToken]);

  const handleUploadFiles = async (files: FileList) => {
    setUploading(true);
    setErrorMsg('');
    const formData = new FormData();
    
    for (let i = 0; i < files.length; i++) {
      formData.append('files', files[i]);
    }

    try {
      const res = await fetch('/api/media/upload', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${adminToken}`
        },
        body: formData
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Upload pipeline failed.');
      }

      // Re-fetch media list
      await fetchMedia();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to upload file.');
    } finally {
      setUploading(false);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleUploadFiles(e.target.files);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleUploadFiles(e.dataTransfer.files);
    }
  };

  const handleDeleteMedia = async (filename: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to permanently erase this media file from the server? This action is irreversible.')) {
      return;
    }
    setErrorMsg('');
    try {
      const res = await fetch(`/api/media/${filename}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${adminToken}` }
      });
      if (!res.ok) {
        throw new Error('Erase operation rejected by host.');
      }
      if (selectedUrl?.includes(filename)) {
        setSelectedUrl(null);
      }
      fetchMedia();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to erase item.');
    }
  };

  const filteredMedia = mediaList.filter(m => 
    m.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200 font-sans" id="media-library-modal-overlay">
      <div className="relative w-full max-w-4xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl flex flex-col max-h-[85vh] overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-800">
          <div className="flex items-center space-x-2 text-cyan-400">
            <FileImage className="w-5 h-5" />
            <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider">Corporate Media Asset Pool</h3>
          </div>
          <button 
            type="button" 
            onClick={onClose} 
            className="p-1.5 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-400 hover:text-white transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 flex flex-col md:flex-row gap-6 min-h-0">
          
          {/* Main Select/List Grid (Left column) */}
          <div className="flex-1 space-y-4 flex flex-col min-h-[350px]">
            {/* Search filter */}
            <div className="relative">
              <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
              <input
                type="text"
                placeholder="Search file assets..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition"
              />
            </div>

            {/* Error message */}
            {errorMsg && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-400 text-[11px] font-semibold flex items-center space-x-2">
                <AlertCircle className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Drag active or normal list container */}
            <div className="flex-1 min-h-[220px] bg-slate-950 border border-slate-850 rounded-2xl relative overflow-hidden flex flex-col">
              
              {loading ? (
                <div className="flex-1 flex flex-col items-center justify-center space-y-2">
                  <Loader2 className="w-6 h-6 text-cyan-400 animate-spin" />
                  <p className="text-[10px] text-slate-400 font-mono">Syncing directory indexes...</p>
                </div>
              ) : filteredMedia.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-slate-500">
                  <FileImage className="w-8 h-8 mb-2 text-slate-700" />
                  <p className="text-xs font-semibold">No media assets in library</p>
                  <p className="text-[10px] text-slate-600 mt-1">Upload a file or picture using the drag & drop area to start.</p>
                </div>
              ) : (
                <div className="p-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 overflow-y-auto max-h-[350px] flex-1">
                  {filteredMedia.map((media) => {
                    const isSelected = selectedUrl === media.url;
                    return (
                      <div
                        key={media.filename}
                        onClick={() => setSelectedUrl(media.url)}
                        className={`group relative aspect-square bg-slate-900 border rounded-xl overflow-hidden cursor-pointer transition flex flex-col ${
                          isSelected 
                            ? 'border-cyan-500 ring-1 ring-cyan-500' 
                            : 'border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        {/* Thumbnail */}
                        <div className="flex-1 bg-slate-950 relative overflow-hidden flex items-center justify-center">
                          <img 
                            src={media.url} 
                            alt={media.name} 
                            referrerPolicy="no-referrer"
                            className="object-cover w-full h-full group-hover:scale-105 transition duration-300"
                          />
                          {/* Selection indicator */}
                          {isSelected && (
                            <div className="absolute inset-0 bg-cyan-950/40 flex items-center justify-center">
                              <div className="p-1 bg-cyan-500 rounded-full text-slate-950">
                                <Check className="w-3.5 h-3.5 stroke-[3]" />
                              </div>
                            </div>
                          )}
                          {/* Delete overlay */}
                          <button
                            type="button"
                            onClick={(e) => handleDeleteMedia(media.filename, e)}
                            className="absolute bottom-1.5 right-1.5 p-1 bg-slate-950/80 hover:bg-rose-500/90 text-slate-400 hover:text-white rounded-md transition opacity-0 group-hover:opacity-100 z-10"
                            title="Erase resource"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                        {/* Meta info */}
                        <div className="p-1.5 bg-slate-900/90 border-t border-slate-800 font-mono text-[9px] text-slate-400 flex flex-col truncate">
                          <span className="truncate text-slate-300 font-semibold">{media.name}</span>
                          <span className="mt-0.5 text-slate-500">{formatSize(media.size)}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Upload panel (Right Column) */}
          <div className="w-full md:w-64 space-y-4 flex flex-col justify-between border-t md:border-t-0 md:border-l border-slate-800 pt-4 md:pt-0 md:pl-6 shrink-0">
            <div className="space-y-4 flex-1 flex flex-col">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Add Assets</span>
              
              {/* Drag and Drop Zone */}
              <div
                onDragEnter={handleDrag}
                onDragOver={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`flex-1 min-h-[160px] border-2 border-dashed rounded-2xl flex flex-col items-center justify-center text-center p-4 transition cursor-pointer ${
                  dragActive 
                    ? 'border-cyan-500 bg-cyan-500/5' 
                    : 'border-slate-800 hover:border-slate-700 bg-slate-950/40 hover:bg-slate-950/70'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleFileInputChange}
                  className="hidden"
                />
                
                {uploading ? (
                  <div className="space-y-1">
                    <Loader2 className="w-5 h-5 text-cyan-400 animate-spin mx-auto" />
                    <p className="text-[10px] text-slate-400 font-mono">Writing byte streams...</p>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <Upload className="w-5 h-5 text-slate-500 mx-auto" />
                    <p className="text-[11px] font-semibold text-slate-300">Drag & drop files here</p>
                    <p className="text-[9px] text-slate-500 font-mono">or click to browse local files (max 10MB)</p>
                  </div>
                )}
              </div>
            </div>

            {/* Selected asset actions */}
            <div className="space-y-3 pt-4 border-t border-slate-850">
              {selectedUrl ? (
                <div className="space-y-2">
                  <div className="p-2 bg-slate-950 border border-slate-850 rounded-xl flex items-center gap-2">
                    <img 
                      src={selectedUrl} 
                      alt="Selected preview" 
                      referrerPolicy="no-referrer"
                      className="w-10 h-10 object-cover rounded-md shrink-0 border border-slate-800"
                    />
                    <div className="min-w-0 flex-1 flex flex-col font-mono text-[9px] text-slate-400">
                      <span className="truncate text-slate-300 font-medium">Selected Resource</span>
                      <a 
                        href={selectedUrl} 
                        target="_blank" 
                        rel="noreferrer" 
                        className="text-cyan-400 hover:underline flex items-center gap-0.5 truncate mt-0.5"
                      >
                        <span>Open source</span>
                        <ExternalLink className="w-2.5 h-2.5" />
                      </a>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelect(selectedUrl)}
                    className="w-full py-2 bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-400 hover:to-teal-400 text-slate-950 font-bold text-xs rounded-xl transition cursor-pointer"
                  >
                    Apply Selected Image
                  </button>
                </div>
              ) : (
                <div className="text-center p-3 border border-slate-850 rounded-xl bg-slate-950/20 text-[10px] text-slate-500 font-medium">
                  Select an image card from the library grid to apply it.
                </div>
              )}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
