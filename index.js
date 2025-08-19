import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { error } from 'console';

// Tambahan setup untuk __dirname untuk ESM (import style)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Inisialisasi Express app
const app = express();

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY});

const GEMINI_MODEL = 'gemini-2.5-flash';

app.use(cors());
app.use(express.json());  

app.use(express.static(path.join(__dirname, 'public')));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server is running on port ${PORT}`));


//Fungsi pengecekan isi response dari gemini sdk
function extractText(resp){
    try {
        const text =
            resp?.responses?.candidates?.[0]?.content?.parts?.[0]?.text ??
            resp?.candidates?.[0]?.content?.parts?.[0]?.text ??
            resp?.response?.candidates?.[0]?.content?.text ;

        return text ?? JSON.stringify(resp, null, 2);
    } catch (err){
        console.error('Error extracting text:', err);
        return JSON.stringify(resp, null, 2);
    }
}

app.post('/api/chat', async (req, res) => {
    try{
        const { message } = req.body;
        if (!Array.isArray(message)) throw new Error('Message must be an array');
        const contents = message.map(msg => ({
            role: msg.role,
            parts: [{ text: msg.content }]
        }));

        const resp = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents
        });
        res.json({result: extractText(resp)});
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});