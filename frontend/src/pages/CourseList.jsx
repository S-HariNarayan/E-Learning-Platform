import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FiSearch, FiFilter, FiX, FiLock, FiUnlock, FiGrid, FiStar, FiZap } from 'react-icons/fi';
import { courseAPI, adminAPI } from '../api/services';
import CourseCard from '../components/course/CourseCard';
import Spinner from '../components/common/Spinner';

const difficulties = ['beginner', 'intermediate', 'advanced'];
const sortOptions = [
  { value: 'newest', label: 'Newest' },
  { value: 'popular', label: 'Most Popular' },
  { value: 'rating', label: 'Top Rated' },
  { value: 'price-low', label: 'Price: Low to High' },
  { value: 'price-high', label: 'Price: High to Low' },
];

const TABS = [
  { id: 'all',  label: 'All Courses',  icon: FiGrid,   isPaid: '' },
  { id: 'free', label: 'Free',         icon: FiUnlock, isPaid: 'false' },
  { id: 'paid', label: 'Premium',      icon: FiLock,   isPaid: 'true'  },
];

export default function CourseList() {
  const [searchParams] = useSearchParams();
  const [courses, setCourses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [activeTab, setActiveTab] = useState('all');

  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    category: searchParams.get('category') || '',
    difficulty: '',
    minPrice: '',
    maxPrice: '',
    isPaid: '',
    sort: 'newest',
    page: 1,
  });

  useEffect(() => { adminAPI.getCategories().then(r => setCategories(r.data)).catch(() => {}); }, []);

  const fetchCourses = useCallback(async () => {
    setLoading(true);
    try {
      const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v !== ''));
      const res = await courseAPI.getAll(params);
      setCourses(res.data.courses);
      setTotal(res.data.total);
      setPages(res.data.pages);
    } catch { setCourses([]); }
    finally { setLoading(false); }
  }, [filters]);

  useEffect(() => { fetchCourses(); }, [fetchCourses]);

  const updateFilter = (key, value) => setFilters(f => ({ ...f, [key]: value, page: 1 }));

  const handleTabChange = (tab) => {
    setActiveTab(tab.id);
    setFilters(f => ({ ...f, isPaid: tab.isPaid, page: 1 }));
  };

  const clearFilters = () => {
    setActiveTab('all');
    setFilters({ search: '', category: '', difficulty: '', minPrice: '', maxPrice: '', isPaid: '', sort: 'newest', page: 1 });
  };

  const freeCourses = courses.filter(c => !c.isPaid);
  const paidCourses = courses.filter(c => c.isPaid);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">Explore Courses</h1>
        <p className="text-gray-500 dark:text-gray-400">{total} courses available — free &amp; premium</p>
      </div>

      {/* Tab Switcher */}
      <div className="flex gap-2 mb-8 p-1 bg-gray-100 dark:bg-gray-800/60 rounded-2xl w-fit">
        {TABS.map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              id={`tab-${tab.id}`}
              onClick={() => handleTabChange(tab)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
                isActive
                  ? tab.id === 'free'
                    ? 'bg-emerald-500 text-white shadow-md'
                    : tab.id === 'paid'
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-md'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
              }`}
            >
              <Icon size={15} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Search + Sort Bar */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input type="text" className="input pl-10" placeholder="Search courses..." value={filters.search}
            onChange={e => updateFilter('search', e.target.value)} />
        </div>
        <select className="input w-auto" value={filters.sort} onChange={e => updateFilter('sort', e.target.value)}>
          {sortOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <button onClick={() => setShowFilters(!showFilters)} className="btn-secondary flex items-center gap-2">
          <FiFilter /> Filters
        </button>
      </div>

      {/* Filters Panel */}
      {showFilters && (
        <div className="card p-4 mb-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Category</label>
            <select className="input" value={filters.category} onChange={e => updateFilter('category', e.target.value)}>
              <option value="">All Categories</option>
              {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Difficulty</label>
            <select className="input" value={filters.difficulty} onChange={e => updateFilter('difficulty', e.target.value)}>
              <option value="">All Levels</option>
              {difficulties.map(d => <option key={d} value={d} className="capitalize">{d}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Min Price (₹)</label>
            <input type="number" className="input" placeholder="0" value={filters.minPrice}
              onChange={e => updateFilter('minPrice', e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Max Price (₹)</label>
            <input type="number" className="input" placeholder="Any" value={filters.maxPrice}
              onChange={e => updateFilter('maxPrice', e.target.value)} />
          </div>
          <button onClick={clearFilters} className="btn-secondary flex items-center gap-2 sm:col-span-2 md:col-span-4 w-fit">
            <FiX /> Clear Filters
          </button>
        </div>
      )}

      {/* Course Content */}
      {loading ? <Spinner /> : (
        <>
          {courses.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-gray-500 dark:text-gray-400 text-lg">No courses found. Try adjusting your filters.</p>
            </div>
          ) : activeTab === 'all' ? (
            /* ── ALL: show Free section then Paid section ── */
            <div className="space-y-14">
              {/* Free Courses Section */}
              {freeCourses.length > 0 && (
                <section id="section-free">
                  <div className="flex items-center gap-3 mb-6">
                    <span className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 font-semibold text-sm">
                      <FiUnlock size={14} /> Free Courses
                    </span>
                    <span className="text-sm text-gray-400">{freeCourses.length} course{freeCourses.length !== 1 ? 's' : ''}</span>
                    <div className="flex-1 h-px bg-emerald-100 dark:bg-emerald-900/30" />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {freeCourses.map(course => <CourseCard key={course._id} course={course} />)}
                  </div>
                </section>
              )}

              {/* Paid Courses Section */}
              {paidCourses.length > 0 && (
                <section id="section-paid">
                  <div className="flex items-center gap-3 mb-6">
                    <span className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 font-semibold text-sm">
                      <FiZap size={14} /> Premium Courses
                    </span>
                    <span className="text-sm text-gray-400">{paidCourses.length} course{paidCourses.length !== 1 ? 's' : ''}</span>
                    <div className="flex-1 h-px bg-indigo-100 dark:bg-indigo-900/30" />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {paidCourses.map(course => <CourseCard key={course._id} course={course} />)}
                  </div>
                </section>
              )}
            </div>
          ) : (
            /* ── FREE or PAID tab: flat grid ── */
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {courses.map(course => <CourseCard key={course._id} course={course} />)}
              </div>
              {pages > 1 && (
                <div className="flex justify-center gap-2 mt-8">
                  {Array.from({ length: pages }, (_, i) => i + 1).map(p => (
                    <button key={p} onClick={() => setFilters(f => ({ ...f, page: p }))}
                      className={`w-10 h-10 rounded-lg font-medium transition-colors ${filters.page === p ? 'bg-primary-600 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'}`}>
                      {p}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </>
      )}
    </div>
  );
}
