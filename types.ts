// Global type definition for Pyodide on window
declare global {
  interface Window {
    loadPyodide: (config: { indexURL: string }) => Promise<any>;
    pyodide: any;
  }
}

export interface LogEntry {
  id: string;
  type: 'stdout' | 'stderr' | 'system' | 'result';
  content: string;
  timestamp: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: number;
}

export enum TabState {
  EDITOR = 'EDITOR',
  SETTINGS = 'SETTINGS'
}

export enum AIActionType {
  EXPLAIN = 'EXPLAIN',
  FIX = 'FIX',
  GENERATE = 'GENERATE',
  CHAT = 'CHAT'
}
