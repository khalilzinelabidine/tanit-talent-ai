import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const candidatLinks = [
    { path: '/candidat', label: '🏠 Tableau de bord' },
    { path: '/candidat/cv-analyzer', label: '🤖 Analyser mon CV' },
    { path: '/candidat/profil', label: '👤 Mon Profil' },
  ];

  const recruteurLinks = [
    { path: '/recruteur', label: '🏠 Tableau de bord' },
    { path: '/recruteur/analyzer', label: '🤖 Analyser des CVs' },
  ];

  const adminLinks = [
    { path: '/admin', label: '🏠 Tableau de bord' },
  ];

  const links =
    user?.role === 'candidat' ? candidatLinks :
    user?.role === 'recruteur' ? recruteurLinks :
    adminLinks;

  const roleColors = {
    candidat: 'from-blue-600 to-indigo-600',
    recruteur: 'from-purple-600 to-pink-600',
    admin: 'from-red-600 to-orange-600',
  };

  const roleLabels = {
    candidat: '👤 Candidat',
    recruteur: '🏢 Recruteur',
    admin: '⚙️ Admin',
  };

  return (
    <nav className={`bg-gradient-to-r ${roleColors[user?.role] || 'from-blue-600 to-indigo-600'} shadow-lg`}>
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-8">
            <Link to={`/${user?.role}`} className="text-white font-bold text-xl tracking-tight">
              🧠 Tanit-Talent AI
            </Link>
            <div className="hidden md:flex space-x-1">
              {links.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    location.pathname === link.path
                      ? 'bg-white bg-opacity-25 text-white'
                      : 'text-white text-opacity-80 hover:bg-white hover:bg-opacity-10'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <div className="hidden md:block text-right">
              <p className="text-white font-semibold text-sm">{user?.nom}</p>
              <p className="text-white text-opacity-70 text-xs">{roleLabels[user?.role]}</p>
            </div>
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-white bg-opacity-20 hover:bg-opacity-30 text-white rounded-lg text-sm font-medium transition-all"
            >
              Déconnexion
            </button>
            <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden text-white text-xl">
              ☰
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="md:hidden pb-4 space-y-1">
            {links.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setMenuOpen(false)}
                className="block px-4 py-2 text-white text-opacity-80 hover:bg-white hover:bg-opacity-10 rounded-lg text-sm"
              >
                {link.label}
              </Link>
            ))}
          </div>
        )}
      </div>
    </nav>
  );
}
