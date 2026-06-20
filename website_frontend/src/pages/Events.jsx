import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, Search, Calendar, MapPin } from 'lucide-react';
import EventCard from '../components/EventCard';

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:3001';
const PLACEHOLDER_IMAGE = 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=1200';

const Events = () => {
  const [searchParams] = useSearchParams();
  const [events, setEvents] = useState([]);
  const [filteredEvents, setFilteredEvents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    category: searchParams.get('category') || '',
    location: '',
    dateRange: '',
    priceRange: ''
  });
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    const fetchEvents = async () => {
      setLoading(true);
      setError('');
      try {
        const params = new URLSearchParams();
        if (filters.category) params.set('category', filters.category);
        if (filters.location) params.set('city', filters.location);
        // dateRange handled client-side below; backend supports startDate/endDate
        const url = `${API_BASE}/api/events/public${params.toString() ? `?${params.toString()}` : ''}`;
        const res = await fetch(url);
        if (!res.ok) throw new Error('Failed to load events');
        const data = await res.json();
        const transformed = (data.events || []).map((ev) => {
          const start = new Date(ev.start_at);
          const end = new Date(ev.end_at);
          const fromPrice = Math.min(...[ev.ordinary_price, ev.vip_price].filter((v) => typeof v === 'number' && v >= 0));
          return {
            id: ev.id,
            title: ev.title,
            category: ev.category,
            venue: ev.venue,
            location: [ev.city, ev.country].filter(Boolean).join(', '),
            start_at: ev.start_at,
            timeDisplay: start.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            priceRange: fromPrice || 0,
            fromPrice: fromPrice || 0,
            image: ev.cover_image || PLACEHOLDER_IMAGE,
            raw: ev
          };
        });
        setEvents(transformed);
        setFilteredEvents(transformed);
      } catch (err) {
        setError(err.message || 'Failed to load events');
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, [filters.category, filters.location]);

  useEffect(() => {
    let filtered = events;

    if (filters.priceRange) {
      filtered = filtered.filter((event) => {
        const p = event.fromPrice || 0;
        if (filters.priceRange === 'free') return p === 0;
        if (filters.priceRange === '0-1000') return p <= 1000;
        if (filters.priceRange === '1000-5000') return p >= 1000 && p <= 5000;
        if (filters.priceRange === '5000+') return p >= 5000;
        return true;
      });
    }

    if (filters.dateRange) {
      const now = new Date();
      const start = new Date(now);
      let end = new Date(now);
      if (filters.dateRange === 'today') {
        end.setHours(23, 59, 59, 999);
      } else if (filters.dateRange === 'tomorrow') {
        start.setDate(start.getDate() + 1);
        start.setHours(0, 0, 0, 0);
        end = new Date(start);
        end.setHours(23, 59, 59, 999);
      } else if (filters.dateRange === 'this-week') {
        const day = start.getDay();
        const diffToSunday = 7 - day;
        end.setDate(start.getDate() + diffToSunday);
        end.setHours(23, 59, 59, 999);
      } else if (filters.dateRange === 'this-month') {
        end = new Date(start.getFullYear(), start.getMonth() + 1, 0, 23, 59, 59, 999);
      }
      filtered = filtered.filter((event) => {
        const eventStart = new Date(event.start_at);
        return eventStart >= start && eventStart <= end;
      });
    }

    setFilteredEvents(filtered);
  }, [events, filters.priceRange, filters.dateRange]);

  const handleFilterChange = (filterType, value) => {
    setFilters(prev => ({
      ...prev,
      [filterType]: value
    }));
  };

  const clearFilters = () => {
    setFilters({
      category: '',
      location: '',
      dateRange: '',
      priceRange: ''
    });
  };

  return (
    <div className="events-page">
      {/* Page Header */}
      <div 
        className="page-header"
        style={{
          backgroundImage: `linear-gradient(135deg, rgba(37, 99, 235, 0.8) 0%, rgba(29, 78, 216, 0.8) 100%), url('https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=1200')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        }}
      >
        <div className="container">
          <h1>Discover Events</h1>
          <p>Find amazing events happening around you</p>
        </div>
      </div>

      <div className="container">
        <div className="events-layout">
          {/* Left Sidebar - Filters */}
          <div className="events-sidebar">
            <div className="filters-card">
              <div className="filters-header">
                <h3 className="filters-title">Filters</h3>
                <button 
                  className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                  onClick={clearFilters}
                >
                  Clear All
                </button>
              </div>

              <div className="space-y-6">
                {/* Category Filter */}
                <div className="filter-group">
                  <label className="filter-label">Category</label>
                  <select 
                    value={filters.category}
                    onChange={(e) => handleFilterChange('category', e.target.value)}
                    className="filter-select"
                  >
                    <option value="">All Categories</option>
                    <option value="music">Music</option>
                    <option value="sports">Sports</option>
                    <option value="conference">Conference</option>
                    <option value="comedy">Comedy</option>
                  </select>
                </div>

                {/* Location Filter */}
                <div className="filter-group">
                  <label className="filter-label">Location</label>
                  <input
                    type="text"
                    placeholder="Enter city or venue"
                    value={filters.location}
                    onChange={(e) => handleFilterChange('location', e.target.value)}
                    className="filter-input"
                  />
                </div>

                {/* Date Range Filter */}
                <div className="filter-group">
                  <label className="filter-label">Date Range</label>
                  <select 
                    value={filters.dateRange}
                    onChange={(e) => handleFilterChange('dateRange', e.target.value)}
                    className="filter-select"
                  >
                    <option value="">Any Date</option>
                    <option value="today">Today</option>
                    <option value="tomorrow">Tomorrow</option>
                    <option value="this-week">This Week</option>
                    <option value="this-month">This Month</option>
                  </select>
                </div>

                {/* Price Range Filter */}
                <div className="filter-group">
                  <label className="filter-label">Price Range</label>
                  <select 
                    value={filters.priceRange}
                    onChange={(e) => handleFilterChange('priceRange', e.target.value)}
                    className="filter-select"
                  >
                    <option value="">Any Price</option>
                    <option value="free">Free</option>
                    <option value="0-1000">Under 1,000 UGX</option>
                    <option value="1000-5000">1,000 - 5,000 UGX</option>
                    <option value="5000+">Above 5,000 UGX</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Right Content - Events Grid */}
          <div className="events-main">
            <div className="results-header">
              <h2>
                {filteredEvents.length} Event{filteredEvents.length !== 1 ? 's' : ''} Found
              </h2>
            </div>

            {loading && <div className="py-8 text-center text-gray-500">Loading events...</div>}
            {error && <div className="py-4 text-center text-red-600 text-sm">{error}</div>}
            {!loading && !error && filteredEvents.length > 0 ? (
              <div className="events-grid-3col">
                {filteredEvents.map(event => (
                  <EventCard key={event.id} event={event} />
                ))}
              </div>
            ) : (
              !loading && !error && (
                <div className="no-results">
                  <h3>No events found</h3>
                  <p>Try adjusting your filters or search criteria</p>
                  <button className="btn btn-primary" onClick={clearFilters}>
                    Clear Filters
                  </button>
                </div>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Events;