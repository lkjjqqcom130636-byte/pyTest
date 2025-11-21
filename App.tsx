import React, { useState, useEffect, useCallback } from 'react';
import { Play, Eraser, MessageSquareText, Bug, Info, Code, Terminal as TerminalIcon } from 'lucide-react';
import Editor from './components/Editor';
import Terminal from './components/Terminal';
import AIAssistant from './components/AIAssistant';
import { initPyodide, runPythonCode } from './services/pythonRuntime';
import { LogEntry, AIActionType } from './types';
import { explainCode, fixCode } from './services/geminiService';

const DEFAULT_CODE = `# Welcome to PyGenius
# Write Python code and press Run

def fibonacci(n):
    if n <= 1:
        return n
    else:
        return fibonacci(n-1) + fibonacci(n-2)

print("Generating Fibonacci Sequence:")
for i in range(10):
    print(f"Fib({i}) = {fibonacci(i)}")

print("\\nDone!")
`;

const App: React.FC = () => {
  const [code, setCode] = useState(DEFAULT_CODE);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [isPyodideReady, setIsPyodideReady] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [showAI, setShowAI] = useState(false);
  const [aiInitialPrompt, setAiInitialPrompt] = useState<string | undefined>(undefined);

  // Initialize Pyodide on mount
  useEffect(() => {
    const load = async () => {
      try {
        await initPyodide();
        setIsPyodideReady(true);
        addLog('system', 'Python runtime initialized. Ready to code.');
      } catch (err) {
        console.error(err);
        addLog('stderr', 'Failed to load Python environment. Check your connection.');
      }
    };
    load();
  }, []);

  const addLog = (type: LogEntry['type'], content: string) => {
    setLogs(prev => [...prev, {
      id: crypto.randomUUID(),
      type,
      content,
      timestamp: Date.now()
    }]);
  };

  const handleRun = async () => {
    if (!isPyodideReady) return;
    setIsRunning(true);
    
    // Slight delay to show UI state
    setTimeout(async () => {
      const { logs: executionLogs, result } = await runPythonCode(code);
      
      setLogs(prev => [...prev, ...executionLogs]);
      
      if (result) {
        addLog('result', result);
      }
      setIsRunning(false);
    }, 100);
  };

  const handleClear = () => {
    setLogs([]);
  };

  const handleExplain = async () => {
    setShowAI(true);
    setAiInitialPrompt(`Explain this code:\n\`\`\`python\n${code}\n\`\`\``);
  };

  const handleDebug = () => {
    // Find last error in logs
    const lastError = [...logs].reverse().find(l => l.type === 'stderr');
    setShowAI(true);
    if (lastError) {
        setAiInitialPrompt(`Fix this error:\nCode:\n\`\`\`python\n${code}\n\`\`\`\nError: ${lastError.content}`);
    } else {
        setAiInitialPrompt(`Review this code for potential bugs or improvements:\n\`\`\`python\n${code}\n\`\`\``);
    }
  };

  const openAIChat = () => {
    setShowAI(true);
    setAiInitialPrompt(undefined); // Just open chat
  };

  return (
    <div className="h-screen w-screen flex flex-col bg-slate-950 text-slate-200 font-sans overflow-hidden">
      
      {/* Navigation Bar */}
      <nav className="h-14 border-b border-slate-800 bg-slate-950 flex items-center justify-between px-4 z-10 shadow-md">
        <div className="flex items-center gap-3">
          <div className="flex gap-1.5">
             <div className="w-3 h-3 rounded-full bg-red-500/80"></div>
             <div className="w-3 h-3 rounded-full bg-yellow-500/80"></div>
             <div className="w-3 h-3 rounded-full bg-green-500/80"></div>
          </div>
          <span className="ml-2 font-semibold text-slate-200 tracking-tight flex items-center gap-2">
            <Code className="text-blue-500" size={20}/> 
            PyGenius <span className="text-xs font-normal text-slate-500 px-1.5 py-0.5 border border-slate-800 rounded">v1.0</span>
          </span>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center bg-slate-900 rounded-lg p-1 border border-slate-800">
            <button 
              onClick={handleRun}
              disabled={!isPyodideReady || isRunning}
              className="flex items-center gap-2 px-3 py-1.5 bg-green-600 hover:bg-green-500 disabled:bg-slate-800 disabled:text-slate-600 text-white rounded text-sm font-medium transition-all"
            >
              <Play size={14} fill="currentColor" />
              Run
            </button>
          </div>
          
          <div className="h-6 w-px bg-slate-800 mx-1"></div>

          <button 
            onClick={handleDebug}
            className="flex items-center gap-2 px-3 py-1.5 hover:bg-slate-900 text-slate-400 hover:text-rose-400 rounded text-sm transition-colors"
            title="Debug with AI"
          >
            <Bug size={16} />
            <span className="hidden sm:inline">Debug</span>
          </button>
          
          <button 
            onClick={handleExplain}
            className="flex items-center gap-2 px-3 py-1.5 hover:bg-slate-900 text-slate-400 hover:text-blue-400 rounded text-sm transition-colors"
            title="Explain Code"
          >
            <Info size={16} />
            <span className="hidden sm:inline">Explain</span>
          </button>

          <button 
            onClick={openAIChat}
            className={`flex items-center gap-2 px-3 py-1.5 rounded text-sm transition-colors border border-transparent ${showAI ? 'bg-blue-900/20 text-blue-400 border-blue-500/30' : 'hover:bg-slate-900 text-slate-400 hover:text-blue-400'}`}
          >
            <MessageSquareText size={16} />
            <span className="hidden sm:inline">Ask Gemini</span>
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Editor Panel */}
        <div className={`${showAI ? 'w-1/2' : 'w-3/5'} h-full flex flex-col border-r border-slate-800 transition-all duration-300`}>
          <Editor code={code} onChange={setCode} />
        </div>

        {/* Right Panel Container */}
        <div className={`${showAI ? 'w-1/2' : 'w-2/5'} flex flex-col h-full transition-all duration-300`}>
            {/* Split view if AI is open, otherwise full terminal */}
            <div className={`flex-1 flex ${showAI ? 'flex-row' : 'flex-col'} h-full overflow-hidden`}>
                
                {/* Terminal Section */}
                <div className={`flex-1 h-full overflow-hidden ${showAI ? 'w-1/2 border-r border-slate-800' : 'w-full'}`}>
                    <Terminal logs={logs} onClear={handleClear} isRunning={isRunning} />
                </div>

                {/* AI Assistant Panel */}
                {showAI && (
                    <div className="w-1/2 h-full overflow-hidden">
                        <AIAssistant 
                            onClose={() => setShowAI(false)} 
                            initialPrompt={aiInitialPrompt}
                            onApplyCode={(newCode) => setCode(newCode)}
                        />
                    </div>
                )}
            </div>
        </div>
      </div>

      {/* Status Bar */}
      <div className="h-6 bg-blue-950/30 border-t border-slate-800 flex items-center justify-between px-4 text-[10px] text-slate-500">
        <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
                <div className={`w-2 h-2 rounded-full ${isPyodideReady ? 'bg-green-500' : 'bg-yellow-500 animate-pulse'}`}></div>
                {isPyodideReady ? 'Python 3.11 (WebAssembly) Ready' : 'Loading Python Runtime...'}
            </span>
        </div>
        <div>
            Powered by Pyodide & Gemini 2.5 Flash
        </div>
      </div>
    </div>
  );
};

export default App;
