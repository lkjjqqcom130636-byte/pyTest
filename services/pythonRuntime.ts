import { LogEntry } from '../types';

let pyodideInstance: any = null;
let outputBuffer: string[] = [];

/**
 * Initializes the Pyodide runtime.
 */
export const initPyodide = async (): Promise<void> => {
  if (pyodideInstance) return;

  if (!window.loadPyodide) {
    throw new Error('Pyodide script not loaded');
  }

  pyodideInstance = await window.loadPyodide({
    indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.25.0/full/'
  });
};

/**
 * Runs Python code and captures stdout/stderr.
 */
export const runPythonCode = async (code: string): Promise<{ logs: LogEntry[], result: string | null }> => {
  if (!pyodideInstance) {
    await initPyodide();
  }

  const logs: LogEntry[] = [];
  
  // Reset buffer
  outputBuffer = [];

  // Custom printer function exposed to Python
  (window as any).pythonPrint = (text: string) => {
    logs.push({
      id: crypto.randomUUID(),
      type: 'stdout',
      content: text,
      timestamp: Date.now(),
    });
  };

  // Wrap user code to redirect stdout/stderr
  const wrappedCode = `
import sys
from js import pythonPrint

class JSWriter:
    def write(self, text):
        if text.strip():
            pythonPrint(text)
    def flush(self):
        pass

sys.stdout = JSWriter()
sys.stderr = JSWriter()

${code}
  `;

  try {
    // Load packages if needed (simple regex check for imports)
    await loadPackages(code);
    
    const result = await pyodideInstance.runPythonAsync(wrappedCode);
    
    return {
      logs,
      result: result !== undefined ? String(result) : null
    };
  } catch (error: any) {
    logs.push({
      id: crypto.randomUUID(),
      type: 'stderr',
      content: error.message || String(error),
      timestamp: Date.now(),
    });
    return { logs, result: null };
  }
};

const loadPackages = async (code: string) => {
    // Basic package detection
    const packagesToCheck = ['numpy', 'pandas', 'matplotlib', 'scipy'];
    const foundPackages = packagesToCheck.filter(pkg => code.includes(`import ${pkg}`) || code.includes(`from ${pkg}`));
    
    if (foundPackages.length > 0) {
        await pyodideInstance.loadPackage(foundPackages);
    }
};
