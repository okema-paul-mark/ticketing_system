import { useState, useEffect } from 'react';
import { CheckCircle, XCircle, Clock, AlertCircle, User, Building2, Mail, Phone, Calendar } from 'lucide-react';

const Approvals = () => {
  const [organizers, setOrganizers] = useState([]);
  const [filter, setFilter] = useState('pending');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState(null);

  useEffect(() => {
    fetchOrganizers();
  }, [filter]);

  const fetchOrganizers = async () => {
    setIsLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('hqAdminToken');
      if (!token) {
        throw new Error('Authentication required');
      }

      let endpoint = 'http://localhost:3001/api/hq/organizers';
      if (filter !== 'all') {
        endpoint += `?status=${filter}`;
      }

      const response = await fetch(endpoint, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch organizers');
      }

      const data = await response.json();
      setOrganizers(data.organizers || []);
    } catch (err) {
      setError(err.message);
      setOrganizers([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleApprove = async (organizerId) => {
    setActionLoading(organizerId);
    try {
      const token = localStorage.getItem('hqAdminToken');
      const response = await fetch(`http://localhost:3001/api/hq/organizers/approve`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ organizerId })
      });

      if (!response.ok) {
        throw new Error('Failed to approve organizer');
      }

      fetchOrganizers();
    } catch (err) {
      alert(err.message);
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (organizerId) => {
    setActionLoading(organizerId);
    try {
      const token = localStorage.getItem('hqAdminToken');
      const response = await fetch(`http://localhost:3001/api/hq/organizers/reject`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ organizerId })
      });

      if (!response.ok) {
        throw new Error('Failed to reject organizer');
      }

      fetchOrganizers();
    } catch (err) {
      alert(err.message);
    } finally {
      setActionLoading(null);
    }
  };

  const getStatusBadge = (status) => {
    const styles = {
      approved: 'bg-green-100 text-green-700 border-green-200',
      rejected: 'bg-red-100 text-red-700 border-red-200',
      pending: 'bg-amber-100 text-amber-700 border-amber-200'
    };
    
    const icons = {
      approved: <CheckCircle className="w-4 h-4" />,
      rejected: <XCircle className="w-4 h-4" />,
      pending: <Clock className="w-4 h-4" />
    };

    return (
      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${styles[status]}`}>
        {icons[status]}
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  const getFilterCount = (status) => {
    if (status === 'all') return organizers.length;
    return organizers.filter(o => o.status === status).length;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-6 md:p-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Organizer Management</h1>
          <p className="text-gray-600">Review and approve event organizer applications</p>
        </div>

        {/* Filter Tabs */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-6">
          <div className="flex border-b border-gray-200">
            {['pending', 'approved', 'rejected', 'all'].map((tab) => (
              <button
                key={tab}
                onClick={() => setFilter(tab)}
                className={`flex-1 px-6 py-4 text-sm font-semibold transition-all relative ${
                  filter === tab
                    ? 'text-purple-600 bg-purple-50'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                <span className="capitalize">{tab}</span>
                {filter === tab && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-purple-600"></div>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Error State */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
            <p className="text-red-800 text-sm font-medium">{error}</p>
          </div>
        )}

        {/* Loading State */}
        {isLoading && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading organizers...</p>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && organizers.length === 0 && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
            <div className="bg-gray-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No organizers found</h3>
            <p className="text-gray-600 text-sm">There are no {filter !== 'all' ? filter : ''} organizers at the moment.</p>
          </div>
        )}

        {/* Organizers Grid */}
        {!isLoading && organizers.length > 0 && (
          <div className="grid gap-6">
            {organizers.map((organizer) => (
              <div
                key={organizer.id}
                className="bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-all overflow-hidden"
              >
                <div className="p-6">
                  {/* Header with Name and Status */}
                  <div className="flex items-start justify-between mb-6">
                    <div className="flex items-center gap-4">
                      <div className="bg-purple-100 rounded-full w-12 h-12 flex items-center justify-center flex-shrink-0">
                        <User className="w-6 h-6 text-purple-600" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-gray-900 mb-1">
                          {organizer.name}
                        </h3>
                        {getStatusBadge(organizer.status)}
                      </div>
                    </div>

                    {/* Action Buttons */}
                    {organizer.status === 'pending' && (
                      <div className="flex gap-3">
                        <button
                          onClick={() => handleApprove(organizer.id)}
                          disabled={actionLoading === organizer.id}
                          className="flex items-center gap-2 px-5 py-2.5 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed font-semibold text-sm shadow-sm transition-all"
                        >
                          <CheckCircle className="w-4 h-4" />
                          Approve
                        </button>
                        <button
                          onClick={() => handleReject(organizer.id)}
                          disabled={actionLoading === organizer.id}
                          className="flex items-center gap-2 px-5 py-2.5 bg-white text-red-600 border-2 border-red-200 rounded-lg hover:bg-red-50 disabled:opacity-50 disabled:cursor-not-allowed font-semibold text-sm transition-all"
                        >
                          <XCircle className="w-4 h-4" />
                          Reject
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Info Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                      <Mail className="w-5 h-5 text-gray-400 flex-shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium text-gray-500 mb-0.5">Email</p>
                        <p className="text-sm font-medium text-gray-900 truncate">{organizer.email}</p>
                      </div>
                    </div>

                    {organizer.business_name && (
                      <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                        <Building2 className="w-5 h-5 text-gray-400 flex-shrink-0" />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-medium text-gray-500 mb-0.5">Business</p>
                          <p className="text-sm font-medium text-gray-900 truncate">{organizer.business_name}</p>
                        </div>
                      </div>
                    )}

                    {organizer.phone && (
                      <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                        <Phone className="w-5 h-5 text-gray-400 flex-shrink-0" />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-medium text-gray-500 mb-0.5">Phone</p>
                          <p className="text-sm font-medium text-gray-900">{organizer.phone}</p>
                        </div>
                      </div>
                    )}

                    <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                      <Calendar className="w-5 h-5 text-gray-400 flex-shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium text-gray-500 mb-0.5">Applied Date</p>
                        <p className="text-sm font-medium text-gray-900">
                          {new Date(organizer.created_at).toLocaleDateString('en-US', { 
                            year: 'numeric', 
                            month: 'short', 
                            day: 'numeric' 
                          })}
                        </p>
                      </div>
                    </div>

                    {organizer.approved_at && (
                      <div className="flex items-center gap-3 p-3 bg-green-50 rounded-lg">
                        <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-medium text-green-600 mb-0.5">Approved Date</p>
                          <p className="text-sm font-semibold text-green-700">
                            {new Date(organizer.approved_at).toLocaleDateString('en-US', { 
                              year: 'numeric', 
                              month: 'short', 
                              day: 'numeric' 
                            })}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Approvals;
