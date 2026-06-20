import { Calendar, Ticket, DollarSign, CreditCard, TrendingUp, Eye } from 'lucide-react';
import StatsCard from '../components/StatsCard';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';

const Dashboard = () => {
  const performanceData = [
    { name: 'Jan', revenue: 2600000, tickets: 420 },
    { name: 'Feb', revenue: 3100000, tickets: 510 },
    { name: 'Mar', revenue: 3550000, tickets: 585 },
    { name: 'Apr', revenue: 4100000, tickets: 640 },
    { name: 'May', revenue: 4700000, tickets: 710 },
    { name: 'Jun', revenue: 5200000, tickets: 780 },
  ];

  const upcomingEvents = [
    { id: 1, name: 'Afrobeats Festival', date: '2024-02-15', tickets: 780, payout: 'UGX 4.2M', status: 'Live' },
    { id: 2, name: 'Tech Summit Kampala', date: '2024-03-02', tickets: 540, payout: 'UGX 3.1M', status: 'Live' },
    { id: 3, name: 'Comedy Night', date: '2024-03-10', tickets: 260, payout: 'UGX 1.2M', status: 'Draft' },
    { id: 4, name: 'Food Carnival', date: '2024-03-18', tickets: 380, payout: 'UGX 1.9M', status: 'Pending' },
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Organizer Overview</h1>
        <p className="text-gray-600">Track your events, tickets, and payouts at a glance.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Total Events"
          value="8"
          change="+2 this week"
          icon={Calendar}
          color="primary"
        />
        <StatsCard
          title="Pending Payouts"
          value="UGX 5.4M"
          change="-1% vs last week"
          icon={CreditCard}
          color="purple"
        />
        <StatsCard
          title="Tickets Sold"
          value="3,420"
          change="+12%"
          icon={Ticket}
          color="orange"
        />
        <StatsCard
          title="Gross Revenue"
          value="UGX 18.6M"
          change="+9%"
          icon={DollarSign}
          color="green"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sales Chart */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Revenue (last 6 months)</h3>
            <TrendingUp className="w-5 h-5 text-green-500" />
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={performanceData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="revenue" stroke="#0ea5e9" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Tickets Chart */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Tickets Sold</h3>
            <Ticket className="w-5 h-5 text-orange-500" />
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={performanceData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="tickets" fill="#f97316" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Upcoming Events */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">Upcoming Events</h3>
            <button className="text-primary-600 hover:text-primary-700 font-medium">View calendar</button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Event</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tickets</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Payout</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {upcomingEvents.map((event) => (
                <tr key={event.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="font-medium text-gray-900">{event.name}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-gray-600">
                    {new Date(event.date).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-gray-600">
                    {event.tickets.toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-gray-600">
                    {event.payout}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                      event.status === 'Live'
                        ? 'bg-green-100 text-green-800'
                        : event.status === 'Pending'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      {event.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <button className="text-primary-600 hover:text-primary-700">
                      <Eye className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;