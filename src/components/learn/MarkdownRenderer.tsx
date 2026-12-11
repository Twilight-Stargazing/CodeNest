import React, { useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import { Check, Copy } from 'lucide-react';

interface MarkdownRendererProps {
  content: string;
}

export function MarkdownRenderer({ content }: MarkdownRendererProps) {
  return (
    <div className="markdown-body">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeHighlight]}
        components={{
          pre({ children, ...props }) {
            return (
              <CodeBlockContainer {...props}>
                {children}
              </CodeBlockContainer>
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}

function CodeBlockContainer({ children, ...props }: React.HTMLAttributes<HTMLPreElement>) {
  const [copied, setCopied] = useState(false);
  const preRef = useRef<HTMLPreElement>(null);

  const handleCopy = () => {
    // Lấy text code thực tế đã render (kể cả khi có tô sáng cú pháp)
    const text = preRef.current?.textContent ?? '';
    if (!text) return;
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div className="relative group my-4">
      <button
        onClick={handleCopy}
        aria-label="Sao chép mã"
        className="absolute top-2 right-2 p-1.5 rounded-md bg-gray-700/70 hover:bg-gray-600 text-gray-300 transition-opacity opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 focus:opacity-100 flex items-center gap-1 text-xs"
        title="Sao chép code"
      >
        {copied ? (
          <>
            <Check className="w-3.5 h-3.5 text-green-400" />
            <span className="text-green-400">Đã chép</span>
          </>
        ) : (
          <>
            <Copy className="w-3.5 h-3.5" />
            <span>Chép</span>
          </>
        )}
      </button>
      <pre ref={preRef} {...props} className="overflow-x-auto text-sm leading-relaxed p-4 rounded-xl">
        {children}
      </pre>
    </div>
  );
}
