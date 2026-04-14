import React, { useState } from 'react';
import NavBar from '../../components/NavBar';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axiosConfig';

export default function CandidatProfil() {
  const { user } = useAuth();
  const [bio, setBio] = useState('');
  const [competences, setCompetences] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.put('/users/me', {
        nom: user.nom,
        bio,
        competences: competences.split(',').map((c) => c.trim()).filter(Boolean),
      });
      setSuccess('✅ Profil mis à jour avec succès!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const competencesList = competences.split(',').map((c) => c.trim()).filter(Boolean);

  return (
    <div className="min-h-screen bg-gray-50">
      <NavBar />
      <div className="max-w-3xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-8">Mon Profil</h1>

        <div className="bg-white rounded-2xl shadow p-6 mb-6">
          <div className="flex items-center space-x-4 mb-6 pb-6 border-b border-gray-100">
            <div className="w-20 h-20 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full flex items-center justify-center text-white text-3xl font-bold shadow-lg">
              {user?.nom?.charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-800">{user?.nom}</h2>
              <p className="text-gray-500">{user?.email}</p>
              <span className="inline-block px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-semibold mt-2">
                👤 Candidat
              </span>
            </div>
          </div>

          {success && (
            <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded-lg mb-6">
              <p className="text-green-700 text-sm font-medium">{success}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Bio professionnelle</label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition resize-none h-36"
                placeholder="Décrivez votre parcours, vos ambitions et ce qui vous passionne..."
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Compétences <span className="text-gray-400 font-normal">(séparées par des virgules)</span>
              </label>
              <input
                type="text"
                value={competences}
                onChange={(e) => setCompetences(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                placeholder="React, Node.js, PostgreSQL, Docker..."
              />
              {competencesList.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-3">
                  {competencesList.map((c, i) => (
                    <span key={i} className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                      {c}
                    </span>
                  ))}
                </div>
              )}
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-semibold hover:from-blue-700 hover:to-indigo-700 transition-all shadow-lg disabled:opacity-50"
            >
              {loading ? '⏳ Enregistrement...' : '💾 Enregistrer les modifications'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
