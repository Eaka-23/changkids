import dotenv from 'dotenv';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL_NAME = 'gemini-4-hydrogen';

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in server environment.');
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

function handleApiError(res: express.Response, err: unknown, fallbackMessage: string) {
  console.error('Gemini API Error:', err);
  const message = err instanceof Error ? err.message : String(err);
  const status = message.includes('GEMINI_API_KEY') ? 500 : 502;
  res.status(status).json({ error: message || fallbackMessage });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1.5mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // AGENT 01 — CHANGKID MASTER (Home Prompt / Spark -> Master Creative Plan + Project Brief)
  app.post('/api/agents/master-plan', async (req, res) => {
    try {
      const { rawPrompt, role, venueType, durationMinutes, castSize } = req.body ?? {};
      if (!rawPrompt || typeof rawPrompt !== 'string') {
        res.status(400).json({ error: 'กรุณาระบุโจทย์หรือไอเดียตั้งต้นก่อนเริ่มใช้งาน Master Agent' });
        return;
      }

      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `คุณคือ AGENT 01 — CHANGKID MASTER (Creative Showrunner & Agent Orchestrator)
บทบาทผู้ใช้งาน: ${role || 'Creative Show'}
คำสั่งตั้งต้นจากผู้ใช้งาน: "${rawPrompt}"
บริบทเบื้องต้น: เวที="${venueType || 'ยังไม่ได้ระบุ'}", ความยาว=${durationMinutes || 5} นาที, นักแสดง=${castSize || 8} คน

สร้าง Master Creative Plan เป็นโครงสร้าง Project Information + Creative Brief + Search Keywords เพื่อให้ Agents อื่นๆ ทำงานต่อได้ทันที ใช้ภาษาไทยที่คมชัด ทันสมัยแบบ Creative Studio มืออาชีพ`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              projectTitle: { type: Type.STRING },
              projectType: { type: Type.STRING },
              venueType: { type: Type.STRING },
              targetAudience: { type: Type.STRING },
              theme: { type: Type.STRING },
              objective: { type: Type.STRING },
              coreMessage: { type: Type.STRING },
              emotionalArc: { type: Type.STRING },
              constraints: { type: Type.STRING },
              painPointSpark: { type: Type.STRING },
              recommendedSearchKeywords: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              orchestratorPlan: { type: Type.STRING },
            },
            required: [
              'projectTitle',
              'projectType',
              'venueType',
              'targetAudience',
              'theme',
              'objective',
              'coreMessage',
              'emotionalArc',
              'constraints',
              'painPointSpark',
              'recommendedSearchKeywords',
              'orchestratorPlan',
            ],
          },
        },
      });

      res.json(JSON.parse((response.text ?? '{}').trim()));
    } catch (err) {
      handleApiError(res, err, 'Master Agent ไม่สามารถประมวลผลได้ในขณะนี้');
    }
  });

  // AGENT 02 — DNA AGENT (Creative DNA Profile Analyzer)
  app.post('/api/agents/dna', async (req, res) => {
    try {
      const { profile } = req.body ?? {};
      if (!profile || !profile.displayName) {
        res.status(400).json({ error: 'ไม่พบข้อมูล Creative Profile สำหรับวิเคราะห์' });
        return;
      }

      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `คุณคือ AGENT 02 — DNA AGENT (Creative Identity & Artist Analyst)
จงสังเคราะห์ข้อมูลที่ผู้ใช้กรอกจริง (User-Provided Facts) เพื่อสร้าง AI Creative DNA Report
ข้อกำหนดด้านจริยธรรม AI: ห้ามแอบอ้างข้อเท็จจริงที่ผู้ใช้ไม่ได้ระบุ ให้ระบุชัดว่าเป็นข้อเสนอแนะเชิงสร้างสรรค์จาก AI เพื่อต่อยอดตัวตน

ข้อมูลจากผู้ใช้:
- ชื่อ/ฉายา: ${profile.displayName} (${profile.stageName || '-'})
- บทบาท: ${profile.role} | สังกัด: ${profile.studioName || '-'}
- การศึกษา/อาชีพ: ${profile.educationOrCareer || '-'}
- แนวเพลงที่ชอบ: ${profile.favoriteGenres || '-'}
- ศิลปินต้นแบบ: ${profile.idolArtists || '-'}
- นิยามตัวเอง 3 คำ: ${profile.threeWords || '-'}
- สไตล์การสร้างสรรค์: ${profile.creativeStyle || '-'}
- ทักษะการแสดง: ${(profile.skills || []).join(', ') || '-'}
- จุดแข็ง: ${(profile.strengths || []).join(', ') || '-'}
- โชว์ในฝัน: ${profile.dreamShow || '-'}`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              creativeIdentity: { type: Type.STRING },
              creativePersonality: { type: Type.STRING },
              creativeStyle: { type: Type.STRING },
              performanceDna: { type: Type.STRING },
              visualDna: { type: Type.STRING },
              creativeStrengths: { type: Type.STRING },
              creativeInterests: { type: Type.STRING },
              creativePotential: { type: Type.STRING },
              recommendedReferenceDirection: { type: Type.STRING },
            },
            required: [
              'creativeIdentity',
              'creativePersonality',
              'creativeStyle',
              'performanceDna',
              'visualDna',
              'creativeStrengths',
              'creativeInterests',
              'creativePotential',
              'recommendedReferenceDirection',
            ],
          },
        },
      });

      res.json(JSON.parse((response.text ?? '{}').trim()));
    } catch (err) {
      handleApiError(res, err, 'DNA Agent ไม่สามารถวิเคราะห์ข้อมูลได้ในขณะนี้');
    }
  });

  // AGENT 03 — REFERENCE AGENT (Real Google Search Grounding — NO fabricated URLs)
  app.post('/api/agents/search-refs', async (req, res) => {
    try {
      const { query, category, dnaSummary } = req.body ?? {};
      if (!query || typeof query !== 'string') {
        res.status(400).json({ error: 'กรุณาพิมพ์คำค้นหา Reference' });
        return;
      }

      const ai = getAiClient();
      const groundedResp = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `คุณคือ AGENT 03 — REFERENCE AGENT (Creative Researcher)
ค้นหาการแสดงจริง คอนเสิร์ต งานออกแบบเวที การออกแบบท่าเต้น หรือเทศกาลศิลปะการแสดงที่มีอยู่จริงบนเว็บ (YouTube, Vimeo, เว็บไซต์สตูดิโอ, บทความออกแบบเวที) ที่เกี่ยวข้องกับคำค้นหา: "${query}"
หมวดหมู่ที่สนใจ: ${category || 'ทุกหมวดหมู่'}
${dnaSummary ? `บริบท Creative DNA: ${dnaSummary}` : ''}

อธิบายเหตุผลเชิงสร้างสรรค์ว่าทำไมผลงานที่ค้นพบจึงน่าสนใจในการนำมาต่อยอดเป็น Reference โชว์ และแนะนำ Search Keywords เพิ่มเติมสำหรับไปค้นต่อใน YouTube / Pinterest / TikTok`,
        config: {
          tools: [{ googleSearch: {} }],
        },
      });

      const chunks = groundedResp.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
      const groundedResults = chunks
        .filter((c) => c.web?.uri && c.web?.title)
        .slice(0, 8)
        .map((c) => {
          const uri = c.web?.uri ?? '';
          let platform = 'Web Article';
          if (uri.includes('youtube.com') || uri.includes('youtu.be')) platform = 'YouTube';
          else if (uri.includes('vimeo.com')) platform = 'Vimeo';
          else if (uri.includes('pinterest.')) platform = 'Pinterest';
          else if (uri.includes('instagram.com')) platform = 'Instagram';
          else if (uri.includes('tiktok.com')) platform = 'TikTok';

          return {
            title: c.web?.title ?? 'Untitled Reference',
            sourceName: new URL(uri).hostname.replace(/^www\./, ''),
            url: uri,
            platform,
            category: category || 'Stage Design',
            keywords: [query.slice(0, 32), platform, 'Live Grounded'],
            creativeInsight: 'ผลลัพธ์จาก Google Search Grounding — กด ANALYZE REF เพื่อถอดรหัสองค์ประกอบการแสดง',
            verificationStatus: 'Google Search Grounded' as const,
          };
        });

      res.json({
        summary: groundedResp.text ?? '',
        results: groundedResults,
      });
    } catch (err) {
      handleApiError(res, err, 'Reference Agent ไม่สามารถค้นหาได้ในขณะนี้');
    }
  });

  // AGENT 04 — INSIGHT AGENT (Reference Breakdown & Creative Opportunities)
  app.post('/api/agents/analyze-reference', async (req, res) => {
    try {
      const { title, category, platform, sourceUrl, moodNotes, projectContext } = req.body ?? {};
      if (!title || typeof title !== 'string') {
        res.status(400).json({ error: 'กรุณาระบุชื่อ Reference ที่ต้องการวิเคราะห์' });
        return;
      }

      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `คุณคือ AGENT 04 — INSIGHT AGENT (Creative Reference Analyst)
จงถอดรหัส Reference เพื่อค้นหา Creative Opportunities โดยต้องแยกแยะให้ชัดเจน:
- หากไม่มีการเข้าถึงไฟล์วิดีโอหรือภาพเต็ม ให้ระบุอย่างตรงไปตรงมาว่าเป็นการวิเคราะห์เชิงแนวคิดจากชื่อเรื่อง บันทึกของผู้ใช้ และบริบทอ้างอิง ไม่แอบอ้างว่าได้รับชมคลิปทั้งหมดแล้ว

ข้อมูล Reference:
- Title: ${title}
- Platform: ${platform || 'Manual / Studio'}
- Category: ${category || 'Stage Design'}
- Original URL: ${sourceUrl || 'ไม่มี'}
- บันทึกความประทับใจจากผู้ใช้ (Verified Input): ${moodNotes || 'ไม่ได้ระบุ'}
- บริบทโปรเจกต์: ${projectContext || 'คลังเรฟส่วนตัว'}`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              whyItWorks: { type: Type.STRING },
              visualElements: { type: Type.STRING },
              movementAndStaging: { type: Type.STRING },
              soundAndPacing: { type: Type.STRING },
              remixIdeas: { type: Type.STRING },
              suggestedTags: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: [
              'whyItWorks',
              'visualElements',
              'movementAndStaging',
              'soundAndPacing',
              'remixIdeas',
              'suggestedTags',
            ],
          },
        },
      });

      res.json(JSON.parse((response.text ?? '{}').trim()));
    } catch (err) {
      handleApiError(res, err, 'Insight Agent ไม่สามารถวิเคราะห์ Reference ได้');
    }
  });

  // AGENT 05 — BIG IDEA AGENT & CREATIVE TRANSFORMATION ENGINE
  app.post('/api/agents/transform-big-idea', async (req, res) => {
    try {
      const { title, projectMeta, briefData, dnaSummary, references, userSpark } = req.body ?? {};
      const ai = getAiClient();

      const refSummary = Array.isArray(references) && references.length > 0
        ? references
            .map(
              (r: { title?: string; category?: string; moodNotes?: string; aiAnalysis?: { whyItWorks?: string; remixIdeas?: string } }, idx: number) =>
                `Ref ${idx + 1} [${r.category}]: ${r.title} | Note: ${r.moodNotes || '-'} | Core: ${r.aiAnalysis?.whyItWorks || '-'}`
            )
            .join('\n')
        : 'ยังไม่มี Reference ที่เลือก (สังเคราะห์จาก Brief และ Creative DNA)';

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `คุณคือ AGENT 05 — BIG IDEA AGENT & CREATIVE TRANSFORMATION ENGINE ของ ChangKid
กระบวนการทำงาน: DECODE → EXTRACT → CONNECT → REIMAGINE → TRANSFORM → DEVELOP
กฎเหล็ก: ห้ามคัดลอกลำดับการแสดง ท่าเต้น หรือบทเพลงของต้นฉบับโดยตรง ต้องแปลงร่างองค์ประกอบให้เกิดเป็น "Original Creative Show"

โปรเจกต์: ${title}
ข้อมูลเวที: ${JSON.stringify(projectMeta || {})}
Creative Brief: ${JSON.stringify(briefData || {})}
Creative DNA: ${dnaSummary || 'ไม่ได้ระบุ'}
Reference ต้นทาง:
${refSummary}
ไอเดียเพิ่มเติมจากผู้สร้าง: ${userSpark || 'ไม่มี'}

จงสร้างผลลัพธ์ 2 ส่วน:
1. transformationSteps (สรุปขั้นตอน DECODE, EXTRACT, CONNECT, REIMAGINE)
2. ideas จำนวน 3 ทางเลือกตามระดับ:
   - "OPTION A — MATCHING IDEA" (ตรงโจทย์และผลิตได้จริงสูง)
   - "OPTION B — TRANSFORMATION IDEA" (นำองค์ประกอบเดิมจากเรฟหลายชิ้นมาแปลงร่างเป็นสิ่งใหม่)
   - "OPTION C — BREAKTHROUGH IDEA" (ท้าทายกรอบเดิมและสร้างภาพจำใหม่บนเวที)`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              transformationSteps: {
                type: Type.OBJECT,
                properties: {
                  decode: { type: Type.STRING },
                  extract: { type: Type.STRING },
                  connect: { type: Type.STRING },
                  reimagine: { type: Type.STRING },
                },
                required: ['decode', 'extract', 'connect', 'reimagine'],
              },
              ideas: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    tier: { type: Type.STRING },
                    title: { type: Type.STRING },
                    conceptStatement: { type: Type.STRING },
                    creativeRationale: { type: Type.STRING },
                    visualMetaphor: { type: Type.STRING },
                    referenceConnections: { type: Type.STRING },
                    audienceHook: { type: Type.STRING },
                  },
                  required: [
                    'tier',
                    'title',
                    'conceptStatement',
                    'creativeRationale',
                    'visualMetaphor',
                    'referenceConnections',
                    'audienceHook',
                  ],
                },
              },
              agentCommentary: { type: Type.STRING },
            },
            required: ['transformationSteps', 'ideas', 'agentCommentary'],
          },
        },
      });

      res.json(JSON.parse((response.text ?? '{}').trim()));
    } catch (err) {
      handleApiError(res, err, 'Big Idea Agent ไม่สามารถสังเคราะห์แนวคิดได้');
    }
  });

  // AGENT 06 — SHOW DESIGN AGENT (Show Concept Book + Timeline + Cues + 2D Blocking)
  app.post('/api/agents/design-show', async (req, res) => {
    try {
      const { title, projectMeta, briefData, selectedIdea, customDirection } = req.body ?? {};
      const ai = getAiClient();
      const castCount = Math.min(Math.max(Number(projectMeta?.castSize) || 6, 1), 12);

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `คุณคือ AGENT 06 — SHOW DESIGN AGENT (Creative Show Director)
ภารกิจ: พัฒนา Big Idea ที่มนุษย์อนุมัติแล้วให้เป็น Show Concept Book ฉบับสมบูรณ์ + Show Structure 4 ช่วง (Opening, Development, Climax, Ending) + ตาราง Cue Sheet พร้อมพิกัด 2D Stage Blocking

โปรเจกต์: ${title}
ข้อมูลเวที: ${JSON.stringify(projectMeta || {})}
Creative Brief: ${JSON.stringify(briefData || {})}
Big Idea ที่อนุมัติ: ${JSON.stringify(selectedIdea || {})}
ทิศทางเพิ่มเติม: ${customDirection || '-'}

ข้อกำหนด stageFormation ใน cues (5-6 คิว):
- พิกัดนักแสดง ${castCount} จุดต่อคิว (x: 10..90, y: 15..85, label สั้น 1-3 ตัวอักษร)
- lightingZone เลือกจาก: center, wash, silhouette, split, blackout`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              movementMotif: { type: Type.STRING },
              stagingPrinciple: { type: Type.STRING },
              acts: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    actNumber: { type: Type.INTEGER },
                    phase: { type: Type.STRING },
                    name: { type: Type.STRING },
                    durationShare: { type: Type.STRING },
                    emotionalGoal: { type: Type.STRING },
                    keyAction: { type: Type.STRING },
                    stagingNotes: { type: Type.STRING },
                  },
                  required: ['actNumber', 'phase', 'name', 'durationShare', 'emotionalGoal', 'keyAction', 'stagingNotes'],
                },
              },
              directions: {
                type: Type.OBJECT,
                properties: {
                  showConcept: { type: Type.STRING },
                  storytelling: { type: Type.STRING },
                  moodAndTone: { type: Type.STRING },
                  musicDirection: { type: Type.STRING },
                  choreographyDirection: { type: Type.STRING },
                  performanceDirection: { type: Type.STRING },
                  costumeDirection: { type: Type.STRING },
                  stageDirection: { type: Type.STRING },
                  lightingDirection: { type: Type.STRING },
                  visualMultimediaDirection: { type: Type.STRING },
                  specialEffects: { type: Type.STRING },
                  audienceExperience: { type: Type.STRING },
                  signatureMoment: { type: Type.STRING },
                },
                required: [
                  'showConcept',
                  'storytelling',
                  'moodAndTone',
                  'musicDirection',
                  'choreographyDirection',
                  'performanceDirection',
                  'costumeDirection',
                  'stageDirection',
                  'lightingDirection',
                  'visualMultimediaDirection',
                  'specialEffects',
                  'audienceExperience',
                  'signatureMoment',
                ],
              },
              techSummary: { type: Type.STRING },
              cues: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    cueNumber: { type: Type.STRING },
                    timecode: { type: Type.STRING },
                    actName: { type: Type.STRING },
                    actionAndBlocking: { type: Type.STRING },
                    lightingAndVisual: { type: Type.STRING },
                    soundAndMusic: { type: Type.STRING },
                    propsAndTech: { type: Type.STRING },
                    lightingZone: { type: Type.STRING },
                    stageFormation: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          x: { type: Type.INTEGER },
                          y: { type: Type.INTEGER },
                          label: { type: Type.STRING },
                        },
                        required: ['x', 'y', 'label'],
                      },
                    },
                  },
                  required: [
                    'cueNumber',
                    'timecode',
                    'actName',
                    'actionAndBlocking',
                    'lightingAndVisual',
                    'soundAndMusic',
                    'propsAndTech',
                    'lightingZone',
                    'stageFormation',
                  ],
                },
              },
            },
            required: ['movementMotif', 'stagingPrinciple', 'acts', 'directions', 'techSummary', 'cues'],
          },
        },
      });

      res.json(JSON.parse((response.text ?? '{}').trim()));
    } catch (err) {
      handleApiError(res, err, 'Show Design Agent ไม่สามารถสร้างแบบการแสดงได้');
    }
  });

  // AGENT 07 — PRODUCTION AGENT (Master Production Book)
  app.post('/api/agents/production-plan', async (req, res) => {
    try {
      const { title, projectMeta, briefData, showDesignStage } = req.body ?? {};
      const ai = getAiClient();

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `คุณคือ AGENT 07 — PRODUCTION AGENT (Show Production Planner)
ภารกิจ: แปลง Show Concept & Cue Sheet เป็น Master Production Book ที่ผลิตได้จริง
หมายเหตุสำคัญ: ตัวเลขงบประมาณทั้งหมดต้องระบุชัดเจนว่าเป็น "ค่าประมาณการเบื้องต้น" เพื่อให้ผู้ใช้งานแก้ไขตามใบเสนอราคาจริง

โปรเจกต์: ${title}
ข้อมูลเวทีและงบ: ${JSON.stringify(projectMeta || {})}
ข้อจำกัด: ${briefData?.constraints || '-'}
Show Design Summary: ${JSON.stringify(showDesignStage?.directions || {})}
Tech Summary: ${showDesignStage?.techSummary || '-'}`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              feasibilityNotes: { type: Type.STRING },
              equipmentList: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              budgetItems: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    category: { type: Type.STRING },
                    item: { type: Type.STRING },
                    estimatedCostThb: { type: Type.INTEGER },
                    notes: { type: Type.STRING },
                  },
                  required: ['category', 'item', 'estimatedCostThb', 'notes'],
                },
              },
              rehearsalPlan: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    phase: { type: Type.STRING },
                    focus: { type: Type.STRING },
                    duration: { type: Type.STRING },
                  },
                  required: ['phase', 'focus', 'duration'],
                },
              },
              safetyAndRisks: { type: Type.STRING },
            },
            required: ['feasibilityNotes', 'equipmentList', 'budgetItems', 'rehearsalPlan', 'safetyAndRisks'],
          },
        },
      });

      res.json(JSON.parse((response.text ?? '{}').trim()));
    } catch (err) {
      handleApiError(res, err, 'Production Agent ไม่สามารถจัดทำแผนผลิตได้');
    }
  });

  // MULTI-AGENT CONVERSATIONAL CONSOLE
  app.post('/api/agents/chat', async (req, res) => {
    try {
      const { activeAgent, userRole, projectContext, userMessage, history } = req.body ?? {};
      if (!userMessage || typeof userMessage !== 'string') {
        res.status(400).json({ error: 'กรุณาพิมพ์ข้อความถึง Agent' });
        return;
      }

      const agentPersonas: Record<string, string> = {
        master: 'AGENT 01 — CHANGKID MASTER (Creative Showrunner & Orchestrator)',
        dna: 'AGENT 02 — DNA AGENT (Creative Identity & Artist Analyst)',
        reference: 'AGENT 03 — REFERENCE AGENT (Creative Researcher)',
        insight: 'AGENT 04 — INSIGHT AGENT (Reference Breakdown Analyst)',
        bigIdea: 'AGENT 05 — BIG IDEA AGENT (Creative Transformation Engine)',
        showDesign: 'AGENT 06 — SHOW DESIGN AGENT (Creative Show Director)',
        production: 'AGENT 07 — PRODUCTION AGENT (Show Production Planner)',
      };

      const persona = agentPersonas[activeAgent as string] || agentPersonas.master;
      const historyText = Array.isArray(history)
        ? history
            .slice(-6)
            .map((m: { role: string; text: string }) => `${m.role === 'user' ? 'Creator' : 'Agent'}: ${m.text}`)
            .join('\n')
        : '';

      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `บริบทโปรเจกต์ (Shared Project Context):
${JSON.stringify(projectContext || {})}

บทสนทนาล่าสุด:
${historyText}

คำสั่งจากผู้ใช้งาน: "${userMessage}"`,
        config: {
          systemInstruction: `คุณคือ ${persona} ในระบบ ChangKid (ช่างคิด) — EAKA Creative Studio
ผู้ใช้มีบทบาท: ${userRole || 'Creative Show'}
ตอบเป็นภาษาไทยที่คมชัด มีโครงสร้าง อ้างอิงข้อมูลจากบริบทโปรเจกต์โดยไม่ต้องให้ผู้ใช้เล่าซ้ำ ห้ามแต่งลิงก์ปลอมและให้แยกข้อเท็จจริงออกจากข้อเสนอแนะเชิงสร้างสรรค์อย่างชัดเจน`,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      res.json({ reply: response.text ?? '' });
    } catch (err) {
      handleApiError(res, err, 'AI Agent ไม่สามารถตอบกลับได้ในขณะนี้');
    }
  });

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
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ChangKid server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
