/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  GraduationCap,
  MessageSquare,
  Cpu,
  Layers,
  Sliders,
  Award,
  Sparkles,
  Send,
  AlertCircle,
  HelpCircle,
  BookOpen,
  ArrowUpRight
} from 'lucide-react';
import { ChatMessage, CircuitCategory, CircuitSchematic } from './types';
import SchematicRenderer from './components/SchematicRenderer';
import Calculators from './components/Calculators';
import ComponentDbExplorer from './components/ComponentDbExplorer';
import QuizExplorer from './components/QuizExplorer';
import UserDashboard from './components/UserDashboard';

// Helper to extract custom json-schematic from Gemini response
function parseSchematicFromResponse(text: string): { cleanText: string; schematic?: CircuitSchematic } {
  const match = text.match(/```json-schematic([\s\S]*?)```/);
  if (!match) return { cleanText: text };

  try {
    const jsonStr = match[1].trim();
    const schematic = JSON.parse(jsonStr) as CircuitSchematic;
    // Clean out the raw blocks to prevent visual pollution
    const cleanText = text.replace(/```json-schematic[\s\S]*?```/g, '').trim();
    return { cleanText, schematic };
  } catch (e) {
    console.error("Failed to parse schematic JSON: ", e);
    return { cleanText: text };
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<'chat' | 'dashboard' | 'database' | 'calculators' | 'quizzes'>('chat');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  // Category scores state
  const [masteryScores, setMasteryScores] = useState<Record<string, number>>({
    [CircuitCategory.ANALOG]: 35,
    [CircuitCategory.DIGITAL]: 25,
    [CircuitCategory.EMBEDDED]: 15,
    [CircuitCategory.SIGNALS]: 20,
    [CircuitCategory.POWER]: 10,
  });

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize and load state
  useEffect(() => {
    // Set initial greeting
    setMessages([
      {
        id: 'greet_1',
        role: 'assistant',
        content: `### Welcome to your Circuit Design Laboratory Workspace!

I am **Professor Maxwell**, and I'll be guiding you through your exploration of electrical engineering, hardware architectures, and circuit simulations.

You can ask me questions about any of our five specialized core areas:
- **Analog Circuits**: Op-amps, active filters, BJTs/MOSFET matching.
- **Digital Electronics**: Gates, combinatorial state decoders, sequential flip-flops.
- **Embedded Electronics**: UART/SPI configurations, microcontrollers, register setups.
- **Signal Processing**: Sampling limits, analog filters, DFT mappings.
- **Power Electronics**: Buck-boost conversion formulas, linear regulators, safety limits.

*Feel free to select one of the core calculators, practice on quizzes, or click on standard lessons below to generate visual, simulations-backed schematics!*`,
        timestamp: new Date().toISOString()
      }
    ]);

    // Load saved mastery
    const savedScores = localStorage.getItem('circuit_mastery_vector');
    if (savedScores) {
      try {
        setMasteryScores(JSON.parse(savedScores));
      } catch (e) {
        console.error("Failed parsing mastery records", e);
      }
    }
  }, []);

  // Sync mastery scores
  const updateMasteryScore = (category: CircuitCategory, delta: number) => {
    setMasteryScores(prev => {
      const updated = {
        ...prev,
        [category]: Math.min(100, (prev[category] || 0) + delta)
      };
      localStorage.setItem('circuit_mastery_vector', JSON.stringify(updated));
      return updated;
    });
  };

  // Scroll to bottom on updates
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isGenerating]);

  // Suggested lecture shortcuts
  const suggestedPrompts = [
    {
      title: "Resistor dividers",
      prompt: "Explain voltage dividers. Provide a complete calculation explaining how to step down 12V back to 5V using standard 10k resistors, and analyze thermal limits.",
      category: "Analog"
    },
    {
      title: "Active audio filters",
      prompt: "Explain how to design an active low pass filter utilizing NE5532 Op-Amps, set up for 1kHz cutoff. Output a circuit schematic block as well.",
      category: "Signals"
    },
    {
      title: "Step-down Regulators",
      prompt: "Explain the differences between buck regulator topologies and linear dropouts (LDOs like LM7805), focusing on efficiency and heat, with design steps.",
      category: "Power"
    },
    {
      title: "I2C Pull-up calculations",
      prompt: "Explain the SPI vs I2C physical bus. How do I size I2C current-pull resistors for standard 400kHz operation with ESP32? Trace formulas step-by-step.",
      category: "Embedded"
    }
  ];

  const handleShortcutClick = (promptText: string) => {
    setInputText(promptText);
    setActiveTab('chat');
  };

  // Triggering the server-side API
  const handleSubmitMessage = async (e?: React.FormEvent, customText?: string) => {
    if (e) e.preventDefault();
    const query = (customText || inputText).trim();
    if (!query || isGenerating) return;

    setErrorText(null);

    // Append student message
    const rawUserMsg: ChatMessage = {
      id: `m_u_${Date.now()}`,
      role: 'user',
      content: query,
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, rawUserMsg]);
    setIsGenerating(true);
    setInputText('');

    try {
      const response = await fetch('/api/tutor/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, rawUserMsg].map(m => ({ role: m.role, content: m.content }))
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: "Query limits exceeded." }));
        throw new Error(errorData.error || `HTTP error ${response.status}`);
      }

      const rawAssistantMsg = await response.json();

      // Parse custom schematic blocks out of text
      const parsed = parseSchematicFromResponse(rawAssistantMsg.content);

      setMessages(prev => [
        ...prev,
        {
          id: `m_a_${Date.now()}`,
          role: 'assistant',
          content: parsed.cleanText,
          schematic: parsed.schematic,
          timestamp: rawAssistantMsg.timestamp || new Date().toISOString()
        }
      ]);
    } catch (err: any) {
      console.error(err);
      setErrorText(err.message || "I fell offline while processing formulas. Let me try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-amber-500/30 selection:text-amber-200">
      {/* 1. Header Navigation */}
      <header className="h-16 flex items-center justify-between px-6 bg-slate-900 border-b border-slate-700 sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-amber-500 rounded-sm flex items-center justify-center font-bold text-slate-900 font-display italic">Σ</div>
          <h1 className="text-lg sm:text-xl font-bold text-slate-100 tracking-tight font-display">
            Electra<span className="text-amber-500">AI</span> 
            <span className="text-slate-500 font-normal text-xs ml-3 tracking-widest uppercase font-mono hidden md:inline">Circuit Design Tutor</span>
          </h1>
        </div>

        {/* Academic Modules Navigation Tags */}
        <div className="hidden lg:flex items-center space-x-1.5 font-mono">
          {['Analog', 'Digital', 'Embedded', 'Signals', 'Power'].map((mod) => (
            <span
              key={mod}
              className="text-[9px] px-2 py-0.5 bg-slate-800 border border-slate-700 text-slate-400 rounded font-semibold uppercase tracking-wider"
            >
              {mod}
            </span>
          ))}
        </div>

        <div className="flex items-center gap-4">
          <div className="px-3 py-1 bg-slate-800 rounded text-[10px] text-slate-300 font-mono border border-slate-700">v2.4.0_STABLE</div>
          <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-amber-500 font-semibold text-xs shadow-inner">EE</div>
        </div>
      </header>

      {/* 2. Primary Tabs bar */}
      <div className="bg-slate-900 border-b border-slate-700 sticky top-16 z-40 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-1.5 py-3 overflow-x-auto scrollbar-none">
            <button
              onClick={() => setActiveTab('chat')}
              className={`flex items-center space-x-2 px-4 py-2 rounded text-xs font-bold uppercase tracking-wider transition-all border ${
                activeTab === 'chat'
                  ? 'bg-slate-850 text-amber-500 border-amber-500/50 shadow-md'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800 border-transparent'
              }`}
            >
              <MessageSquare size={14} />
              <span>Lab Console</span>
            </button>

            <button
              onClick={() => setActiveTab('dashboard')}
              className={`flex items-center space-x-2 px-4 py-2 rounded text-xs font-bold uppercase tracking-wider transition-all border ${
                activeTab === 'dashboard'
                  ? 'bg-slate-850 text-amber-500 border-amber-500/50 shadow-md'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800 border-transparent'
              }`}
            >
              <Award size={14} />
              <span>Student Dashboard</span>
            </button>

            <button
              onClick={() => setActiveTab('calculators')}
              className={`flex items-center space-x-2 px-4 py-2 rounded text-xs font-bold uppercase tracking-wider transition-all border ${
                activeTab === 'calculators'
                  ? 'bg-slate-850 text-amber-500 border-amber-500/50 shadow-md'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800 border-transparent'
              }`}
            >
              <Sliders size={14} />
              <span>Lab Workbench</span>
            </button>

            <button
              onClick={() => setActiveTab('database')}
              className={`flex items-center space-x-2 px-4 py-2 rounded text-xs font-bold uppercase tracking-wider transition-all border ${
                activeTab === 'database'
                  ? 'bg-slate-850 text-amber-500 border-amber-500/50 shadow-md'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800 border-transparent'
              }`}
            >
              <Cpu size={14} />
              <span>Component DB</span>
            </button>

            <button
              onClick={() => setActiveTab('quizzes')}
              className={`flex items-center space-x-2 px-4 py-2 rounded text-xs font-bold uppercase tracking-wider transition-all border ${
                activeTab === 'quizzes'
                  ? 'bg-slate-850 text-amber-500 border-amber-500/50 shadow-md'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800 border-transparent'
              }`}
            >
              <BookOpen size={14} />
              <span>Practice Quizzes</span>
            </button>
          </nav>
        </div>
      </div>

      {/* 3. Main Stage Context */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* TAB 1: PROFESSOR CHAT */}
        {activeTab === 'chat' && (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 h-[calc(100vh-240px)] min-h-[550px]">
            {/* Sidebar with suggested lessons */}
            <div className="hidden lg:block lg:col-span-1 space-y-4">
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest block font-mono">Suggested labs & lessons</span>
              <div className="space-y-3">
                {suggestedPrompts.map((item) => (
                  <button
                    key={item.title}
                    onClick={() => handleShortcutClick(item.prompt)}
                    className="w-full text-left p-4 bg-slate-900 border border-slate-800 hover:border-amber-500/40 rounded transition-all group cursor-pointer"
                  >
                    <span className="text-[9px] font-mono font-bold text-amber-500 uppercase tracking-wider block mb-1">{item.category}</span>
                    <span className="text-sm font-bold text-slate-200 group-hover:text-amber-400 block font-sans">{item.title}</span>
                    <div className="flex items-center text-[11px] text-slate-400 mt-2 font-semibold group-hover:text-amber-500">
                      <span>Begin Lesson</span>
                      <ArrowUpRight size={12} className="ml-1 opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                    </div>
                  </button>
                ))}
              </div>

              {/* Pro Tip Box from Theme HTML */}
              <div className="p-4 bg-amber-500/10 rounded border border-amber-500/20 mt-4 leading-relaxed">
                <p className="text-[10px] text-amber-500 uppercase tracking-widest font-bold mb-1">Pro Tip</p>
                <p className="text-xs text-slate-300 leading-normal italic">
                  "Use a decoupling capacitor (0.1µF) close to the IC VCC pin to filter noise effectively."
                </p>
              </div>
            </div>

            {/* Chat stage */}
            <div className="lg:col-span-3 flex flex-col bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl h-full relative overflow-hidden">
              {/* Messages container */}
              <div className="flex-1 overflow-y-auto pr-2 space-y-6 scrollbar-thin scrollbar-thumb-slate-800">
                {messages.map((m) => (
                  <div
                    key={m.id}
                    className={`flex flex-col max-w-[85%] ${
                      m.role === 'user' ? 'ml-auto items-end' : 'mr-auto items-start'
                    }`}
                  >
                    {/* Role header badge */}
                    <div className="flex items-center space-x-1.5 text-[9px] text-slate-500 font-mono uppercase font-bold mb-1">
                      <span>{m.role === 'user' ? 'Student' : 'Professor Maxwell'}</span>
                      <span>•</span>
                      <span>
                        {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>

                    {/* Message Bubble text with theme layouts */}
                    <div
                      className={`p-4 rounded-xl text-slate-200 text-sm font-sans leading-relaxed border ${
                        m.role === 'user'
                          ? 'bg-blue-600/10 border-blue-600/30 text-blue-100 rounded-tr-none font-medium'
                          : 'bg-slate-950 border-slate-800 rounded-tl-none'
                      }`}
                    >
                      {/* Very clean simple Markdown highlighter */}
                      {m.content.split('\n').map((line, idx) => {
                        if (line.startsWith('### ')) {
                          return <h3 key={idx} className="text-md font-bold text-slate-50 mt-4 mb-2 font-display text-amber-500 border-b border-slate-800pb-1">{line.replace('### ', '')}</h3>;
                        }
                        if (line.startsWith('#### ')) {
                          return <h4 key={idx} className="text-sm font-bold text-slate-100 mt-3 mb-1 font-display">{line.replace('#### ', '')}</h4>;
                        }
                        if (line.startsWith('**') && line.endsWith('**')) {
                          return <strong key={idx} className="text-amber-400 font-semibold block my-1 font-sans">{line.replace(/\*\*/g, '')}</strong>;
                        }
                        if (line.startsWith('- ')) {
                          return <li key={idx} className="ml-4 list-disc text-slate-300 my-0.5 font-sans">{line.replace('- ', '')}</li>;
                        }
                        return <p key={idx} className="my-1 leading-relaxed font-sans">{line}</p>;
                      })}
                    </div>

                    {/* Render visual schematic below bubble if loaded */}
                    {m.schematic && (
                      <div className="w-full max-w-[600px] mt-2 select-none">
                        <SchematicRenderer schematic={m.schematic} />
                      </div>
                    )}
                  </div>
                ))}

                {isGenerating && (
                  <div className="flex flex-col items-start mr-auto max-w-[80%]">
                    <span className="text-[9px] text-slate-500 font-mono uppercase font-bold mb-1">Professor Maxwell is thinking...</span>
                    <div className="bg-slate-950 border border-slate-800 p-5 rounded-xl rounded-tl-none text-xs text-slate-400 flex items-center space-x-3 shadow-md">
                      <div className="flex space-x-1.5 animate-pulse">
                        <div className="w-2 h-2 rounded-full bg-amber-500"></div>
                        <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                        <div className="w-2 h-2 rounded-full bg-amber-400"></div>
                      </div>
                      <span className="font-sans font-medium text-slate-300">Formulating circuit analysis math...</span>
                    </div>
                  </div>
                )}

                {errorText && (
                  <div className="p-4 bg-rose-950/40 text-rose-300 border border-rose-900/60 rounded-xl text-xs flex items-start space-x-2.5 animate-fade-in max-w-[80%] mx-auto font-mono">
                    <AlertCircle size={16} className="text-rose-400 flex-shrink-0 mt-0.5" />
                    <span>{errorText}</span>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Input section with custom Geometric styling */}
              <form onSubmit={handleSubmitMessage} className="mt-4 border-t border-slate-850 pt-4 flex space-x-3 items-end">
                <textarea
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Ask about circuit analysis, component sizing, formulas, SPICE models..."
                  rows={2}
                  className="flex-1 bg-slate-950 border border-slate-800 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 focus:outline-none rounded-lg p-3 text-xs text-slate-200 placeholder-slate-500 font-sans resize-none h-14 font-medium"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSubmitMessage();
                    }
                  }}
                />
                <button
                  type="submit"
                  disabled={!inputText.trim() || isGenerating}
                  className={`px-5 py-4 rounded-lg transition-all text-xs font-bold uppercase tracking-wider h-14 ${
                    !inputText.trim() || isGenerating
                      ? 'bg-slate-800 text-slate-600 border border-slate-800 cursor-not-allowed'
                      : 'bg-amber-500 hover:bg-amber-400 text-slate-900'
                  }`}
                >
                  Analyze
                </button>
              </form>
            </div>
          </div>
        )}


        {/* TAB 2: USER DASHBOARD */}
        {activeTab === 'dashboard' && (
          <UserDashboard
            masteryScores={masteryScores}
            onSelectSavedCircuit={(title, prompt) => {
              handleSubmitMessage(undefined, prompt);
              setActiveTab('chat');
            }}
          />
        )}

        {/* TAB 3: CALCS WORKBENCH */}
        {activeTab === 'calculators' && <Calculators />}

        {/* TAB 4: COMPONENT REFERENCE */}
        {activeTab === 'database' && <ComponentDbExplorer />}

        {/* TAB 5: QUIZZES */}
        {activeTab === 'quizzes' && (
          <QuizExplorer
            onQuizComplete={(category, scoreDelta) => {
              updateMasteryScore(category, scoreDelta);
            }}
          />
        )}
      </main>

      <footer className="bg-slate-950 border-t border-slate-900 py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 text-center text-xs text-slate-500 font-mono tracking-wider">
          AI CIRCUIT DESIGN TUTOR • CULVER ACADEMICS DEPARTMENT OF ELECTRICAL ENGINEERING • © 2026
        </div>
      </footer>
    </div>
  );
}
