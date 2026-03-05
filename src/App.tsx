import { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import { Activity, BookOpen, Search, Stethoscope, Video, AlertCircle, Loader2, Server, ServerOff } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'health' | 'edu'>('health');
  const [systemStatus, setSystemStatus] = useState<{llm_status: string, model: string} | null>(null);
  
  // Health State
  const [symptoms, setSymptoms] = useState('');
  const [healthResult, setHealthResult] = useState('');
  const [isHealthLoading, setIsHealthLoading] = useState(false);
  const [wellnessCategory, setWellnessCategory] = useState('nutrition');
  const [isWellnessLoading, setIsWellnessLoading] = useState(false);

  // Edu State
  const [concept, setConcept] = useState('');
  const [eduResult, setEduResult] = useState('');
  const [videos, setVideos] = useState<any[]>([]);
  const [isEduLoading, setIsEduLoading] = useState(false);

  useEffect(() => {
    // Check system status on load
    fetch('/api/status')
      .then(res => res.json())
      .then(data => setSystemStatus(data))
      .catch(err => console.error("Failed to fetch system status", err));
  }, []);

  const handleHealthCheck = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!symptoms.trim()) return;

    setIsHealthLoading(true);
    setHealthResult('');

    try {
      const response = await fetch('/api/health/symptom-check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ symptoms })
      });
      
      const data = await response.json();
      setHealthResult(data.information || 'No response generated.');
    } catch (error) {
      console.error('Error generating health info:', error);
      setHealthResult('An error occurred while analyzing symptoms. Please ensure the backend is running.');
    } finally {
      setIsHealthLoading(false);
    }
  };

  const handleWellnessTips = async (e: React.FormEvent) => {
    e.preventDefault();
    
    setIsWellnessLoading(true);
    setHealthResult('');

    try {
      const response = await fetch('/api/health/wellness-tips', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category: wellnessCategory })
      });
      
      const data = await response.json();
      setHealthResult(data.tips || 'No response generated.');
    } catch (error) {
      console.error('Error generating wellness tips:', error);
      setHealthResult('An error occurred while fetching wellness tips. Please ensure the backend is running.');
    } finally {
      setIsWellnessLoading(false);
    }
  };

  const handleEduSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!concept.trim()) return;

    setIsEduLoading(true);
    setEduResult('');
    setVideos([]);

    try {
      const expPromise = fetch('/api/education/explain-concept', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ concept, subject: 'general', level: 'beginner' })
      }).then(res => res.json());

      const vidPromise = fetch('/api/education/youtube-search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: concept })
      }).then(res => res.json());

      const [expData, vidData] = await Promise.all([expPromise, vidPromise]);
      
      setEduResult(expData.explanation || 'No explanation generated.');
      setVideos(vidData.videos || []);
    } catch (error) {
      console.error('Error generating education info:', error);
      setEduResult('An error occurred while fetching educational content. Please ensure the backend is running.');
    } finally {
      setIsEduLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-2 rounded-lg">
              <Activity className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-semibold tracking-tight text-slate-900">
              Namma AI
            </h1>
          </div>
          
          {/* Tabs */}
          <div className="flex items-center gap-4">
            {systemStatus && (
              <div className={`flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full border ${systemStatus.llm_status === 'online' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-red-50 text-red-700 border-red-200'}`}>
                {systemStatus.llm_status === 'online' ? <Server className="w-3.5 h-3.5" /> : <ServerOff className="w-3.5 h-3.5" />}
                Ollama: {systemStatus.llm_status.toUpperCase()}
              </div>
            )}
            <div className="flex bg-slate-100 p-1 rounded-lg">
              <button
                onClick={() => setActiveTab('health')}
                className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
                  activeTab === 'health'
                    ? 'bg-white text-indigo-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Stethoscope className="w-4 h-4" />
                Healthcare
              </button>
              <button
                onClick={() => setActiveTab('edu')}
                className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
                  activeTab === 'edu'
                    ? 'bg-white text-indigo-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <BookOpen className="w-4 h-4" />
                Education
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {systemStatus?.llm_status === 'offline' && (
          <div className="mb-8 bg-red-50 border border-red-200 p-4 rounded-xl flex gap-3 text-red-800">
            <ServerOff className="w-5 h-5 shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="font-semibold mb-1">Local LLM Offline</p>
              <p className="opacity-90">
                Cannot connect to Ollama on localhost:11434. Please ensure Ollama is installed and running locally with the mistral model.
              </p>
            </div>
          </div>
        )}

        {activeTab === 'health' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Input Section */}
            <div className="lg:col-span-4 space-y-6">
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                <h2 className="text-lg font-semibold mb-2 flex items-center gap-2">
                  <Stethoscope className="w-5 h-5 text-indigo-600" />
                  Symptom Checker
                </h2>
                <p className="text-sm text-slate-500 mb-4">
                  Describe your symptoms in detail to receive general health information and wellness tips.
                </p>
                
                <form onSubmit={handleHealthCheck}>
                  <textarea
                    value={symptoms}
                    onChange={(e) => setSymptoms(e.target.value)}
                    placeholder="E.g., I have a mild headache, slight fever, and have been feeling tired for the last 2 days..."
                    className="w-full h-32 p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none resize-none text-sm mb-4"
                    required
                  />
                  <button
                    type="submit"
                    disabled={isHealthLoading || !symptoms.trim()}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2.5 rounded-xl transition-colors flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                  >
                    {isHealthLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Analyzing...
                      </>
                    ) : (
                      <>
                        <Search className="w-4 h-4" />
                        Analyze Symptoms
                      </>
                    )}
                  </button>
                </form>
              </div>

              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                <h2 className="text-lg font-semibold mb-2 flex items-center gap-2">
                  <Activity className="w-5 h-5 text-indigo-600" />
                  Wellness Tips
                </h2>
                <p className="text-sm text-slate-500 mb-4">
                  Get general advice for a healthier lifestyle.
                </p>
                
                <form onSubmit={handleWellnessTips}>
                  <select
                    value={wellnessCategory}
                    onChange={(e) => setWellnessCategory(e.target.value)}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-sm mb-4"
                  >
                    <option value="nutrition">Nutrition & Diet</option>
                    <option value="exercise">Exercise & Fitness</option>
                    <option value="mental health">Mental Health & Stress</option>
                    <option value="sleep">Sleep Hygiene</option>
                  </select>
                  <button
                    type="submit"
                    disabled={isWellnessLoading}
                    className="w-full bg-slate-800 hover:bg-slate-900 text-white font-medium py-2.5 rounded-xl transition-colors flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                  >
                    {isWellnessLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Generating...
                      </>
                    ) : (
                      <>
                        Get Tips
                      </>
                    )}
                  </button>
                </form>
              </div>

              <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl flex gap-3 text-amber-800">
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                <div className="text-sm">
                  <p className="font-semibold mb-1">Medical Disclaimer</p>
                  <p className="opacity-90">
                    This tool provides general educational information only. It is not a substitute for professional medical advice, diagnosis, or treatment. Always seek the advice of your physician.
                  </p>
                </div>
              </div>
            </div>

            {/* Results Section */}
            <div className="lg:col-span-8">
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 min-h-[500px]">
                {healthResult ? (
                  <div className="prose prose-slate prose-indigo max-w-none prose-headings:font-semibold prose-a:text-indigo-600">
                    <ReactMarkdown>{healthResult}</ReactMarkdown>
                  </div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-slate-400 space-y-4 py-20">
                    <Activity className="w-12 h-12 opacity-20" />
                    <p>Enter your symptoms to see the analysis here.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Input Section */}
            <div className="lg:col-span-4 space-y-6">
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                <h2 className="text-lg font-semibold mb-2 flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-indigo-600" />
                  Concept Explainer
                </h2>
                <p className="text-sm text-slate-500 mb-4">
                  Enter any topic or concept you want to learn. We'll break it down using the local LLM.
                </p>
                
                <form onSubmit={handleEduSearch}>
                  <input
                    type="text"
                    value={concept}
                    onChange={(e) => setConcept(e.target.value)}
                    placeholder="E.g., Quantum Computing, Photosynthesis, React Hooks..."
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-sm mb-4"
                    required
                  />
                  <button
                    type="submit"
                    disabled={isEduLoading || !concept.trim()}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2.5 rounded-xl transition-colors flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                  >
                    {isEduLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Learning...
                      </>
                    ) : (
                      <>
                        <Search className="w-4 h-4" />
                        Explain Concept
                      </>
                    )}
                  </button>
                </form>
              </div>

              {/* Video Results */}
              {videos.length > 0 && (
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                  <h3 className="text-md font-semibold mb-4 flex items-center gap-2">
                    <Video className="w-4 h-4 text-red-500" />
                    Offline Video Library
                  </h3>
                  <div className="space-y-4">
                    {videos.map((video) => (
                      <div
                        key={video.id.videoId}
                        className="group block cursor-pointer"
                        onClick={() => alert("In a fully offline app, this would play a locally downloaded video file.")}
                      >
                        <div className="relative rounded-lg overflow-hidden mb-2">
                          <img
                            src={video.snippet.thumbnails.medium.url}
                            alt={video.snippet.title}
                            className="w-full aspect-video object-cover transition-transform group-hover:scale-105"
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors flex items-center justify-center">
                            <div className="w-10 h-10 bg-white/90 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                              <div className="w-0 h-0 border-t-[6px] border-t-transparent border-l-[10px] border-l-indigo-600 border-b-[6px] border-b-transparent ml-1"></div>
                            </div>
                          </div>
                        </div>
                        <h4 className="text-sm font-medium text-slate-900 line-clamp-2 group-hover:text-indigo-600 transition-colors">
                          {video.snippet.title}
                        </h4>
                        <p className="text-xs text-slate-500 mt-1">
                          {video.snippet.channelTitle}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Results Section */}
            <div className="lg:col-span-8">
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 min-h-[500px]">
                {eduResult ? (
                  <div className="prose prose-slate prose-indigo max-w-none prose-headings:font-semibold prose-a:text-indigo-600">
                    <ReactMarkdown>{eduResult}</ReactMarkdown>
                  </div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-slate-400 space-y-4 py-20">
                    <BookOpen className="w-12 h-12 opacity-20" />
                    <p>Enter a concept to see the explanation here.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
