import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { registerAuthRoutes, requireAuth } from "./auth";
import multer from "multer";

// ── AI Setup (Groq) ───────────────────────────────────────────────────────────
const AI_API_KEY = process.env.GROQ_API_KEY!;
const AI_URL = "https://api.groq.com/openai/v1/chat/completions";
const AI_MODEL = "llama-3.1-8b-instant";
const AI_REQUEST_COOLDOWN_MS = 2000;

let aiRequestInProgress = false;
let lastAiRequestAt = 0;

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function getFallbackAnalysis(): any {
  return {
    atsScore: 65,
    strengths: [
      "Professional formatting and structure",
      "Clear contact information and employment history",
      "Relevant skills section included"
    ],
    weaknesses: [
      "Could strengthen quantified achievements",
      "Add more specific technical skills",
      "Consider adding certifications or education details"
    ],
    suggestions: [
      "Use bullet points with quantifiable metrics in achievements",
      "Include relevant keywords from job descriptions",
      "Tailor your resume for each application",
      "Keep formatting clean and ATS-friendly",
      "Add 1-2 line summary at the top"
    ],
    missingKeywords: [
      "leadership",
      "communication",
      "project management",
      "team collaboration",
      "problem-solving",
      "analysis",
      "documentation",
      "innovation"
    ]
  };
}

function getFallbackJobMatch(): any {
  return {
    matchScore: 60,
    missingSkills: [
      "Advanced system design patterns",
      "Leadership and mentoring experience",
      "Cross-functional collaboration",
      "Performance optimization expertise",
      "Cloud infrastructure knowledge",
      "Continuous integration/deployment",
      "Agile methodology proficiency",
      "Strategic planning ability"
    ],
    suggestions: [
      "Highlight relevant projects that showcase required skills",
      "Consider gaining experience in the missing areas",
      "Tailor your cover letter to the specific job requirements",
      "Add certifications relevant to the role",
      "Emphasize your growth mindset and learning ability"
    ]
  };
}

async function callAI(prompt: string, systemPrompt?: string, retryCount: number = 0): Promise<string> {
  console.log("🔄 AI Request starting...");
  console.log("GROQ KEY:", process.env.GROQ_API_KEY);
  console.log("📡 Using endpoint:", AI_URL);
  console.log("USING MODEL:", "llama-3.1-8b-instant");

  while (aiRequestInProgress) {
    await delay(100);
  }

  aiRequestInProgress = true;
  try {
    const elapsed = lastAiRequestAt ? Date.now() - lastAiRequestAt : AI_REQUEST_COOLDOWN_MS * 2;
    if (elapsed < AI_REQUEST_COOLDOWN_MS && lastAiRequestAt > 0) {
      await delay(AI_REQUEST_COOLDOWN_MS - elapsed);
    }
    lastAiRequestAt = Date.now();

    const body: any = {
      model: AI_MODEL,
      messages: [
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.7
    };
    if (systemPrompt) {
      body.messages.unshift({ role: "system", content: systemPrompt });
    }

    console.log("📝 Request body:", JSON.stringify(body, null, 2));

    while (true) {
      console.log("🚀 Making API request...");
      const res = await fetch(AI_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${process.env.GROQ_API_KEY}`
        },
        body: JSON.stringify(body),
      });

      console.log("📥 Response status:", res.status);
      console.log("📥 Response ok:", res.ok);

      const data = await res.json();
      console.log("AI FULL RESPONSE:", data);

      if (!res.ok) {
        console.error("AI ERROR: response not ok", data);
        if (res.status === 429 && retryCount < 1) {
          console.warn("⚠️  AI quota exceeded, retrying after delay...");
          await delay(2000);
          retryCount += 1;
          continue;
        }
        throw new Error(JSON.stringify(data));
      }

      const content = data?.choices?.[0]?.message?.content;
      if (!content) {
        console.error("AI ERROR: No content from AI", data);
        throw new Error("No content from AI");
      }

      console.log("📄 Extracted content:", content);
      return content;
    }
  } catch (error: any) {
    console.error("AI ERROR:", error);
    throw error;
  } finally {
    aiRequestInProgress = false;
  }
}

async function callAIChat(
  messages: { role: "user" | "assistant"; text: string }[],
  systemPrompt?: string
): Promise<string> {
  while (aiRequestInProgress) {
    await delay(100);
  }

  aiRequestInProgress = true;
  try {
    const elapsed = lastAiRequestAt ? Date.now() - lastAiRequestAt : AI_REQUEST_COOLDOWN_MS * 2;
    if (elapsed < AI_REQUEST_COOLDOWN_MS && lastAiRequestAt > 0) {
      await delay(AI_REQUEST_COOLDOWN_MS - elapsed);
    }
    lastAiRequestAt = Date.now();

    const aiMessages = [];
    if (systemPrompt) {
      aiMessages.push({ role: "system", content: systemPrompt.replace(/\s+/g, " ").trim() });
    }
    aiMessages.push(...messages.map((m) => ({
      role: m.role === "assistant" ? "assistant" : "user",
      content: m.text.replace(/\s+/g, " ").trim().substring(0, 1500),
    })));

    const res = await fetch(AI_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${AI_API_KEY}`
      },
      body: JSON.stringify({
        model: AI_MODEL,
        messages: aiMessages,
        temperature: 0.7
      }),
    });

    if (!res.ok) {
      const err = await res.text();
      if (res.status === 429) {
        throw new Error("AI API quota limit reached");
      }
      throw new Error(`AI API error: ${res.status} — ${err}`);
    }

    const data = await res.json();
    return data.choices?.[0]?.message?.content || "";
  } finally {
    aiRequestInProgress = false;
  }
}

async function callAIJSON(prompt: string, systemPrompt?: string): Promise<any> {
  const sys =
    (systemPrompt || "") +
    "\nIMPORTANT: Respond ONLY with valid JSON. No markdown, no backticks, no explanation — just the raw JSON object.";
  const text = await callAI(prompt, sys);
  console.log("🔍 AI response for JSON parsing:", text);
  const clean = text.replace(/^```(?:json)?\s*/i, "").replace(/\s*```\s*$/i, "").trim();
  console.log("🧹 Cleaned text for JSON parsing:", clean);
  let parsed;
  try {
    parsed = JSON.parse(clean);
    console.log("✅ Successfully parsed JSON:", parsed);
  } catch (parseError) {
    console.error("❌ JSON parse error:", parseError);
    console.error("❌ Raw text that failed to parse:", clean);
    throw new Error(`Failed to parse AI response as JSON: ${parseError.message}`);
  }
  return parsed;
}

// ── Content Preparation for AI ────────────────────────────────────────────
function prepareContentForAI(text: string): string {
  return text.replace(/\s+/g, ' ').trim().substring(0, 1500);
}

// ── PDF Parser ────────────────────────────────────────────────────────────────
async function extractPdfText(buffer: Buffer): Promise<string> {
  if (!buffer || buffer.length === 0) {
    throw new Error("Empty file buffer");
  }

  console.log(`Buffer length: ${buffer.length}`);
  console.log(`First 10 bytes: ${buffer.slice(0, 10).toString('hex')}`);
  console.log(`PDF signature: ${buffer.slice(0, 4).toString('utf-8')}`);
  console.log(`Buffer is Buffer: ${typeof Buffer !== 'undefined' && Buffer.isBuffer(buffer)}`);

  const rawData = typeof Buffer !== 'undefined' && Buffer.isBuffer(buffer)
    ? new Uint8Array(buffer)
    : buffer;

  try {
    const pdfParseModule: any = await import("pdf-parse");
    const PDFParse = pdfParseModule.default?.PDFParse ?? pdfParseModule.PDFParse ?? pdfParseModule;
    if (typeof PDFParse !== "function") {
      throw new Error("pdf-parse import did not yield a parser class or function");
    }

    const parser = new PDFParse({ data: rawData });
    const result = await parser.getText();
    await parser.destroy();

    const data = typeof result === 'string' ? result : result?.text;
    if (!data || !data.trim()) {
      throw new Error("No extractable text found in PDF");
    }

    return data.trim();
  } catch (err: any) {
    console.error("PDF parsing error with pdf-parse:", err.stack || err);

    // Fallback to pdfjs-dist
    try {
      const pdfjsLibModule: any = await import("pdfjs-dist/legacy/build/pdf.mjs");
      const pdfjsLib = pdfjsLibModule.default ?? pdfjsLibModule;
      pdfjsLib.GlobalWorkerOptions.workerSrc = ""; // Disable worker in Node.js

      const pdf = await pdfjsLib.getDocument({ data: rawData }).promise;
      let text = "";

      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        text += content.items.map((item: any) => item.str).join(" ") + "\n";
      }

      if (!text.trim()) {
        throw new Error("No extractable text found in PDF (fallback)");
      }

      return text.trim();
    } catch (fallbackErr: any) {
      console.error("Fallback PDF parsing error with pdfjs-dist:", fallbackErr.stack || fallbackErr);
      const parseErrorMessage = `pdf-parse error: ${err?.message || err}; pdfjs-dist error: ${fallbackErr?.message || fallbackErr}`;
      throw new Error(`PDF parsing failed with both libraries — ${parseErrorMessage}`);
    }
  }
}

// ── File Upload ───────────────────────────────────────────────────────────────
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = [
      "application/pdf",
      "text/plain",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];
    cb(null, allowed.includes(file.mimetype));
  },
});

// ── Routes ────────────────────────────────────────────────────────────────────
export async function registerRoutes(httpServer: Server, app: Express): Promise<Server> {
  registerAuthRoutes(app);

  // ==================== RESUMES ====================

  app.post(api.resumes.create.path, requireAuth, upload.single("resume"), async (req, res) => {
    let resumeId: number | null = null;
    try {
      const userId = (req.user as any).id;
      let content = "";
      let title = req.body.title || "My Resume";

      if (req.file) {
        console.log(`Processing file: ${req.file.originalname}`);
        console.log(`  mimetype: ${req.file.mimetype}`);
        console.log(`  size: ${req.file.size} bytes`);
        console.log(`  buffer exists: ${!!req.file.buffer}`);
        console.log(`  buffer length: ${req.file.buffer?.length || 0}`);

        if (req.file.mimetype === "application/pdf") {
          content = await extractPdfText(req.file.buffer);
        } else {
          return res.status(400).json({ message: "Only PDF files are supported for resume uploads" });
        }

        if (!req.body.title) {
          title = req.file.originalname.replace(/\.[^/.]+$/, "") || "My Resume";
        }
      } else if (req.body.content) {
        content = req.body.content;
      } else {
        return res.status(400).json({ message: "No resume file or content provided" });
      }

      if (!content.trim()) {
        return res.status(400).json({ message: "Could not extract text from file" });
      }

      const resume = await storage.createResume({ userId, title, content });
      resumeId = resume.id;
      await storage.updateResumeStatus(resume.id, "processing");

      let analysis: any;
      try {
        const preparedContent = prepareContentForAI(content);
        const prompt = `Analyze this resume for a tech job application.
Return a JSON object with exactly this structure:
{
  "atsScore": <number 0-100>,
  "strengths": [<3-5 string items>],
  "weaknesses": [<3-5 string items>],
  "suggestions": [<3-5 actionable tips as strings>],
  "missingKeywords": [<5-10 relevant keywords as strings>]
}
Resume Text:
${preparedContent}`;

        analysis = await callAIJSON(prompt);
      } catch (aiError: any) {
        console.error("AI ERROR:", aiError);
        if (resumeId) {
          await storage.updateResumeStatus(resumeId, "failed");
        }
        throw aiError;
      }

      const updated = await storage.updateResumeAnalysis(resume.id, analysis, analysis.atsScore || 0);
      res.status(201).json(updated);
    } catch (error: any) {
      console.error("Resume upload/analysis failed:", error);
      if (resumeId) {
        await storage.updateResumeStatus(resumeId, "failed");
      }
      res.status(500).json({ message: error?.message || "Failed to analyze resume" });
    }
  });

  app.get(api.resumes.list.path, requireAuth, async (req, res) => {
    const userId = (req.user as any).id;
    const items = await storage.getResumesByUser(userId);
    res.json(items);
  });

  app.get(api.resumes.get.path, requireAuth, async (req, res) => {
    const item = await storage.getResume(parseInt(req.params.id));
    if (!item) return res.status(404).json({ message: "Not found" });
    if (item.userId !== (req.user as any).id) return res.status(403).json({ message: "Forbidden" });
    res.json(item);
  });

  app.delete(api.resumes.delete.path, requireAuth, async (req, res) => {
    try {
      const resumeId = parseInt(req.params.id);
      const userId = (req.user as any).id;

      console.log("Deleting resume:", resumeId);

      const resume = await storage.getResume(resumeId);
      if (!resume) {
        console.error("Resume not found:", resumeId);
        return res.status(404).json({ message: "Resume not found" });
      }

      if (resume.userId !== userId) {
        console.error("Unauthorized access to resume:", resumeId);
        return res.status(403).json({ message: "Forbidden" });
      }

      await storage.deleteResume(resumeId);
      console.log("Resume deleted successfully:", resumeId);

      res.status(200).json({ success: true });
    } catch (error: any) {
      console.error("Error deleting resume:", error);
      res.status(500).json({ message: error?.message || "Failed to delete resume" });
    }
  });

  app.delete(api.resumes.delete.path, requireAuth, async (req, res) => {
    try {
      const resumeId = parseInt(req.params.id);
      const userId = (req.user as any).id;

      console.log("Deleting resume:", resumeId);

      const resume = await storage.getResume(resumeId);
      if (!resume) {
        console.error("Resume not found:", resumeId);
        return res.status(404).json({ message: "Resume not found" });
      }

      if (resume.userId !== userId) {
        console.error("Unauthorized access to resume:", resumeId);
        return res.status(403).json({ message: "Forbidden" });
      }

      await storage.deleteResume(resumeId);
      console.log("Resume deleted successfully:", resumeId);

      res.status(200).json({ success: true });
    } catch (error: any) {
      console.error("Error deleting resume:", error);
      res.status(500).json({ message: error?.message || "Failed to delete resume" });
    }
  });

  app.post(api.resumes.analyze.path, requireAuth, async (req, res) => {
    try {
      const resume = await storage.getResume(parseInt(req.params.id));
      if (!resume) return res.status(404).json({ message: "Not found" });
      if (resume.userId !== (req.user as any).id) return res.status(403).json({ message: "Forbidden" });

      const { jobDescription } = req.body;

      let analysis: any;
      try {
        const preparedContent = prepareContentForAI(resume.content);
        let prompt: string;
        let basedOn: string;

        if (jobDescription?.trim()) {
          const preparedJD = prepareContentForAI(jobDescription);
          prompt = `Analyze this resume against the provided job description.
Extract key skills and requirements from the job description and compare with the resume.
Return a JSON object with exactly this structure:
{
  "atsScore": <number 0-100>,
  "strengths": [<3-5 string items>],
  "weaknesses": [<3-5 string items>],
  "suggestions": [<3-5 actionable tips as strings>],
  "missingKeywords": [<5-10 relevant keywords from JD missing in resume>],
  "basedOn": "jobDescription"
}
Resume Text:
${preparedContent}

Job Description:
${preparedJD}`;
          basedOn = "jobDescription";
        } else {
          prompt = `You are a professional resume analyzer.

Step 1: Identify the PRIMARY domain of the resume:
Choose ONLY ONE:
- Sales
- Marketing
- Finance
- Healthcare
- HR
- Operations
- Software/IT
- Other

Step 2: Generate missing keywords ONLY for that domain.

DOMAIN-SPECIFIC KEYWORDS (Examples):
- Sales → negotiation, lead generation, CRM, client handling, sales strategy, pipeline management, quota achievement
- Marketing → SEO, branding, campaigns, analytics, content strategy, social media marketing, marketing automation
- Finance → accounting, financial analysis, auditing, budgeting, tax compliance, financial modeling, bookkeeping
- Healthcare → patient care, clinical skills, medical terminology, HIPAA, nursing, diagnosis, treatment planning
- HR → recruitment, employee relations, benefits administration, compensation, training, performance management
- Operations → process improvement, supply chain, logistics, inventory management, project coordination
- Software/IT → programming, database, cloud, DevOps, system design, software architecture, coding

STRICT RULES (CRITICAL):
- DO NOT include technical/software skills unless domain is Software/IT
- For non-IT domains, ONLY suggest keywords from that domain's category
- Match domain to actual resume content, not assumptions

FORBIDDEN:
If domain ≠ Software/IT, DO NOT include:
- Python, Java, JavaScript, C++, C#, Go, Rust, TypeScript
- SQL, MongoDB, PostgreSQL, Database, Cloud, AWS, Azure, GCP
- DevOps, Docker, Kubernetes, CI/CD, Jenkins, Git, GitHub
- Programming, Coding, Software Development, Data Science, Machine Learning, API

Step 3: If unsure → return domain: "Other" with general professional skills

Return JSON with exactly this structure:
{
  "atsScore": <number 0-100>,
  "strengths": [<3-5 string items>],
  "weaknesses": [<3-5 string items>],
  "suggestions": [<3-5 actionable tips as strings>],
  "domain": "<exact domain from list>",
  "missingKeywords": [<5-10 keywords ONLY for this domain>],
  "reasoning": "<brief explanation of domain choice>",
  "basedOn": "resumeDomain"
}

IMPORTANT:
If you output tech skills for non-IT resumes, the result is WRONG.
Be strict and accurate.

Resume Text:
${preparedContent}`;
          basedOn = "resumeDomain";
        }

        analysis = await callAIJSON(prompt);
        // Ensure basedOn is set
        analysis.basedOn = basedOn;
        
        // VALIDATE AND FILTER KEYWORDS BY DOMAIN
        if (basedOn === "resumeDomain" && analysis.domain && analysis.domain !== "Software/IT") {
          console.log("Final Domain:", analysis.domain);
          
          // Keywords to remove for non-IT domains
          const techKeywords = [
            "Java", "Python", "JavaScript", "C++", "C#", "Go", "Rust", "TypeScript", "Ruby", "PHP", "Swift", "Kotlin",
            "React", "Vue", "Angular", "Node.js", "Express", "Django", "Flask", "Spring", "ASP.NET",
            "AWS", "Azure", "GCP", "Cloud", "DevOps", "Docker", "Kubernetes", "CI/CD", "Jenkins",
            "Git", "GitHub", "GitLab", "Linux", "Unix", "Windows Server", "Database", "SQL", "MongoDB", "PostgreSQL",
            "REST API", "GraphQL", "Microservices", "System Design", "Architecture", "Frontend", "Backend",
            "Full Stack", "API", "Database Design", "Agile", "SCRUM", "Jira", "Confluence",
            "Machine Learning", "AI", "Data Science", "Deep Learning", "TensorFlow", "PyTorch",
            "Coding", "Programming", "Development", "Software Engineering", "Technical"
          ];
          
          // Filter out tech keywords
          if (Array.isArray(analysis.missingKeywords)) {
            analysis.missingKeywords = analysis.missingKeywords.filter(
              keyword => !techKeywords.some(tech => keyword.toLowerCase().includes(tech.toLowerCase()))
            );
          }
        }
      } catch (aiError: any) {
        console.error("AI ERROR:", aiError);
        await storage.updateResumeStatus(resume.id, "failed");
        throw aiError;
      }

      const updated = await storage.updateResumeAnalysis(resume.id, analysis, analysis.atsScore || 0);
      res.json(updated);
    } catch (error: any) {
      console.error("Resume analysis failed:", error);
      res.status(500).json({ message: error?.message || "Failed to analyze resume" });
    }
  });

  // ==================== JOB MATCH ====================
  app.post("/api/resumes/:id/job-match", requireAuth, async (req, res) => {
    try {
      const resume = await storage.getResume(parseInt(req.params.id));
      if (!resume) return res.status(404).json({ message: "Not found" });
      if (resume.userId !== (req.user as any).id) return res.status(403).json({ message: "Forbidden" });

      const { jobDescription } = req.body;
      if (!jobDescription?.trim()) return res.status(400).json({ message: "Job description required" });

      let result = getFallbackJobMatch();
      try {
        await delay(2000);
        const preparedResumeContent = prepareContentForAI(resume.content).substring(0, 1000);
        const preparedJobDescription = prepareContentForAI(jobDescription).substring(0, 1000);
        const prompt = `Compare this resume to the job description and return a JSON object:
{
  "matchScore": <number 0-100>,
  "missingSkills": [<5-8 specific skills/keywords from JD missing in resume>],
  "suggestions": [<3-5 short actionable suggestions>]
}

Resume:
${preparedResumeContent}

Job Description:
${preparedJobDescription}`;

        result = await callAIJSON(prompt);
      } catch (aiError: any) {
        console.warn("AI job match failed, using fallback:", aiError?.message);
      }

      const updated = await storage.updateJobMatch(resume.id, result);
      res.json(updated);
    } catch (error: any) {
      console.error("Job match error:", error);
      res.status(500).json({ message: error?.message || "Could not complete the match" });
    }
  });

  // ==================== INTERVIEWS ====================

  app.post(api.interviews.create.path, requireAuth, async (req, res) => {
    try {
      const userId = (req.user as any).id;
      const { jobRole, jobDescription } = api.interviews.create.input.parse(req.body);

      const interview = await storage.createInterview({ userId, jobRole, jobDescription: jobDescription || "" });

      const systemPrompt = `You are Alex, an expert technical interviewer for a ${jobRole} position at a top tech company. You conduct professional, thorough mock interviews.`;
      const openingPrompt = `Start the interview warmly and professionally. Introduce yourself briefly as "Alex, AI Interviewer". Then ask your FIRST interview question — an engaging opening question about the candidate's background or motivation for this ${jobRole} role. Keep the intro under 3 sentences.`;

      const aiMessage = await callAI(openingPrompt, systemPrompt);

      await storage.createInterviewMessage({
        interviewId: interview.id,
        role: "assistant",
        content: aiMessage,
      });

      res.status(201).json(interview);
    } catch (err: any) {
      console.error("Interview creation failed:", err);
      res.status(400).json({ message: err?.message || "Invalid input" });
    }
  });

  app.get(api.interviews.list.path, requireAuth, async (req, res) => {
    const userId = (req.user as any).id;
    const items = await storage.getInterviewsByUser(userId);
    res.json(items);
  });

  app.get(api.interviews.get.path, requireAuth, async (req, res) => {
    const interviewId = parseInt(req.params.id);
    const interview = await storage.getInterview(interviewId);
    if (!interview) return res.status(404).json({ message: "Not found" });
    if (interview.userId !== (req.user as any).id) return res.status(403).json({ message: "Forbidden" });
    const messages = await storage.getInterviewMessages(interviewId);
    res.json({ interview, messages });
  });

  app.delete(api.interviews.delete.path, requireAuth, async (req, res) => {
    try {
      const interviewId = parseInt(req.params.id);
      const userId = (req.user as any).id;

      console.log("Deleting interview:", interviewId);

      const interview = await storage.getInterview(interviewId);
      if (!interview) {
        console.error("Interview not found:", interviewId);
        return res.status(404).json({ message: "Interview not found" });
      }

      if (interview.userId !== userId) {
        console.error("Unauthorized access to interview:", interviewId);
        return res.status(403).json({ message: "Forbidden" });
      }

      await storage.deleteInterview(interviewId);
      console.log("Interview deleted successfully:", interviewId);

      res.status(200).json({ success: true });
    } catch (error: any) {
      console.error("Error deleting interview:", error);
      res.status(500).json({ message: error?.message || "Failed to delete interview" });
    }
  });

  app.post(api.interviews.addMessage.path, requireAuth, async (req, res) => {
    try {
      const interviewId = parseInt(req.params.id);
      const { content } = req.body;

      const interview = await storage.getInterview(interviewId);
      if (!interview || interview.userId !== (req.user as any).id) {
        return res.status(403).json({ message: "Forbidden" });
      }

      await storage.createInterviewMessage({ interviewId, role: "user", content });

      const messages = await storage.getInterviewMessages(interviewId);

      // Convert to AI chat format (role must be "user" or "assistant")
      const history = messages
        .filter((m) => m.role === "user" || m.role === "assistant")
        .map((m) => ({
          role: m.role === "assistant" ? "assistant" : "user",
          text: m.content,
        }));

      const systemPrompt = `You are Alex, an expert technical interviewer for a ${interview.jobRole} position.

For each candidate answer, you must:
1. Evaluate the answer using the strict format below (max 60 words total in the feedback)
2. Then ask the next interview question naturally

Format your response as JSON ONLY:
{
  "message": "Brief evaluation in this exact format, then your next question:\\n\\nScore: X/10\\n\\nStrength:\\n• one short point\\n\\nImprovement:\\n• one short point\\n\\nCorrect Idea:\\n• explain the correct concept in 1-2 lines maximum.\\n\\n---\\n\\n[Your next interview question here]",
  "feedback": {
    "rating": <number 1-10>,
    "comment": "<same concise feedback, max 60 words>"
  }
}
Keep the feedback under 60 words. Be direct and professional. Ask one question at a time.
IMPORTANT: Respond ONLY with valid JSON. No markdown backticks.`;

      const rawText = await callAIChat(history, systemPrompt);
      const cleanText = rawText.replace(/^```(?:json)?\s*/i, "").replace(/\s*```\s*$/i, "").trim();

      let result: any = {};
      try {
        result = JSON.parse(cleanText);
      } catch {
        result = { message: rawText, feedback: { rating: 7, comment: "Good answer!" } };
      }

      const aiText = result.message || "Good answer! Let me ask you another question.";
      const feedback = result.feedback || {};

      const aiMsg = await storage.createInterviewMessage({
        interviewId,
        role: "assistant",
        content: aiText,
        feedback,
      });

      res.status(201).json(aiMsg);
    } catch (error: any) {
      console.error("AI Interview Error:", error);
      res.status(500).json({ message: error?.message || "AI Error" });
    }
  });

  app.patch(api.interviews.end.path, requireAuth, async (req, res) => {
    try {
      const interviewId = parseInt(req.params.id);
      const userId = (req.user as any).id;

      console.log("Ending interview:", interviewId);

      const interview = await storage.getInterview(interviewId);
      if (!interview) {
        console.error("Interview not found:", interviewId);
        return res.status(404).json({ message: "Interview not found" });
      }

      if (interview.userId !== userId) {
        console.error("Unauthorized access to interview:", interviewId);
        return res.status(403).json({ message: "Forbidden" });
      }

      // Prevent ending an already completed interview
      if (interview.status === "completed") {
        console.warn("Attempt to end already completed interview:", interviewId);
        return res.status(409).json({ message: "Interview already completed" });
      }

      const updated = await storage.updateInterviewStatus(interviewId, "completed");
      console.log("Interview completed successfully:", interviewId);

      res.status(200).json(updated);
    } catch (error: any) {
      console.error("Error ending interview:", error);
      res.status(500).json({ message: error?.message || "Failed to end interview" });
    }
  });

  // ==================== SUPPORT CHATBOT ====================
  app.post("/api/support/chat", requireAuth, async (req, res) => {
    try {
      const { messages } = req.body;

      const systemPrompt = `You are a helpful support assistant for TalentForge AI — an AI-powered resume analysis and mock interview platform.
Help users with:
- Resume tips and optimization advice
- Interview preparation strategies
- How to use the platform features
- Career guidance
Keep responses concise, friendly, and actionable. Use bullet points for lists.`;

      const aiMessages = (messages || [])
        .filter((m: any) => m.role === "user" || m.role === "assistant")
        .map((m: any) => ({
          role: m.role === "assistant" ? "assistant" : "user",
          text: m.content,
        }));

      if (aiMessages.length === 0) {
        return res.status(400).json({ message: "No messages provided" });
      }

      const text = await callAIChat(aiMessages, systemPrompt);
      res.json({ message: text });
    } catch (error: any) {
      console.error("Support chat error:", error);
      res.status(500).json({ message: "Chat error" });
    }
  });

  // ==================== RETRY FAILED RESUME ====================
  app.post("/api/resumes/:id/retry", requireAuth, async (req, res) => {
    try {
      const resume = await storage.getResume(parseInt(req.params.id));
      if (!resume) return res.status(404).json({ message: "Not found" });
      if (resume.userId !== (req.user as any).id) return res.status(403).json({ message: "Forbidden" });
      if (resume.status !== "failed") return res.status(400).json({ message: "Resume is not in failed status" });

      await storage.updateResumeStatus(resume.id, "processing");

      let analysis: any;
      try {
        const preparedContent = prepareContentForAI(resume.content);
        const prompt = `Analyze this resume for a tech job application.
Return a JSON object with exactly this structure:
{
  "atsScore": <number 0-100>,
  "strengths": [<3-5 string items>],
  "weaknesses": [<3-5 string items>],
  "suggestions": [<3-5 actionable tips as strings>],
  "missingKeywords": [<5-10 relevant keywords as strings>]
}
Resume Text:
${preparedContent}`;

        analysis = await callAIJSON(prompt);
      } catch (aiError: any) {
        console.error("AI ERROR:", aiError);
        await storage.updateResumeStatus(resume.id, "failed");
        throw aiError;
      }

      const updated = await storage.updateResumeAnalysis(resume.id, analysis, analysis.atsScore || 0);
      res.json(updated);
    } catch (error: any) {
      console.error("Resume retry failed:", error);
      if (parseInt(req.params.id)) {
        await storage.updateResumeStatus(parseInt(req.params.id), "failed");
      }
      res.status(500).json({ message: error?.message || "Failed to retry resume analysis" });
    }
  });

  // ==================== DELETE RESUME ====================
  app.delete("/api/resumes/:id", requireAuth, async (req, res) => {
    try {
      const resume = await storage.getResume(parseInt(req.params.id));
      if (!resume) return res.status(404).json({ message: "Not found" });
      if (resume.userId !== (req.user as any).id) return res.status(403).json({ message: "Forbidden" });
      await storage.deleteResume(resume.id);
      res.json({ ok: true });
    } catch (error: any) {
      console.error("Delete resume error:", error);
      res.status(500).json({ message: "Failed to delete resume" });
    }
  });

  // ==================== COMPLETE INTERVIEW ====================
  app.patch("/api/interviews/:id/complete", requireAuth, async (req, res) => {
    try {
      const interview = await storage.getInterview(parseInt(req.params.id));
      if (!interview) return res.status(404).json({ message: "Not found" });
      if (interview.userId !== (req.user as any).id) return res.status(403).json({ message: "Forbidden" });
      const updated = await storage.updateInterviewStatus(interview.id, "completed", req.body.score, req.body.feedback);
      res.json(updated);
    } catch (error: any) {
      console.error("Complete interview error:", error);
      res.status(500).json({ message: "Failed to complete interview" });
    }
  });

  // ==================== DEMO (no auth required) ====================
  app.post("/api/demo/question", async (req, res) => {
    try {
      const { jobRole } = req.body;
      const role = jobRole || "Software Engineer";
      const prompt = `Generate ONE interview question for a ${role} position. 
Return ONLY a JSON object: { "question": "your question here" }
Make it a real, thoughtful technical or behavioral question.`;
      const result = await callAIJSON(prompt);
      res.json({ question: result.question });
    } catch (error: any) {
      res.json({ question: "Tell me about a challenging technical problem you solved recently and how you approached it." });
    }
  });

  app.post("/api/demo/evaluate", async (req, res) => {
    try {
      const { question, answer, jobRole } = req.body;
      if (!answer?.trim()) return res.status(400).json({ message: "Answer required" });
      const prompt = `You are evaluating a mock interview answer for a ${jobRole || "Software Engineer"} position.
Question: ${question}
Answer: ${answer}
Return ONLY a JSON object:
{
  "score": <number 1-10>,
  "good": "<one specific strength of this answer in 1 sentence>",
  "improve": "<one specific improvement suggestion in 1 sentence>"
}`;
      const result = await callAIJSON(prompt);
      res.json(result);
    } catch (error: any) {
      res.json({ score: 7, good: "Good answer with relevant points.", improve: "Try to include more specific examples." });
    }
  });


  return httpServer;
}
