"use client";

import { useState } from "react";
import { Terminal, ChevronDown, ChevronUp, Copy, Check } from "lucide-react";

interface CommandOutputProps {
  commands: { cmd: string; output: string; status: "success" | "error" | "running" }[];
}

export default function CommandOutput({ commands }: CommandOutputProps) {
  const [expanded, setExpanded] = useState(true);
  const [copied, setCopied] = useState(false);

  if (commands.length === 0) return null;

  const lastCommand = commands[commands.length - 1];

  const copyAll = () => {
    const text = commands
      .map((c) => `$ ${c.cmd}\n${c.output}`)
      .join("\n\n");
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-zinc-950 border border-zinc-800 rounded-xl overflow-hidden">
      <div
        className="flex items-center justify-between px-4 py-2.5 cursor-pointer hover:bg-zinc-900/50"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-center gap-2">
          <Terminal size={14} className="text-emerald-400" />
          <span className="text-xs font-mono text-zinc-400">Pipeline Output</span>
          {lastCommand.status === "running" && (
            <span className="text-xs text-amber-400 animate-pulse">Running...</span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={(e) => { e.stopPropagation(); copyAll(); }}
            className="text-muted hover:text-foreground p-1 cursor-pointer"
          >
            {copied ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
          </button>
          {expanded ? <ChevronUp size={14} className="text-muted" /> : <ChevronDown size={14} className="text-muted" />}
        </div>
      </div>

      {expanded && (
        <div className="px-4 pb-3 space-y-2 max-h-64 overflow-y-auto">
          {commands.map((c, i) => (
            <div key={i}>
              <div className="flex items-center gap-2">
                <span className="text-emerald-400 text-[10px] font-mono">$</span>
                <span className="text-xs font-mono text-zinc-300">{c.cmd}</span>
              </div>
              {c.output && (
                <pre className={`text-[10px] font-mono ml-4 mt-0.5 whitespace-pre-wrap ${
                  c.status === "error" ? "text-red-400" : "text-zinc-500"
                }`}>
                  {c.output}
                </pre>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
