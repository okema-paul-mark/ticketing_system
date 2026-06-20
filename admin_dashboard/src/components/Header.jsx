import { useEffect, useState } from 'react';
import { Bell, Search, User, LogOut, Settings } from 'lucide-react';

const Header = () => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem('organizerInfo');
      if (!raw) return { name: 'Organizer', email: '' };
      const parsed = JSON.parse(raw);
      return {
        name: parsed?.name || 'Organizer',
        email: parsed?.email || ''
      };
    } catch {
      return { name: 'Organizer', email: '' };
    }
  });

  useEffect(() => {
    const refreshUser = () => {
      try {
        const raw = localStorage.getItem('organizerInfo');
        const parsed = raw ? JSON.parse(raw) : null;
        setUser({
          name: parsed?.name || 'Organizer',
          email: parsed?.email || ''
        });
      } catch {
        setUser({ name: 'Organizer', email: '' });
      }
    };

    window.addEventListener('storage', refreshUser);
    window.addEventListener('organizer-auth-changed', refreshUser);
    return () => {
      window.removeEventListener('storage', refreshUser);
      window.removeEventListener('organizer-auth-changed', refreshUser);
    };
  }, []);

  const handleLogout = () => {
    try {
      localStorage.removeItem('organizerToken');
      localStorage.removeItem('organizerInfo');
      // Inform App to switch to auth screens
      window.dispatchEvent(new Event('organizer-auth-changed'));
    } finally {
      // Redirect to main site home
      window.location.href = 'http://localhost:5173/';
    }
  };

  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex-1 max-w-md">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            />
          </div>
        </div>

        <div className="flex items-center gap-6">
          <button className="relative p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors">
            <Bell className="w-5 h-5" />
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
              3
            </span>
          </button>

          <div className="relative">
            <button
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="flex items-center gap-3 pl-4 border-l border-gray-200 hover:bg-gray-50 px-3 py-2 rounded-lg transition-colors"
            >
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">{user.name}</p>
                <p className="text-xs text-gray-500">{user.email}</p>
              </div>
              <div className="w-9 h-9 bg-blue-500 rounded-full flex items-center justify-center">
                <User className="w-5 h-5 text-white" />
              </div>
            </button>

            {isDropdownOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-white border border-gray-200 rounded-lg shadow-lg z-50">
                <div className="p-4 border-b border-gray-100">
                  <p className="text-sm font-medium text-gray-900">{user.name}</p>
                  <p className="text-xs text-gray-500">{user.email}</p>
                </div>
                <div className="p-2">
                  <button className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">
                    <Settings className="w-4 h-4" />
                    Edit Profile
                  </button>
                  <button onClick={handleLogout} className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                    <LogOut className="w-4 h-4" />
                    Logout
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;