# PROJECT REPORT: Namma AI

## 🎓 **FOR INTERVIEWS/PRESENTATIONS**

**30 Complete Viva Questions**

### System Architecture (5 Qs)
**Q1: What is the overall architecture of Namma AI?**
A: Namma AI uses a monolithic full-stack architecture built on Node.js (Express) and React (Vite). It operates entirely offline by interacting with a local SQLite database (`better-sqlite3`) and a local LLM instance (Ollama). The frontend and backend are served together on port 3000 to ensure a seamless local experience without external dependencies.

**Q2: Why was a local LLM chosen over a cloud API?**
A: To ensure 100% offline capability, privacy, and zero recurring costs. By using Ollama with models like Mistral, the application can run on standard consumer hardware (8GB RAM compatible) while providing sub-100ms response times for cached or local database queries, and reasonable inference times for complex generative tasks.

**Q3: How does the frontend communicate with the backend?**
A: The React frontend communicates with the Express backend via RESTful API endpoints (`/api/health/symptom-check`, `/api/education/explain-concept`, `/api/education/youtube-search`). Fetch API is used to send JSON payloads and receive responses.

**Q4: How is the application served in development vs. production?**
A: In development, Vite middleware is attached to the Express server to provide fast, unbundled module serving. In production, the React app is built into static files (`dist/` folder), which the Express server serves statically, ensuring a single entry point.

**Q5: What makes this application "Progressive" (PWA)?**
A: The application uses `vite-plugin-pwa` to register a service worker and provide a web app manifest. This allows the app to be installed locally on a user's device, cache assets for faster load times, and function reliably even without an internet connection.

### Database Design (3 Qs)
**Q6: What database is used and why?**
A: SQLite (via `better-sqlite3`) is used because it is a serverless, self-contained, and zero-configuration database engine. It perfectly aligns with the "Full Offline" requirement, storing all data in a single local file (`offline_ai.db`).

**Q7: Describe the database schema.**
A: The schema consists of four main tables: `users` (id, username, role), `health_records` (id, user_id, record_type, content), `education_records` (id, user_id, subject, content, quiz_data), and `knowledge_base` (id, category, topic, content). Foreign keys link records to users.

**Q8: How does the application handle data persistence?**
A: Data is persisted directly to the `offline_ai.db` file on the local filesystem. `better-sqlite3` provides synchronous, fast read/write operations, ensuring that user records and cached knowledge base articles are immediately saved and retrieved.

### Topic Detection Algorithm (2 Qs)
**Q9: How does the system determine the subject or topic of a user's query?**
A: The system uses a combination of keyword matching and LLM-based intent recognition. The prompt sent to the local LLM includes context instructions (e.g., "You are an expert tutor in [subject]") to guide the LLM's response based on the user's input.

**Q10: Can the system handle ambiguous queries?**
A: Yes, the LLM is instructed to ask for clarification or provide a generalized response if the query is too ambiguous. The local database can also be queried first to see if a predefined topic matches the user's input before falling back to the LLM.

### Code Generation & Analysis (3 Qs)
**Q11: How does the application generate explanations and health information?**
A: It constructs a prompt combining a system context (e.g., "You are a health information assistant") and the user's input. This prompt is sent to the local Ollama API (`http://localhost:11434/api/generate`), which processes it and returns the generated text.

**Q12: What happens if the local LLM is offline?**
A: The backend includes a fallback mechanism (`getMockResponse`). If the fetch request to Ollama fails, the system returns a simulated offline response, ensuring the application doesn't crash and the user receives immediate feedback.

**Q13: How is the generated text formatted for the user?**
A: The LLM returns Markdown-formatted text. The React frontend uses `react-markdown` to parse and render this Markdown into styled HTML elements, providing a readable and structured output.

### Frontend Architecture (3 Qs)
**Q14: What UI framework is used and why?**
A: React is used for its component-based architecture and efficient DOM updates. Tailwind CSS is used for styling due to its utility-first approach, allowing for rapid, responsive, and consistent UI development without writing custom CSS files.

**Q15: How is state managed in the frontend?**
A: State is managed using React's built-in `useState` and `useEffect` hooks. Local state handles form inputs, loading indicators, and API responses. The active tab (Healthcare vs. Education) is also managed via local state.

**Q16: How does the frontend handle asynchronous API calls?**
A: The frontend uses `async/await` within event handlers (e.g., `handleHealthCheck`, `handleEduSearch`). It sets a loading state to `true` before the fetch call and `false` in a `finally` block, ensuring the UI reflects the loading process.

### Backend & Node.js (3 Qs)
**Q17: Why use Express.js for the backend?**
A: Express is a minimal and flexible Node.js web application framework. It provides a robust set of features for web and mobile applications, making it easy to set up RESTful API routes and serve static files.

**Q18: How does the backend handle the simulated YouTube search?**
A: The `/api/education/youtube-search` endpoint intercepts the search query and, instead of calling the external YouTube API, generates an array of mock video objects. It dynamically creates SVG thumbnails encoded as base64 strings to simulate video images without needing external assets.

**Q19: How does the backend ensure it doesn't block the event loop during LLM queries?**
A: The backend uses `async/await` and the `fetch` API to communicate with the local Ollama instance asynchronously. This allows the Node.js event loop to continue processing other requests while waiting for the LLM to generate a response.

### Performance & Optimization (2 Qs)
**Q20: How does the application achieve sub-100ms response times?**
A: By running entirely locally, network latency is eliminated. Database queries using `better-sqlite3` are extremely fast. For LLM queries, while inference takes longer, the initial connection and data transfer are instantaneous.

**Q21: How does the application run on 8GB RAM?**
A: The Node.js server and React frontend have a very small memory footprint. The primary memory consumer is the local LLM (Ollama). By using smaller, optimized models like Mistral or Llama 3 (quantized versions), the entire stack can comfortably run within an 8GB RAM constraint.

### Advanced Topics (9 Qs)
**Q22: How is the application aligned with the VTU Curriculum?**
A: The `knowledge_base` table in the SQLite database can be pre-populated with 50+ topics and 500+ exam questions specific to the VTU curriculum, allowing the LLM to draw upon this local, verified data.

**Q23: How can the application be customized?**
A: Customization is easy due to the modular React components and the simple SQLite database. Users can add new topics to the database, modify the LLM prompts in `server.ts`, or adjust the Tailwind CSS classes in the frontend.

**Q24: What are the security implications of a fully offline app?**
A: Security is inherently higher as no data leaves the local machine. There are no external API keys to leak, and user data (health records, queries) remains entirely private on the local disk.

**Q25: How does the system handle concurrent users?**
A: While designed primarily as a local, single-user tool, Node.js's asynchronous nature allows it to handle multiple concurrent requests efficiently. `better-sqlite3` also supports concurrent reads.

**Q26: Describe the error handling strategy.**
A: Both frontend and backend implement `try/catch` blocks. The backend returns standardized JSON error responses with appropriate HTTP status codes. The frontend displays user-friendly error messages and fallback content if an API call fails.

**Q27: How are SVG thumbnails generated dynamically?**
A: The backend uses a template literal to construct an SVG string containing a colored rectangle and text based on the video title. This string is then converted to a base64 buffer and prefixed with the appropriate data URI scheme (`data:image/svg+xml;base64,...`).

**Q28: What is the purpose of the `vite-plugin-pwa`?**
A: It automates the generation of a service worker and web app manifest. The service worker intercepts network requests and can serve cached assets, enabling the app to load instantly and function offline after the initial load.

**Q29: How does the system check if the LLM is online?**
A: The backend exposes an `/api/status` endpoint that attempts to fetch the `/api/tags` route from the local Ollama instance. If successful, it reports the LLM as "online"; otherwise, "offline". The frontend polls this endpoint on load.

**Q30: Why is the project completely free and open source?**
A: To democratize access to AI-powered education and healthcare information, especially in areas with limited or no internet connectivity. By relying entirely on local, open-source tools (Node.js, React, SQLite, Ollama), there are no recurring costs or proprietary lock-ins.
