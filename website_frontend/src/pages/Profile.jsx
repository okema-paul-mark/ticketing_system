import { useState } from 'react';
import { User, Mail, Phone, MapPin, Calendar, Ticket, Settings } from 'lucide-react';


const Profile = () => {
  const [activeTab, setActiveTab] = useState('tickets');
  
  // Mock user data
  const user = {
    name: 'John Doe',
    email: 'john.doe@example.com',
    phone: '+256 700 123 456',
    location: 'Kampala, Uganda',
    joinDate: '2023-01-15',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150'
  };

  // Mock tickets data
  const tickets = [
    {
      id: 1,
      eventTitle: 'Afrobeats Festival 2024',
      date: '2024-03-15',
      venue: 'Kololo Airstrip',
      ticketType: 'VIP',
      status: 'confirmed',
      qrCode: 'QR123456'
    },
    {
      id: 2,
      eventTitle: 'Tech Conference East Africa',
      date: '2024-03-20',
      venue: 'Serena Hotel',
      ticketType: 'Regular',
      status: 'confirmed',
      qrCode: 'QR789012'
    }
  ];

  return (
    <div className="profile-page">
      <div className="container">
        <div className="profile-layout">
          {/* Profile Sidebar */}
          <div className="profile-sidebar">
            <div className="profile-card">
              <div className="profile-avatar">
                <img src={user.avatar} alt={user.name} />
              </div>
              <h2 className="profile-name">{user.name}</h2>
              <p className="profile-email">{user.email}</p>
              
              <div className="profile-stats">
                <div className="stat">
                  <Ticket className="stat-icon" />
                  <div>
                    <div className="stat-number">12</div>
                    <div className="stat-label">Events Attended</div>
                  </div>
                </div>
                <div className="stat">
                  <Calendar className="stat-icon" />
                  <div>
                    <div className="stat-number">3</div>
                    <div className="stat-label">Upcoming Events</div>
                  </div>
                </div>
              </div>

              <div className="profile-info">
                <div className="info-item">
                  <Phone className="info-icon" />
                  <span>{user.phone}</span>
                </div>
                <div className="info-item">
                  <MapPin className="info-icon" />
                  <span>{user.location}</span>
                </div>
                <div className="info-item">
                  <Calendar className="info-icon" />
                  <span>Joined {new Date(user.joinDate).toLocaleDateString()}</span>
                </div>
              </div>

              <button className="btn btn-outline btn-full">
                <Settings className="btn-icon" />
                Edit Profile
              </button>
            </div>
          </div>

          {/* Main Content */}
          <div className="profile-content">
            {/* Tabs */}
            <div className="profile-tabs">
              <button 
                className={`tab ${activeTab === 'tickets' ? 'active' : ''}`}
                onClick={() => setActiveTab('tickets')}
              >
                My Tickets
              </button>
              <button 
                className={`tab ${activeTab === 'history' ? 'active' : ''}`}
                onClick={() => setActiveTab('history')}
              >
                Event History
              </button>
              <button 
                className={`tab ${activeTab === 'favorites' ? 'active' : ''}`}
                onClick={() => setActiveTab('favorites')}
              >
                Favorites
              </button>
            </div>

            {/* Tab Content */}
            <div className="tab-content">
              {activeTab === 'tickets' && (
                <div className="tickets-section">
                  <h3>Upcoming Events</h3>
                  <div className="tickets-grid">
                    {tickets.map(ticket => (
                      <div key={ticket.id} className="ticket-card">
                        <div className="ticket-header">
                          <h4>{ticket.eventTitle}</h4>
                          <span className={`ticket-status ${ticket.status}`}>
                            {ticket.status}
                          </span>
                        </div>
                        <div className="ticket-details">
                          <div className="ticket-detail">
                            <Calendar className="detail-icon" />
                            <span>{new Date(ticket.date).toLocaleDateString()}</span>
                          </div>
                          <div className="ticket-detail">
                            <MapPin className="detail-icon" />
                            <span>{ticket.venue}</span>
                          </div>
                          <div className="ticket-detail">
                            <Ticket className="detail-icon" />
                            <span>{ticket.ticketType}</span>
                          </div>
                        </div>
                        <div className="ticket-actions">
                          <button className="btn btn-primary btn-small">
                            View Ticket
                          </button>
                          <button className="btn btn-outline btn-small">
                            Download QR
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'history' && (
                <div className="history-section">
                  <h3>Past Events</h3>
                  <p>You haven't attended any events yet. Start exploring events to build your history!</p>
                </div>
              )}

              {activeTab === 'favorites' && (
                <div className="favorites-section">
                  <h3>Favorite Events</h3>
                  <p>You haven't saved any favorite events yet. Heart events you're interested in to see them here!</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;