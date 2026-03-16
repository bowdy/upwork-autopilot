export type Tier = "tier1" | "tier2" | "tier3";

export type PipelineStep =
  | "fetch"
  | "score"
  | "build"
  | "deploy"
  | "frontend"
  | "video"
  | "proposal"
  | "submit"
  | "track";

export type StepStatus = "pending" | "running" | "done" | "error" | "skipped";

export type JobCategory =
  | "api_endpoint"
  | "scraper"
  | "data_pipeline"
  | "ai_integration"
  | "content_generation"
  | "not_buildable";

export interface Job {
  id: string;
  url: string;
  title: string;
  description: string;
  budget: number | null;
  hourlyRange: { min: number; max: number } | null;
  skills: string[];
  score: number | null;
  category: JobCategory | null;
  steps: Record<PipelineStep, StepStatus>;
  mvpUrl: string | null;
  frontendUrl: string | null;
  videoPath: string | null;
  proposalText: string | null;
  submittedAt: string | null;
  createdAt: string;
}

export interface AutopilotConfig {
  keywords: string[];
  minScore: number;
  maxJobs: number;
  autoSubmit: boolean;
  intervalMinutes: number;
}

export const PIPELINE_STEPS: { key: PipelineStep; label: string; icon: string }[] = [
  { key: "fetch", label: "Fetch Details", icon: "download" },
  { key: "score", label: "Score & Classify", icon: "bar-chart" },
  { key: "build", label: "Build MVP", icon: "code" },
  { key: "deploy", label: "Deploy", icon: "rocket" },
  { key: "frontend", label: "Frontend", icon: "layout" },
  { key: "video", label: "Demo Video", icon: "video" },
  { key: "proposal", label: "Proposal", icon: "file-text" },
  { key: "submit", label: "Submit", icon: "send" },
  { key: "track", label: "Track", icon: "check-circle" },
];

export function createEmptyJob(url: string): Job {
  const id = url.match(/~(\w+)/)?.[1] || Math.random().toString(36).slice(2, 14);
  const steps: Record<PipelineStep, StepStatus> = {
    fetch: "pending",
    score: "pending",
    build: "pending",
    deploy: "pending",
    frontend: "pending",
    video: "pending",
    proposal: "pending",
    submit: "pending",
    track: "pending",
  };
  return {
    id,
    url: url.trim(),
    title: "Loading...",
    description: "",
    budget: null,
    hourlyRange: null,
    skills: [],
    score: null,
    category: null,
    steps,
    mvpUrl: null,
    frontendUrl: null,
    videoPath: null,
    proposalText: null,
    submittedAt: null,
    createdAt: new Date().toISOString(),
  };
}
