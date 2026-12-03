import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const MODEL_NAME = 'gemini-4-hydrogen';

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      timeout: 18000,
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function callWithRetry<T>(fn: () => Promise<T>, maxAttempts = 2): Promise<T> {
  let lastErr: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      const msg = err instanceof Error ? err.message : '';
      const isTransient = msg.includes('503') || msg.includes('UNAVAILABLE') || msg.includes('ETIMEDOUT');
      if (!isTransient || attempt === maxAttempts) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 800 * attempt));
    }
  }
  throw lastErr;
}

function handleAiError(err: unknown, res: express.Response) {
  const message = err instanceof Error ? err.message : 'Unexpected AI service error';
  const status =
    message.includes('429') || message.includes('RESOURCE_EXHAUSTED')
      ? 429
      : message.includes('403') || message.includes('PERMISSION_DENIED') || message.includes('API_KEY_INVALID')
        ? 403
        : message.includes('503') || message.includes('UNAVAILABLE')
          ? 503
          : 502;
  console.error('[CareerOS AI Error]', message);
  res.status(status).json({
    error:
      status === 429
        ? 'AI quota limit reached. Please wait a moment and try again, or verify billing in Settings > Secrets.'
        : status === 403
          ? 'Gemini API key permission error. Please verify your key in Settings > Secrets.'
          : status === 503
            ? 'Gemini AI is experiencing temporary high demand. Please wait a few seconds and try again.'
            : 'Unable to reach Gemini AI service right now. Please try again.',
    detail: message,
  });
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    const apiKey = process.env.GEMINI_API_KEY;
    res.json({
      ok: true,
      aiConfigured: Boolean(apiKey && apiKey !== 'MY_GEMINI_API_KEY'),
    });
  });

  app.post('/api/ai/discover', async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const { branch, education, year, skills, interests, careerGoal } = req.body ?? {};
    if (!branch || !education) {
      res.status(400).json({ error: 'Academic branch and education level are required.' });
      return;
    }

    try {
      const prompt = [
        'Recommend exactly 3 realistic, well-differentiated career paths for this college student.',
        `Education: ${education} (${year || 'Current Student'})`,
        `Branch / Major: ${branch}`,
        `Current Skills: ${Array.isArray(skills) ? skills.join(', ') : skills || 'Beginner'}`,
        `Interests: ${Array.isArray(interests) ? interests.join(', ') : interests || 'Exploring options'}`,
        `Career Goal / Preference: ${careerGoal || 'Find clarity and land a strong internship'}`,
        'Return crisp, practical, encouraging guidance tailored to a college student. Avoid buzzwords.',
      ].join('\n');

      const response = await callWithRetry(() =>
        ai.models.generateContent({
          model: MODEL_NAME,
          contents: prompt,
          config: {
            systemInstruction:
              'You are a pragmatic college career strategist. Recommend specific, attainable career paths with concrete skill gaps and realistic entry-level roles.',
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                summary: { type: Type.STRING },
                recommendations: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      id: { type: Type.STRING },
                      title: { type: Type.STRING },
                      category: { type: Type.STRING },
                      fitReason: { type: Type.STRING },
                      dayInLife: { type: Type.STRING },
                      coreSkills: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                      },
                      entryRoles: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                      },
                      estimatedRampWeeks: { type: Type.INTEGER },
                      demandOutlook: { type: Type.STRING },
                    },
                    required: [
                      'id',
                      'title',
                      'category',
                      'fitReason',
                      'dayInLife',
                      'coreSkills',
                      'entryRoles',
                      'estimatedRampWeeks',
                      'demandOutlook',
                    ],
                  },
                },
              },
              required: ['summary', 'recommendations'],
            },
          },
        })
      );

      const raw = (response.text ?? '{}').trim();
      const parsed = JSON.parse(raw);
      res.json(parsed);
    } catch (err) {
      handleAiError(err, res);
    }
  });

  app.post('/api/ai/roadmap', async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const { careerTitle, branch, year, currentSkills, goal } = req.body ?? {};
    if (!careerTitle) {
      res.status(400).json({ error: 'A target career title is required to generate a roadmap.' });
      return;
    }

    try {
      const prompt = [
        `Create a practical 4-phase student learning roadmap for becoming a ${careerTitle}.`,
        `Student background: ${branch || 'College Student'}, ${year || 'Undergraduate'}.`,
        `Existing skills: ${Array.isArray(currentSkills) ? currentSkills.join(', ') : currentSkills || 'None specified'}.`,
        `Target goal: ${goal || 'Internship and entry-level readiness'}.`,
        'Each phase must contain 3 concrete, checkable milestone steps with realistic week estimates and tangible deliverables.',
      ].join('\n');

      const response = await callWithRetry(() =>
        ai.models.generateContent({
          model: MODEL_NAME,
          contents: prompt,
          config: {
            systemInstruction:
              'You design structured, actionable college-to-career learning roadmaps. Keep step titles concise and deliverables specific.',
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                careerTitle: { type: Type.STRING },
                overview: { type: Type.STRING },
                phases: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      id: { type: Type.STRING },
                      phaseTitle: { type: Type.STRING },
                      durationLabel: { type: Type.STRING },
                      focusSummary: { type: Type.STRING },
                      steps: {
                        type: Type.ARRAY,
                        items: {
                          type: Type.OBJECT,
                          properties: {
                            id: { type: Type.STRING },
                            title: { type: Type.STRING },
                            description: { type: Type.STRING },
                            deliverable: { type: Type.STRING },
                            estimatedHours: { type: Type.INTEGER },
                          },
                          required: ['id', 'title', 'description', 'deliverable', 'estimatedHours'],
                        },
                      },
                    },
                    required: ['id', 'phaseTitle', 'durationLabel', 'focusSummary', 'steps'],
                  },
                },
              },
              required: ['careerTitle', 'overview', 'phases'],
            },
          },
        })
      );

      const raw = (response.text ?? '{}').trim();
      const parsed = JSON.parse(raw);
      res.json(parsed);
    } catch (err) {
      handleAiError(err, res);
    }
  });

  app.post('/api/ai/profile-review', async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const { profile, resume, targetCareer } = req.body ?? {};
    if (!profile || !resume) {
      res.status(400).json({ error: 'Profile and resume details are required.' });
      return;
    }

    try {
      const prompt = [
        `Review this college student's resume and LinkedIn positioning for a target role of ${targetCareer || profile.targetCareer || 'Software & Product Roles'}.`,
        `Student: ${profile.name}, ${profile.education} in ${profile.branch} (${profile.year}), University: ${profile.university}.`,
        `Headline: ${resume.headline}`,
        `Summary: ${resume.summary}`,
        `Skills: ${(profile.skills || []).join(', ')}`,
        `Experience / Projects: ${JSON.stringify(resume.experiences || [])}`,
        'Provide constructive resume improvements, rewritten strong impact bullet points, and a ready-to-paste LinkedIn headline + About section.',
      ].join('\n');

      const response = await callWithRetry(() =>
        ai.models.generateContent({
          model: MODEL_NAME,
          contents: prompt,
          config: {
            systemInstruction:
              'You are a university career coach and technical recruiter. Give concrete, honest, jargon-free resume and LinkedIn rewrites tailored to students.',
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                resumeStrengths: { type: Type.ARRAY, items: { type: Type.STRING } },
                resumeImprovements: { type: Type.ARRAY, items: { type: Type.STRING } },
                improvedBullets: { type: Type.ARRAY, items: { type: Type.STRING } },
                linkedinHeadline: { type: Type.STRING },
                linkedinAbout: { type: Type.STRING },
                linkedinChecklist: { type: Type.ARRAY, items: { type: Type.STRING } },
              },
              required: [
                'resumeStrengths',
                'resumeImprovements',
                'improvedBullets',
                'linkedinHeadline',
                'linkedinAbout',
                'linkedinChecklist',
              ],
            },
          },
        })
      );

      const raw = (response.text ?? '{}').trim();
      const parsed = JSON.parse(raw);
      res.json(parsed);
    } catch (err) {
      handleAiError(err, res);
    }
  });

  app.post('/api/ai/chat', async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const { messages, studentContext } = req.body ?? {};
    if (!Array.isArray(messages) || messages.length === 0) {
      res.status(400).json({ error: 'At least one chat message is required.' });
      return;
    }

    try {
      const contextSummary = studentContext
        ? [
            `Student Profile: ${studentContext.name || 'Student'}, ${studentContext.education || ''} in ${studentContext.branch || 'General'} (${studentContext.year || ''}).`,
            `Target Career: ${studentContext.targetCareer || 'Undecided'}.`,
            `Skills: ${(studentContext.skills || []).join(', ') || 'Not listed'}.`,
            `Roadmap Progress: ${studentContext.completedSteps ?? 0} of ${studentContext.totalSteps ?? 0} steps completed.`,
            `Portfolio Projects: ${studentContext.projectCount ?? 0}.`,
            `Tracked Applications: ${studentContext.applicationCount ?? 0}.`,
          ].join(' ')
        : '';

      const formattedConversation = messages
        .slice(-12)
        .map((m: { role: string; text: string }) => `${m.role === 'user' ? 'Student' : 'CareerOS Mentor'}: ${m.text}`)
        .join('\n\n');

      const response = await callWithRetry(() =>
        ai.models.generateContent({
          model: MODEL_NAME,
          contents: `${contextSummary ? `Context — ${contextSummary}\n\n` : ''}Conversation:\n${formattedConversation}\n\nRespond directly as the CareerOS AI Career Mentor.`,
          config: {
            systemInstruction:
              'You are the CareerOS AI Career Mentor helping college students move from career confusion to clarity. Give clear, structured, actionable advice using concise paragraphs and bullet points. Tailor guidance to the student context provided. Never invent fake job openings or false guarantees.',
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          },
        })
      );

      const reply = (response.text ?? '').trim();
      if (!reply) {
        res.status(502).json({ error: 'AI returned an empty response. Please try again.' });
        return;
      }

      res.json({ reply });
    } catch (err) {
      handleAiError(err, res);
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CareerOS server listening on http://localhost:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start CareerOS server:', err);
  process.exit(1);
});
