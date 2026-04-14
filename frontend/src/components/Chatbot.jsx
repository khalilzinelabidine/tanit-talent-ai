import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

// ─── Chatbot flottant pour Tanit-Talent AI ───────────────────────────────────
// Intégration : copier dans frontend/src/components/Chatbot.jsx
// Puis dans App.jsx : import Chatbot from './components/Chatbot';
//                    et ajouter <Chatbot /> après </Routes>
// ─────────────────────────────────────────────────────────────────────────────

const SYSTEM_PROMPT = `Tu es Tanit, l'assistant IA de la plateforme Tanit-Talent AI — une plateforme de recrutement intelligente.

Tu aides :
- Les **candidats** : conseils CV, lettres de motivation, préparation entretiens, compétences, recherche d'emploi.
- Les **recruteurs** : rédiger des offres d'emploi, critères de sélection, questions d'entretien, évaluer des profils.
- Les **admins** : questions générales sur la plateforme.

Tu réponds toujours en français, de façon concise, bienveillante et professionnelle.
Si on te demande quelque chose hors de ton domaine (recrutement / emploi / carrière), redirige poliment.`;

const roleGradient = {
  candidat:  'from-blue-600 to-indigo-600',
  recruteur: 'from-purple-600 to-pink-600',
  admin:     'from-red-600 to-orange-600',
};
const roleBubbleBg = {
  candidat:  'bg-blue-600',
  recruteur: 'bg-purple-600',
  admin:     'bg-red-600',
};

const SUGGESTIONS = {
  candidat: [
    'Comment améliorer mon CV ?',
    'Aide-moi à écrire une lettre de motivation',
    'Comment me préparer à un entretien ?',
  ],
  recruteur: [
    "Rédige une offre d'emploi pour un dev React",
    'Quels critères pour sélectionner un senior ?',
    "Questions d'entretien pour un data analyst",
  ],
  admin: [
    "Qu'est-ce que Tanit-Talent AI ?",
    'Comment gérer les utilisateurs ?',
  ],
};

// ─── Fallback riche (sans clé API) ───────────────────────────────────────────
const FALLBACK_RULES = [
  {
    keys: ['cv', 'curriculum', 'améliorer', 'optimiser', 'structurer', 'rediger cv', 'rédiger cv'],
    reply: `Voici les clés d'un CV solide :\n\n**Structure recommandée**\n1. En-tête : nom, contact, LinkedIn/GitHub\n2. Résumé professionnel (3 lignes max)\n3. Compétences techniques (mots-clés du poste visé)\n4. Expériences (ordre anti-chronologique)\n5. Formation\n6. Langues & certifications\n\n**Conseils clés**\n- Quantifiez vos résultats ("Réduction des bugs de 30%")\n- Adaptez les mots-clés à chaque offre\n- Maximum 1-2 pages selon l'expérience\n- Format PDF, lisible par les ATS`,
  },
  {
    keys: ['lettre', 'motivation', 'cover'],
    reply: `Une lettre de motivation efficace en **3 paragraphes** :\n\n**§1 — L'accroche (pourquoi EUX)**\nMontrez que vous connaissez l'entreprise : projet récent, valeurs, secteur.\n\n**§2 — Ce que vous apportez**\n2-3 compétences clés + preuves concrètes tirées de votre parcours.\n\n**§3 — L'appel à l'action**\n"Je serais ravi d'échanger lors d'un entretien…"\n\n**Règles d'or :** max 300 mots, ton pro mais humain, jamais copier-coller d'une offre à l'autre.`,
  },
  {
    keys: ['entretien', 'interview', 'preparer entretien', 'préparer entretien'],
    reply: `**Préparer un entretien en 5 étapes :**\n\n1. **Recherche** : actualité de l'entreprise, culture, concurrents\n2. **Méthode STAR** pour vos exemples (Situation, Tâche, Action, Résultat)\n3. **Questions fréquentes** : "Parlez-moi de vous", "Vos points forts/faibles", "Où vous voyez-vous dans 5 ans ?"\n4. **Préparez vos questions** : montrez de la curiosité (roadmap, équipe, onboarding)\n5. **Logistique** : arrivez 10 min avant, tenue adaptée, copie du CV\n\n**En distanciel :** testez caméra, micro, fond neutre 30 min avant.`,
  },
  {
    keys: ['salaire', 'remuneration', 'rémunération', 'negocier', 'négocier', 'pretention', 'prétention'],
    reply: `**Négocier son salaire :**\n\n- Renseignez-vous sur les fourchettes du marché (LinkedIn Salary, Glassdoor)\n- Ne donnez pas un chiffre en premier — demandez la fourchette prévue\n- Appuyez-vous sur vos réalisations concrètes pour justifier\n- Pensez au package complet : télétravail, formation, congés, avantages\n\n**Formule utile :** "Sur la base de mon expérience et des standards du marché, je vise entre X et Y, mais je reste ouvert à discuter."`,
  },
  {
    keys: ['offre', 'annonce', 'rediger offre', 'rédiger offre', 'publier'],
    reply: `**Rédiger une offre d'emploi attractive :**\n\n1. **Titre clair** : "Développeur React Senior — CDI — Télétravail partiel"\n2. **Contexte** : présenter brièvement l'entreprise et l'équipe\n3. **Missions** : liste courte (5-7 points) de ce que fera vraiment le candidat\n4. **Profil recherché** : distinguez "requis" vs "souhaité"\n5. **Conditions** : rémunération (fourchette), localisation, avantages\n\n**À éviter :** les formules vagues ("dynamique"), les listes de 20 critères, et l'absence de fourchette salariale.`,
  },
  {
    keys: ['question entretien', 'questions entretien', 'recruter', 'evaluer candidat', 'évaluer candidat'],
    reply: `**Questions d'entretien efficaces :**\n\n**Comportementales (méthode STAR)**\n- "Décrivez une situation où vous avez géré un projet sous pression."\n- "Parlez d'un échec et ce que vous en avez appris."\n\n**Techniques**\n- Exercice pratique, étude de cas, ou revue de code selon le poste\n\n**Motivation**\n- "Qu'est-ce qui vous attire dans ce rôle précisément ?"\n- "Comment vous voyez-vous évoluer ?"\n\n**À éviter :** questions fermées (oui/non) et questions discriminatoires.`,
  },
  {
    keys: ['competence', 'compétence', 'skill', 'hard skill', 'soft skill', 'formation'],
    reply: `**Hard skills vs Soft skills :**\n\n**Hard skills** (techniques, mesurables)\nEx : React, Python, SQL, gestion de projet\n→ À lister avec niveau (débutant / intermédiaire / expert)\n\n**Soft skills** (comportementaux)\nEx : communication, adaptabilité, esprit d'équipe\n→ À illustrer avec des exemples concrets, pas juste nommés\n\n**Conseil :** les recruteurs cherchent ~60% hard skills et ~40% soft skills pour la plupart des postes tech.`,
  },
  {
    keys: ['teletravail', 'télétravail', 'remote', 'distanciel', 'hybride'],
    reply: `**Télétravail & travail hybride :**\n\n- Précisez vos attentes dès le premier entretien\n- Demandez : nombre de jours/semaine, équipement fourni, plages horaires fixes ?\n- Si vous postulez à distance : mentionnez votre organisation et vos outils (Slack, Notion, Git…)\n- Sur votre CV : "Disponible en télétravail" ou "Ouvert à la mobilité" selon votre situation`,
  },
  {
    keys: ['reconversion', 'changer', 'nouveau secteur', 'carriere', 'carrière'],
    reply: `**Réussir une reconversion professionnelle :**\n\n1. **Bilan de compétences** : identifiez vos compétences transférables\n2. **Formation** : bootcamp, certification, MOOC (Coursera, OpenClassrooms…)\n3. **Réseau** : LinkedIn, meetups, anciens collègues dans le secteur cible\n4. **Portfolio** : projets personnels pour prouver vos nouvelles compétences\n5. **Progression** : stage ou mission freelance pour démarrer\n\nUne reconversion réussie prend en moyenne 6 à 18 mois. Soyez stratégique.`,
  },
  {
    keys: ['critere', 'critère', 'selection', 'sélection', 'scoring', 'classer'],
    reply: `**Définir des critères de sélection objectifs :**\n\n1. Listez les compétences **indispensables** (éliminatoires si absentes)\n2. Ajoutez les compétences **souhaitées** (bonus)\n3. Pondérez chaque critère (ex : 40% technique, 30% expérience, 30% soft skills)\n4. Utilisez une grille identique pour tous les candidats\n\nL'outil d'analyse IA de Tanit-Talent classe automatiquement vos CVs selon ces critères — essayez la section "Analyser des CVs" !`,
  },
  {
    keys: ['linkedin', 'profil linkedin', 'reseau', 'réseau'],
    reply: `**Optimiser son LinkedIn :**\n\n- **Photo** : fond neutre, tenue professionnelle, sourire naturel\n- **Titre** : votre valeur en une ligne, pas juste votre titre ("Développeur Full-Stack | React · Node · Open to work")\n- **Résumé** : 3-5 lignes sur qui vous êtes, ce que vous faites, ce que vous cherchez\n- **Expériences** : bullet points avec résultats chiffrés\n- **Mots-clés** : répétez les termes de votre secteur pour l'algorithme\n- **Activité** : likez, commentez, publiez — la visibilité est clé`,
  },
  {
    keys: ['freelance', 'independant', 'indépendant', 'auto-entrepreneur'],
    reply: `**Passer au freelance :**\n\n1. **Constituez un filet de sécurité** : 3-6 mois de charges avant de sauter\n2. **Définissez votre TJM** (Taux Journalier Moyen) : charges × 2.5 environ\n3. **Portfolio** : 3-5 projets représentatifs\n4. **Prospection** : LinkedIn, plateformes (Malt, Upwork, Toptal), réseau personnel\n5. **Administratif** : statut (auto-entrepreneur, SASU…), contrats, facturation\n\nDébuter avec une mission longue (3-6 mois) réduit le risque.`,
  },
  {
    keys: ['tanit', 'plateforme', 'comment utiliser', 'fonctionner', 'fonctionnement'],
    reply: `**Tanit-Talent AI** est une plateforme de recrutement intelligente :\n\n**Candidats 👤**\n- Analyse IA de votre CV avec score de compatibilité\n- Gestion de votre profil\n\n**Recruteurs 🏢**\n- Analyse et classement automatique de jusqu'à 50 CVs\n- Score IA par candidat avec critères matchés/manquants\n\n**Admins ⚙️**\n- Gestion complète des utilisateurs\n\nL'IA analyse les CVs en PDF, DOCX ou TXT.`,
  },
];

function fallbackReply(question) {
  const q = question
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  for (const rule of FALLBACK_RULES) {
    if (
      rule.keys.some((k) =>
        q.includes(k.normalize('NFD').replace(/[\u0300-\u036f]/g, ''))
      )
    ) {
      return rule.reply;
    }
  }

  return "Je suis **Tanit**, votre assistant recrutement IA 🧠\n\nJe peux vous aider sur :\n- Améliorer votre **CV**\n- Rédiger une **lettre de motivation**\n- Préparer un **entretien**\n- Négocier votre **salaire**\n- Rédiger une **offre d'emploi**\n- Définir des **critères de sélection**\n- Gérer votre **LinkedIn** ou une **reconversion**\n\nPosez-moi votre question !";
}

// ─── Appel OpenAI ─────────────────────────────────────────────────────────────
async function askAI(messages, apiKey) {
  if (apiKey && apiKey !== 'votre_cle_api_openai_ici') {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-3.5-turbo',
        messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...messages],
        temperature: 0.65,
        max_tokens: 500,
      }),
    });
    const data = await res.json();
    if (data.choices?.[0]?.message?.content) {
      return data.choices[0].message.content.trim();
    }
    throw new Error('Réponse invalide');
  }
  return fallbackReply(messages[messages.length - 1]?.content || '');
}

// ─── Rendu markdown basique (**bold**, sauts de ligne) ────────────────────────
function renderText(text) {
  return text.split('\n').map((line, i) => {
    const parts = line.split(/\*\*(.*?)\*\*/g);
    return (
      <p key={i} className={i > 0 ? 'mt-1' : ''}>
        {parts.map((part, j) =>
          j % 2 === 1 ? <strong key={j}>{part}</strong> : part
        )}
      </p>
    );
  });
}

// ─── Composant principal ──────────────────────────────────────────────────────
export default function Chatbot() {
  const { user } = useAuth();
  const role        = user?.role || 'candidat';
  const gradient    = roleGradient[role]   || roleGradient.candidat;
  const bubbleBg    = roleBubbleBg[role]   || roleBubbleBg.candidat;
  const suggestions = SUGGESTIONS[role]    || SUGGESTIONS.candidat;
  const apiKey      = process.env.REACT_APP_OPENAI_API_KEY;

  const [open, setOpen]         = useState(false);
  const [input, setInput]       = useState('');
  const [loading, setLoading]   = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: `Bonjour ${user?.nom?.split(' ')[0] || ''} 👋 Je suis **Tanit**, votre assistant IA.\nComment puis-je vous aider aujourd'hui ?`,
    },
  ]);

  const bottomRef = useRef(null);
  const inputRef  = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 150);
  }, [open]);

  const send = async (text) => {
    const content = (text || input).trim();
    if (!content || loading) return;
    setInput('');

    const history = [...messages, { role: 'user', content }];
    setMessages(history);
    setLoading(true);

    try {
      const reply = await askAI(
        history.map(({ role, content }) => ({ role, content })),
        apiKey
      );
      setMessages([...history, { role: 'assistant', content: reply }]);
    } catch {
      setMessages([
        ...history,
        { role: 'assistant', content: "Désolé, une erreur s'est produite. Réessayez dans un instant." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* ── Bouton flottant ── */}
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label="Ouvrir l'assistant Tanit"
        className={`fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-gradient-to-br ${gradient}
          shadow-lg hover:shadow-xl flex items-center justify-center text-white text-2xl
          transition-all duration-200 hover:scale-110 active:scale-95`}
      >
        {open ? '✕' : '🧠'}
      </button>

      {/* ── Fenêtre de chat ── */}
      {open && (
        <div
          className="fixed bottom-24 right-6 z-50 w-80 sm:w-96 bg-white rounded-2xl shadow-2xl
            flex flex-col overflow-hidden border border-gray-100"
          style={{ maxHeight: '540px' }}
        >
          {/* Header */}
          <div className={`bg-gradient-to-r ${gradient} px-4 py-3 flex items-center gap-3`}>
            <div className="w-9 h-9 rounded-full bg-white bg-opacity-20 flex items-center justify-center text-lg shrink-0">
              🧠
            </div>
            <div>
              <p className="text-white font-bold text-sm leading-tight">Tanit Assistant</p>
              <p className="text-white text-opacity-75 text-xs">Conseiller recrutement IA</p>
            </div>
            <div className="ml-auto flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              <span className="text-white text-opacity-75 text-xs">En ligne</span>
            </div>
          </div>

          {/* Messages */}
          <div
            className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50"
            style={{ minHeight: 0, maxHeight: '330px' }}
          >
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                {msg.role === 'assistant' && (
                  <div className={`w-7 h-7 rounded-full ${bubbleBg} flex items-center justify-center
                    text-white text-xs mr-2 mt-0.5 shrink-0`}>
                    🧠
                  </div>
                )}
                <div
                  className={`max-w-xs px-3 py-2 rounded-2xl text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? `bg-gradient-to-br ${gradient} text-white rounded-br-sm`
                      : 'bg-white text-gray-800 shadow-sm rounded-bl-sm border border-gray-100'
                  }`}
                >
                  {renderText(msg.content)}
                </div>
              </div>
            ))}

            {/* Indicateur de frappe */}
            {loading && (
              <div className="flex justify-start">
                <div className={`w-7 h-7 rounded-full ${bubbleBg} flex items-center justify-center
                  text-white text-xs mr-2 mt-0.5 shrink-0`}>
                  🧠
                </div>
                <div className="bg-white shadow-sm border border-gray-100 rounded-2xl rounded-bl-sm px-4 py-3">
                  <div className="flex gap-1">
                    {[0, 1, 2].map((n) => (
                      <span
                        key={n}
                        className={`w-2 h-2 rounded-full ${bubbleBg} opacity-70 animate-bounce`}
                        style={{ animationDelay: `${n * 0.15}s` }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Suggestions rapides (premier message uniquement) */}
          {messages.length === 1 && (
            <div className="px-3 pb-2 pt-1 bg-gray-50 flex flex-wrap gap-1.5">
              {suggestions.map((s) => (
                <button
                  key={s}
                  onClick={() => send(s)}
                  className="text-xs px-2.5 py-1.5 rounded-full border border-gray-200 bg-white
                    text-gray-600 hover:border-blue-300 hover:text-blue-600 transition-colors"
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          {/* Zone de saisie */}
          <div className="p-3 border-t border-gray-100 bg-white flex gap-2">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && send()}
              placeholder="Posez votre question..."
              disabled={loading}
              className="flex-1 text-sm px-3 py-2 rounded-xl border border-gray-200
                focus:outline-none focus:ring-2 focus:ring-blue-300 bg-gray-50
                placeholder-gray-400 disabled:opacity-50"
            />
            <button
              onClick={() => send()}
              disabled={!input.trim() || loading}
              className={`w-9 h-9 rounded-xl bg-gradient-to-br ${gradient} text-white
                flex items-center justify-center shrink-0 hover:opacity-90
                transition-opacity disabled:opacity-40`}
            >
              <svg className="w-4 h-4 rotate-90" fill="currentColor" viewBox="0 0 24 24">
                <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
              </svg>
            </button>
          </div>
        </div>
      )}
    </>
  );
}
