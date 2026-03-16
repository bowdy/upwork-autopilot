"use client";

import { Job } from "@/lib/types";
import PipelineProgress from "./PipelineProgress";
import {
  ExternalLink, Copy, Trash2, ChevronDown, ChevronUp,
} from "lucide-react";
import { useState } from "react";

interface JobCardProps {
  job: Job;
  onRemove: (id: string) => void;
  onCopyProposal: (id: string) => void;
  onRunPipeline: (id: string) => void;
}

export default function JobCard({ job, onRemove, onCopyProposal, onRunPipeline }: JobCardProps) {
  const [expanded, setExpanded] = useState(false);

  const allDone = Object.values(job.steps).every((s) => s === "done" || s === "skipped");
  const hasError = Object.values(job.steps).some((s) => s === "error");
  const isRunning = Object.values(job.steps).some((s) => s === "running");

  const scoreBg = job.score
    ? job.score >= 60
      ? "bg-emerald-500/20 text-emerald-400"
      : job.score >= 40
        ? "bg-amber-500/20 text-amber-400"
        : "bg-red-500/20 text-red-400"
    : "bg-zinc-800 text-muted";

  return (
    <div className="bg-card border border-card-border rounded-xl overflow-hidden">
      {/* Header */}
      <div className="p-4">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-sm truncate">{job.title}</h3>
            <p className="text-xs text-muted truncate mt-0.5">{job.url}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {job.score !== null && (
              <span className={`text-xs font-mono font-bold px-2 py-1 rounded-md ${scoreBg}`}>
                {job.score}
              </span>
            )}
            {job.category && (
              <span className="text-xs font-mono px-2 py-1 rounded-md bg-zinc-800 text-zinc-400">
                {job.category}
              </span>
            )}
          </div>
        </div>

        {/* Pipeline */}
        <PipelineProgress job={job} />

        {/* Actions */}
        <div className="flex items-center gap-2 mt-3">
          {!allDone && !isRunning && (
            <button
              onClick={() => onRunPipeline(job.id)}
              className="text-xs px-3 py-1.5 rounded-lg bg-accent text-white hover:bg-accent-hover transition-colors cursor-pointer"
            >
              {hasError ? "Retry" : "Run Pipeline"}
            </button>
          )}
          {allDone && (
            <span className="text-xs text-emerald-400 font-medium">Complete</span>
          )}
          {isRunning && (
            <span className="text-xs text-indigo-400 font-medium animate-pulse">Processing...</span>
          )}

          <div className="flex-1" />

          {job.frontendUrl && (
            <a
              href={job.frontendUrl}
              target="_blank"
              rel="noopener"
              className="text-muted hover:text-foreground transition-colors"
              title="Open demo"
            >
              <ExternalLink size={14} />
            </a>
          )}
          {job.proposalText && (
            <button
              onClick={() => onCopyProposal(job.id)}
              className="text-muted hover:text-foreground transition-colors cursor-pointer"
              title="Copy proposal"
            >
              <Copy size={14} />
            </button>
          )}
          <button
            onClick={() => setExpanded(!expanded)}
            className="text-muted hover:text-foreground transition-colors cursor-pointer"
          >
            {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
          <button
            onClick={() => onRemove(job.id)}
            className="text-muted hover:text-red-400 transition-colors cursor-pointer"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      {/* Expanded details */}
      {expanded && (
        <div className="border-t border-card-border p-4 space-y-3">
          {job.description && (
            <div>
              <p className="text-xs text-muted mb-1 font-medium">Description</p>
              <p className="text-xs text-zinc-300 whitespace-pre-wrap line-clamp-6">
                {job.description}
              </p>
            </div>
          )}

          {job.skills.length > 0 && (
            <div>
              <p className="text-xs text-muted mb-1 font-medium">Skills</p>
              <div className="flex flex-wrap gap-1">
                {job.skills.map((s) => (
                  <span key={s} className="text-[10px] px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-400">
                    {s}
                  </span>
                ))}
              </div>
            </div>
          )}

          {job.budget !== null && (
            <div>
              <p className="text-xs text-muted mb-1 font-medium">Budget</p>
              <p className="text-xs text-zinc-300">
                {job.hourlyRange
                  ? `$${job.hourlyRange.min}-$${job.hourlyRange.max}/hr`
                  : `$${job.budget} fixed`}
              </p>
            </div>
          )}

          {job.mvpUrl && (
            <div>
              <p className="text-xs text-muted mb-1 font-medium">MVP Endpoint</p>
              <code className="text-[10px] text-indigo-400 break-all">{job.mvpUrl}</code>
            </div>
          )}

          {job.frontendUrl && (
            <div>
              <p className="text-xs text-muted mb-1 font-medium">Frontend Demo</p>
              <a href={job.frontendUrl} target="_blank" rel="noopener" className="text-[10px] text-cyan-400 underline break-all">
                {job.frontendUrl}
              </a>
            </div>
          )}

          {job.proposalText && (
            <div>
              <p className="text-xs text-muted mb-1 font-medium">Proposal</p>
              <div className="bg-zinc-900 rounded-lg p-3 text-xs text-zinc-300 whitespace-pre-wrap max-h-64 overflow-y-auto">
                {job.proposalText}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
