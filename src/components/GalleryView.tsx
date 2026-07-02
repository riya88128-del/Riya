import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  X, 
  Maximize2, 
  ChevronLeft, 
  ChevronRight, 
  Sparkles, 
  Layers, 
  Cpu, 
  MapPin, 
  Calendar, 
  Eye, 
  Heart, 
  Download 
} from 'lucide-react';

interface GalleryItem {
  id: string;
  title: string;
  category: 'AI Tech' | 'Modern Office' | 'Hardware Lab' | 'Enterprise Team';
  image: string;
  description: string;
  location: string;
  date: string;
}

const fallbackGalleryItems: GalleryItem[] = [
  {
    id: 'gal_1',
    title: ' Sunderland HQ Main Server Wing',
    category: 'AI Tech',
    image: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&q=80&w=1200',
    description: 'Our primary server systems in Sunderland designed to guarantee safe data directories and client sessions.',
    location: 'Primary Server Wing, Sunderland HQ',
    date: '2025-10-10'
  },
  {
    id: 'gal_2',
    title: 'Corporate Software Planning Session',
    category: 'Enterprise Team',
    image: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&q=80&w=1200',
    description: 'Our professional consultants and software developers discussing user requirements and database flowcharts.',
    location: 'Innovation Hive, Sunderland',
    date: '2025-10-15'
  },
  {
    id: 'gal_3',
    title: 'Systems Development Station',
    category: 'Hardware Lab',
    image: 'https://images.unsplash.com/photo-1581092921461-eab62e97a780?auto=format&fit=crop&q=80&w=1200',
    description: 'Verifying custom software setups and validating responsive web portals inside our local Sunderland lab.',
    location: 'Embedded Systems Lab, Sunderland',
    date: '2025-11-01'
  },
  {
    id: 'gal_4',
    title: 'Creative Collaboration Commons',
    category: 'Modern Office',
    image: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&q=80&w=1200',
    description: 'Ergonomic breakout spaces designed for high-collaboration software development and client consultations.',
    location: 'HQ Central Atrium, Sunderland',
    date: '2025-11-20'
  },
  {
    id: 'gal_5',
    title: 'Quality Verification Lab',
    category: 'Hardware Lab',
    image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&q=80&w=1200',
    description: 'Testing and securing custom-built smart devices and office computers for local client deployments.',
    location: 'Precision Validation Studio, Sunderland',
    date: '2025-12-05'
  },
  {
    id: 'gal_6',
    title: 'Client Boardroom Briefing',
    category: 'Enterprise Team',
    image: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&q=80&w=1200',
    description: 'Introducing custom automation dashboards and web portals to our respected local business partners.',
    location: 'Main Executive Boardroom, Sunderland',
    date: '2025-12-18'
  },
  {
    id: 'gal_7',
    title: 'Network Control Center',
    category: 'AI Tech',
    image: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&q=80&w=1200',
    description: 'Managing secure database back-ups and server traffic metrics to ensure zero downtime for clients.',
    location: 'Operations Control Desk, Sunderland',
    date: '2026-01-08'
  },
  {
    id: 'gal_8',
    title: 'Software Engineer Workstation',
    category: 'Modern Office',
    image: 'https://images.unsplash.com/photo-1547082299-de196ea013d6?auto=format&fit=crop&q=80&w=1200',
    description: 'Ergonomic workspace styled for writing, debugging, and testing secure corporate applications.',
    location: 'Engineering Bay A, Sunderland HQ',
    date: '2026-01-25'
  },
  {
    id: 'gal_9',
    title: 'Executive Platform Review',
    category: 'Enterprise Team',
    image: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&q=80&w=1200',
    description: 'Analyzing user feedback loops, chatbot operations, and security reports with department heads.',
    location: 'Executive Wing, Sunderland',
    date: '2026-02-12'
  },
  {
    id: 'gal_10',
    title: 'Signal Safety Diagnosis',
    category: 'Hardware Lab',
    image: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=1200',
    description: 'Validating database security parameters and checking response latency values during high-capacity customer trials.',
    location: 'Systems Testing Bench, Sunderland',
    date: '2026-02-28'
  },
  {
    id: 'gal_11',
    title: 'Automated Software Assembly',
    category: 'Hardware Lab',
    image: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&q=80&w=1200',
    description: 'Managing secure automated scripts and virtual processes under stable administrative guidelines.',
    location: 'Systems Automation Lab, Sunderland',
    date: '2026-03-05'
  },
  {
    id: 'gal_12',
    title: 'Atrium Discussion Lounge',
    category: 'Modern Office',
    image: 'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&q=80&w=1200',
    description: 'ERP planning room and spacious lounge designed for quick team syncs and system alignments.',
    location: 'HQ Central Commons, Sunderland',
    date: '2026-03-20'
  },
  {
    id: 'gal_13',
    title: 'Business Analytics Center',
    category: 'AI Tech',
    image: 'https://images.unsplash.com/photo-1531297484001-80022131f5a1?auto=format&fit=crop&q=80&w=1200',
    description: 'Real-time corporate analytics displaying custom key indicators, data reports, and help-desk response times.',
    location: 'Primary Operations Wing, Sunderland',
    date: '2026-04-02'
  },
  {
    id: 'gal_14',
    title: 'User Experience Mapping Studio',
    category: 'Modern Office',
    image: 'https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&q=80&w=1200',
    description: 'Designing elegant pages and typography layouts for simple, highly accessible user navigation.',
    location: 'UI/UX Design Studio, Sunderland',
    date: '2026-04-15'
  },
  {
    id: 'gal_15',
    title: 'Annual Review Boardroom Session',
    category: 'Enterprise Team',
    image: 'https://images.unsplash.com/photo-1431540015161-0bf868a2d407?auto=format&fit=crop&q=80&w=1200',
    description: 'Solutions architects and executives demonstrating software performance achievements and user growth.',
    location: 'Boardroom Arena, Sunderland HQ',
    date: '2026-04-28'
  },
  {
    id: 'gal_16',
    title: 'Slack Cloud Data Cluster',
    category: 'AI Tech',
    image: 'https://images.unsplash.com/photo-1600132806370-bf17e65e942f?auto=format&fit=crop&q=80&w=1200',
    description: 'Hosting database files and secure transaction archives safely within clean datacenter frames.',
    location: 'Cloud Operations Center, Sunderland',
    date: '2026-05-10'
  },
  {
    id: 'gal_17',
    title: 'Smart Device Testing bench',
    category: 'Hardware Lab',
    image: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&q=80&w=1200',
    description: 'Securing electronic units and connected components before corporate site setup.',
    location: 'Hardware Prototyping Annex, Sunderland',
    date: '2026-05-20'
  },
  {
    id: 'gal_18',
    title: 'Creative Software Brainstorming Yard',
    category: 'Modern Office',
    image: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&q=80&w=1200',
    description: 'Bright open-air courtyard styled for collaborative discussions and brainstorming.',
    location: 'Vanguard Courtyard, Sunderland HQ',
    date: '2026-06-01'
  },
  {
    id: 'gal_19',
    title: 'AI Solutions Public Keynote',
    category: 'Enterprise Team',
    image: 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&q=80&w=1200',
    description: 'Lead managers presenting business automation roadmaps to local developers and tech students.',
    location: 'Central Conference Auditorium, Sunderland',
    date: '2026-06-12'
  },
  {
    id: 'gal_20',
    title: 'Fiber-Optic Gateway Unit',
    category: 'AI Tech',
    image: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&q=80&w=1200',
    description: 'High-speed networking systems delivering rapid database syncs across remote branch offices.',
    location: 'Primary Network Gate, Sunderland HQ',
    date: '2026-06-25'
  }
];

export default function GalleryView() {
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>(fallbackGalleryItems);
  const [loading, setLoading] = useState<boolean>(true);
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedItemIndex, setSelectedItemIndex] = useState<number | null>(null);
  const [likedItems, setLikedItems] = useState<Record<string, boolean>>({});

  React.useEffect(() => {
    fetch('/api/gallery')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          setGalleryItems(data);
        } else {
          setGalleryItems(fallbackGalleryItems);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error('Failed to load dynamic gallery items, falling back:', err);
        setGalleryItems(fallbackGalleryItems);
        setLoading(false);
      });
  }, []);

  const categories = ['All', 'AI Tech', 'Modern Office', 'Hardware Lab', 'Enterprise Team'];

  const filteredItems = galleryItems.filter(item => {
    const matchesCategory = activeCategory === 'All' || item.category === activeCategory;
    const matchesSearch = 
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.location.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const toggleLike = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setLikedItems(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (selectedItemIndex !== null) {
      const prevIndex = selectedItemIndex === 0 ? filteredItems.length - 1 : selectedItemIndex - 1;
      setSelectedItemIndex(prevIndex);
    }
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (selectedItemIndex !== null) {
      const nextIndex = selectedItemIndex === filteredItems.length - 1 ? 0 : selectedItemIndex + 1;
      setSelectedItemIndex(nextIndex);
    }
  };

  const activeItem = selectedItemIndex !== null && filteredItems[selectedItemIndex] ? filteredItems[selectedItemIndex] : null;

  return (
    <div className="space-y-20 pb-20">
      
      {/* Hero Banner Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 text-white pt-24 pb-20 md:py-28 border-b border-slate-900">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#0284c70a_1px,transparent_1px),linear-gradient(to_bottom,#0284c70a_1px,transparent_1px)] bg-[size:4rem_4rem]"></div>
        <div className="absolute top-1/3 -left-32 w-80 h-80 bg-sky-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-1/3 -right-32 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative text-center">
          <div className="max-w-2xl mx-auto space-y-5">
            <div className="inline-flex items-center space-x-2 bg-indigo-500/15 border border-indigo-500/20 px-3.5 py-1.5 rounded-full text-xs text-indigo-400 font-mono tracking-wide uppercase">
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI-Solutions Visual Chronicles</span>
            </div>
            
            <h1 className="font-display font-bold text-4xl sm:text-5xl lg:text-6xl tracking-tight leading-tight">
              Our Gallery & <br />
              <span className="bg-gradient-to-r from-sky-400 via-indigo-300 to-sky-400 bg-clip-text text-transparent">
                Innovation Footprints
              </span>
            </h1>

            <p className="text-sm sm:text-base text-slate-350 leading-relaxed font-sans mt-2">
              Browse our custom micro-system hardware labs, modern collaboration offices, global enterprise briefing sessions, and real physical computing clusters.
            </p>
          </div>
        </div>
      </section>

      {/* Grid Controller & Image Browser Container */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Controls Bar: Searches & Filtering */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-200">
          
          {/* Categories Tab Selector */}
          <div className="flex flex-wrap gap-2 select-none overflow-x-auto pb-1 max-w-full">
            {categories.map(cat => {
              const active = activeCategory === cat;
              const count = galleryItems.filter(item => cat === 'All' || item.category === cat).length;
              return (
                <button
                  key={cat}
                  onClick={() => {
                    setActiveCategory(cat);
                    setSelectedItemIndex(null);
                  }}
                  className={`px-3.5 py-2 rounded-xl text-xs font-mono font-semibold uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap border ${
                    active
                      ? 'bg-slate-950 border-slate-950 text-white shadow-xs'
                      : 'bg-white border-slate-200 text-slate-500 hover:text-slate-900 hover:border-slate-350'
                  }`}
                >
                  <span>{cat}</span>
                  <span className={`ml-2 text-[10px] px-1.5 py-0.5 rounded-md font-bold ${active ? 'bg-slate-800 text-slate-300' : 'bg-slate-150 text-slate-400'}`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Keyword Search Input */}
          <div className="relative min-w-[280px]">
            <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setSelectedItemIndex(null);
              }}
              placeholder="Search index by location, label..."
              className="w-full bg-white border border-slate-200 rounded-xl pl-10 pr-4 py-3 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 transition shadow-xs"
            />
          </div>

        </div>

        {/* Dynamic Gallery Cards Grid */}
        <div className="mt-10">
          {filteredItems.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredItems.map((item, idx) => {
                const isLiked = !!likedItems[item.id];
                return (
                  <motion.div
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.3 }}
                    key={item.id}
                    onClick={() => setSelectedItemIndex(idx)}
                    className="group bg-white rounded-2xl overflow-hidden border border-slate-200 hover:border-indigo-400/50 hover:shadow-lg transition-all duration-300 cursor-pointer flex flex-col justify-between"
                  >
                    
                    {/* Aspect Image Frame */}
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
                      <img
                        src={item.image}
                        alt={item.title}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-104 transition-transform duration-500"
                        onError={(e) => {
                          e.currentTarget.src = `https://picsum.photos/seed/${item.id}/800/600`;
                        }}
                      />
                      
                      {/* Interactive Float Overlays */}
                      <div className="absolute inset-0 bg-slate-950/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-between p-4.5">
                        
                        {/* Upper Badges */}
                        <div className="flex items-center justify-between">
                          <span className="bg-indigo-600/95 text-white text-[9px] font-mono tracking-widest uppercase font-bold px-3 py-1 rounded-lg">
                            {item.category}
                          </span>
                          <button
                            onClick={(e) => toggleLike(item.id, e)}
                            className={`p-2 rounded-xl transition ${isLiked ? 'bg-rose-600 text-white' : 'bg-white/10 hover:bg-white/20 text-white'}`}
                          >
                            <Heart className={`w-3.5 h-3.5 ${isLiked ? 'fill-current' : ''}`} />
                          </button>
                        </div>

                        {/* Middle magnifying button indicator */}
                        <div className="self-center">
                          <Maximize2 className="w-8 h-8 text-white opacity-85 group-hover:scale-110 transition-transform duration-300" />
                        </div>

                        {/* Bottom Metadata */}
                        <div className="text-left">
                          <span className="text-[10px] text-sky-400 font-mono tracking-wider block">
                            {item.location}
                          </span>
                          <span className="text-[11px] text-white font-mono block">
                            {item.date}
                          </span>
                        </div>

                      </div>
                    </div>

                    {/* Bottom simple panel details */}
                    <div className="p-4.5 text-left border-t border-slate-100 bg-slate-50/50">
                      <h3 className="font-display font-semibold text-slate-800 text-sm leading-tight truncate">
                        {item.title}
                      </h3>
                      <p className="text-[11px] text-slate-400 font-sans truncate mt-1">
                        {item.description}
                      </p>
                    </div>

                  </motion.div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-24 bg-slate-100/50 rounded-2xl border border-dashed border-slate-200 text-slate-400 max-w-sm mx-auto">
              <Layers className="w-10 h-10 mx-auto text-slate-300 mb-2 animate-bounce" />
              <p className="text-xs font-mono">No matching exhibition pictures in database query.</p>
            </div>
          )}
        </div>

      </section>

      {/* Modern Lightbox Overlay Popup Modal */}
      <AnimatePresence>
        {activeItem && selectedItemIndex !== null && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-sm flex flex-col justify-between"
            onClick={() => setSelectedItemIndex(null)}
          >
            
            {/* Header Bar Controls */}
            <div className="px-6 py-4.5 bg-slate-950/60 border-b border-white/5 flex items-center justify-between text-white relative z-10">
              <div className="flex items-center space-x-3 text-left">
                <span className="bg-indigo-600 px-3 py-1 font-mono text-[10px] rounded-lg tracking-widest font-bold uppercase shrink-0">
                  {activeItem.category}
                </span>
                <h2 className="font-display font-medium text-xs sm:text-sm text-slate-200 truncate max-w-[200px] sm:max-w-md">
                  {activeItem.title}
                </h2>
              </div>
              
              <div className="flex items-center space-x-3 text-white">
                <button
                  onClick={(e) => toggleLike(activeItem.id, e)}
                  className={`p-2.5 rounded-xl transition cursor-pointer ${likedItems[activeItem.id] ? 'bg-rose-600 text-white' : 'hover:bg-white/10 text-slate-400 hover:text-white'}`}
                  title="Like image"
                >
                  <Heart className={`w-4 h-4 ${likedItems[activeItem.id] ? 'fill-current' : ''}`} />
                </button>
                <button
                  onClick={() => setSelectedItemIndex(null)}
                  className="p-2.5 bg-white/10 hover:bg-white/20 rounded-xl transition text-white cursor-pointer"
                  title="Close"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Central Main Image Content frame with navigations */}
            <div className="flex-1 flex items-center justify-between px-4 sm:px-8 relative h-1/2">
              
              {/* Left selector */}
              <button
                onClick={handlePrev}
                className="p-3 bg-white/10 hover:bg-white/20 rounded-full transition text-white self-center select-none cursor-pointer absolute left-4 z-10 shadow-lg"
                title="Previous"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>

              {/* Main Visual box */}
              <motion.div 
                key={activeItem.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                className="mx-auto max-w-4xl max-h-[60vh] flex items-center justify-center p-2 relative z-0"
              >
                <img
                  src={activeItem.image}
                  alt={activeItem.title}
                  onClick={(e) => e.stopPropagation()}
                  referrerPolicy="no-referrer"
                  className="max-w-full max-h-[60vh] object-contain rounded-xl shadow-2xl border border-white/5 cursor-auto"
                  onError={(e) => {
                    e.currentTarget.src = `https://picsum.photos/seed/${activeItem.id}/800/600`;
                  }}
                />
              </motion.div>

              {/* Right selector */}
              <button
                onClick={handleNext}
                className="p-3 bg-white/10 hover:bg-white/20 rounded-full transition text-white self-center select-none cursor-pointer absolute right-4 z-10 shadow-lg"
                title="Next"
              >
                <ChevronRight className="w-6 h-6" />
              </button>

            </div>

            {/* Bottom Descriptive Review Drawer */}
            <div 
              className="w-full max-w-3xl mx-auto p-6 text-center text-slate-200 pb-12 overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex flex-wrap justify-center items-center gap-4 text-xs font-mono text-slate-400 mb-3">
                <span className="flex items-center space-x-1">
                  <MapPin className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                  <span>{activeItem.location}</span>
                </span>
                <span>&bull;</span>
                <span className="flex items-center space-x-1">
                  <Calendar className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                  <span>{activeItem.date}</span>
                </span>
                <span>&bull;</span>
                <span className="text-slate-300">
                  {selectedItemIndex + 1} of {filteredItems.length} images
                </span>
              </div>

              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-sans max-w-2xl mx-auto whitespace-pre-line">
                {activeItem.description}
              </p>
            </div>

          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
