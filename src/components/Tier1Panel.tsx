"use client";

import { useState } from "react";
import { Job, createEmptyJob } from "@/lib/types";
import JobCard from "./JobCard";
import { ArrowRight, Link } from "lucide-react";

interface Tier1PanelProps {
  jobs: Job[];
  onAddJob: (job: Job) => void;
  onRemoveJob: (id: string) => void;
  onCopyProposal: (id: string) => void;
  onRunPipeline: (id: string) => void;
}

export default function Tier1Panel({ jobs, onAddJob, onRemoveJob, onCopyProposal, onRunPipeline }: Tier1PanelProps) {
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const trimmed = url.trim();
    if (!trimmed) {
      setError("Paste an Upwork job URL");
      return;
    }

    if (!trimmed.includes("upwork.com/jobs/") && !trimmed.includes("upwork.com/freelance-jobs/")) {
      setError("That doesn't look like an Upwork job URL");
      return;
    }

    // Check for duplicates
    if (jobs.some((j) => j.url === trimmed)) {
      setError("This job is already in the queue");
      return;
    }

    const job = createEmptyJob(trimmed);
    onAddJob(job);
    setUrl("");
  };

  const tier1Jobs = jobs.filter((j) => !j.createdAt.includes("batch") && !j.createdAt.includes("auto"));

  return (
    <div className="space-y-6">
      {/* Input */}
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="relative">
          <Link size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://www.upwork.com/jobs/~01234567890"
            className="w-full bg-card border border-card-border rounded-xl pl-11 pr-4 py-3.5 text-sm placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent transition-all"
          />
        </div>
        {error && <p className="text-xs text-red-400">{error}</p>}
        <button
          type="submit"
          className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-xl py-3 text-sm font-medium hover:from-indigo-600 hover:to-purple-700 transition-all cursor-pointer"
        >
          Add Job & Run Pipeline
          <ArrowRight size={16} />
        </button>
      </form>

      {/* Instructions */}
      {jobs.length === 0 && (
        <div className="text-center py-12">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-indigo-500/10 mb-4">
            <Link size={28} className="text-indigo-400" />
          </div>
          <h3 className="text-sm font-medium mb-2">Paste a single Upwork job URL</h3>
          <p className="text-xs text-muted max-w-sm mx-auto">
            The system will scrape the job, score it, build an MVP, deploy it, create a demo video, and generate a proposal — all automatically.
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
