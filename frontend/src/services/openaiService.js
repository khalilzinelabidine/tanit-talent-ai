import * as pdfjsLib from 'pdfjs-dist';
import mammoth from 'mammoth';

pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

export const analyzeCVs = async (cvs, prompt) => {
  const results = [];

  for (let i = 0; i < cvs.length; i++) {
    const cv = cvs[i];
    try {
      const cvText = await extractCVText(cv.file);
      if (!cvText || cvText.trim().length === 0) {
        throw new Error("Aucun texte n'a pu être extrait du fichier");
      }
      const analysis = await analyzeWithAI(cvText, prompt);
      results.push({
        id: cv.id,
        name: cv.name,
        score: analysis.score,
        justification: analysis.justification,
        matchedCriteria: analysis.matchedCriteria,
        missingCriteria: analysis.missingCriteria,
      });
    } catch (error) {
      results.push({
        id: cv.id,
        name: cv.name,
        score: 0,
        justification: `Erreur: ${error.message}`,
        error: true,
      });
    }
  }

  return results.sort((a, b) => b.score - a.score);
};

const extractCVText = async (file) => {
  if (file.type === 'application/pdf') return await extractPDFText(file);
  if (file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document')
    return await extractDOCXText(file);
  if (file.type === 'text/plain') return await extractTXTText(file);
  throw new Error(`Format non supporté: ${file.type}`);
};

const extractPDFText = async (file) => {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    let fullText = '';
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      fullText += textContent.items.map((item) => item.str).join(' ') + '\n';
    }
    if (fullText.trim().length === 0) throw new Error('PDF sans texte extractible');
    return cleanText(fullText);
  } catch (error) {
    throw new Error(`Impossible de lire le PDF: ${error.message}`);
  }
};

const extractDOCXText = async (file) => {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer });
    if (!result.value || result.value.trim().length === 0)
      throw new Error('Document DOCX vide');
    return cleanText(result.value);
  } catch (error) {
    throw new Error(`Impossible de lire le DOCX: ${error.message}`);
  }
};

const extractTXTText = async (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const text = reader.result;
      if (!text || text.trim().length === 0) reject(new Error('Fichier texte vide'));
      else resolve(cleanText(text));
    };
    reader.onerror = () => reject(new Error('Erreur lecture fichier'));
    reader.readAsText(file, 'utf-8');
  });
};

const cleanText = (text) =>
  text.replace(/\r\n/g, '\n').replace(/\s+/g, ' ').replace(/\n\s*\n/g, '\n\n').trim();

const analyzeWithAI = async (cvText, prompt) => {
  const OPENAI_API_KEY = process.env.REACT_APP_OPENAI_API_KEY;
  if (OPENAI_API_KEY && OPENAI_API_KEY !== 'votre_cle_api_openai_ici') {
    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${OPENAI_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'gpt-3.5-turbo',
          messages: [
            {
              role: 'system',
              content: `Tu es un expert en recrutement. Analyse le CV selon les critères demandés.
              Retourne uniquement un JSON valide:
              {"score": 0-100, "justification": "explication", "matchedCriteria": [], "missingCriteria": []}`,
            },
            {
              role: 'user',
              content: `Critères: ${prompt}\n\nCV:\n${cvText.substring(0, 4000)}`,
            },
          ],
          temperature: 0.3,
          max_tokens: 500,
        }),
      });
      const data = await response.json();
      return JSON.parse(data.choices[0].message.content);
    } catch (e) {
      return simulateAnalysis(cvText, prompt);
    }
  }
  return simulateAnalysis(cvText, prompt);
};

const simulateAnalysis = (cvText, prompt) => {
  const cvLower = cvText.toLowerCase();
  const promptLower = prompt.toLowerCase();

  const stopWords = ['je','tu','il','elle','nous','vous','ils','elles','le','la','les','un','une','des','du','de','pour','avec','sans','dans','sur','sous','par','et','ou','mais','donc','car','qui','que','quoi','dont','cherche','recherche','veux','avoir'];

  const keywords = promptLower
    .split(/\s+/)
    .filter((w) => w.length > 3 && !stopWords.includes(w))
    .map((w) => w.replace(/[.,!?;:()]/g, ''));

  let matchCount = 0;
  const matchedKeywords = [];
  const missingKeywords = [];

  keywords.forEach((keyword) => {
    const regex = new RegExp(`\\b${keyword}\\w*\\b`, 'i');
    if (regex.test(cvLower)) {
      matchCount++;
      matchedKeywords.push(keyword);
    } else {
      missingKeywords.push(keyword);
    }
  });

  const technicalSkills = ['react','angular','vue','javascript','typescript','node','python','java','php','laravel','django','flask','sql','mongodb','postgresql','mysql','aws','azure','docker','kubernetes','git','agile','scrum'];
  let techBonus = 0;
  technicalSkills.forEach((skill) => {
    if (cvLower.includes(skill) && promptLower.includes(skill)) techBonus += 5;
  });

  let score = keywords.length > 0
    ? Math.min(100, Math.round((matchCount / keywords.length) * 100))
    : 50;
  score = Math.min(100, score + techBonus);
  if (cvText.length > 5000) score = Math.min(100, score + 10);
  else if (cvText.length > 2000) score = Math.min(100, score + 5);
  else if (cvText.length < 500) score = Math.max(0, score - 10);

  let conclusion = '';
  if (score >= 80) conclusion = 'Excellent profil! Correspond parfaitement aux critères.';
  else if (score >= 60) conclusion = 'Bon profil. Correspond bien aux critères.';
  else if (score >= 40) conclusion = 'Profil intéressant mais certains critères sont absents.';
  else conclusion = 'Profil ne correspond pas aux critères recherchés.';

  return {
    score: Math.round(score),
    justification: `Critères analysés: ${keywords.length} | Correspondances: ${matchCount}/${keywords.length} | ${conclusion}`,
    matchedCriteria: matchedKeywords.slice(0, 8).map((k) => `✓ ${k}`),
    missingCriteria: missingKeywords.slice(0, 8).map((k) => `✗ ${k}`),
  };
};
