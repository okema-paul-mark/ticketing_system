import { Calendar, Users, Ticket, DollarSign, TrendingUp, Eye, MessageSquare } from 'lucide-react';
import StatsCard from '../components/StatsCard';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';

const Dashboard = () => {
  const platformPerformance = [
    { name: 'Jan', gmv: 180000000, tickets: 12000 },
    { name: 'Feb', gmv: 195000000, tickets: 12850 },
    { name: 'Mar', gmv: 210000000, tickets: 13320 },
    { name: 'Apr', gmv: 235000000, tickets: 14500 },
    { name: 'May', gmv: 250000000, tickets: 15240 },
    { name: 'Jun', gmv: 268000000, tickets: 16110 },
  ];

  const topOrganizers = [
    { id: 1, name: 'Vibe Nation', events: 32, tickets: 18200, gmv: 'UGX 142M', status: 'Gold' },
    { id: 2, name: 'Tech Summit Africa', events: 18, tickets: 12140, gmv: 'UGX 118M', status: 'Gold' },
    { id: 3, name: 'Comedy Central UG', events: 12, tickets: 7400, gmv: 'UGX 62M', status: 'Silver' },
    { id: 4, name: 'KLA Foodies', events: 9, tickets: 5800, gmv: 'UGX 41M', status: 'New' },
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Platform Overview</h1>
        <p className="text-gray-600">Monitor organizers, events, revenue, and support across Bookutu.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Active Organizers"
          value="312"
          change="+4%"
          icon={Users}
          color="primary"
        />
        <StatsCard
          title="Active Events"
          value="482"
          change="+3%"
          icon={Calendar}
          color="green"
        />
        <StatsCard
          title="Gross Merchandise Volume"
          value="UGX 1.28B"
          change="+6%"
          icon={DollarSign}
          color="purple"
        />
        <StatsCard
          title="Open Support Tickets"
          value="128"
          change="-3% vs last week"
          icon={MessageSquare}
          color="orange"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sales Chart */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Platform GMV</h3>
            <TrendingUp className="w-5 h-5 text-green-500" />
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={platformPerformance}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="gmv" stroke="#0ea5e9" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Tickets Chart */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Tickets Across Platform</h3>
            <Ticket className="w-5 h-5 text-orange-500" />
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={platformPerformance}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="tickets" fill="#f97316" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top Organizers */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">Top Organizers</h3>
            <button className="text-primary-600 hover:text-primary-700 font-medium">View organizers</button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Organizer</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Events</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tickets</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">GMV</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {topOrganizers.map((org) => (
                <tr key={org.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="font-medium text-gray-900">{org.name}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-gray-600">
                    {org.events}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-gray-600">
                    {org.tickets.toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-gray-600">
                    {org.gmv}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                      org.status === 'Gold'
                        ? 'bg-amber-100 text-amber-800'
                        : org.status === 'Silver'
                        ? 'bg-slate-100 text-slate-800'
                        : 'bg-green-100 text-green-800'
                    }`}>
                      {org.status}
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