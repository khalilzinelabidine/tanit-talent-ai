import React, { useState, useCallback } from 'react';
import NavBar from '../../components/NavBar';
import { useDropzone } from 'react-dropzone';
import { analyzeCVs } from '../../services/openaiService';

export default function CandidatCVAnalyzer() {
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
    maxFiles: 10,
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
    if (score >= 80) return 'text-green-600 bg-green-100 border-green-300';
    if (score >= 60) return 'text-yellow-600 bg-yellow-100 border-yellow-300';
    if (score >= 40) return 'text-orange-600 bg-orange-100 border-orange-300';
    return 'text-red-600 bg-red-100 border-red-300';
  };

  const getScoreBar = (score) => {
    if (score >= 80) return 'bg-green-500';
    if (score >= 60) return 'bg-yellow-500';
    if (score >= 40) return 'bg-orange-500';
    return 'bg-red-500';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <NavBar />
      <div className="max-w-5xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">🤖 Analyser mon CV</h1>
        <p className="text-gray-500 mb-8">Obtenez une analyse IA instantanée de votre CV</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-6">
            <div className="bg-white rounded-2xl shadow p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">📄 Uploader mon CV</h2>
              <div
                {...getRootProps()}
                className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${
                  isDragActive
                    ? 'border-blue-500 bg-blue-50 scale-105'
                    : 'border-gray-300 hover:border-blue-400 hover:bg-gray-50'
                }`}
              >
                <input {...getInputProps()} />
                <div className="text-5xl mb-3">{isDragActive ? '📂' : '📄'}</div>
                <p className="text-gray-700 font-semibold">
                  {isDragActive ? 'Déposez votre CV ici' : 'Glissez-déposez votre CV'}
                </p>
                <p className="text-gray-400 text-sm mt-1">ou cliquez pour sélectionner</p>
                <div className="flex justify-center gap-2 mt-3">
                  {['PDF', 'DOCX', 'TXT'].map((f) => (
                    <span key={f} className="px-2 py-1 bg-gray-100 rounded text-xs text-gray-500">{f}</span>
                  ))}
                </div>
              </div>
              {cvs.length > 0 && (
                <div className="mt-4 space-y-2">
                  {cvs.map((cv) => (
                    <div key={cv.id} className="flex items-center space-x-3 bg-blue-50 px-4 py-3 rounded-lg border border-blue-200">
                      <span className="text-blue-500 text-xl">📄</span>
                      <span className="text-sm text-gray-700 font-medium truncate">{cv.name}</span>
                      <span className="ml-auto text-xs text-green-600 font-medium">✓ Prêt</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white rounded-2xl shadow p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">🎯 Poste visé</h2>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                className="w-full h-36 px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none transition"
                placeholder="Ex: Développeur React avec TypeScript et Node.js, 3 ans d'expérience..."
              />
              {error && (
                <p className="text-red-500 text-sm mt-2 flex items-center gap-1">
                  <span>⚠️</span> {error}
                </p>
              )}
              <button
                onClick={handleAnalyze}
                disabled={loading || cvs.length === 0 || !prompt.trim()}
                className="w-full mt-4 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-semibold hover:from-blue-700 hover:to-indigo-700 transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? '⏳ Analyse en cours...' : '🚀 Analyser'}
              </button>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">📊 Résultats</h2>
            {loading && (
              <div className="flex flex-col items-center justify-center h-64">
                <div className="animate-spin rounded-full h-14 w-14 border-b-2 border-blue-600 mb-4"></div>
                <p className="text-gray-500 font-medium">L'IA analyse votre CV...</p>
                <p className="text-gray-400 text-sm mt-1">Veuillez patienter</p>
              </div>
            )}
            {!loading && !results && (
              <div className="text-center py-16 text-gray-400">
                <div className="text-6xl mb-4">📊</div>
                <p className="font-medium text-gray-500">Les résultats apparaîtront ici</p>
                <p className="text-sm mt-1">Uploadez un CV et définissez le poste visé</p>
              </div>
            )}
            {results && (
              <div className="space-y-4 max-h-[550px] overflow-y-auto pr-1">
                {results.map((cv) => (
                  <div key={cv.id} className={`border-2 rounded-xl p-4 ${getScoreColor(cv.score)}`}>
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="font-bold text-gray-800 truncate">{cv.name}</h3>
                      <span className={`px-3 py-1 rounded-full font-bold text-sm border ${getScoreColor(cv.score)}`}>
                        {cv.score}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2 mb-3">
                      <div
                        className={`h-2 rounded-full transition-all ${getScoreBar(cv.score)}`}
                        style={{ width: `${cv.score}%` }}
                      />
                    </div>
                    <p className="text-sm text-gray-700 mb-3">{cv.justification}</p>
                    {cv.matchedCriteria?.length > 0 && (
                      <div className="mb-2">
                        <p className="text-xs font-bold text-green-700 mb-1">✅ Points forts</p>
                        <div className="flex flex-wrap gap-1">
                          {cv.matchedCriteria.map((c, i) => (
                            <span key={i} className="text-xs bg-green-50 text-green-700 px-2 py-1 rounded-lg border border-green-200">{c}</span>
                          ))}
                        </div>
                      </div>
                    )}
                    {cv.missingCriteria?.length > 0 && (
                      <div>
                        <p className="text-xs font-bold text-red-700 mb-1">❌ Points manquants</p>
                        <div className="flex flex-wrap gap-1">
                          {cv.missingCriteria.map((c, i) => (
                            <span key={i} className="text-xs bg-red-50 text-red-700 px-2 py-1 rounded-lg border border-red-200">{c}</span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
