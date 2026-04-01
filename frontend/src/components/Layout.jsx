import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const navItems = [
    { path: '/dashboard', label: 'Dashboard', roles: ['admin', 'admission_officer', 'management'] },
    { path: '/masters', label: 'Master Setup', roles: ['admin'] },
    { path: '/applicants', label: 'Applicants', roles: ['admin', 'admission_officer'] },
  ];

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <div className="min-h-screen bg-gray-100 flex">
      <aside className="w-56 bg-white border-r flex flex-col">
        <div className="p-4 border-b">
          <h1 className="font-bold text-blue-700">Edumerge</h1>
          <p className="text-xs text-gray-400 capitalize">{user?.role?.replace('_', ' ')}</p>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {navItems.filter(n => n.roles.includes(user?.role)).map(n => (
            <Link key={n.path} to={n.path}
              className={`block px-3 py-2 rounded text-sm ${location.pathname === n.path ? 'bg-blue-600 text-white' : 'text-gray-700 hover:bg-gray-100'}`}>
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="p-3 border-t">
          <p className="text-xs text-gray-500 mb-2">{user?.name}</p>
          <button onClick={handleLogout} className="text-xs text-red-500 hover:underline">Logout</button>
        </div>
      </aside>
      <main className="flex-1 overflow-auto">{children}</main>
    </div>
  );
}