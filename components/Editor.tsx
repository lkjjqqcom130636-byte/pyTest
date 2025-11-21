import React, { useState, useRef } from 'react';

interface EditorProps {
  code: string;
  onChange: (newCode: string) => void;
}

const Editor: React.FC<EditorProps> = ({ code, onChange }) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [lineCount, setLineCount] = useState(1);

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    onChange(val);
    setLineCount(val.split('\n').length);
  };

  const handleScroll = () => {
    if (textareaRef.current) {
      const lineNumberEl = document.getElementById('line-numbers');
      if (lineNumberEl) {
        lineNumberEl.scrollTop = textareaRef.current.scrollTop;
      }
    }
  };

  // Sync line numbers on initial render or code prop change
  React.useEffect(() => {
    setLineCount(code.split('\n').length);
  }, [code]);

  return (
    <div className="relative w-full h-full flex overflow-hidden bg-slate-900 text-slate-300 code-font text-sm">
      {/* Line Numbers */}
      <div
        id="line-numbers"
        className="w-12 bg-slate-950 text-slate-600 text-right pr-3 pt-4 select-none overflow-hidden leading-6 border-r border-slate-800"
      >
        {Array.from({ length: Math.max(lineCount, 1) }).map((_, i) => (
          <div key={i}>{i + 1}</div>
        ))}
      </div>

      {/* Text Area */}
      <textarea
        ref={textareaRef}
        value={code}
        onChange={handleInput}
        onScroll={handleScroll}
        spellCheck={false}
        className="flex-1 bg-slate-900 text-slate-200 p-4 pt-4 resize-none outline-none border-none leading-6 whitespace-pre"
        placeholder="Write your Python code here..."
      />
    </div>
  );
};

export default Editor;
