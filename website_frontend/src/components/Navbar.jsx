import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X, Ticket, Search } from 'lucide-react';

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      console.log('Searching for:', searchQuery);
      // Can navigate to events page with query if needed
    }
  };

  const adminUrl = import.meta?.env?.VITE_ADMIN_URL || 'http://localhost:5174';
  const hqAdminUrl = import.meta?.env?.VITE_HQ_ADMIN_URL || 'http://localhost:5175';

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-4">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 text-blue-600 font-bold text-lg sm:text-xl flex-shrink-0">
            <Ticket className="w-6 h-6 sm:w-8 sm:h-8" />
            <span className="hidden sm:inline">Bookutu</span>
          </Link>

          {/* Desktop Navigation - Center Search + Right Links */}
          <div className="hidden lg:flex items-center gap-8 flex-1 justify-center">
            {/* Center Search Bar */}
            <form onSubmit={handleSearch} className="flex items-center gap-2 bg-gray-100 rounded-lg px-4 py-2 w-80">
              <Search size={18} className="text-gray-500 flex-shrink-0" />
              <input
                type="text"
                placeholder="Search events..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 bg-transparent outline-none text-gray-700 placeholder-gray-500 text-sm"
              />
            </form>
          </div>

          {/* Right Navigation */}
          <div className="hidden lg:flex items-center gap-6 flex-shrink-0">
            <Link 
              to="/events" 
              className="text-gray-700 hover:text-blue-600 font-medium transition-colors"
            >
              View Events
            </Link>
            <Link 
              to="/orders" 
              className="text-gray-700 hover:text-blue-600 font-medium transition-colors"
            >
              My Orders
            </Link>
            <a 
              href={`${hqAdminUrl}/login`} 
              className="text-purple-600 hover:text-purple-700 font-medium transition-colors"
              title="HQ Admin Login"
            >
              Admin
            </a>
            <a 
              href={`${adminUrl}/login`} 
              className="text-gray-700 hover:text-blue-600 font-medium transition-colors"
            >
              Create Event
            </a>
          </div>

          {/* Mobile/Tablet Controls */}
          <div className="lg:hidden flex items-center gap-3">
            {/* Mobile Search Button */}
            <button 
              onClick={() => setIsSearchOpen(!isSearchOpen)}
              className="p-2 text-gray-700 hover:text-blue-600 transition-colors"
              aria-label="Search"
            >
              <Search className="w-5 h-5" />
            </button>

            {/* Mobile Menu Button */}
            <button 
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="p-2 text-gray-700 hover:text-blue-600 transition-colors"
              aria-label="Menu"
            >
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Search Bar */}
        {isSearchOpen && (
          <div className="lg:hidden pb-4 border-t border-gray-200 pt-4">
            <form onSubmit={handleSearch} className="flex items-center gap-2 bg-gray-100 rounded-lg px-4 py-2">
              <Search size={18} className="text-gray-500 flex-shrink-0" />
              <input
                type="text"
                placeholder="Search events..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                autoFocus
                className="flex-1 bg-transparent outline-none text-gray-700 placeholder-gray-500"
              />
            </form>
          </div>
        )}

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="lg:hidden py-4 border-t border-gray-200 space-y-3">
            <Link 
              to="/events" 
              className="block text-gray-700 hover:text-blue-600 font-medium py-2 transition-colors"
              onClick={() => setIsMenuOpen(false)}
            >
              View Events
            </Link>
            <Link 
              to="/orders" 
              className="block text-gray-700 hover:text-blue-600 font-medium py-2 transition-colors"
              onClick={() => setIsMenuOpen(false)}
            >
              My Orders
            </Link>
            <a 
              href={`${hqAdminUrl}/login`}
              className="block text-purple-600 hover:text-purple-700 font-medium py-2 transition-colors"
              onClick={() => setIsMenuOpen(false)}
              title="HQ Admin Login"
            >
              Admin Login
            </a>
            <a 
              href={`${adminUrl}/login`}
              className="block text-gray-700 hover:text-blue-600 font-medium py-2 transition-colors"
              onClick={() => setIsMenuOpen(false)}
            >
              Create Event
            </a>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;