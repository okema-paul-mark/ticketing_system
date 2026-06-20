import { Link } from 'react-router-dom';
import { Calendar, MapPin, Clock } from 'lucide-react';

const EventCard = ({ event }) => {
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      weekday: 'short',
      month: 'short', 
      day: 'numeric'
    });
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-UG', {
      style: 'currency',
      currency: 'UGX',
      minimumFractionDigits: 0
    }).format(price);
  };

  return (
    <Link 
      to={`/events/${event.id}`} 
      className="event-card"
    >
      {/* Event Poster */}
      <div className="relative h-60 overflow-hidden">
        <img 
          src={event.image}
          alt={event.title}
          className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
        />
        <div className="absolute top-3 right-3 bg-secondary-500 text-white px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wide">
          {event.category}
        </div>
      </div>
      
      {/* Event Info */}
      <div className="p-5">
        <h3 className="text-sm font-semibold text-gray-900 mb-3 line-clamp-1">
          {event.title}
        </h3>
        
        <div className="space-y-2 mb-5">
          <div className="flex items-center gap-2 text-gray-600 text-sm">
            <Calendar className="w-4 h-4 text-gray-500" />
            <span>{formatDate(event.start_at)} • {event.timeDisplay}</span>
          </div>
          
          <div className="flex items-center gap-2 text-gray-600 text-sm">
            <MapPin className="w-4 h-4 text-gray-500" />
            <span>{event.venue}</span>
          </div>
          
          <div className="flex items-center gap-2 text-gray-600 text-sm">
            <Clock className="w-4 h-4 text-gray-500" />
            <span>{event.location}</span>
          </div>
        </div>
        
        <div className="flex justify-between items-center pt-4 border-t border-gray-200">
          <div className="text-lg font-bold text-primary-600">
            From {formatPrice(event.fromPrice || 0)}
          </div>
          <button className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors text-sm font-medium hover:-translate-y-0.5">
            Book Now
          </button>
        </div>
      </div>
    </Link>
  );
};

export default EventCard;