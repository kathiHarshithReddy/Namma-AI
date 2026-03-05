import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Initialize DB
  const db = new Database('offline_ai.db');
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY, username TEXT UNIQUE, role TEXT, created_at TEXT);
    CREATE TABLE IF NOT EXISTS health_records (id INTEGER PRIMARY KEY, user_id INTEGER, record_type TEXT, content TEXT, created_at TEXT, FOREIGN KEY(user_id) REFERENCES users(id));
    CREATE TABLE IF NOT EXISTS education_records (id INTEGER PRIMARY KEY, user_id INTEGER, subject TEXT, content TEXT, quiz_data TEXT, created_at TEXT, FOREIGN KEY(user_id) REFERENCES users(id));
    CREATE TABLE IF NOT EXISTS knowledge_base (id INTEGER PRIMARY KEY, category TEXT, topic TEXT, content TEXT, created_at TEXT);
  `);

  const OLLAMA_API = process.env.OLLAMA_API_URL || "http://localhost:11434/api/generate";
  const MODEL_NAME = process.env.OLLAMA_MODEL || "mistral";

  async function queryLocalLLM(prompt: string, context: string = "") {
    try {
      const fullPrompt = context ? `${context}\n\nUser Query: ${prompt}` : prompt;
      const response = await fetch(OLLAMA_API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: MODEL_NAME,
          prompt: fullPrompt,
          stream: false,
          temperature: 0.7
        })
      });
      
      if (response.ok) {
        const data = await response.json();
        return data.response;
      } else {
        return getMockResponse(prompt);
      }
    } catch (error) {
      return getMockResponse(prompt);
    }
  }

  function getMockResponse(prompt: string) {
    if (prompt.includes("symptoms")) {
      return "*(Simulated Offline Response)*\n\nBased on the symptoms you described, here is some general health information:\n\n- **Rest and Hydration:** Ensure you are getting plenty of rest and drinking clear fluids.\n- **Monitor Symptoms:** Keep track of your symptoms. If they worsen or persist for more than a few days, please consult a healthcare professional.\n- **Over-the-counter Relief:** You may consider standard over-the-counter medications for mild discomfort, but always read the label.\n\n**Note:** This is an offline simulation because the local LLM (Ollama) is not currently running.";
    } else if (prompt.includes("wellness tips")) {
      return "*(Simulated Offline Response)*\n\nHere are some general wellness tips:\n\n1. **Stay Hydrated:** Drink plenty of water throughout the day.\n2. **Get Enough Sleep:** Aim for 7-9 hours of quality sleep each night.\n3. **Move Regularly:** Incorporate physical activity into your daily routine.\n4. **Eat Balanced Meals:** Focus on whole foods, fruits, and vegetables.\n5. **Manage Stress:** Practice mindfulness or deep breathing exercises.\n\n**Note:** This is an offline simulation because the local LLM (Ollama) is not currently running.";
    } else {
      return `*(Simulated Offline Response)*\n\nHere is a brief explanation of the concept you asked about:\n\nThis is a complex topic that involves many different aspects. In a real offline environment with the local LLM running, you would see a detailed, step-by-step breakdown here with examples and real-world applications.\n\n**Note:** This is an offline simulation because the local LLM (Ollama) is not currently running.`;
    }
  }

  // Healthcare Endpoints
  app.post('/api/health/symptom-check', async (req, res) => {
    const { symptoms } = req.body;
    const context = "You are a health information assistant. Provide educational information about symptoms. IMPORTANT: Always recommend consulting with a healthcare professional for medical advice. Do not diagnose conditions, only provide general health information.";
    const prompt = `Patient reports these symptoms: ${symptoms}. Provide general health information and recommendations.`;
    
    const response = await queryLocalLLM(prompt, context);
    res.json({ status: "success", symptoms, information: response });
  });

  app.post('/api/health/wellness-tips', async (req, res) => {
    const { category } = req.body;
    const context = "You are a wellness and lifestyle coach. Provide general, actionable, and evidence-based wellness tips.";
    const prompt = `Provide 3-5 practical wellness tips focused on ${category}. Keep the advice general and easy to understand.`;
    
    const response = await queryLocalLLM(prompt, context);
    res.json({ status: "success", category, tips: response });
  });

  app.get('/api/health/records', (req, res) => {
    // Mock data for visualization
    const data = [
      { date: 'Jan', weight: 75, systolic: 120, diastolic: 80 },
      { date: 'Feb', weight: 74.5, systolic: 118, diastolic: 79 },
      { date: 'Mar', weight: 74, systolic: 119, diastolic: 80 },
      { date: 'Apr', weight: 73.2, systolic: 115, diastolic: 78 },
      { date: 'May', weight: 72.8, systolic: 114, diastolic: 77 },
      { date: 'Jun', weight: 72.5, systolic: 116, diastolic: 78 },
    ];
    res.json({ status: "success", records: data });
  });

  // Education Endpoints
  app.post('/api/education/explain-concept', async (req, res) => {
    const { concept, subject = 'general', level = 'beginner' } = req.body;
    const context = `You are an expert ${subject} tutor. Explain concepts clearly with examples.`;
    const prompt = `Explain the concept of '${concept}' in ${subject} at a ${level} level. Include examples and real-world applications.`;
    
    const response = await queryLocalLLM(prompt, context);
    res.json({ status: "success", concept, explanation: response });
  });

  app.post('/api/education/youtube-search', async (req, res) => {
    const { query } = req.body;
    
    // FULL OFFLINE MODE: Simulate YouTube search results using a local mock database
    // In a real offline app, this would query a local database of downloaded videos.
    
    const generateThumbnail = (text: string, color: string) => {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="180"><rect width="100%" height="100%" fill="${color}"/><text x="50%" y="50%" font-family="sans-serif" font-size="24" fill="white" text-anchor="middle" dominant-baseline="middle">${text}</text></svg>`;
      return `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
    };

    const mockVideos = [
      {
        id: { videoId: "offline-video-1" },
        snippet: {
          title: `${query} Explained in 5 Minutes`,
          channelTitle: "Offline Academy",
          thumbnails: {
            medium: { url: generateThumbnail("Video 1", "#4f46e5") }
          }
        }
      },
      {
        id: { videoId: "offline-video-2" },
        snippet: {
          title: `Advanced ${query} Tutorial`,
          channelTitle: "Local Tech Tutor",
          thumbnails: {
            medium: { url: generateThumbnail("Video 2", "#0ea5e9") }
          }
        }
      },
      {
        id: { videoId: "offline-video-3" },
        snippet: {
          title: `Real-world applications of ${query}`,
          channelTitle: "Edu Offline",
          thumbnails: {
            medium: { url: generateThumbnail("Video 3", "#10b981") }
          }
        }
      }
    ];

    // Simulate network delay for realism
    setTimeout(() => {
      res.json({ status: "success", videos: mockVideos });
    }, 500);
  });

  // System Status
  app.get('/api/status', async (req, res) => {
    let llm_status = "offline";
    try {
      const response = await fetch(OLLAMA_API.replace('/api/generate', '/tags'));
      if (response.ok) {
        llm_status = "online";
      }
    } catch (e) {
      llm_status = "offline";
    }
    
    res.json({
      status: "ok",
      llm_status,
      model: MODEL_NAME,
      database: "connected",
      timestamp: new Date().toISOString()
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static('dist'));
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
