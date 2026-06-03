import { Copy, CheckCircle } from 'lucide-react';
import { useState } from 'react';

interface CodeBlockProps {
  code: string;
  language?: string;
}

export function CodeBlock({ code, language = 'json' }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const formatJSON = (str: string) => {
    try {
      const parsed = typeof str === 'string' ? JSON.parse(str) : str;
      return JSON.stringify(parsed, null, 2);
    } catch {
      return str;
    }
  };

  const formattedCode = language === 'json' ? formatJSON(code) : code;

  return (
    <div className="relative rounded-lg overflow-hidden bg-gray-900 border border-gray-700">
      <div className="flex items-center justify-between px-4 py-2 bg-gray-800 border-b border-gray-700">
        <span className="text-xs text-gray-400 uppercase">{language}</span>
        <button
          onClick={handleCopy}
          className="flex items-center gap-2 px-2 py-1 text-xs text-gray-300 hover:text-white transition-colors rounded hover:bg-gray-700"
        >
          {copied ? (
            <>
              <CheckCircle className="w-3 h-3" />
              Copied
            </>
          ) : (
            <>
              <Copy className="w-3 h-3" />
              Copy
            </>
          )}
        </button>
      </div>
      <pre className="p-4 overflow-x-auto text-sm">
        <code className="text-gray-100">{formattedCode}</code>
      </pre>
    </div>
  );
}
