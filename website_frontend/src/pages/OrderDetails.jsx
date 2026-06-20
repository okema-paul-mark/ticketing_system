import { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { 
  CheckCircle, Calendar, MapPin, User, Mail, CreditCard, 
  Ticket, Download, Share2, ArrowLeft, Clock, Package 
} from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:3001';

const OrderDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [order, setOrder] = useState(location.state?.order || null);
  const [loading, setLoading] = useState(!order);
  const [error, setError] = useState('');
  const isNew = location.state?.isNew || false;

  useEffect(() => {
    if (!order) {
      fetchOrder();
    }
  }, [id]);

  const fetchOrder = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await fetch(`${API_BASE}/api/orders/${id}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch order');
      }

      setOrder(data.order);
    } catch (err) {
      setError(err.message || 'Failed to fetch order');
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (amount) => {
    return `UGX ${amount.toLocaleString()}`;
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      confirmed: 'bg-blue-100 text-blue-800 border-blue-200',
      completed: 'bg-green-100 text-green-800 border-green-200',
      cancelled: 'bg-red-100 text-red-800 border-red-200',
      refunded: 'bg-gray-100 text-gray-800 border-gray-200'
    };
    return colors[status] || 'bg-gray-100 text-gray-800 border-gray-200';
  };

  const getTicketStatusColor = (status) => {
    const colors = {
      valid: 'text-green-600',
      used: 'text-blue-600',
      cancelled: 'text-red-600',
      refunded: 'text-gray-600'
    };
    return colors[status] || 'text-gray-600';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading order details...</p>
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-md p-8 max-w-md w-full text-center">
          <div className="text-red-500 mb-4">
            <Package className="w-16 h-16 mx-auto" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Order Not Found</h2>
          <p className="text-gray-600 mb-6">{error || 'Unable to load order details'}</p>
          <button
            onClick={() => navigate('/orders')}
            className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
          >
            View My Orders
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Success Banner (only for new orders) */}
        {isNew && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-6 mb-6">
            <div className="flex items-start">
              <CheckCircle className="w-6 h-6 text-green-600 mr-3 mt-1" />
              <div>
                <h3 className="text-lg font-semibold text-green-900 mb-1">
                  Booking Confirmed!
                </h3>
                <p className="text-green-700 mb-2">
                  Your tickets have been sent to <strong>{order.user_email}</strong>
                </p>
                <p className="text-sm text-green-600">
                  Order #{order.order_number}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Header */}
        <button
          onClick={() => navigate('/orders')}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-6"
        >
          <ArrowLeft className="w-5 h-5 mr-2" />
          Back to My Orders
        </button>

        {/* Order Header */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 mb-2">
                {order.event.title}
              </h1>
              <p className="text-gray-600">Order #{order.order_number}</p>
            </div>
            <span className={`px-4 py-2 rounded-full text-sm font-semibold border ${getStatusColor(order.status)}`}>
              {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-start">
              <Calendar className="w-5 h-5 text-gray-400 mr-3 mt-1" />
              <div>
                <p className="text-sm text-gray-500">Event Date</p>
                <p className="font-medium">{formatDate(order.event.start_at)}</p>
              </div>
            </div>
            <div className="flex items-start">
              <MapPin className="w-5 h-5 text-gray-400 mr-3 mt-1" />
              <div>
                <p className="text-sm text-gray-500">Venue</p>
                <p className="font-medium">{order.event.venue}</p>
                {order.event.address && (
                  <p className="text-sm text-gray-600">{order.event.address}</p>
                )}
              </div>
            </div>
            <div className="flex items-start">
              <User className="w-5 h-5 text-gray-400 mr-3 mt-1" />
              <div>
                <p className="text-sm text-gray-500">Customer</p>
                <p className="font-medium">{order.user_name}</p>
              </div>
            </div>
            <div className="flex items-start">
              <Mail className="w-5 h-5 text-gray-400 mr-3 mt-1" />
              <div>
                <p className="text-sm text-gray-500">Email</p>
                <p className="font-medium">{order.user_email}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Order Items */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-lg font-semibold mb-4">Order Items</h2>
          <div className="space-y-3">
            {order.orderItems.map((item) => (
              <div key={item.id} className="flex justify-between items-center py-3 border-b last:border-b-0">
                <div>
                  <p className="font-medium">{item.ticket_type.charAt(0).toUpperCase() + item.ticket_type.slice(1)} Ticket</p>
                  <p className="text-sm text-gray-500">Quantity: {item.quantity}</p>
                </div>
                <div className="text-right">
                  <p className="font-medium">{formatPrice(item.subtotal)}</p>
                  <p className="text-sm text-gray-500">{formatPrice(item.unit_price)} each</p>
                </div>
              </div>
            ))}
          </div>
          <div className="flex justify-between items-center pt-4 mt-4 border-t">
            <span className="text-lg font-semibold">Total</span>
            <span className="text-2xl font-bold text-purple-600">{formatPrice(order.total_amount)}</span>
          </div>
        </div>

        {/* Tickets */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-lg font-semibold mb-4 flex items-center">
            <Ticket className="w-5 h-5 mr-2 text-purple-600" />
            Your Tickets ({order.tickets.length})
          </h2>
          <div className="space-y-4">
            {order.tickets.map((ticket) => (
              <div key={ticket.id} className="border border-gray-200 rounded-lg p-4 hover:border-purple-300 transition-colors">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <p className="font-semibold text-gray-900">
                      {ticket.ticket_type.charAt(0).toUpperCase() + ticket.ticket_type.slice(1)} Ticket
                    </p>
                    <p className="text-sm text-gray-600">{ticket.buyer_name}</p>
                  </div>
                  <span className={`text-sm font-semibold ${getTicketStatusColor(ticket.status)}`}>
                    {ticket.status.charAt(0).toUpperCase() + ticket.status.slice(1)}
                  </span>
                </div>
                <div className="bg-gray-50 rounded p-3 mb-3">
                  <p className="text-xs text-gray-500 mb-1">Ticket Code</p>
                  <p className="font-mono text-sm font-semibold">{ticket.ticket_code}</p>
                </div>
                {ticket.qr_code && (
                  <div className="flex items-center justify-center bg-white border border-gray-200 rounded p-4">
                    <div className="text-center">
                      <div className="w-32 h-32 bg-gray-100 rounded mb-2 flex items-center justify-center">
                        <p className="text-xs text-gray-500">QR Code</p>
                      </div>
                      <p className="text-xs text-gray-500">Scan at venue</p>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex flex-wrap gap-4">
            <button className="flex-1 flex items-center justify-center px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
              <Download className="w-5 h-5 mr-2" />
              Download Tickets
            </button>
            <button className="flex-1 flex items-center justify-center px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
              <Share2 className="w-5 h-5 mr-2" />
              Share
            </button>
          </div>
          <div className="mt-4 pt-4 border-t">
            <div className="flex items-center text-sm text-gray-500">
              <Clock className="w-4 h-4 mr-2" />
              Order placed on {formatDate(order.created_at)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetails;
