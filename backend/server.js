require('dotenv').config();
const express = require('express');
const multer = require('multer');
const cors = require('cors');
const pdfParse = require('pdf-parse');
const axios = require('axios');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());
const upload = multer({ storage: multer.memoryStorage() });


async function generateText(model, prompt) {
  try {
    console.log(`\n [Generate] model=${model}`);
    console.log(" prompt preview:", prompt.slice(0,200));
    const res = await axios.post(
      'http://ollama:11434/api/generate',
      { model, prompt, stream: false },
      { headers: { 'Content-Type': 'application/json' } }
    );
    return res.data.response || "Pas de réponse d'Ollama.";
  } catch (err) {
    console.error(' Erreur Generate:', err.message);
    return "Erreur lors de l'appel à Ollama.";
  }
}

/**
 * Appelle l'endpoint /api/generate d'Ollama pour décrire une image.
 * - model: 'llava'
 * - prompt: instruction (depuis .env)
 * - images: [base64]
 */
async function describeImage(model, prompt, base64Image) {
  try {
    const payload = { model, prompt, images: [base64Image], stream: false };
    console.log(`\n[Generate Image] model=${model}`);
    console.log(" prompt:", prompt.slice(0,100));
    console.log(" images[0] size:", base64Image.length);
    const res = await axios.post(
      'http://ollama:11434/api/generate',
      payload,
      { headers: { 'Content-Type': 'application/json' } }
    );
    return res.data.response || "Pas de réponse d'Ollama.";
  } catch (err) {
    console.error(' Erreur Image Generate:', err.message);
    return "Erreur lors de l'appel à Ollama pour l'image.";
  }
}

app.post('/analyze', upload.single('file'), async (req, res) => {
  try {
    const { file, body: { action } } = req;
    if (!file || !action) {
      return res.status(400).json({ error: "Fichier ou action manquant." });
    }
    console.log(`\n [Analyse reçue] ${file.originalname} → ${action}`);

    let aiResponse = '';

    if (action === 'resumer' && file.mimetype === 'application/pdf') {
      // 1) Extraction texte
      const pdfData = await pdfParse(file.buffer);
      const text = pdfData.text.replace(/\s+/g,' ').trim();
      console.log("Texte PDF extrait (début):", text.slice(0,200));

      // 2) Construire prompt
      const snippet      = text.slice(0, 2000);
      const instruction  = process.env.PROMPT_PDF || '';
      const prompt       = `Voici le texte à résumer :\n\n${snippet}\n\nInstruction :\n${instruction}`;

      // 3) Générer le résumé
      aiResponse = await generateText(process.env.MODEL_PDF || 'mistral', prompt);

    } else if (action === 'decrire' && file.mimetype.startsWith('image/')) {
      // 1) Encoder image
      const base64 = file.buffer.toString('base64');

      // 2) Générer la description
      aiResponse = await describeImage(
        process.env.MODEL_IMG || 'llava',
        process.env.PROMPT_IMG || '',
        base64
      );

    } else {
      return res.status(400).json({ error: "Type de fichier non supporté pour cette action." });
    }

    // 4) Enregistrer et renvoyer la réponse
    const outDir = path.join(__dirname, 'uploads');
    if (!fs.existsSync(outDir)) fs.mkdirSync(outDir);
    const outPath = path.join(outDir, `${action}_${file.originalname}.txt`);
    fs.writeFileSync(outPath, aiResponse, 'utf-8');

    res.download(outPath, err => {
      fs.unlinkSync(outPath);
      if (err) console.error(' Erreur envoi fichier:', err);
    });

  } catch (err) {
    console.error(' Erreur /analyze:', err);
    res.status(500).json({ error: 'Erreur interne du serveur.' });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(` Backend running on http://localhost:${PORT}`);
});
