import React from 'react';
import { Link } from 'react-router-dom';
import NavBar from '../../components/NavBar';
import { useAuth } from '../../context/AuthContext';

export default function RecruteurDashboard() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-gray-50">
      <NavBar />
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800">Bonjour, {user?.nom} 👋</h1>
          <p className="text-gray-500 mt-1">Bienvenue dans votre espace recruteur — Tanit-Talent AI</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-2xl shadow p-6 border-l-4 border-purple-500 hover:shadow-lg transition-shadow">
            <div className="text-4xl mb-3">📋</div>
            <h3 className="font-bold text-gray-800 text-lg">CVs Analysés</h3>
            <p className="text-gray-500 text-sm mt-1">Analysez et classez vos candidats automatiquement</p>
          </div>
          <div className="bg-white rounded-2xl shadow p-6 border-l-4 border-pink-500 hover:shadow-lg transition-shadow">
            <div className="text-4xl mb-3">🤖</div>
            <h3 className="font-bold text-gray-800 text-lg">Analyse IA</h3>
            <p className="text-gray-500 text-sm mt-1">Scores de compatibilité calculés automatiquement</p>
          </div>
          <div className="bg-white rounded-2xl shadow p-6 border-l-4 border-indigo-500 hover:shadow-lg transition-shadow">
            <div className="text-4xl mb-3">🏆</div>
            <h3 className="font-bold text-gray-800 text-lg">Classement</h3>
            <p className="text-gray-500 text-sm mt-1">Meilleurs candidats affichés en premier</p>
          </div>
        </div>

        <Link
          to="/recruteur/analyzer"
          className="block bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl shadow p-8 text-white hover:shadow-2xl transition-all transform hover:scale-105 mb-6"
        >
          <div className="flex items-center justify-between">
            <div>
              <div className="text-5xl mb-4">🤖</div>
              <h2 className="text-2xl font-bold mb-2">Analyser des CVs</h2>
              <p className="text-purple-100 text-sm max-w-lg">
                Uploadez jusqu'à 50 CVs simultanément et laissez l'intelligence artificielle les analyser, scorer et classer automatiquement selon vos critères de recrutement.
              </p>
              <div className="mt-4 inline-flex items-center text-purple-200 text-sm font-medium">
                Lancer l'analyse →
              </div>
            </div>
            <div className="hidden md:block text-9xl opacity-20">🧠</div>
          </div>
        </Link>

        <div className="bg-white rounded-2xl shadow p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4">📌 Comment ça marche ?</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[
              { step: '1', icon: '📁', title: 'Uploadez', desc: 'Glissez-déposez jusqu\'à 50 CVs (PDF, DOCX, TXT)' },
              { step: '2', icon: '✍️', title: 'Définissez', desc: 'Entrez vos critères de recrutement en langage naturel' },
              { step: '3', icon: '🤖', title: 'Analysez', desc: 'L\'IA extrait et analyse le contenu de chaque CV' },
              { step: '4', icon: '🏆', title: 'Classez', desc: 'Obtenez les candidats classés par score de compatibilité' },
            ].map((item) => (
              <div key={item.step} className="text-center p-4 bg-gray-50 rounded-xl">
                <div className="text-3xl mb-2">{item.icon}</div>
                <div className="w-6 h-6 bg-purple-600 text-white rounded-full flex items-center justify-center text-xs font-bold mx-auto mb-2">
                  {item.step}
                </div>
                <h4 className="font-semibold text-gray-800 text-sm">{item.title}</h4>
                <p className="text-gray-500 text-xs mt-1">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
