"use client";

import { Job, PIPELINE_STEPS, StepStatus } from "@/lib/types";
import {
  Download, BarChart3, Code, Rocket, Layout, Video, FileText, Send, CheckCircle,
  Loader2, AlertCircle, SkipForward,
} from "lucide-react";

const iconMap: Record<string, React.ReactNode> = {
  download: <Download size={16} />,
  "bar-chart": <BarChart3 size={16} />,
  code: <Code size={16} />,
  rocket: <Rocket size={16} />,
  layout: <Layout size={16} />,
  video: <Video size={16} />,
  "file-text": <FileText size={16} />,
  send: <Send size={16} />,
  "check-circle": <CheckCircle size={16} />,
};

const statusStyle: Record<StepStatus, { bg: string; text: string; ring: string }> = {
  pending: { bg: "bg-zinc-800", text: "text-muted", ring: "ring-zinc-700" },
  running: { bg: "bg-indigo-500/20", text: "text-indigo-400", ring: "ring-indigo-500" },
  done: { bg: "bg-emerald-500/20", text: "text-emerald-400", ring: "ring-emerald-500" },
  error: { bg: "bg-red-500/20", text: "text-red-400", ring: "ring-red-500" },
  skipped: { bg: "bg-zinc-800/50", text: "text-zinc-600", ring: "ring-zinc-700" },
};

export default function PipelineProgress({ job }: { job: Job }) {
  return (
    <div className="flex items-center gap-1">
      {PIPELINE_STEPS.map((step, i) => {
        const status = job.steps[step.key];
        const s = statusStyle[status];
        return (
          <div key={step.key} className="flex items-center">
            <div
              className={`
                w-8 h-8 rounded-lg flex items-center justify-center
                ${s.bg} ${s.text} ring-1 ${s.ring}
                transition-all duration-300
                ${status === "running" ? "animate-pulse" : ""}
              `}
              title={`${step.label}: ${status}`}
            >
              {status === "running" ? (
                <Loader2 size={16} className="animate-spin" />
              ) : status === "error" ? (
                <AlertCircle size={16} />
              ) : status === "skipped" ? (
                <SkipForward size={16} />
              ) : (
                iconMap[step.icon]
              )}
            </div>
            {i < PIPELINE_STEPS.length - 1 && (
              <div
                className={`w-4 h-0.5 ${
                  status === "done" ? "bg-emerald-500/50" : "bg-zinc-800"
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
