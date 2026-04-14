import React from 'react';
import { Link } from 'react-router-dom';
import NavBar from '../../components/NavBar';
import { useAuth } from '../../context/AuthContext';

export default function CandidatDashboard() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-gray-50">
      <NavBar />
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800">Bonjour, {user?.nom} 👋</h1>
          <p className="text-gray-500 mt-1">Bienvenue dans votre espace candidat — Tanit-Talent AI</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-2xl shadow p-6 border-l-4 border-blue-500 hover:shadow-lg transition-shadow">
            <div className="text-4xl mb-3">📄</div>
            <h3 className="font-bold text-gray-800 text-lg">Mon CV</h3>
            <p className="text-gray-500 text-sm mt-1">Uploadez et analysez votre CV avec l'IA</p>
          </div>
          <div className="bg-white rounded-2xl shadow p-6 border-l-4 border-green-500 hover:shadow-lg transition-shadow">
            <div className="text-4xl mb-3">🎯</div>
            <h3 className="font-bold text-gray-800 text-lg">Score IA</h3>
            <p className="text-gray-500 text-sm mt-1">Obtenez votre score de compatibilité instantané</p>
          </div>
          <div className="bg-white rounded-2xl shadow p-6 border-l-4 border-purple-500 hover:shadow-lg transition-shadow">
            <div className="text-4xl mb-3">👤</div>
            <h3 className="font-bold text-gray-800 text-lg">Mon Profil</h3>
            <p className="text-gray-500 text-sm mt-1">Complétez vos informations et compétences</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Link
            to="/candidat/cv-analyzer"
            className="group bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl shadow p-8 text-white hover:shadow-2xl transition-all transform hover:scale-105"
          >
            <div className="text-5xl mb-4">🤖</div>
            <h2 className="text-2xl font-bold mb-2">Analyser mon CV</h2>
            <p className="text-blue-100 text-sm">
              Uploadez votre CV et obtenez une analyse IA instantanée avec un score de compatibilité et des recommandations détaillées.
            </p>
            <div className="mt-4 flex items-center text-blue-200 text-sm font-medium">
              Commencer l'analyse →
            </div>
          </Link>
          <Link
            to="/candidat/profil"
            className="group bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl shadow p-8 text-white hover:shadow-2xl transition-all transform hover:scale-105"
          >
            <div className="text-5xl mb-4">✏️</div>
            <h2 className="text-2xl font-bold mb-2">Mon Profil</h2>
            <p className="text-purple-100 text-sm">
              Mettez à jour vos compétences, votre bio et vos informations personnelles pour maximiser vos chances.
            </p>
            <div className="mt-4 flex items-center text-purple-200 text-sm font-medium">
              Modifier mon profil →
            </div>
          </Link>
        </div>

        <div className="mt-8 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-6 text-white">
          <h3 className="text-lg font-bold mb-2">💡 Conseil du jour</h3>
          <p className="text-blue-100 text-sm">
            Un CV bien structuré avec des mots-clés pertinents augmente votre score IA de 40%. 
            Assurez-vous d'inclure vos compétences techniques, expériences et certifications.
          </p>
        </div>
      </div>
    </div>
  );
}
