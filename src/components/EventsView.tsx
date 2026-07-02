import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Edit2, 
  Trash2, 
  Calendar, 
  MapPin, 
  X, 
  HelpCircle, 
  Landmark, 
  Sparkles, 
  Loader2, 
  Terminal, 
  ArrowRight, 
  Mail, 
  CheckCircle2,
  Compass,
  FileCode2
} from 'lucide-react';
import { EventItem } from '../types';

interface EventsViewProps {
  adminToken: string | null;
  setTab?: (tab: string) => void;
}

export default function EventsView({ adminToken, setTab }: EventsViewProps) {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(false);

  // Search filter
  const [searchQuery, setSearchQuery] = useState('');

  // Category & Status tabs
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<'All' | 'Seminar' | 'Workshop' | 'Conference' | 'Exhibition' | 'Summit'>('All');
  const [activeStatusFilter, setActiveStatusFilter] = useState<'All' | 'Upcoming' | 'Ongoing' | 'Past'>('All');

  // Individual event registration states
  const [registeringEvent, setRegisteringEvent] = useState<EventItem | null>(null);
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regCompany, setRegCompany] = useState('');
  const [regJobTitle, setRegJobTitle] = useState('');
  const [regParticipants, setRegParticipants] = useState(1);
  const [regSuccessRef, setRegSuccessRef] = useState('');
  const [regSuccess, setRegSuccess] = useState(false);
  const [registeredEventIds, setRegisteredEventIds] = useState<string[]>([]);

  // Details popups
  const [activeDetails, setActiveDetails] = useState<EventItem | null>(null);

  // CRUD admin modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<EventItem | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    location: '',
    date: '',
    image: ''
  });
  const [formError, setFormError] = useState('');

  const handleRegisterEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (registeringEvent && regName.trim() && regEmail.trim()) {
      try {
        const response = await fetch('/api/registrations', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            name: regName,
            email: regEmail,
            phone: regPhone || 'N/A',
            company: regCompany || 'N/A',
            jobTitle: regJobTitle || 'N/A',
            participants: regParticipants,
            eventName: registeringEvent.title,
            eventDate: registeringEvent.date
          })
        });
        if (response.ok) {
          const result = await response.json();
          setRegSuccessRef(result.referenceNumber);
          const newIds = [...registeredEventIds, registeringEvent.id];
          setRegisteredEventIds(newIds);
          localStorage.setItem('registered_events', JSON.stringify(newIds));
          setRegSuccess(true);
          setTimeout(() => {
            setRegisteringEvent(null);
            setRegName('');
            setRegEmail('');
            setRegPhone('');
            setRegCompany('');
            setRegJobTitle('');
            setRegParticipants(1);
            setRegSuccess(false);
            setRegSuccessRef('');
          }, 4500);
        } else {
          alert('Failed to register. Please check your details and try again.');
        }
      } catch (err) {
        console.error('Error during registration:', err);
        alert('A network error occurred. Please try again.');
      }
    }
  };

  const loadEventsFromApi = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/events');
      if (response.ok) {
        const data = await response.json();
        setEvents(data);
      }
    } catch (err) {
      console.error('Error fetching events:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEventsFromApi();
    const saved = localStorage.getItem('registered_events');
    if (saved) {
      try {
        setRegisteredEventIds(JSON.parse(saved));
      } catch (err) {
        console.error('Error loading saved registrations:', err);
      }
    }
  }, []);

  const getEventEnrichment = (event: EventItem) => {
    // Current date is June 28, 2026
    const todayStr = '2026-06-28';
    let status: 'Past' | 'Ongoing' | 'Upcoming' = 'Past';
    if (event.date === todayStr) {
      status = 'Ongoing';
    } else if (event.date > todayStr) {
      status = 'Upcoming';
    } else {
      status = 'Past';
    }

    // Determine category/type based on title & description key terms
    const text = (event.title + ' ' + event.description).toLowerCase();
    let category: 'Seminar' | 'Workshop' | 'Conference' | 'Exhibition' | 'Summit' = 'Seminar';
    if (text.includes('summit')) {
      category = 'Summit';
    } else if (text.includes('conference') || text.includes('forum')) {
      category = 'Conference';
    } else if (text.includes('workshop')) {
      category = 'Workshop';
    } else if (text.includes('expo') || text.includes('exhibition') || text.includes('demonstration')) {
      category = 'Exhibition';
    }

    return { status, category };
  };

  const enrichedEvents = events.map(e => {
    const enrichment = getEventEnrichment(e);
    return { ...e, ...enrichment };
  });

  const filteredEvents = enrichedEvents.filter(e => {
    // 1. Text Search Filter
    const matchesSearch = 
      e.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.location.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;

    // 2. Tab Category Filter
    if (activeCategoryFilter !== 'All' && e.category !== activeCategoryFilter) {
      return false;
    }

    // 3. Tab Status Filter
    if (activeStatusFilter !== 'All' && e.status !== activeStatusFilter) {
      return false;
    }

    return true;
  });

  // Extract the first upcoming event to display as the spotlight featured item; fallback to first ongoing, then first past item
  const upcomingEvents = enrichedEvents.filter(e => e.status === 'Upcoming');
  const ongoingEvents = enrichedEvents.filter(e => e.status === 'Ongoing');
  const featuredEvent = upcomingEvents.length > 0 
    ? upcomingEvents[0] 
    : (ongoingEvents.length > 0 ? ongoingEvents[0] : (enrichedEvents.length > 0 ? enrichedEvents[0] : null));

  const openAddModal = () => {
    setEditTarget(null);
    setFormData({
      title: '',
      description: '',
      location: '',
      date: new Date().toISOString().split('T')[0],
      image: ''
    });
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (evt: EventItem) => {
    setEditTarget(evt);
    setFormData({
      title: evt.title,
      description: evt.description,
      location: evt.location,
      date: evt.date,
      image: evt.image
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleSaveEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.description.trim() || !formData.location.trim() || !formData.date) {
      setFormError('All fields marked asterisk are mandatory.');
      return;
    }

    try {
      const isEdit = !!editTarget;
      const url = isEdit ? `/api/events/${editTarget.id}` : '/api/events';
      const method = isEdit ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminToken}`
        },
        body: JSON.stringify(formData)
      });

      if (!response.ok) {
        throw new Error('Save failure transaction blocked by pipeline gate');
      }

      await loadEventsFromApi();
      setModalOpen(false);
    } catch (err: any) {
      setFormError(err.message || 'Error occurred while saving event.');
    }
  };

  const handleDeleteEvent = async (id: string) => {
    if (!window.confirm('Delete this systems symposium from historical archives?')) return;

    try {
      const response = await fetch(`/api/events/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${adminToken}`
        }
      });

      if (response.ok) {
        loadEventsFromApi();
      }
    } catch (err) {
      alert('Event purge halted.');
    }
  };

  const filterTabs = [
    { label: 'All Archive', value: 'All' },
    { label: 'Seminars', value: 'Seminar' },
    { label: 'Workshops', value: 'Workshop' },
    { label: 'Conferences', value: 'Conference' },
    { label: 'Exhibitions', value: 'Exhibition' },
    { label: 'Summits', value: 'Summit' },
  ];

  return (
    <div className="space-y-20 pb-20">
      
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 text-white pt-24 pb-20 md:py-28 border-b border-slate-900">
        {/* Geometric thin mesh pattern background */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#0284c70a_1px,transparent_1px),linear-gradient(to_bottom,#0284c70a_1px,transparent_1px)] bg-[size:4rem_4rem]"></div>
        <div className="absolute top-1/4 -left-32 w-96 h-96 bg-sky-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="max-w-3xl mx-auto text-center space-y-6">
            
            {/* Elegant Badge */}
            <div className="inline-flex items-center space-x-2 bg-sky-500/10 border border-sky-500/20 px-3.5 py-1.5 rounded-full text-xs text-sky-400 font-mono tracking-wide uppercase">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Event Archive</span>
            </div>

            <h1 className="font-display font-bold text-4xl sm:text-5xl lg:text-6xl tracking-tight leading-tight">
              Events
            </h1>

            <p className="text-base sm:text-lg text-slate-350 max-w-2xl mx-auto font-sans leading-relaxed">
              Explore our previous events, workshops, seminars, and technology sessions that showcase AI-Solutions' commitment to innovation and business excellence.
            </p>

            <div className="flex flex-wrap justify-center gap-4 pt-2">
              <button
                onClick={() => {
                  const el = document.getElementById('cta-interest-section');
                  el?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="px-6 py-3.5 bg-sky-600 hover:bg-sky-500 text-white rounded-xl font-medium text-sm flex items-center space-x-2 transition shadow-lg shadow-sky-600/25 transform hover:-translate-y-0.5 cursor-pointer"
              >
                <span>Register Interest Now</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              {/* Admin add event disabled on public view */}
            </div>

          </div>
        </div>
      </section>

      {/* 2. Featured Spotlight Section */}
      {featuredEvent && (() => {
        const featEnrich = getEventEnrichment(featuredEvent);
        const isUpcoming = featEnrich.status === 'Upcoming';
        const isOngoing = featEnrich.status === 'Ongoing';
        
        return (
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" id="featured-events-block">
            <div className="text-center md:text-left mb-6 font-sans">
              <div className="text-xs text-sky-400 font-mono tracking-wider uppercase font-semibold">
                Event Highlight
              </div>
              <h2 className="font-display font-bold text-3xl text-slate-900 tracking-tight mt-1.5 animate-fade-in">
                {isUpcoming ? 'Featured Upcoming Event' : isOngoing ? 'Featured Live Event' : 'Featured Event Archive'}
              </h2>
            </div>

            <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-xs grid grid-cols-1 lg:grid-cols-12 gap-0 hover:shadow-sm transition-shadow">
              <div className="lg:col-span-6 relative h-72 lg:h-auto min-h-[340px]">
                <img
                  src={featuredEvent.image}
                  alt={featuredEvent.title}
                  className="absolute inset-0 w-full h-full object-cover"
                />
                <div className="absolute top-4 left-4">
                  <span className={`backdrop-blur-xs text-[10px] font-mono font-bold uppercase tracking-widest px-3.5 py-1.5 rounded-xl shadow-lg border ${
                    isUpcoming 
                      ? 'bg-emerald-950/90 text-emerald-400 border-emerald-800' 
                      : isOngoing 
                        ? 'bg-amber-950/90 text-amber-400 border-amber-800' 
                        : 'bg-slate-950/90 text-sky-450 border-slate-800'
                  }`}>
                    SPOTLIGHT &bull; {featEnrich.status}
                  </span>
                </div>
              </div>

              <div className="lg:col-span-6 p-8 sm:p-10 flex flex-col justify-between space-y-6 text-left bg-gradient-to-br from-white via-slate-50/10 to-indigo-50/15">
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="text-[10px] font-mono uppercase bg-indigo-50 text-indigo-700 px-3 py-1 rounded-lg font-bold border border-indigo-100/50">
                      {featEnrich.category}
                    </span>
                    <span className="text-xs text-slate-400 font-mono flex items-center space-x-1.5">
                      <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>{featuredEvent.date}</span>
                    </span>
                  </div>

                  <h3 className="font-display font-bold text-2xl sm:text-3xl text-slate-900 tracking-tight leading-tight">
                    {featuredEvent.title}
                  </h3>

                  <p className="text-sm text-slate-500 leading-relaxed font-sans font-normal">
                    {featuredEvent.description}
                  </p>

                  <div className="grid grid-cols-2 gap-4 text-xs font-mono p-4 bg-slate-150/70 rounded-2xl border border-slate-200/50 max-w-md">
                    <div className="space-y-1">
                      <span className="text-slate-450 uppercase text-[9px] font-bold tracking-wider">Event Location</span>
                      <div className="text-slate-705 font-semibold flex items-center space-x-1 truncate">
                        <MapPin className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                        <span>{featuredEvent.location}</span>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <span className="text-slate-450 uppercase text-[9px] font-bold tracking-wider">Event Status</span>
                      <p className="text-slate-705 font-semibold flex items-center space-x-1">
                        <span className={`h-2 w-2 rounded-full mr-1 ${
                          isUpcoming ? 'bg-emerald-500 animate-pulse' : isOngoing ? 'bg-amber-500 animate-ping' : 'bg-slate-400'
                        }`}></span>
                        <span>{isUpcoming ? 'Registration Open' : isOngoing ? 'Ongoing Today' : 'Event Completed'}</span>
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <button
                    onClick={() => setActiveDetails(featuredEvent)}
                    className="px-5 py-3 bg-slate-900 hover:bg-slate-800 text-white font-medium text-xs rounded-xl shadow-xs transition transform hover:-translate-y-0.5 cursor-pointer"
                  >
                    View Details
                  </button>
                  {isUpcoming ? (
                    <button
                      onClick={() => setRegisteringEvent(featuredEvent)}
                      disabled={registeredEventIds.includes(featuredEvent.id)}
                      className={`px-5 py-3 font-medium text-xs rounded-xl border transition cursor-pointer transform hover:-translate-y-0.5 shadow-sm hover:shadow ${
                        registeredEventIds.includes(featuredEvent.id)
                          ? 'bg-emerald-50 text-emerald-600 border-emerald-200 cursor-default hover:translate-y-0 shadow-none'
                          : 'bg-sky-600 hover:bg-sky-550 border-sky-600 text-white hover:text-white'
                      }`}
                    >
                      {registeredEventIds.includes(featuredEvent.id) ? '✓ Registered' : 'Register Now'}
                    </button>
                  ) : (
                    <button
                      disabled
                      className="px-5 py-3 bg-slate-100 text-slate-400 border border-slate-200 rounded-xl font-medium text-xs cursor-not-allowed"
                      title="Registration is only available for upcoming events."
                    >
                      Registration Closed
                    </button>
                  )}
                </div>
              </div>
            </div>
          </section>
        );
      })()}

      {/* 3. Event Browser Grid with Filters */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16" id="browser-events">
        
        {/* Header Block */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-slate-200">
          <div>
            <div className="text-xs text-sky-600 font-mono tracking-wider uppercase font-semibold">
              Corporate Event Archive
            </div>
            <h2 className="font-display font-bold text-3xl text-slate-900 tracking-tight mt-1">
              Event Archive Directory
            </h2>
          </div>

          {/* Admin action button disabled on public view */}
        </div>

        {/* Status Filters Toolbar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mt-6 p-1.5 bg-slate-100 rounded-2xl border border-slate-200">
          <div className="flex flex-wrap gap-1 select-none">
            {[
              { label: 'All Events', value: 'All', count: enrichedEvents.length, icon: '📅' },
              { label: 'Upcoming Events', value: 'Upcoming', count: enrichedEvents.filter(e => e.status === 'Upcoming').length, icon: '🚀' },
              { label: 'Ongoing Today', value: 'Ongoing', count: enrichedEvents.filter(e => e.status === 'Ongoing').length, icon: '⚡' },
              { label: 'Past Events', value: 'Past', count: enrichedEvents.filter(e => e.status === 'Past').length, icon: '📂' },
            ].map((tab) => {
              const isActive = activeStatusFilter === tab.value;
              return (
                <button
                  key={tab.value}
                  onClick={() => setActiveStatusFilter(tab.value as any)}
                  className={`px-4 py-2.5 rounded-xl text-xs font-semibold font-sans transition cursor-pointer flex items-center space-x-2 whitespace-nowrap ${
                    isActive
                      ? 'bg-white text-slate-900 shadow-xs border border-slate-200/40'
                      : 'text-slate-500 hover:text-slate-900 bg-transparent'
                  }`}
                >
                  <span className="text-sm">{tab.icon}</span>
                  <span className="font-bold">{tab.label}</span>
                  <span className={`text-[10px] rounded-md px-1.5 py-0.5 font-mono font-bold ${isActive ? 'bg-slate-100 text-slate-700' : 'bg-slate-200/50 text-slate-500'}`}>
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Filters Toolbar */}
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 mt-4">
          {/* Tabs Filter */}
          <div className="flex flex-wrap gap-2 overflow-x-auto pb-1 select-none">
            {filterTabs.map((tab) => {
              const count = enrichedEvents.filter(e => {
                // filter count should respects current active status filter too
                const matchStatus = activeStatusFilter === 'All' || e.status === activeStatusFilter;
                const matchCategory = tab.value === 'All' || e.category === tab.value;
                return matchStatus && matchCategory;
              }).length;

              const isActive = activeCategoryFilter === tab.value;
              return (
                <button
                  key={tab.value}
                  onClick={() => setActiveCategoryFilter(tab.value as any)}
                  className={`px-3.5 py-2.5 rounded-xl text-xs font-semibold font-mono uppercase tracking-wider border transition cursor-pointer flex items-center space-x-2 whitespace-nowrap ${
                    isActive
                      ? 'bg-slate-950 border-slate-950 text-white shadow-xs'
                      : 'bg-white border-slate-200 text-slate-500 hover:text-slate-900 hover:border-slate-350'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span className={`text-[10px] rounded-md px-1.5 py-0.5 font-bold ${isActive ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-400'}`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search Box */}
          <div className="relative min-w-[305px]">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter by keyword, city, lab..."
              className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 transition shadow-xs"
            />
          </div>
        </div>

        {/* Cards Grid */}
        <div className="mt-8">
          {loading ? (
            <div className="flex justify-center py-24">
              <Loader2 className="w-10 h-10 animate-spin text-sky-600" />
            </div>
          ) : filteredEvents.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredEvents.map((e) => {
                const { status, category } = getEventEnrichment(e);
                const isUpcoming = status === 'Upcoming';
                return (
                  <div
                    key={e.id}
                    className="bg-white border border-slate-200 rounded-2xl overflow-hidden hover:shadow-md hover:-translate-y-1 transition duration-300 flex flex-col justify-between h-full group"
                  >
                    <div>
                      {/* Image Block */}
                      <div className="relative h-48 overflow-hidden border-b border-slate-100">
                        <img
                          src={e.image}
                          alt={e.title}
                          className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-500"
                        />
                        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                          <span className={`text-[9px] font-mono font-bold uppercase tracking-wider px-2 py-1 rounded-lg shadow-sm border ${
                            status === 'Upcoming' 
                              ? 'bg-emerald-500 text-white border-emerald-400/20' 
                              : status === 'Ongoing'
                                ? 'bg-amber-500 text-white border-amber-400/20 animate-pulse'
                                : 'bg-slate-500 text-white border-slate-400/20'
                          }`}>
                            {status === 'Ongoing' ? '⚡ Live Now' : status === 'Upcoming' ? '🚀 Upcoming' : '📂 Past Event'}
                          </span>
                          <span className="bg-slate-950/80 backdrop-blur-xs text-sky-300 border border-slate-900 text-[9px] font-mono font-bold uppercase tracking-wider px-2 py-1 rounded-lg shadow-sm">
                            {category}
                          </span>
                        </div>
                      </div>

                      {/* Content block */}
                      <div className="p-6 space-y-4 text-left">
                        <div className="flex items-center space-x-1.5 text-slate-400 text-[10px] font-mono">
                          <Calendar className="w-3.5 h-3.5 text-slate-400 mr-0.5 shrink-0" />
                          <span>{e.date}</span>
                          <span className="mx-1 text-slate-300">&bull;</span>
                          <MapPin className="w-3.5 h-3.5 text-slate-400 mr-0.5 shrink-0" />
                          <span className="truncate max-w-[130px]" title={e.location}>{e.location}</span>
                        </div>

                        <h3 className="font-display font-semibold text-slate-900 text-base leading-tight group-hover:text-indigo-600 transition truncate" title={e.title}>
                          {e.title}
                        </h3>

                        <p className="text-xs text-slate-500 leading-relaxed line-clamp-3">
                          {e.description}
                        </p>
                      </div>
                    </div>

                    {/* Action Block */}
                    <div className="p-6 border-t border-slate-100 bg-slate-50/20 flex items-center justify-between">
                      <button
                        onClick={() => setActiveDetails(e)}
                        className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 hover:text-slate-900 border border-slate-200 font-semibold text-slate-600 text-[10px] uppercase font-mono tracking-wider transition rounded-lg"
                      >
                        View Details
                      </button>

                      <div className="flex items-center space-x-2">
                        {status === 'Upcoming' ? (
                          registeredEventIds.includes(e.id) ? (
                            <span className="text-[10px] font-mono font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded border border-emerald-200/50 flex items-center space-x-1">
                              <span>✓ Registered</span>
                            </span>
                          ) : (
                            <button
                              onClick={() => setRegisteringEvent(e)}
                              className="text-[10px] font-mono font-bold text-sky-600 hover:text-sky-700 hover:underline flex items-center space-x-1"
                            >
                              <span>Register</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          )
                        ) : (
                          <span className="text-[9px] font-mono font-bold text-slate-400 bg-slate-100 px-2.5 py-1 rounded border border-slate-200/50">
                            {status === 'Ongoing' ? 'Live Event' : 'Closed'}
                          </span>
                        )}
                      </div>
                    </div>

                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-20 bg-slate-100/50 rounded-2xl border border-dashed border-slate-300 text-slate-500 max-w-sm mx-auto">
              <HelpCircle className="w-10 h-10 mx-auto text-slate-300 mb-2" />
              <span className="text-xs font-mono">No matching historic event records found in database.</span>
            </div>
          )}
        </div>

      </section>

      {/* 4. Event Snapshots Gallery Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-20" id="events-gallery">
        <div className="text-center md:text-left mb-8">
          <div className="text-xs text-sky-650 font-mono tracking-wider uppercase font-semibold">
            Event Highlights
          </div>
          <h2 className="font-display font-bold text-3xl text-slate-900 tracking-tight mt-1.5">
            Event Gallery Snapshots
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-xl">
            A visual overview capturing our regional seminars, interactive client sessions, and local corporate workshops.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              title: "Sunderland Seminar Hall",
              location: "Sunderland Technology Park",
              img: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&q=80&w=800",
              desc: "Welcoming corporate delegates to our flagship automation presentation."
            },
            {
              title: "Technology Discussion Panel",
              location: "Sunderland Business Hub",
              img: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&q=80&w=800",
              desc: "Our leading panel discussing standards in corporate customer databases."
            },
            {
              title: "Interactive Client Workshop",
              location: "Sunderland Digital Innovation Centre",
              img: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=800",
              desc: "Corporate leaders gaining direct experience in automated admin workflows."
            },
            {
              title: "Enterprise Systems Showcase",
              location: "AI-Solutions Innovation Centre, Sunderland",
              img: "https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&q=80&w=800",
              desc: "Presenting custom responsive layouts and secure team portals."
            }
          ].map((item, idx) => (
            <div key={idx} className="group relative rounded-2xl overflow-hidden shadow-xs border border-slate-200 aspect-1.3 bg-slate-950">
              <img
                src={item.img}
                alt={item.title}
                className="w-full h-full object-cover group-hover:scale-105 group-hover:opacity-30 transition-all duration-300 pointer-events-none"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950 via-slate-950/70 to-transparent p-5 text-left flex flex-col justify-end min-h-[140px] transform translate-y-1.5 group-hover:translate-y-0 transition-all duration-350">
                <span className="text-[9px] font-mono tracking-widest text-sky-400 uppercase font-bold">
                  {item.location}
                </span>
                <h4 className="font-display font-bold text-white text-sm tracking-tight leading-snug mt-1 text-slate-100">
                  {item.title}
                </h4>
                <p className="text-[11px] text-slate-350 leading-relaxed font-sans mt-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  {item.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Historical Milestones Timeline */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 mt-20" id="events-timeline">
        <div className="text-center mb-10">
          <div className="text-xs text-sky-600 font-mono tracking-wider uppercase font-semibold">
            Historical Milestones
          </div>
          <h2 className="font-display font-bold text-3xl text-slate-900 tracking-tight mt-1">
            Our Corporate Growth Timeline
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-lg mx-auto">
            Key historical highlights documenting our continuous expansion and software innovation accomplishments.
          </p>
        </div>

        <div className="relative border-l border-slate-250 ml-4 md:ml-32 text-left space-y-12">
          {[
            {
              period: "SEP 2024",
              title: "Founding & Early Planning",
              subtitle: "Sunderland Innovation Lab",
              desc: "Formulating early business goals and drafting foundational specifications for automation portals."
            },
            {
              period: "AUG 2025",
              title: "First Live Business Workshop",
              subtitle: "Corporate Seminar Wing",
              desc: "Successfully hosting UK business managers to demonstrate early database automation tools."
            },
            {
              period: "DEC 2025",
              title: "Launch of UK Solutions Center",
              subtitle: "Vanguard HQ Sunderland",
              desc: "Establishing a physical showroom for secure centralized customer portal software."
            },
            {
              period: "JUN 2026",
              title: "Unified Business Suite Release",
              subtitle: "UK Central Enterprise Office",
              desc: "Consolidating planning portals, secure client lookup accounts, and rapid automated reports."
            }
          ].map((item, idx) => (
            <div key={idx} className="relative group pl-8 md:pl-12">
              {/* Dot decoration */}
              <div className="absolute -left-1.5 top-1.5 w-3.5 h-3.5 rounded-full bg-indigo-500 border-2 border-white group-hover:bg-sky-500 group-hover:scale-110 transition-all duration-300"></div>

              {/* Wide screen absolute dates */}
              <div className="hidden md:block absolute -left-32 top-1 w-24 text-right pr-4 font-mono text-xs font-bold text-slate-400">
                {item.period}
              </div>

              <div className="space-y-1 max-w-xl">
                <div className="md:hidden font-mono text-xs font-bold text-indigo-600 mb-1">
                  {item.period}
                </div>
                <h4 className="font-display font-semibold text-base text-slate-800 tracking-tight leading-tight">
                  {item.title}
                </h4>
                <span className="text-[10px] font-mono text-slate-400 block">
                  {item.subtitle}
                </span>
                <p className="text-xs text-slate-500 font-sans leading-relaxed mt-1.5">
                  {item.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>



      {/* Details POPUP reader modal */}
      {activeDetails && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200 my-8">
            
            <div className="px-6 py-4.5 bg-slate-950 text-white border-b border-slate-900 flex items-center justify-between">
              <h3 className="font-display font-semibold text-sm">
                Archived Event Profile
              </h3>
              <button
                onClick={() => setActiveDetails(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6 text-left max-h-[70vh] overflow-y-auto">
              {/* Large Banner Image */}
              <div className="relative h-60 sm:h-64 w-full overflow-hidden rounded-2xl shadow-xs border border-slate-100">
                <img
                  src={activeDetails.image}
                  alt={activeDetails.title}
                  className="absolute inset-0 w-full h-full object-cover"
                />
                <div className="absolute top-4 left-4 flex gap-2">
                  <span className="bg-indigo-600/90 text-white text-[10px] font-mono font-bold uppercase tracking-widest px-3 py-1 rounded-lg backdrop-blur-xs shadow-md">
                    {getEventEnrichment(activeDetails).category}
                  </span>
                  <span className="bg-slate-950/90 text-sky-400 text-[10px] font-mono font-bold uppercase tracking-widest px-3 py-1 rounded-lg backdrop-blur-xs shadow-md">
                    {getEventEnrichment(activeDetails).status}
                  </span>
                </div>
              </div>

              {/* Title and Metadata */}
              <div className="space-y-3">
                <h2 className="font-display font-bold text-2xl sm:text-3xl text-slate-900 tracking-tight leading-snug">
                  {activeDetails.title}
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono p-3.5 bg-slate-50 rounded-xl border border-slate-150">
                  <div className="space-y-1">
                    <span className="text-slate-400 uppercase text-[9px] font-bold tracking-wider">
                      {getEventEnrichment(activeDetails).status === 'Upcoming' ? 'Upcoming Event Date' : getEventEnrichment(activeDetails).status === 'Ongoing' ? 'Live Today' : 'Event Completed Date'}
                    </span>
                    <p className="text-slate-700 flex items-center space-x-1.5 font-semibold font-sans">
                      <Calendar className="w-3.5 h-3.5 text-sky-500 shrink-0" />
                      <span>{activeDetails.date}</span>
                    </p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-slate-400 uppercase text-[9px] font-bold tracking-wider">Hosting Location</span>
                    <p className="text-slate-700 flex items-center space-x-1.5 font-semibold truncate font-sans" title={activeDetails.location}>
                      <MapPin className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                      <span>{activeDetails.location}</span>
                    </p>
                  </div>
                </div>
              </div>

              {/* Event Overview Section */}
              <div className="space-y-2">
                <h4 className="text-xs font-mono font-bold uppercase tracking-widest text-indigo-600 border-b border-indigo-55 pb-1">
                  Event Overview
                </h4>
                <p className="text-sm text-slate-600 leading-relaxed font-sans font-normal">
                  {activeDetails.overview || activeDetails.description}
                </p>
              </div>

              {/* Key Highlights Section */}
              {activeDetails.highlights && activeDetails.highlights.length > 0 && (
                <div className="space-y-3">
                  <h4 className="text-xs font-mono font-bold uppercase tracking-widest text-indigo-600 border-b border-indigo-55 pb-1">
                    Key Highlights & Outcomes
                  </h4>
                  <ul className="space-y-2">
                    {activeDetails.highlights.map((highlight, idx) => (
                      <li key={idx} className="flex items-start text-xs text-slate-600 font-sans space-x-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                        <span>{highlight}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Photo Gallery Section */}
              {activeDetails.gallery && activeDetails.gallery.length > 0 && (
                <div className="space-y-3">
                  <h4 className="text-xs font-mono font-bold uppercase tracking-widest text-indigo-600 border-b border-indigo-55 pb-1">
                    Event Photo Gallery
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {activeDetails.gallery.map((img, idx) => (
                      <div key={idx} className="h-36 rounded-xl overflow-hidden shadow-xs border border-slate-100 relative group">
                        <img
                          src={img}
                          alt={`Gallery image ${idx + 1}`}
                          className="w-full h-full object-cover transition duration-300 group-hover:scale-103"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer with "Back to Events" Action Trigger */}
            <div className="px-6 py-4.5 border-t border-slate-100 bg-slate-50 flex justify-between items-center">
              <span className="text-[10px] text-slate-400 font-mono uppercase tracking-wider font-semibold">
                Official Event Profile &bull; {getEventEnrichment(activeDetails).status}
              </span>
              <div className="flex items-center space-x-3">
                {getEventEnrichment(activeDetails).status === 'Upcoming' && (
                  <button
                    onClick={() => {
                      setRegisteringEvent(activeDetails);
                      setActiveDetails(null);
                    }}
                    disabled={registeredEventIds.includes(activeDetails.id)}
                    className={`px-4 py-2.5 text-xs font-bold rounded-xl shadow-xs transition transform hover:-translate-y-0.5 cursor-pointer ${
                      registeredEventIds.includes(activeDetails.id)
                        ? 'bg-emerald-500 text-white cursor-default'
                        : 'bg-sky-600 hover:bg-sky-550 text-white'
                    }`}
                  >
                    {registeredEventIds.includes(activeDetails.id) ? '✓ Registered' : 'Register Now'}
                  </button>
                )}
                <button
                  onClick={() => setActiveDetails(null)}
                  className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-xs transition transform hover:-translate-y-0.5 cursor-pointer flex items-center space-x-2"
                >
                  <span>Back to Events</span>
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* Admin Add / Edit CRUD modal structure */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-lg w-full shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            
            <div className="px-6 py-4.5 bg-slate-950 text-white border-b border-slate-900 flex items-center justify-between">
              <h3 className="font-display font-semibold text-sm">
                {editTarget ? 'Edit Systems Catalog Entry' : 'Add New Systems Event'}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEvent} className="p-6 space-y-4 text-left">
              {formError && (
                <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl text-rose-500 text-xs font-semibold">
                  {formError}
                </div>
              )}

              <div>
                <label className="block text-[10px] font-mono text-slate-500 uppercase tracking-wider mb-1 font-bold">
                  Event Title *
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. Edge Hardware Quantization Symposium"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-mono text-slate-500 uppercase tracking-wider mb-1 font-bold">
                    Arena Location *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    placeholder="e.g. Cambridge Systems Lab 42"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono text-slate-500 uppercase tracking-wider mb-1 font-bold">
                    Scheduled Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-indigo-500 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-mono text-slate-500 uppercase tracking-wider mb-1 font-bold">
                  Cover Image URL
                </label>
                <input
                  type="url"
                  value={formData.image}
                  onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                  placeholder="https://images.unsplash.com/photo-example"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-indigo-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono text-slate-500 uppercase tracking-wider mb-1 font-bold">
                  Exhibition Scope Description *
                </label>
                <textarea
                  required
                  rows={4}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Summarize the core technical milestones, topics, and demonstrations..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-indigo-500 font-sans"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4.5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold text-xs rounded-xl cursor-pointer"
                >
                  Discard Changes
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-xl cursor-pointer"
                >
                  Save Entry
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* 7. Event Registration Modal (For Upcoming Events only) */}
      {registeringEvent && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-md w-full shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            
            <div className="px-6 py-4.5 bg-slate-950 text-white border-b border-slate-900 flex items-center justify-between">
              <h3 className="font-display font-semibold text-sm">
                Event Registration
              </h3>
              <button
                onClick={() => setRegisteringEvent(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {regSuccess ? (
              <div className="p-8 text-center space-y-4 font-sans">
                <div className="w-16 h-16 bg-emerald-50 text-emerald-500 rounded-full flex items-center justify-center mx-auto border border-emerald-100 shadow-xs">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="font-display font-bold text-slate-900 text-xl leading-snug">
                  Registration Confirmed!
                </h3>
                <p className="text-xs text-slate-500 max-w-xs mx-auto leading-relaxed">
                  You have successfully registered for <strong>{registeringEvent.title}</strong>. A confirmation code and schedule itinerary will be delivered to your inbox shortly.
                </p>
                <div className="p-3 bg-slate-50 border border-slate-150 rounded-xl font-mono text-[10px] text-slate-600 max-w-xs mx-auto">
                  Ticket Reference: #{regSuccessRef || 'PENDING'}
                </div>
              </div>
            ) : (
              <form onSubmit={handleRegisterEvent} className="p-6 space-y-4 text-left font-sans">
                <div>
                  <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400">Registering For:</h4>
                  <p className="text-sm font-bold text-slate-800 leading-tight mt-1">{registeringEvent.title}</p>
                  <p className="text-[10px] font-mono text-indigo-600 mt-1 flex items-center space-x-1">
                    <Calendar className="w-3 h-3" />
                    <span>{registeringEvent.date}</span>
                    <span className="mx-1">&bull;</span>
                    <MapPin className="w-3 h-3" />
                    <span>{registeringEvent.location}</span>
                  </p>
                </div>

                <div className="border-t border-slate-100 pt-3 space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-mono text-slate-500 uppercase tracking-wider mb-1 font-bold">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={regName}
                        onChange={(e) => setRegName(e.target.value)}
                        placeholder="Full Name"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 transition"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-mono text-slate-500 uppercase tracking-wider mb-1 font-bold">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        value={regEmail}
                        onChange={(e) => setRegEmail(e.target.value)}
                        placeholder="Email Address"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 transition"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-mono text-slate-500 uppercase tracking-wider mb-1 font-bold">
                        Company Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={regCompany}
                        onChange={(e) => setRegCompany(e.target.value)}
                        placeholder="Enterprise Name"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 transition"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-mono text-slate-500 uppercase tracking-wider mb-1 font-bold">
                        Job Title *
                      </label>
                      <input
                        type="text"
                        required
                        value={regJobTitle}
                        onChange={(e) => setRegJobTitle(e.target.value)}
                        placeholder="Job Title"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 transition"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-mono text-slate-500 uppercase tracking-wider mb-1 font-bold">
                        Participants *
                      </label>
                      <input
                        type="number"
                        required
                        min={1}
                        max={20}
                        value={regParticipants}
                        onChange={(e) => setRegParticipants(Number(e.target.value) || 1)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 transition font-mono"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-mono text-slate-500 uppercase tracking-wider mb-1 font-bold">
                        Phone Number *
                      </label>
                      <input
                        type="tel"
                        required
                        value={regPhone}
                        onChange={(e) => setRegPhone(e.target.value)}
                        placeholder="e.g. +1-555-0199"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 transition font-mono"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex justify-end space-x-2 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setRegisteringEvent(null)}
                    className="px-4.5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold text-xs rounded-xl cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-sky-600 hover:bg-sky-550 text-white font-semibold text-xs rounded-xl cursor-pointer shadow-sm hover:shadow-md transition"
                  >
                    Confirm Registration
                  </button>
                </div>
              </form>
            )}

          </div>
        </div>
      )}

    </div>
  );
}
