import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Calendar, 
  Users, 
  BarChart3, 
  Settings, 
  Ticket,
  CreditCard,
  MessageSquare,
  CheckCircle,
  ShoppingCart,
  ChevronRight
} from 'lucide-react';

const Sidebar = () => {
  const location = useLocation();

  const menuItems = [
    { icon: LayoutDashboard, label: 'Overview', path: '/dashboard', badge: null },
    { icon: Users, label: 'Organizers', path: '/users', badge: null },
    { icon: Calendar, label: 'Events', path: '/events', badge: null },
    { icon: ShoppingCart, label: 'Orders', path: '/orders', badge: null },
    { icon: Ticket, label: 'Ticketing', path: '/tickets', badge: null },
    { icon: CheckCircle, label: 'Approvals', path: '/approvals', badge: null },
    { icon: CreditCard, label: 'Revenue', path: '/payments', badge: null },
    { icon: MessageSquare, label: 'Support', path: '/messages', badge: null },
    { icon: BarChart3, label: 'Analytics', path: '/analytics', badge: null },
    { icon: Settings, label: 'Settings', path: '/settings', badge: null },
  ];

  return (
    <div className="bg-gradient-to-b from-slate-900 to-slate-800 text-white w-72 min-h-screen flex flex-col shadow-2xl">
      {/* Logo */}
      <div className="p-8 border-b border-slate-700/50">
        <div className="flex items-center gap-4">
          <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-3 rounded-xl shadow-lg">
            <Ticket className="w-7 h-7 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-white to-blue-200 bg-clip-text text-transparent">
              Bookutu HQ
            </h1>
            <p className="text-slate-400 text-sm font-medium">Company Admin</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-6">
        <div className="mb-6">
          <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider mb-4">Main Menu</p>
          <ul className="space-y-1">
            {menuItems.slice(0, 5).map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              
              return (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    className={`group flex items-center justify-between px-4 py-3.5 rounded-xl transition-all duration-200 ${
                      isActive 
                        ? 'bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-lg shadow-blue-500/25' 
                        : 'text-slate-300 hover:bg-slate-700/50 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-white'}`} />
                      <span className="font-medium">{item.label}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {item.badge && (
                        <span className={`px-2 py-1 text-xs font-bold rounded-full ${
                          isActive 
                            ? 'bg-white/20 text-white' 
                            : 'bg-slate-700 text-slate-300 group-hover:bg-slate-600'
                        }`}>
                          {item.badge}
                        </span>
                      )}
                      {isActive && <ChevronRight className="w-4 h-4 text-white/70" />}
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        <div>
          <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider mb-4">Management</p>
          <ul className="space-y-1">
            {menuItems.slice(5).map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              
              return (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    className={`group flex items-center justify-between px-4 py-3.5 rounded-xl transition-all duration-200 ${
                      isActive 
                        ? 'bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-lg shadow-blue-500/25' 
                        : 'text-slate-300 hover:bg-slate-700/50 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-white'}`} />
                      <span className="font-medium">{item.label}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {item.badge && (
                        <span className={`px-2 py-1 text-xs font-bold rounded-full ${
                          isActive 
                            ? 'bg-white/20 text-white' 
                            : 'bg-slate-700 text-slate-300 group-hover:bg-slate-600'
                        }`}>
                          {item.badge}
                        </span>
                      )}
                      {isActive && <ChevronRight className="w-4 h-4 text-white/70" />}
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>

      {/* User Profile & Logout */}
      <div className="p-6 border-t border-slate-700/50">
      </div>
    </div>
  );
};

export default Sidebar;