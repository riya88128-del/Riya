import React, { useState, useEffect } from 'react';
import { Search, Plus, Edit2, Trash2, Filter, X, Eye, FileText, Calendar, User, HelpCircle, Loader2, ChevronLeft, ChevronRight } from 'lucide-react';
import { Blog } from '../types';

interface BlogViewProps {
  adminToken: string | null;
}

export default function BlogView({ adminToken }: BlogViewProps) {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(false);
  
  // Search and filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  
  // Details reader popup
  const [activeReader, setActiveReader] = useState<Blog | null>(null);

  // CRUD states
  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Blog | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    author: '',
    category: 'Artificial Intelligence',
    content: '',
    image: '',
    date: ''
  });
  const [formError, setFormError] = useState('');

  // Categories list
  const categories = ['All', 'Artificial Intelligence', 'Business', 'Technology', 'Software Development', 'Data Analytics', 'Innovation'];

  // Load blogs from API
  const loadBlogsFromApi = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/blogs');
      if (response.ok) {
        const data = await response.json();
        setBlogs(data);
      }
    } catch (err) {
      console.error('Error fetching blogs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBlogsFromApi();
  }, []);

  // Filter and Search logic
  const filteredBlogs = blogs.filter((blog) => {
    const matchesSearch =
      blog.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      blog.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      blog.author.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory =
      selectedCategory === 'All' || blog.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  // Featured blog (usually the first one in the list)
  const featuredBlog = blogs.length > 0 ? blogs[0] : null;

  // Handle open add modal
  const openAddModal = () => {
    setEditTarget(null);
    setFormData({
      title: '',
      author: '',
      category: 'Artificial Intelligence',
      content: '',
      image: '',
      date: new Date().toISOString().split('T')[0]
    });
    setFormError('');
    setModalOpen(true);
  };

  // Handle open edit modal
  const openEditModal = (blog: Blog) => {
    setEditTarget(blog);
    setFormData({
      title: blog.title,
      author: blog.author,
      category: blog.category,
      content: blog.content,
      image: blog.image,
      date: blog.date
    });
    setFormError('');
    setModalOpen(true);
  };

  // Submit CRUD Save
  const handleSaveBlog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.content.trim() || !formData.author.trim()) {
      setFormError('Title, Content, and Author are mandatory fields.');
      return;
    }

    try {
      const isEdit = !!editTarget;
      const url = isEdit ? `/api/blogs/${editTarget.id}` : '/api/blogs';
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
        throw new Error('Signal failure responding to save transaction');
      }

      await loadBlogsFromApi();
      setModalOpen(false);
    } catch (err: any) {
      setFormError(err.message || 'Error occurred while saving blog.');
    }
  };

  // Handle delete
  const handleDeleteBlog = async (id: string) => {
    if (!window.confirm('Are you absolutely sure you want to delete this research article?')) return;

    try {
      const response = await fetch(`/api/blogs/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${adminToken}`
        }
      });

      if (response.ok) {
        loadBlogsFromApi();
      }
    } catch (err) {
      alert('Failed to drop blog item.');
    }
  };

  return (
    <div className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-left font-sans space-y-12">
      
      {/* Blog Hero Headline */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-slate-200">
        <div>
          <div className="text-xs text-sky-600 font-mono tracking-wider uppercase font-semibold">
            Our Updates
          </div>
          <h1 className="font-display font-bold text-3xl sm:text-4xl text-slate-900 tracking-tight mt-1">
            Our Blog
          </h1>
          <p className="text-sm text-slate-655 mt-1.5 max-w-2xl font-sans">
            Read the latest news, technology updates, and insights from AI-Solutions to learn how artificial intelligence is helping businesses improve productivity and innovation.
          </p>
        </div>

        {/* Admin CRUD Call to action disabled on public page */}
      </section>

      {/* Featured Article Section */}
      {featuredBlog && !searchQuery && selectedCategory === 'All' && (
        <section className="bg-slate-950 text-white rounded-3xl overflow-hidden border border-slate-800 shadow-2xl" id="featured-article-hero">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-7 aspect-video lg:aspect-auto">
              <img
                src={featuredBlog.image}
                alt={featuredBlog.title}
                className="w-full h-full object-cover hover:scale-102 transition-transform duration-300"
              />
            </div>
            <div className="lg:col-span-5 p-6 sm:p-10 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="flex items-center space-x-3 text-xs font-mono">
                  <span className="bg-sky-600 text-white px-3 py-1 rounded-full uppercase tracking-wider font-bold">
                    Featured Insight
                  </span>
                  <span className="text-slate-400">{featuredBlog.date}</span>
                </div>
                <h2 className="font-display font-bold text-xl sm:text-2xl tracking-tight hover:text-sky-300 cursor-pointer" onClick={() => setActiveReader(featuredBlog)}>
                  {featuredBlog.title}
                </h2>
                <p className="text-xs text-slate-300 leading-relaxed line-clamp-4">
                  {featuredBlog.content}
                </p>
              </div>

              <div className="pt-6 border-t border-slate-900 flex items-center justify-between text-xs text-slate-400 font-mono">
                <span>By {featuredBlog.author}</span>
                <button
                  onClick={() => setActiveReader(featuredBlog)}
                  className="px-4 py-2 bg-slate-900 border border-slate-800 hover:border-slate-700 text-white text-[11px] font-semibold rounded-lg transition"
                >
                  Read Article &gt;
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Filters & Search Toolbar */}
      <section className="bg-white border border-slate-200/80 p-5 rounded-2xl shadow-xs grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
        
        {/* Search */}
        <div className="md:col-span-6 relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4.5 h-4.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search articles, authors, categories..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-sky-500 transition"
            id="blog-search-input"
          />
        </div>

        {/* Category Filters */}
        <div className="md:col-span-6 flex flex-wrap items-center gap-2 md:justify-end">
          <div className="flex items-center space-x-1 text-slate-500 text-xs mr-2 font-mono uppercase tracking-wider">
            <Filter className="w-3.5 h-3.5" />
            <span>Tag:</span>
          </div>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                selectedCategory === cat
                  ? 'bg-sky-600 text-white shadow shadow-sky-600/10'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

      </section>

      {/* Blogs cards Grid */}
      <section className="space-y-6">
        <h2 className="font-display font-semibold text-lg text-slate-900 tracking-tight">
          All Articles ({filteredBlogs.length})
        </h2>

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-sky-600" />
          </div>
        ) : filteredBlogs.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredBlogs.map((b) => (
              <article
                key={b.id}
                className="bg-white border border-slate-205 rounded-2xl shadow-xs hover:shadow-md transition flex flex-col justify-between h-full overflow-hidden"
              >
                <div>
                  <img
                    src={b.image}
                    alt={b.title}
                    className="w-full h-44 object-cover border-b border-slate-100"
                  />
                  <div className="p-5 space-y-3">
                    <div className="flex items-center justify-between text-[10px] font-mono">
                      <span className="uppercase text-sky-600 font-bold">{b.category}</span>
                      <span className="text-slate-400">{b.date}</span>
                    </div>
                    <h3 className="font-display font-bold text-base text-slate-800 leading-snug line-clamp-2 hover:text-sky-600 cursor-pointer" onClick={() => setActiveReader(b)}>
                      {b.title}
                    </h3>
                    <p className="text-xs text-slate-500 leading-relaxed line-clamp-3">
                      {b.content}
                    </p>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-3.5 border-t border-slate-50 bg-slate-50/20 flex items-center justify-between">
                  <div className="text-[11px] text-slate-400 font-mono">
                    By {b.author}
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => setActiveReader(b)}
                      className="px-3 py-1.5 bg-slate-200 hover:bg-slate-300 font-semibold rounded-lg text-[10px] uppercase font-mono tracking-wider transition text-slate-700 shrink-0"
                    >
                      Read More
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-slate-100/50 rounded-2xl border border-dashed border-slate-300 text-slate-500">
            <HelpCircle className="w-10 h-10 mx-auto text-slate-300 mb-2" />
            <span className="text-xs font-mono">No matching engineering logs found for current search filters.</span>
          </div>
        )}
      </section>

      {/* Article reading popup modal */}
      {activeReader && (
        <ArticleReaderModal
          activeReader={activeReader}
          blogs={blogs}
          filteredBlogs={filteredBlogs}
          setActiveReader={setActiveReader}
        />
      )}

      {/* CRUD Add/Edit modal dialog popup */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-205 rounded-3xl max-w-lg w-full shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            
            <div className="px-6 py-4.5 bg-slate-950 text-white border-b border-slate-900 flex items-center justify-between">
              <h3 className="font-display font-semibold text-sm">
                {editTarget ? 'Modify Research Article Draft' : 'Publish Core Innovation Report'}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveBlog} className="p-6 space-y-4 text-left">
              {formError && (
                <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl text-rose-500 text-xs font-medium">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-mono text-slate-500 uppercase tracking-wider mb-1">
                    Article Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="Engineering title..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-sky-500 font-sans"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono text-slate-500 uppercase tracking-wider mb-1">
                    Author Professional *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.author}
                    onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                    placeholder="e.g. Dr. Arthur Smith"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-sky-500 font-sans"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-mono text-slate-500 uppercase tracking-wider mb-1">
                    Domain Category
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-sky-500"
                  >
                    {categories.filter(c => c !== 'All').map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-mono text-slate-500 uppercase tracking-wider mb-1">
                    Publication Date
                  </label>
                  <input
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-sky-500 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-mono text-slate-500 uppercase tracking-wider mb-1">
                  Header Graphic URL (Optional)
                </label>
                <input
                  type="url"
                  value={formData.image}
                  onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                  placeholder="https://images.unsplash.com/your-custom-selection"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-sky-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono text-slate-500 uppercase tracking-wider mb-1">
                  Analytical Content / Findings Body *
                </label>
                <textarea
                  required
                  rows={4}
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  placeholder="Provide deep technological summary in full paragraph form..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-sky-500 font-sans"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 font-medium text-xs rounded-xl"
                >
                  Discard Draft
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-sky-600 hover:bg-sky-500 text-white font-medium text-xs rounded-xl"
                >
                  Save to Database Replica
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}

interface ArticleReaderModalProps {
  activeReader: Blog;
  blogs: Blog[];
  filteredBlogs: Blog[];
  setActiveReader: (blog: Blog | null) => void;
}

function ArticleReaderModal({
  activeReader,
  blogs,
  filteredBlogs,
  setActiveReader
}: ArticleReaderModalProps) {
  const activeIndex = filteredBlogs.findIndex(item => item.id === activeReader.id);
  const hasPrev = activeIndex > 0;
  const hasNext = activeIndex < filteredBlogs.length - 1;

  const handlePrevArticle = () => {
    if (hasPrev) setActiveReader(filteredBlogs[activeIndex - 1]);
  };

  const handleNextArticle = () => {
    if (hasNext) setActiveReader(filteredBlogs[activeIndex + 1]);
  };

  const readingTime = Math.max(1, Math.ceil(activeReader.content.split(/\s+/).filter(Boolean).length / 200));

  // Find 2 other related blogs (different id, same category if possible, otherwise any other)
  const related = blogs
    .filter(b => b.id !== activeReader.id)
    .sort((a, b) => (b.category === activeReader.category ? 1 : 0) - (a.category === activeReader.category ? 1 : 0))
    .slice(0, 2);

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-3">
      <div className="bg-white border border-slate-200 rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl flex flex-col justify-between">

        {/* Modal Heading Header */}
        <div className="px-6 py-4.5 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white/95 backdrop-blur z-20">
          <div className="flex items-center space-x-2.5">
            <FileText className="w-5 h-5 text-indigo-500" />
            <span className="font-mono text-xs text-indigo-600 font-bold uppercase tracking-wider bg-indigo-50 px-2 py-0.5 rounded-lg border border-indigo-100">
              {activeReader.category}
            </span>
            <span className="text-[10px] bg-slate-100 text-slate-500 font-mono px-2 py-0.5 rounded-md">
              {readingTime} min read
            </span>
          </div>
          <button
            onClick={() => setActiveReader(null)}
            className="p-1.5 rounded-lg text-slate-450 hover:text-slate-855 hover:bg-slate-50 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Main Content Pane */}
        <div className="p-6 space-y-6 text-left">
          <div className="relative group">
            <img
              src={activeReader.image}
              alt={activeReader.title}
              className="w-full h-56 object-cover rounded-xl shadow-inner"
            />

            {/* Slider controls embedded */}
            <div className="absolute inset-x-2 top-1/2 -translate-y-1/2 flex justify-between pointer-events-none">
              <button
                onClick={(e) => { e.stopPropagation(); handlePrevArticle(); }}
                disabled={!hasPrev}
                className={`p-2 rounded-full border shadow-sm transition pointer-events-auto cursor-pointer ${
                  hasPrev
                    ? 'bg-white/90 border-slate-200 text-slate-700 hover:bg-white'
                    : 'bg-white/30 border-white/5 text-slate-400 cursor-not-allowed opacity-50'
                }`}
                title="Previous Article"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); handleNextArticle(); }}
                disabled={!hasNext}
                className={`p-2 rounded-full border shadow-sm transition pointer-events-auto cursor-pointer ${
                  hasNext
                    ? 'bg-white/90 border-slate-200 text-slate-700 hover:bg-white'
                    : 'bg-white/30 border-white/5 text-slate-400 cursor-not-allowed opacity-50'
                }`}
                title="Next Article"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <h2 className="font-display font-bold text-xl sm:text-2xl text-slate-900 tracking-tight leading-snug">
              {activeReader.title}
            </h2>

            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 font-mono py-2 border-y border-slate-100">
              <span className="flex items-center space-x-1">
                <User className="w-3.5 h-3.5 text-slate-400" />
                <span>By {activeReader.author}</span>
              </span>
              <span className="flex items-center space-x-1">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                <span>{activeReader.date}</span>
              </span>
            </div>
          </div>

          {/* Article body */}
          <p className="text-xs sm:text-sm text-slate-650 leading-relaxed font-sans whitespace-pre-line pr-1">
            {activeReader.content}
          </p>

          {/* Related Articles Panel */}
          {related.length > 0 && (
            <div className="pt-5 border-t border-slate-100 space-y-3">
              <h4 className="font-display font-semibold text-xs text-slate-800 tracking-tight uppercase tracking-wider">
                Recommended Articles
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {related.map(rel => (
                  <div
                    key={rel.id}
                    onClick={() => { setActiveReader(rel); }}
                    className="p-3 bg-slate-50 hover:bg-slate-100/80 border border-slate-150 rounded-xl cursor-pointer transition text-left flex flex-col justify-between space-y-1.5"
                  >
                    <div className="text-[9px] font-mono font-bold text-sky-600 uppercase tracking-widest leading-none">
                      {rel.category}
                    </div>
                    <h5 className="font-display font-semibold text-xs text-slate-800 leading-snug line-clamp-2">
                      {rel.title}
                    </h5>
                    <span className="text-[10px] text-slate-400 font-mono">By {rel.author}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* Footer Panel with navigation indices */}
        <div className="px-6 py-4.5 border-t border-slate-100 bg-slate-50 flex items-center justify-between">
          <span className="text-[10px] text-slate-400 font-mono uppercase">
            Index {activeIndex + 1} of {filteredBlogs.length} articles
          </span>
          <button
            onClick={() => setActiveReader(null)}
            className="px-5 py-2.5 bg-slate-900 hover:bg-slate-804 text-white font-semibold text-xs rounded-xl transition cursor-pointer"
          >
            Close Article
          </button>
        </div>

      </div>
    </div>
  );
}
