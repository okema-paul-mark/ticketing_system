import { BrowserRouter as Router, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import ProtectedRoute from './components/ProtectedRoute';
import Dashboard from './pages/Dashboard';
import Events from './pages/Events';
import Login from './pages/Login';
import Register from './pages/Register';
import Tickets from './pages/Tickets';
import Users from './pages/Users';
import Approvals from './pages/Approvals';
import Orders from './pages/Orders';

function AppContent() {
  const location = useLocation();
  const isAuthPage = location.pathname === '/login' || location.pathname === '/register';

  return (
    <div className="flex min-h-screen bg-gray-50">
      {!isAuthPage && <Sidebar />}
      <div className="flex-1 flex flex-col">
        {!isAuthPage && <Header />}
        <main className="flex-1 overflow-auto">
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/" element={<Navigate to="/login" />} />
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/events" element={<ProtectedRoute><Events /></ProtectedRoute>} />
            <Route path="/orders" element={<ProtectedRoute><Orders /></ProtectedRoute>} />
            <Route path="/tickets" element={<ProtectedRoute><Tickets/></ProtectedRoute>}/>
            <Route path="/users" element={<ProtectedRoute><Users/></ProtectedRoute>}/>
            <Route path="/approvals" element={<ProtectedRoute><Approvals /></ProtectedRoute>} />
            <Route path="/payments" element={<ProtectedRoute><div className="p-6"><h1 className="text-2xl font-bold">Payments</h1></div></ProtectedRoute>} />
            <Route path="/messages" element={<ProtectedRoute><div className="p-6"><h1 className="text-2xl font-bold">Messages</h1></div></ProtectedRoute>} />
            <Route path="/analytics" element={<ProtectedRoute><div className="p-6"><h1 className="text-2xl font-bold">Analytics</h1></div></ProtectedRoute>} />
            <Route path="/settings" element={<ProtectedRoute><div className="p-6"><h1 className="text-2xl font-bold">Settings</h1></div></ProtectedRoute>} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;