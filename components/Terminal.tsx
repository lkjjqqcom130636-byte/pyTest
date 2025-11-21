import React, { useEffect, useRef } from 'react';
import { LogEntry } from '../types';
import { Trash2 } from 'lucide-react';

interface TerminalProps {
  logs: LogEntry[];
  onClear: () => void;
  isRunning: boolean;
}

const Terminal: React.FC<TerminalProps> = ({ logs, onClear, isRunning }) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  return (
    <div className="flex flex-col h-full bg-slate-950 border-l border-slate-800">
      <div className="flex items-center justify-between px-4 py-2 bg-slate-900 border-b border-slate-800">
        <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Terminal</h3>
        <button
          onClick={onClear}
          className="p-1 hover:bg-slate-800 rounded text-slate-500 hover:text-slate-300 transition-colors"
          title="Clear Console"
        >
          <Trash2 size={14} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 code-font text-sm space-y-1">
        {logs.length === 0 && !isRunning && (
          <div className="text-slate-600 italic opacity-50">Ready to execute...</div>
        )}

        {logs.map((log) => (
          <div key={log.id} className="break-words whitespace-pre-wrap">
            {log.type === 'system' && (
              <span className="text-blue-500 font-bold">[SYSTEM] {log.content}</span>
            )}
            {log.type === 'stdout' && (
              <span className="text-emerald-400">{log.content}</span>
            )}
            {log.type === 'stderr' && (
              <span className="text-rose-500">{log.content}</span>
            )}
            {log.type === 'result' && (
              <span className="text-purple-400">➔ {log.content}</span>
            )}
          </div>
        ))}

        {isRunning && (
          <div className="flex items-center gap-2 text-yellow-500 animate-pulse mt-2">
            <span className="w-2 h-2 bg-yellow-500 rounded-full"></span>
            Running Python...
          </div>
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  );
};

export default Terminal;
