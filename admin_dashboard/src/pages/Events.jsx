import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Eye, Upload, X } from 'lucide-react';

const statusStyles = {
  draft: 'bg-amber-100 text-amber-800',
  published: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
};

const Events = () => {
  const [events, setEvents] = useState([]);
  const [isLoadingEvents, setIsLoadingEvents] = useState(false);
  const [eventsError, setEventsError] = useState('');
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: '',
    status: 'draft',
    start_at: '',
    end_at: '',
    venue: '',
    address: '',
    cover_file: null,
    ordinary_price: '',
    vip_price: '',
    capacity: '',
    ordinary_capacity: '',
    vip_capacity: '',
  });
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const filteredEvents = Array.isArray(events) ? events : [];

  const fetchMyEvents = async () => {
    const token = localStorage.getItem('organizerToken');
    if (!token) {
      setEvents([]);
      return;
    }
    setIsLoadingEvents(true);
    setEventsError('');
    try {
      const res = await fetch('http://localhost:3001/api/events/organizer/events', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || data.error || 'Failed to load events');
      setEvents(Array.isArray(data.events) ? data.events : []);
    } catch (err) {
      setEventsError(err.message);
      setEvents([]);
    } finally {
      setIsLoadingEvents(false);
    }
  };

  useEffect(() => {
    fetchMyEvents();
    const onAuthChange = () => fetchMyEvents();
    window.addEventListener('organizer-auth-changed', onAuthChange);
    return () => window.removeEventListener('organizer-auth-changed', onAuthChange);
  }, []);

  const validate = () => {
    const nextErrors = {};
    if (!form.title) nextErrors.title = 'Title is required';
    if (!form.category) nextErrors.category = 'Category is required';
    if (!form.start_at) nextErrors.start_at = 'Start date/time is required';
    if (!form.end_at) nextErrors.end_at = 'End date/time is required';
    if (!form.venue) nextErrors.venue = 'Venue is required';
    if (!form.address) nextErrors.address = 'Address is required';
    if (form.start_at && form.end_at && new Date(form.end_at) < new Date(form.start_at)) {
      nextErrors.end_at = 'End must be after start';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0] || null;
    setForm((prev) => ({ ...prev, cover_file: file }));
  };

  const fileToDataUrl = (file) => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const token = localStorage.getItem('organizerToken');
    if (!token) {
      setErrors({ form: 'Please log in as an organizer to create events.' });
      return;
    }

    setIsSubmitting(true);
    setErrors({});
    setSuccess('');

    try {
      const startISO = form.start_at ? new Date(form.start_at).toISOString() : null;
      const endISO = form.end_at ? new Date(form.end_at).toISOString() : null;
      const coverImageData = form.cover_file ? await fileToDataUrl(form.cover_file) : null;

      const payload = {
        title: form.title,
        description: form.description || null,
        category: form.category,
        venue: form.venue,
        address: form.address,
        start_at: startISO,
        end_at: endISO,
        timezone: 'UTC',
        status: form.status,
        capacity: form.capacity ? Number(form.capacity) : null,
        cover_image: coverImageData,
        ordinary_price: form.ordinary_price ? Number(form.ordinary_price) : null,
        vip_price: form.vip_price ? Number(form.vip_price) : null,
        ordinary_capacity: form.ordinary_capacity ? Number(form.ordinary_capacity) : null,
        vip_capacity: form.vip_capacity ? Number(form.vip_capacity) : null,
      };

      const response = await fetch('http://localhost:3001/api/events', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to create event');
      }

      const created = data.event;
      setEvents((prev) => [created, ...prev]);
      setForm({
        title: '',
        description: '',
        category: '',
        status: 'draft',
        start_at: '',
        end_at: '',
        venue: '',
        address: '',
        cover_file: null,
        ordinary_price: '',
        vip_price: '',
        capacity: '',
        ordinary_capacity: '',
        vip_capacity: '',
      });
      setSuccess('Event saved to the database.');
      setShowModal(false);
      setTimeout(() => setSuccess(''), 3500);
    } catch (err) {
      setErrors({ form: err.message });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold text-gray-900">Events</h1>
        <p className="text-gray-600">Draft and review your events before publishing.</p>
      </div>

      {success && <span className="text-sm text-green-700 bg-green-50 px-3 py-1 rounded-lg inline-block">{success}</span>}
      {eventsError && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
          {eventsError}
        </div>
      )}

      {/* Create Modal */}
      {showModal && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/50 px-4">
          <div className="bg-white w-full max-w-4xl rounded-2xl shadow-2xl border border-gray-200 p-6 space-y-4 relative">
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-4 right-4 text-gray-500 hover:text-gray-800"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="flex items-center justify-between pr-8">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Create Event</h2>
                <p className="text-sm text-gray-600">Fill in the details to draft an event. API hookup coming next.</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 max-h-[70vh] overflow-y-auto pr-2">
              {errors.form && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
                  {errors.form}
                </div>
              )}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Title *</label>
                  <input
                    name="title"
                    value={form.title}
                    onChange={handleChange}
                    className={`mt-1 w-full rounded-lg border ${errors.title ? 'border-red-300' : 'border-gray-300'} px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-transparent`}
                    placeholder="e.g. Afrobeats Festival"
                  />
                  {errors.title && <p className="text-xs text-red-600 mt-1">{errors.title}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Category *</label>
                  <select
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                    className={`mt-1 w-full rounded-lg border ${errors.category ? 'border-red-300' : 'border-gray-300'} px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-transparent`}
                  >
                    <option value="">Select category</option>
                    <option value="Music">Music</option>
                    <option value="Conference">Conference</option>
                    <option value="Comedy">Comedy</option>
                    <option value="Sports">Sports</option>
                    <option value="Food">Food</option>
                  </select>
                  {errors.category && <p className="text-xs text-red-600 mt-1">{errors.category}</p>}
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700">Description</label>
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    rows="3"
                    placeholder="Brief summary of the event"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Start (date & time) *</label>
                  <input
                    type="datetime-local"
                    name="start_at"
                    value={form.start_at}
                    onChange={handleChange}
                    className={`mt-1 w-full rounded-lg border ${errors.start_at ? 'border-red-300' : 'border-gray-300'} px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-transparent`}
                  />
                  {errors.start_at && <p className="text-xs text-red-600 mt-1">{errors.start_at}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">End (date & time) *</label>
                  <input
                    type="datetime-local"
                    name="end_at"
                    value={form.end_at}
                    onChange={handleChange}
                    className={`mt-1 w-full rounded-lg border ${errors.end_at ? 'border-red-300' : 'border-gray-300'} px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-transparent`}
                  />
                  {errors.end_at && <p className="text-xs text-red-600 mt-1">{errors.end_at}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Venue *</label>
                  <input
                    name="venue"
                    value={form.venue}
                    onChange={handleChange}
                    className={`mt-1 w-full rounded-lg border ${errors.venue ? 'border-red-300' : 'border-gray-300'} px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-transparent`}
                    placeholder="Venue name"
                  />
                  {errors.venue && <p className="text-xs text-red-600 mt-1">{errors.venue}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Address *</label>
                  <input
                    name="address"
                    value={form.address}
                    onChange={handleChange}
                    className={`mt-1 w-full rounded-lg border ${errors.address ? 'border-red-300' : 'border-gray-300'} px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-transparent`}
                    placeholder="Street, suite, block"
                  />
                  {errors.address && <p className="text-xs text-red-600 mt-1">{errors.address}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Cover Image</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="mt-1 w-full text-sm text-gray-700"
                  />
                  {form.cover_file && <p className="text-xs text-gray-500 mt-1">{form.cover_file.name}</p>}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Status</label>
                    <select
                      name="status"
                      value={form.status}
                      onChange={handleChange}
                      className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    >
                      <option value="draft">Draft</option>
                      <option value="published">Published</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Ordinary Price (UGX)</label>
                    <input
                      type="number"
                      name="ordinary_price"
                      value={form.ordinary_price}
                      onChange={handleChange}
                      className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      placeholder="0"
                      min="0"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">VIP Price (UGX)</label>
                    <input
                      type="number"
                      name="vip_price"
                      value={form.vip_price}
                      onChange={handleChange}
                      className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      placeholder="0"
                      min="0"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Total Capacity</label>
                  <input
                    type="number"
                    name="capacity"
                    value={form.capacity}
                    onChange={handleChange}
                    className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    placeholder="e.g. 5000"
                    min="0"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Ordinary Capacity</label>
                    <input
                      type="number"
                      name="ordinary_capacity"
                      value={form.ordinary_capacity}
                      onChange={handleChange}
                      className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      placeholder="e.g. 3000"
                      min="0"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">VIP Capacity</label>
                    <input
                      type="number"
                      name="vip_capacity"
                      value={form.vip_capacity}
                      onChange={handleChange}
                      className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      placeholder="e.g. 500"
                      min="0"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setForm({
                      title: '', description: '', category: '', status: 'draft', start_at: '', end_at: '', venue: '', address: '', cover_file: null, ordinary_price: '', vip_price: '', capacity: '', ordinary_capacity: '', vip_capacity: '',
                    });
                    setErrors({});
                    setShowModal(false);
                  }}
                  className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  {isSubmitting ? 'Saving...' : 'Save Draft'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Action bar (compact, left-aligned) */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-gray-900">Create a new event</p>
          <p className="text-sm text-gray-600">Use the button to open the modal and add details.</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowModal(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Create Event
          </button>
        </div>
      </div>

      {/* Events Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Event</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Start</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Venue</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Pricing</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {isLoadingEvents && (
                <tr>
                  <td colSpan="6" className="px-6 py-4 text-gray-600">Loading your events…</td>
                </tr>
              )}
              {!isLoadingEvents && filteredEvents.length === 0 && (
                <tr>
                  <td colSpan="6" className="px-6 py-6 text-center text-gray-500">No events yet. Click "Create Event" to add your first one.</td>
                </tr>
              )}
              {!isLoadingEvents && filteredEvents.map((event) => (
                <tr key={event.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-100">
                        <img src={event.cover_image} alt={event.title} className="w-full h-full object-cover" />
                      </div>
                      <div>
                        <div className="font-medium text-gray-900">{event.title}</div>
                        <div className="text-sm text-gray-500">{event.category}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-gray-600">
                    {new Date(event.start_at).toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-gray-600">
                    <div>{event.venue}</div>
                    <div className="text-sm text-gray-500">{event.address || `${event.city || ''}${event.country ? `, ${event.country}` : ''}`}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-gray-700">
                    <div className="flex items-center gap-2 text-sm">
                      <span className="font-semibold">Ord:</span> {event.ordinary_price?.toLocaleString('en-UG') || 0} UGX
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <span className="font-semibold">VIP:</span> {event.vip_price?.toLocaleString('en-UG') || 0} UGX
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${statusStyles[event.status] || 'bg-gray-100 text-gray-800'}`}>
                      {event.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <button className="text-primary-600 hover:text-primary-700 p-1" title="Preview (coming soon)">
                        <Eye className="w-4 h-4" />
                      </button>
                      <button className="text-gray-600 hover:text-gray-700 p-1" title="Edit (coming soon)">
                        <Edit className="w-4 h-4" />
                      </button>
                      <button className="text-red-600 hover:text-red-700 p-1" title="Delete (coming soon)">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Floating CTA removed per request */}
    </div>
  );
};

export default Events;