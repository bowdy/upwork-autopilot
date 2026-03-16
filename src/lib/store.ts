import { Job, AutopilotConfig } from "./types";

const JOBS_KEY = "upwork_autopilot_jobs";
const CONFIG_KEY = "upwork_autopilot_config";
const STATS_KEY = "upwork_autopilot_stats";

export function loadJobs(): Job[] {
  if (typeof window === "undefined") return [];
  const raw = localStorage.getItem(JOBS_KEY);
  return raw ? JSON.parse(raw) : [];
}

export function saveJobs(jobs: Job[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(JOBS_KEY, JSON.stringify(jobs));
}

export function loadConfig(): AutopilotConfig {
  if (typeof window === "undefined") {
    return defaultConfig();
  }
  const raw = localStorage.getItem(CONFIG_KEY);
  return raw ? JSON.parse(raw) : defaultConfig();
}

export function saveConfig(config: AutopilotConfig) {
  if (typeof window === "undefined") return;
  localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
}

export interface Stats {
  totalProcessed: number;
  totalSubmitted: number;
  totalSkipped: number;
  avgScore: number;
  lastRunAt: string | null;
}

export function loadStats(): Stats {
  if (typeof window === "undefined") return defaultStats();
  const raw = localStorage.getItem(STATS_KEY);
  return raw ? JSON.parse(raw) : defaultStats();
}

export function saveStats(stats: Stats) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STATS_KEY, JSON.stringify(stats));
}

function defaultConfig(): AutopilotConfig {
  return {
    keywords: ["python automation api", "chatbot ai integration", "web scraper data extraction", "n8n zapier workflow"],
    minScore: 40,
    maxJobs: 10,
    autoSubmit: false,
    intervalMinutes: 30,
  };
}

function defaultStats(): Stats {
  return {
    totalProcessed: 0,
    totalSubmitted: 0,
    totalSkipped: 0,
    avgScore: 0,
    lastRunAt: null,
  };
}
