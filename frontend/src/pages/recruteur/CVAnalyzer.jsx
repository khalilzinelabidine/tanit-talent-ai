import React, { useState, useCallback } from 'react';
import NavBar from '../../components/NavBar';
import { useDropzone } from 'react-dropzone';
import { analyzeCVs } from '../../services/openaiService';

export default function RecruteurCVAnalyzer() {
  const [cvs, setCvs] = useState([]);
  const [prompt, setPrompt] = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const onDrop = useCallback((acceptedFiles) => {
    const cvList = acceptedFiles.map((file, index) => ({
      id: `${Date.now()}-${index}`,
      file,
      name: file.name,
    }));
    setCvs(cvList);
    setResults(null);
    setError('');
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'text/plain': ['.txt'],
    },
    maxFiles: 50,
  });

  const handleAnalyze = async () => {
    if (!prompt.trim()) return setError('Veuillez entrer des critères de recherche');
    if (cvs.length === 0) return setError('Veuillez uploader au moins un CV');
    setLoading(true);
    setError('');
    try {
      const analysisResults = await analyzeCVs(cvs, prompt);
      setResults(analysisResults);
    } catch (err) {
      setError("Erreur lors de l'analyse: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'border-green-300 bg-green-50';
    if (score >= 60) return 'border-yellow-300 bg-yellow-50';
    if (score >= 40) return 'border-orange-300 bg-orange-50';
    return 'border-red-300 bg-red-50';
  };

  const getScoreBadge = (score) => {
    if (score >= 80) return 'text-green-700 bg-green-100 border-green-300';
    if (score >= 60) return 'text-yellow-700 bg-yellow-100 border-yellow-300';
    if (score >= 40) return 'text-orange-700 bg-orange-100 border-orange-300';
    return 'text-red-700 bg-red-100 border-red-300';
  };

  const getScoreBar = (score) => {
    if (score >= 80) return 'bg-green-500';
    if (score >= 60) return 'bg-yellow-500';
    if (score >= 40) return 'bg-orange-500';
    return 'bg-red-500';
  };

  const getRankIcon = (rank) => {
    if (rank === 1) return '🥇';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return `#${rank}`;
  };

  const examples = [
    'Développeur React avec 3 ans d\'expérience, TypeScript et Node.js',
    'Chef de projet agile avec certification PMP et expérience SCRUM',
    'Data scientist Python avec expertise en Machine Learning et SQL',
    'Commercial B2B avec 5 ans d\'expérience en secteur tech',
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <NavBar />
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">🤖 Analyseur de CVs</h1>
        <p className="text-gray-500 mb-8">Classez vos candidats automatiquement par score IA</p>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-6">
            <div className="bg-white rounded-2xl shadow p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-800">📁 Uploader les CVs</h2>
                {cvs.length > 0 && (
                  <span className="bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-sm font-bold">
                    {cvs.length} CV{cvs.length > 1 ? 's' : ''}
                  </span>
                )}
              </div>
              <div
                {...getRootProps()}
                className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${
                  isDragActive
                    ? 'border-purple-500 bg-purple-50 scale-105'
                    : 'border-gray-300 hover:border-purple-400 hover:bg-gray-50'
                }`}
              >
                <input {...getInputProps()} />
                <div className="text-5xl mb-3">{isDragActive ? '📂' : '📁'}</div>
                <p className="text-gray-700 font-semibold">
                  {isDragActive ? 'Déposez les CVs ici' : 'Glissez-déposez les CVs ici'}
                </p>
                <p className="text-gray-400 text-sm mt-1">ou cliquez pour sélectionner</p>
                <p className="text-gray-400 text-xs mt-2">PDF, DOCX, TXT — Maximum 50 fichiers</p>
              </div>
              {cvs.length > 0 && (
                <div className="mt-4 max-h-44 overflow-y-auto space-y-2">
                  {cvs.map((cv, i) => (
                    <div key={cv.id} className="flex items-center space-x-3 bg-purple-50 px-4 py-2 rounded-lg border border-purple-200">
                      <span className="text-purple-400 text-sm font-bold">#{i + 1}</span>
                      <span className="text-sm text-gray-700 truncate flex-1">{cv.name}</span>
                      <span className="text-xs text-green-600 font-medium">✓</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white rounded-2xl shadow p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">🎯 Critères de recrutement</h2>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                className="w-full h-36 px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none resize-none transition"
                placeholder="Décrivez le profil recherché..."
              />
              <div className="mt-3">
                <p className="text-xs text-gray-400 mb-2">Exemples rapides :</p>
                <div className="flex flex-wrap gap-2">
                  {examples.map((ex, i) => (
                    <button
                      key={i}
                      onClick={() => setPrompt(ex)}
                      className="text-xs bg-gray-100 hover:bg-purple-50 hover:text-purple-700 text-gray-600 px-3 py-1 rounded-full transition-colors border border-gray-200 hover:border-purple-300"
                    >
                      {ex.substring(0, 35)}...
                    </button>
                  ))}
                </div>
              </div>
              {error && (
                <p className="text-red-500 text-sm mt-3 flex items-center gap-1">
                  <span>⚠️</span> {error}
                </p>
              )}
              <button
                onClick={handleAnalyze}
                disabled={loading || cvs.length === 0 || !prompt.trim()}
                className="w-full mt-4 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-semibold hover:from-purple-700 hover:to-pink-700 transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? '⏳ Analyse en cours...' : `🚀 Analyser ${cvs.length} CV${cvs.length > 1 ? 's' : ''}`}
              </button>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">🏆 Candidats classés</h2>
            {loading && (
              <div className="flex flex-col items-center justify-center h-64">
                <div className="animate-spin rounded-full h-14 w-14 border-b-2 border-purple-600 mb-4"></div>
                <p className="text-gray-600 font-medium">L'IA analyse les CVs...</p>
                <p className="text-gray-400 text-sm mt-1">Extraction et scoring en cours</p>
              </div>
            )}
            {!loading && !results && (
              <div className="text-center py-20 text-gray-400">
                <div className="text-7xl mb-4">🏅</div>
                <p className="font-semibold text-gray-500 text-lg">Les candidats classés apparaîtront ici</p>
                <p className="text-sm mt-2">Uploadez des CVs et définissez vos critères</p>
              </div>
            )}
            {results && (
              <div>
                <div className="grid grid-cols-2 gap-3 mb-5">
                  <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-4 rounded-xl border border-green-200">
                    <p className="text-xs text-gray-500 font-medium">Score moyen</p>
                    <p className="text-3xl font-bold text-green-600">
                      {Math.round(results.reduce((s, r) => s + r.score, 0) / results.length)}%
                    </p>
                  </div>
                  <div className="bg-gradient-to-r from-yellow-50 to-orange-50 p-4 rounded-xl border border-yellow-200">
                    <p className="text-xs text-gray-500 font-medium">Meilleur score</p>
                    <p className="text-3xl font-bold text-yellow-600">{results[0]?.score}%</p>
                  </div>
                </div>
                <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
                  {results.map((cv, index) => (
                    <div key={cv.id} className={`border-2 rounded-xl p-4 ${getScoreColor(cv.score)}`}>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          <span className="text-xl">{getRankIcon(index + 1)}</span>
                          <h3 className="font-bold text-gray-800 truncate max-w-[180px]">{cv.name}</h3>
                        </div>
                        <span className={`px-3 py-1 rounded-full font-bold text-sm border ${getScoreBadge(cv.score)}`}>
                          {cv.score}%
                        </span>
                      </div>
                      <div className="w-full bg-white bg-opacity-60 rounded-full h-1.5 mb-2">
                        <div
                          className={`h-1.5 rounded-full ${getScoreBar(cv.score)}`}
                          style={{ width: `${cv.score}%` }}
                        />
                      </div>
                      <p className="text-xs text-gray-600 mb-2">{cv.justification}</p>
                      {cv.matchedCriteria?.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {cv.matchedCriteria.slice(0, 4).map((c, i) => (
                            <span key={i} className="text-xs bg-white bg-opacity-70 text-green-700 px-2 py-0.5 rounded-lg border border-green-300">
                              {c}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
                <button
                  onClick={() => window.print()}
                  className="w-full mt-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-sm font-medium transition-colors"
                >
                  🖨️ Exporter les résultats
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
