import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import EventCard from '../components/EventCard';
import CategoryCard from '../components/CategoryCard';
const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:3001';
const PLACEHOLDER_IMAGE = 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=1200';

const Home = () => {
  const [featuredEvents, setFeaturedEvents] = useState([]);
  const [categories] = useState([
    { 
      name: "Music", 
      count: 45, 
      image: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=600&h=400&fit=crop"
    },
    { 
      name: "Sports", 
      count: 23, 
      image: "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=600&h=400&fit=crop"
    },
    { 
      name: "Conference", 
      count: 18, 
      image: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=600&h=400&fit=crop"
    },
    { 
      name: "Comedy", 
      count: 12, 
      image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&h=400&fit=crop"
    }
  ]);

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/events/public`);
        if (!res.ok) throw new Error('Failed to load events');
        const data = await res.json();
        const transformed = (data.events || []).slice(0, 6).map((ev) => {
          const start = new Date(ev.start_at);
          const fromPrice = Math.min(...[ev.ordinary_price, ev.vip_price].filter((v) => typeof v === 'number' && v >= 0));
          return {
            id: ev.id,
            title: ev.title,
            category: ev.category,
            venue: ev.venue,
            location: [ev.city, ev.country].filter(Boolean).join(', '),
            start_at: ev.start_at,
            timeDisplay: start.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            fromPrice: fromPrice || 0,
            image: ev.cover_image || PLACEHOLDER_IMAGE
          };
        });
        setFeaturedEvents(transformed);
      } catch (err) {
        setFeaturedEvents([]);
      }
    };

    fetchFeatured();
  }, []);

  const adminUrl = import.meta?.env?.VITE_ADMIN_URL || 'http://localhost:5174';

  return (
    <div className="home">
      {/* Hero Section */}
      <section 
        className="hero"
        style={{
          backgroundImage: `linear-gradient(135deg, rgba(37, 99, 235, 0.7) 0%, rgba(29, 78, 216, 0.7) 100%), url('https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=1200')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundAttachment: 'fixed'
        }}
      >
        <div className="container">
          <div className="hero-content">
            <div className="hero-badge">
              🎫 Uganda's #1 Event Ticketing Platform
            </div>
            <h1 className="hero-title">
              Your Gateway to Unforgettable{' '}
              <span className="highlight">Experiences</span>
            </h1>
            <p className="hero-subtitle">
              Explore concerts, conferences, sports, and cultural events across Uganda. 
              Book tickets instantly and securely.
            </p>
            <div className="hero-actions">
              <Link to="/events" className="btn btn-primary btn-large">
                Explore Events
                <ArrowRight size={20} />
              </Link>
              <a href={`${adminUrl}/register`} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-large">
                Create Account
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="categories-section">
        <div className="container">
          <h2 className="section-title">Browse by Category</h2>
          <div className="categories-grid">
            {categories.map((category, index) => (
              <CategoryCard key={index} category={category} />
            ))}
          </div>
        </div>
      </section>

      {/* Featured Events */}
      <section className="featured-section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Featured Events</h2>
            <Link to="/events" className="view-all-link">
              View All Events <ArrowRight size={16} />
            </Link>
          </div>
          <div className="events-grid">
            {featuredEvents.map(event => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="stats-section">
        <div className="container">
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-number">10K+</div>
              <div className="stat-label">Events Hosted</div>
            </div>
            <div className="stat-card">
              <div className="stat-number">500K+</div>
              <div className="stat-label">Tickets Sold</div>
            </div>
            <div className="stat-card">
              <div className="stat-number">50+</div>
              <div className="stat-label">Cities Covered</div>
            </div>
            <div className="stat-card">
              <div className="stat-number">99%</div>
              <div className="stat-label">Customer Satisfaction</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-content">
            <h2>Ready to Experience Amazing Events?</h2>
            <p>Join thousands of Ugandans who trust Bookutu for discovering and booking the best events</p>
            <a href={`${adminUrl}/register`} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-large">
              Get Started Today
            </a>
          </div>
        </div>
      </section>

      {/* About Us Section */}
      <section className="about-section">
        <div className="container">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <div className="space-y-6">
              <div>
                <span className="text-blue-600 font-semibold text-sm">ABOUT BOOKUTU</span>
                <h2 className="section-title mt-2">We Make Event Discovery Easy</h2>
              </div>
              
              <p className="text-gray-600 text-lg leading-relaxed">
                Bookutu is Uganda's leading event ticketing platform, dedicated to connecting event lovers with unforgettable experiences. We believe everyone deserves access to incredible events, whether it's a concert, conference, sports match, or comedy show.
              </p>

              <div className="space-y-4">
                <div className="flex gap-4">
                  <div className="flex-shrink-0">
                    <div className="flex items-center justify-center h-10 w-10 rounded-full bg-blue-100">
                      <svg className="h-6 w-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">Discover Events Easily</h3>
                    <p className="text-gray-600 mt-1">Browse thousands of events across multiple categories and locations</p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="flex-shrink-0">
                    <div className="flex items-center justify-center h-10 w-10 rounded-full bg-blue-100">
                      <svg className="h-6 w-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">Secure Booking</h3>
                    <p className="text-gray-600 mt-1">Book tickets safely with our secure payment system and instant confirmations</p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="flex-shrink-0">
                    <div className="flex items-center justify-center h-10 w-10 rounded-full bg-blue-100">
                      <svg className="h-6 w-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">24/7 Support</h3>
                    <p className="text-gray-600 mt-1">Our dedicated support team is always here to help with any questions</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Image */}
            <div className="relative h-96 rounded-2xl overflow-hidden shadow-lg">
              <img 
                src="https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=600&h=500&fit=crop"
                alt="About Bookutu"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="contact-section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Have Questions?</h2>
            <p className="section-subtitle">Click the WhatsApp button below to chat with our team</p>
          </div>
        </div>
      </section>

      {/* WhatsApp FAB */}
      <a
        href="https://wa.me/256762110420"
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-8 right-8 z-40 w-16 h-16 bg-green-500 text-white rounded-full shadow-lg hover:bg-green-600 active:scale-95 transition-all flex items-center justify-center hover:shadow-xl"
        aria-label="Chat on WhatsApp"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="currentColor"
          className="w-8 h-8"
        >
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
        </svg>
      </a>
    </div>
  );
};

export default Home;