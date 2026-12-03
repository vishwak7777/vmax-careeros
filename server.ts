import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '100kb' }));

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    aiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
  });
});

app.post('/api/agent', async (req, res) => {
  try {
    const body = req.body as {
      prompt?: unknown;
      studentName?: unknown;
      studentGoal?: unknown;
      skills?: unknown;
      completedCount?: unknown;
      totalTasks?: unknown;
    };

    const prompt = typeof body.prompt === 'string' ? body.prompt.trim().slice(0, 1000) : '';
    const studentName = typeof body.studentName === 'string' ? body.studentName.trim().slice(0, 120) : 'Student';
    const studentGoal = typeof body.studentGoal === 'string' ? body.studentGoal.trim().slice(0, 200) : '';
    const skills = Array.isArray(body.skills)
      ? body.skills.filter((s): s is string => typeof s === 'string').slice(0, 20)
      : [];
    const completedCount = typeof body.completedCount === 'number' ? body.completedCount : 0;
    const totalTasks = typeof body.totalTasks === 'number' ? body.totalTasks : 0;

    if (!prompt) {
      res.status(400).json({ error: 'Prompt is required.' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'Live Gemini AI is not configured yet. Add GEMINI_API_KEY in Settings > Secrets, or switch to Smart Demo Mode.',
      });
      return;
    }

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `Student context:\n- Name: ${studentName}\n- ${studentGoal}\n- Verified skills: ${skills.join(', ')}\n- Weekly progress: ${completedCount}/${totalTasks} tasks completed\n\nStudent asks: ${prompt}`,
      config: {
        systemInstruction:
          'You are CareerOS, a personal AI career agent for students. Keep every reply concise (under 65 words), encouraging, specific, and immediately actionable. Use plain text only without HTML tags or markdown headings.',
        thinkingConfig: {
          thinkingLevel: ThinkingLevel.LOW,
        },
      },
    });

    const reply = response.text?.trim();
    if (!reply) {
      res.status(502).json({ error: 'The AI agent returned an empty response. Please try again.' });
      return;
    }

    res.json({ reply });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to reach CareerOS AI agent.';
    const lower = message.toLowerCase();
    const status =
      lower.includes('api_key_invalid') || lower.includes('permission_denied')
        ? 403
        : lower.includes('resource_exhausted') || lower.includes('429')
          ? 429
          : 500;

    res.status(status).json({ error: message });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CareerOS server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start CareerOS server:', err);
  process.exit(1);
});
