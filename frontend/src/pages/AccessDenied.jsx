import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function AccessDenied() {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl p-10 w-full max-w-md text-center">
        <div className="text-7xl mb-6">🚫</div>
        <h1 className="text-3xl font-bold text-gray-800 mb-3">Accès Refusé</h1>
        <p className="text-gray-500 mb-8">Vous n'avez pas les permissions pour accéder à cette page.</p>
        <button
          onClick={() => navigate('/login')}
          className="px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-semibold hover:from-blue-700 hover:to-indigo-700 transition-all"
        >
          Retour à la connexion
        </button>
      </div>
    </div>
  );
}
