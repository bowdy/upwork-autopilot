"use client";

import { useState } from "react";
import { Job, createEmptyJob } from "@/lib/types";
import JobCard from "./JobCard";
import { ArrowRight, Layers, Plus, X } from "lucide-react";

interface Tier2PanelProps {
  jobs: Job[];
  onAddJobs: (jobs: Job[]) => void;
  onRemoveJob: (id: string) => void;
  onCopyProposal: (id: string) => void;
  onRunPipeline: (id: string) => void;
  onRunAll: () => void;
}

export default function Tier2Panel({ jobs, onAddJobs, onRemoveJob, onCopyProposal, onRunPipeline, onRunAll }: Tier2PanelProps) {
  const [urls, setUrls] = useState<string[]>([""]);
  const [error, setError] = useState("");

  const addField = () => {
    if (urls.length < 10) setUrls([...urls, ""]);
  };

  const removeField = (i: number) => {
    setUrls(urls.filter((_, idx) => idx !== i));
  };

  const updateField = (i: number, value: string) => {
    const next = [...urls];
    next[i] = value;
    setUrls(next);
  };

  const handlePasteBatch = (text: string) => {
    const lines = text
      .split(/[\n,]/)
      .map((l) => l.trim())
      .filter((l) => l.includes("upwork.com/jobs/"));
    if (lines.length > 1) {
      setUrls(lines.slice(0, 10));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const valid = urls
      .map((u) => u.trim())
      .filter((u) => u.includes("upwork.com/jobs/") || u.includes("upwork.com/freelance-jobs/"));

    if (valid.length === 0) {
      setError("Add at least one valid Upwork job URL");
      return;
    }

    const existingIds = new Set(jobs.map((j) => j.url));
    const newJobs = valid
      .filter((u) => !existingIds.has(u))
      .map((u) => createEmptyJob(u));

    if (newJobs.length === 0) {
      setError("All URLs already in the queue");
      return;
    }

    onAddJobs(newJobs);
    setUrls([""]);
  };

  const pendingJobs = jobs.filter((j) =>
    Object.values(j.steps).some((s) => s === "pending")
  );

  return (
    <div className="space-y-6">
      {/* Batch input */}
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="space-y-2">
          {urls.map((url, i) => (
            <div key={i} className="flex gap-2">
              <input
                type="text"
                value={url}
                onChange={(e) => {
                  updateField(i, e.target.value);
                  if (e.target.value.includes("\n")) handlePasteBatch(e.target.value);
                }}
                onPaste={(e) => {
                  const text = e.clipboardData.getData("text");
                  if (text.split("\n").filter((l) => l.includes("upwork.com")).length > 1) {
                    e.preventDefault();
                    handlePasteBatch(text);
                  }
                }}
                placeholder={`Job URL ${i + 1}`}
                className="flex-1 bg-card border border-card-border rounded-lg px-4 py-2.5 text-sm placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 transition-all"
              />
              {urls.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeField(i)}
                  className="p-2.5 text-muted hover:text-red-400 transition-colors cursor-pointer"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {urls.length < 10 && (
            <button
              type="button"
              onClick={addField}
              className="flex items-center gap-1.5 text-xs text-muted hover:text-foreground transition-colors cursor-pointer"
            >
              <Plus size={12} /> Add URL
            </button>
          )}
          <span className="text-xs text-zinc-600">
            {urls.filter((u) => u.trim()).length}/10 URLs
          </span>
        </div>

        {error && <p className="text-xs text-red-400">{error}</p>}

        <div className="flex gap-2">
          <button
            type="submit"
            className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-xl py-3 text-sm font-medium hover:from-cyan-600 hover:to-blue-700 transition-all cursor-pointer"
          >
            Add to Queue
            <Plus size={16} />
          </button>
          {pendingJobs.length > 0 && (
            <button
              type="button"
              onClick={onRunAll}
              className="flex items-center justify-center gap-2 bg-emerald-500 text-white rounded-xl py-3 px-6 text-sm font-medium hover:bg-emerald-600 transition-all cursor-pointer"
            >
              Run All ({pendingJobs.length})
              <ArrowRight size={16} />
            </button>
          )}
        </div>
      </form>

      {/* Empty state */}
      {jobs.length === 0 && (
        <div className="text-center py-12">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-cyan-500/10 mb-4">
            <Layers size={28} className="text-cyan-400" />
          </div>
          <h3 className="text-sm font-medium mb-2">Batch process multiple jobs</h3>
          <p className="text-xs text-muted max-w-sm mx-auto">
            Paste up to 10 Upwork job URLs. They&apos;ll be scored, ranked, and processed in parallel. Review all proposals before submitting.
          </p>
        </div>
      )}

      {/* Job cards */}
      <div className="space-y-3">
        {jobs.map((job) => (
          <JobCard
            key={job.id}
            job={job}
            onRemove={onRemoveJob}
            onCopyProposal={onCopyProposal}
            onRunPipeline={onRunPipeline}
          />
        ))}
      </div>
    </div>
  );
}
