import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "10mb" }));

  // Initialize Gemini AI Client lazily/safely
  const getAiClient = () => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
      return null;
    }
    return new GoogleGenAI({ apiKey });
  };

  // API Routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", app: "AI-Powered Institutional Intelligence Platform" });
  });

  // Proxy Endpoint for AI Intelligence
  app.post("/api/ai/analyze", async (req, res) => {
    try {
      const { prompt, context } = req.body;
      const ai = getAiClient();

      if (!ai) {
        return res.json({
          source: "fallback",
          message: "AI key not configured in environment. Using embedded Institutional AI Engine."
        });
      }

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: [
          {
            role: "user",
            parts: [
              {
                text: `You are the AI Intelligence Engine for an Indian Higher Education Institution (HEI) called Nova Institute of Technology. You analyze institutional data for NAAC, NBA, NIRF, AISHE, and compliance.
                
Context Data: ${JSON.stringify(context || {})}

User Query: ${prompt}

Provide a structured, executive-level response with key findings, accreditation impacts, and recommended actionable steps for IQAC and Principal.`
              }
            ]
          }
        ]
      });

      return res.json({
        source: "gemini",
        response: response.text
      });
    } catch (error: any) {
      console.error("AI Generation Error:", error);
      return res.status(500).json({ error: error.message || "Failed to process AI query" });
    }
  });

  // Vite Middleware for Dev / Static fallback for Prod
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[AI-IIP Server] Running on http://localhost:${PORT}`);
  });
}

startServer();
