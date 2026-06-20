import { useEffect, useState, useRef } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { CheckCircle, Download, Mail, Calendar, MapPin, Ticket, Home, Clock, User } from 'lucide-react';
import QRCode from 'qrcode';
import html2canvas from 'html2canvas';

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:3001';

const OrderSuccess = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { order, event } = location.state || {};
  const [downloading, setDownloading] = useState(false);
  const [qrCodes, setQrCodes] = useState({});
  const ticketRefs = useRef({});

  useEffect(() => {
    if (!order || !event) {
      navigate('/events');
    }
  }, [order, event, navigate]);

  useEffect(() => {
    // Generate QR codes for all tickets
    if (order?.tickets) {
      const generateQRCodes = async () => {
        const codes = {};
        for (const ticket of order.tickets) {
          try {
            const qrDataUrl = await QRCode.toDataURL(ticket.ticket_code, {
              width: 200,
              margin: 1,
              color: {
                dark: '#000000',
                light: '#FFFFFF'
              }
            });
            codes[ticket.id] = qrDataUrl;
          } catch (err) {
            console.error('Error generating QR code:', err);
          }
        }
        setQrCodes(codes);
      };
      generateQRCodes();
    }
  }, [order]);

  if (!order || !event) return null;

  const formatPrice = (amount) => {
    return `UGX ${amount?.toLocaleString() || 0}`;
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const downloadTicket = async (ticketId) => {
    setDownloading(true);
    try {
      const ticketElement = ticketRefs.current[ticketId];
      if (!ticketElement) {
        throw new Error('Ticket element not found');
      }

      // Capture the ticket as an image
      const canvas = await html2canvas(ticketElement, {
        scale: 2,
        backgroundColor: '#ffffff',
        logging: false,
        useCORS: true,
        ignoreElements: (element) => {
          // Skip elements that might have problematic colors
          return element.tagName === 'BUTTON';
        },
        onclone: (clonedDoc) => {
          // Override all computed styles that might use oklch
          const clonedElement = clonedDoc.querySelector(`[data-ticket-id="${ticketId}"]`);
          if (clonedElement) {
            // Force standard colors on all elements
            const allElements = clonedElement.querySelectorAll('*');
            allElements.forEach(el => {
              const computedStyle = window.getComputedStyle(el);
              // Override any oklch colors with standard colors
              if (computedStyle.color && computedStyle.color.includes('oklch')) {
                el.style.color = '#000000';
              }
              if (computedStyle.backgroundColor && computedStyle.backgroundColor.includes('oklch')) {
                el.style.backgroundColor = '#ffffff';
              }
            });
          }
        }
      });

      // Convert to blob and download
      canvas.toBlob((blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `ticket-${ticketId}.png`;
        document.body.appendChild(a);
        a.click();
        URL.revokeObjectURL(url);
        document.body.removeChild(a);
      }, 'image/png');
    } catch (error) {
      console.error('Download error:', error);
      alert('Failed to download ticket. Please try again.');
    } finally {
      setDownloading(false);
    }
  };

  const downloadAllTickets = async () => {
    if (!order.tickets || order.tickets.length === 0) return;
    
    setDownloading(true);
    for (const ticket of order.tickets) {
      await downloadTicket(ticket.id);
      // Small delay between downloads
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
    setDownloading(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container mx-auto px-4 max-w-3xl">
        {/* Success Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-4">
            <CheckCircle className="w-12 h-12 text-green-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Booking Confirmed!</h1>
          <p className="text-gray-600">
            Your tickets have been generated and sent to <strong>{order.user_email}</strong>
          </p>
        </div>

        {/* Order Details Card */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="border-b pb-4 mb-4">
            <div className="flex justify-between items-start">
              <div>
                <h2 className="text-xl font-semibold text-gray-900">{event.title}</h2>
                <p className="text-sm text-gray-500 mt-1">Order #{order.order_number}</p>
              </div>
              <span className="px-3 py-1 bg-green-100 text-green-800 text-sm font-medium rounded-full">
                Confirmed
              </span>
            </div>
          </div>

          {/* Event Details */}
          <div className="space-y-3 mb-6">
            <div className="flex items-start">
              <Calendar className="w-5 h-5 text-gray-400 mr-3 mt-0.5" />
              <div>
                <p className="text-sm text-gray-500">Date & Time</p>
                <p className="font-medium text-gray-900">{formatDate(event.start_at)}</p>
              </div>
            </div>
            <div className="flex items-start">
              <MapPin className="w-5 h-5 text-gray-400 mr-3 mt-0.5" />
              <div>
                <p className="text-sm text-gray-500">Venue</p>
                <p className="font-medium text-gray-900">{event.venue}</p>
                {event.address && <p className="text-sm text-gray-600">{event.address}</p>}
              </div>
            </div>
            <div className="flex items-start">
              <Mail className="w-5 h-5 text-gray-400 mr-3 mt-0.5" />
              <div>
                <p className="text-sm text-gray-500">Confirmation sent to</p>
                <p className="font-medium text-gray-900">{order.user_email}</p>
              </div>
            </div>
          </div>

          {/* Tickets */}
          <div className="border-t pt-6">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
              <Ticket className="w-5 h-5 mr-2 text-purple-600" />
              Your Tickets ({order.tickets?.length || 0})
            </h3>
            <div className="space-y-4">
              {order.tickets?.map((ticket, idx) => (
                <div key={ticket.id} className="relative">
                  {/* Professional Ticket Design */}
                  <div 
                    ref={(el) => ticketRefs.current[ticket.id] = el}
                    data-ticket-id={ticket.id}
                    style={{
                      background: 'linear-gradient(to right, #9333ea, #2563eb)',
                      borderRadius: '1rem',
                      overflow: 'hidden',
                      boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'
                    }}
                  >
                    <div className="bg-white rounded-2xl m-1" style={{ backgroundColor: '#ffffff' }}>
                      <div className="grid md:grid-cols-3 gap-0">
                        {/* Left Section - Event Details */}
                        <div className="md:col-span-2 p-6 border-r-2 border-dashed border-gray-200">
                          <div className="flex items-start justify-between mb-4">
                            <div>
                              <div className="text-xs font-semibold text-purple-600 uppercase tracking-wide mb-1" style={{ color: '#9333ea' }}>
                                {ticket.ticket_type} Ticket
                              </div>
                              <h4 className="text-xl font-bold text-gray-900 mb-1" style={{ color: '#111827' }}>{event.title}</h4>
                              <p className="text-sm text-gray-500" style={{ color: '#6b7280' }}>Ticket #{idx + 1}</p>
                            </div>
                            <div className="bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-xs font-semibold" style={{ backgroundColor: '#f3e8ff', color: '#7e22ce' }}>
                              {ticket.status.toUpperCase()}
                            </div>
                          </div>

                          <div className="space-y-3">
                            <div className="flex items-start">
                              <Calendar className="w-4 h-4 text-gray-400 mr-3 mt-0.5 flex-shrink-0" />
                              <div>
                                <p className="text-xs text-gray-500 uppercase tracking-wide" style={{ color: '#6b7280' }}>Date & Time</p>
                                <p className="text-sm font-medium text-gray-900" style={{ color: '#111827' }}>{formatDate(event.start_at)}</p>
                              </div>
                            </div>
                            <div className="flex items-start">
                              <MapPin className="w-4 h-4 text-gray-400 mr-3 mt-0.5 flex-shrink-0" />
                              <div>
                                <p className="text-xs text-gray-500 uppercase tracking-wide" style={{ color: '#6b7280' }}>Venue</p>
                                <p className="text-sm font-medium text-gray-900" style={{ color: '#111827' }}>{event.venue}</p>
                                {event.address && <p className="text-xs text-gray-600" style={{ color: '#4b5563' }}>{event.address}</p>}
                              </div>
                            </div>
                            <div className="flex items-start">
                              <User className="w-4 h-4 text-gray-400 mr-3 mt-0.5 flex-shrink-0" />
                              <div>
                                <p className="text-xs text-gray-500 uppercase tracking-wide" style={{ color: '#6b7280' }}>Ticket Holder</p>
                                <p className="text-sm font-medium text-gray-900" style={{ color: '#111827' }}>{order.user_name}</p>
                                <p className="text-xs text-gray-600" style={{ color: '#4b5563' }}>{order.user_email}</p>
                              </div>
                            </div>
                          </div>

                          <div className="mt-4 pt-4 border-t border-gray-200">
                            <div className="flex items-center justify-between">
                              <div>
                                <p className="text-xs text-gray-500 uppercase tracking-wide" style={{ color: '#6b7280' }}>Ticket Code</p>
                                <p className="text-lg font-mono font-bold text-gray-900" style={{ color: '#111827' }}>{ticket.ticket_code}</p>
                              </div>
                              <button
                                onClick={() => downloadTicket(ticket.id)}
                                disabled={downloading}
                                className="flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:bg-gray-400 text-sm font-medium"
                              >
                                <Download className="w-4 h-4 mr-2" />
                                Download
                              </button>
                            </div>
                          </div>
                        </div>

                        {/* Right Section - QR Code */}
                        <div className="p-6 bg-gray-50 flex flex-col items-center justify-center" style={{ backgroundColor: '#f9fafb' }}>
                          <div className="text-center mb-3">
                            <p className="text-xs text-gray-500 uppercase tracking-wide font-semibold mb-2" style={{ color: '#6b7280' }}>Scan to Verify</p>
                            {qrCodes[ticket.id] ? (
                              <div className="bg-white p-3 rounded-lg shadow-sm inline-block" style={{ backgroundColor: '#ffffff' }}>
                                <img 
                                  src={qrCodes[ticket.id]} 
                                  alt="QR Code" 
                                  className="w-32 h-32"
                                />
                              </div>
                            ) : (
                              <div className="w-32 h-32 bg-gray-200 rounded-lg flex items-center justify-center">
                                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
                              </div>
                            )}
                          </div>
                          <div className="text-center">
                            <p className="text-xs text-gray-600" style={{ color: '#4b5563' }}>Order #{order.order_number.split('-')[1]?.substring(0, 8)}</p>
                          </div>
                        </div>
                      </div>

                      {/* Bottom Strip */}
                      <div style={{
                        background: 'linear-gradient(to right, #9333ea, #2563eb)',
                        padding: '0.5rem 1.5rem'
                      }}>
                        <div className="flex items-center justify-between text-white text-xs" style={{ color: '#ffffff' }}>
                          <span className="flex items-center">
                            <Clock className="w-3 h-3 mr-1" />
                            Valid for entry
                          </span>
                          <span className="font-semibold">BOOKUTU</span>
                          <span>Powered by Bookutu</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Download All Button */}
          {order.tickets?.length > 1 && (
            <div className="mt-4">
              <button
                onClick={downloadAllTickets}
                disabled={downloading}
                className="w-full flex items-center justify-center px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:bg-gray-400"
              >
                <Download className="w-5 h-5 mr-2" />
                {downloading ? 'Downloading...' : 'Download All Tickets'}
              </button>
            </div>
          )}

          {/* Total */}
          <div className="border-t mt-6 pt-4">
            <div className="flex justify-between items-center text-lg font-bold">
              <span>Total Paid</span>
              <span className="text-purple-600">{formatPrice(order.total_amount)}</span>
            </div>
          </div>
        </div>

        {/* Info Box */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <h4 className="font-semibold text-blue-900 mb-2">What's Next?</h4>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• Download your tickets using the buttons above</li>
            <li>• Check your email for the confirmation and ticket attachments</li>
            <li>• Present your ticket (digital or printed) at the event entrance</li>
            <li>• Arrive early to avoid queues</li>
          </ul>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4">
          <Link
            to="/events"
            className="flex-1 flex items-center justify-center px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Browse More Events
          </Link>
          <Link
            to="/"
            className="flex-1 flex items-center justify-center px-6 py-3 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors"
          >
            <Home className="w-5 h-5 mr-2" />
            Go Home
          </Link>
        </div>
      </div>
    </div>
  );
};

export default OrderSuccess;
