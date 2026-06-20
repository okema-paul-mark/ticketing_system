import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Calendar, MapPin, Users, Clock, Share2, Heart, Star } from 'lucide-react';
const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:3001';


const EventDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [selectedTicketType, setSelectedTicketType] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [isLiked, setIsLiked] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchEvent = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await fetch(`${API_BASE}/api/events/${id}`);
        if (!res.ok) throw new Error('Failed to load event');
        const data = await res.json();
        const ev = data.event;
        const start = new Date(ev.start_at);
        const end = new Date(ev.end_at);
        const location = [ev.city, ev.country].filter(Boolean).join(', ');
        const ticketTypes = [];
        if (ev.ordinary_price !== undefined && ev.ordinary_price !== null) {
          ticketTypes.push({
            id: 'ordinary',
            name: 'Ordinary',
            price: ev.ordinary_price,
            available: ev.ordinary_capacity ?? 0,
            description: 'Standard admission'
          });
        }
        if (ev.vip_price !== undefined && ev.vip_price !== null) {
          ticketTypes.push({
            id: 'vip',
            name: 'VIP',
            price: ev.vip_price,
            available: ev.vip_capacity ?? 0,
            description: 'VIP area access'
          });
        }
        const organizerName = ev.organizer?.business_name || ev.organizer?.name || 'Organizer';
        const mapped = {
          id: ev.id,
          title: ev.title,
          date: ev.start_at,
          time: start.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          endTime: end.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          venue: ev.venue,
          location,
          image: ev.cover_image || 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=1200',
          category: ev.category,
          attendees: ev.capacity ?? (ev.ordinary_capacity ?? 0) + (ev.vip_capacity ?? 0),
          description: ev.description || 'Join us for this exciting event.',
          organizer: {
            name: organizerName,
            image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100',
            rating: 4.7,
            events: 0
          },
          ticketTypes,
          highlights: [
            'Live performances and great atmosphere',
            'Food and beverage vendors',
            'Secure parking available'
          ]
        };
        setEvent(mapped);
        setSelectedTicketType(ticketTypes[0]?.id?.toString() || '');
      } catch (err) {
        setError(err.message || 'Failed to load event');
      } finally {
        setLoading(false);
      }
    };

    fetchEvent();
  }, [id]);

  const handleBooking = () => {
    if (!selectedTicketType) {
      alert('Please select a ticket type');
      return;
    }

    const selectedTicket = event.ticketTypes.find(t => t.id.toString() === selectedTicketType);
    if (!selectedTicket) {
      alert('Invalid ticket selection');
      return;
    }

    // Navigate to checkout with event and ticket details
    navigate('/checkout', {
      state: {
        event: {
          id: event.id,
          title: event.title,
          date: event.date,
          venue: event.venue
        },
        selectedTickets: [{
          id: selectedTicket.id,
          name: selectedTicket.name,
          price: selectedTicket.price,
          quantity: quantity
        }]
      }
    });
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-UG', {
      style: 'currency',
      currency: 'UGX',
      minimumFractionDigits: 0
    }).format(price);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading event details...</p>
        </div>
      </div>
    );
  }
  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-md p-8 max-w-md w-full text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <button
            onClick={() => navigate('/events')}
            className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
          >
            Back to Events
          </button>
        </div>
      </div>
    );
  }
  if (!event) return null;

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section with Image */}
      <div className="relative h-96 bg-gray-900 overflow-hidden">
        <img
          src={event.image || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&h=400&fit=crop'}
          alt={event.title}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/40"></div>
        <div className="absolute inset-0 flex flex-col justify-end p-8">
          <div className="container mx-auto max-w-6xl">
            <span className="inline-block bg-purple-600 text-white px-3 py-1 rounded-full text-sm font-semibold mb-4">
              {event.category}
            </span>
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">{event.title}</h1>
          </div>
        </div>
      </div>

      {/* Content Section */}
      <div className="container mx-auto max-w-6xl px-4 py-12">
        <div className="grid md:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="md:col-span-2 space-y-8">
            {/* Event Meta Information */}
            <div className="bg-gray-50 rounded-lg p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-start">
                  <Calendar className="w-6 h-6 text-purple-600 mr-3 flex-shrink-0 mt-1" />
                  <div>
                    <p className="text-sm text-gray-600">Event Date</p>
                    <p className="font-semibold text-gray-900">{event.date}</p>
                    <p className="text-sm text-gray-600">{event.time}</p>
                  </div>
                </div>
                <div className="flex items-start">
                  <MapPin className="w-6 h-6 text-purple-600 mr-3 flex-shrink-0 mt-1" />
                  <div>
                    <p className="text-sm text-gray-600">Location</p>
                    <p className="font-semibold text-gray-900">{event.venue}</p>
                    <p className="text-sm text-gray-600">{event.location}</p>
                  </div>
                </div>
                <div className="flex items-start">
                  <Users className="w-6 h-6 text-purple-600 mr-3 flex-shrink-0 mt-1" />
                  <div>
                    <p className="text-sm text-gray-600">Attendees</p>
                    <p className="font-semibold text-gray-900">{event.attendees} people</p>
                  </div>
                </div>
                <div className="flex items-start">
                  <Star className="w-6 h-6 text-purple-600 mr-3 flex-shrink-0 mt-1" />
                  <div>
                    <p className="text-sm text-gray-600">Organizer Rating</p>
                    <p className="font-semibold text-gray-900">{event.organizer.rating} ⭐</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Description */}
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">About This Event</h2>
              <p className="text-gray-600 leading-relaxed">{event.description}</p>
            </div>

            {/* Highlights */}
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Event Highlights</h2>
              <ul className="space-y-3">
                {event.highlights.map((highlight, idx) => (
                  <li key={idx} className="flex items-start">
                    <span className="w-2 h-2 bg-purple-600 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                    <span className="text-gray-600">{highlight}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Organizer Card */}
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Event Organizer</h2>
              <div className="bg-gray-50 rounded-lg p-6 flex items-center gap-4">
                <img
                  src={event.organizer.image}
                  alt={event.organizer.name}
                  className="w-16 h-16 rounded-full object-cover"
                />
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900">{event.organizer.name}</h3>
                  <p className="text-sm text-gray-600 mb-2">{event.organizer.events} events organized</p>
                  <div className="flex items-center">
                    <Star className="w-4 h-4 text-yellow-400 mr-1" />
                    <span className="text-sm font-semibold text-gray-900">{event.organizer.rating}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Booking Sidebar */}
          <div className="md:col-span-1">
            <div className="bg-white rounded-lg shadow-lg border border-gray-200 p-6 sticky top-24">
              <h3 className="text-xl font-bold text-gray-900 mb-6">Select Tickets</h3>

              {/* Ticket Types */}
              <div className="space-y-3 mb-6">
                {event.ticketTypes.map((ticket) => (
                  <label
                    key={ticket.id}
                    className="flex items-center p-4 border-2 border-gray-200 rounded-lg cursor-pointer hover:border-purple-600 hover:bg-purple-50 transition-all"
                  >
                    <input
                      type="radio"
                      name="ticketType"
                      value={ticket.id}
                      checked={selectedTicketType === ticket.id.toString()}
                      onChange={(e) => setSelectedTicketType(e.target.value)}
                      className="w-4 h-4 text-purple-600"
                    />
                    <div className="ml-4 flex-1">
                      <p className="font-semibold text-gray-900">{ticket.name}</p>
                      <p className="text-sm text-gray-600">{ticket.description}</p>
                      <p className="text-xs text-gray-500 mt-1">{ticket.available} available</p>
                    </div>
                    <p className="font-bold text-purple-600">{formatPrice(ticket.price)}</p>
                  </label>
                ))}
              </div>

              {/* Quantity Selector */}
              <div className="mb-6">
                <label className="block text-sm font-semibold text-gray-700 mb-3">Quantity</label>
                <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={quantity <= 1}
                    className="px-4 py-3 text-gray-600 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    −
                  </button>
                  <input
                    type="number"
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, Math.min(10, parseInt(e.target.value) || 1)))}
                    min="1"
                    max="10"
                    className="flex-1 text-center border-0 outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setQuantity(Math.min(10, quantity + 1))}
                    disabled={quantity >= 10}
                    className="px-4 py-3 text-gray-600 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Price Summary */}
              <div className="bg-gray-50 rounded-lg p-4 mb-6">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-600">Unit Price</span>
                  <span className="font-semibold">
                    {formatPrice(
                      event.ticketTypes.find(t => t.id.toString() === selectedTicketType)?.price || 0
                    )}
                  </span>
                </div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-600">Quantity</span>
                  <span className="font-semibold">{quantity}</span>
                </div>
                <div className="border-t pt-2 mt-2 flex justify-between items-center text-lg">
                  <span className="font-bold text-gray-900">Total</span>
                  <span className="text-2xl font-bold text-purple-600">
                    {formatPrice(
                      (event.ticketTypes.find(t => t.id.toString() === selectedTicketType)?.price || 0) * quantity
                    )}
                  </span>
                </div>
              </div>

              {/* Book Button */}
              <button
                onClick={handleBooking}
                disabled={!selectedTicketType}
                className="w-full bg-purple-600 text-white font-bold py-4 rounded-lg hover:bg-purple-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed mb-4"
              >
                Book Now
              </button>

              {/* Trust Badges */}
              <div className="text-center text-xs text-gray-600 space-y-2">
                <p>✓ Secure payment</p>
                <p>✓ Instant confirmation</p>
                <p>✓ Mobile tickets</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventDetails;