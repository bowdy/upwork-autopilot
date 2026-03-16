"use client";

import { useState, useEffect, useCallback } from "react";
import { Tier, Job } from "@/lib/types";
import { loadJobs, saveJobs, loadConfig } from "@/lib/store";
import TierSelector from "@/components/TierSelector";
import Tier1Panel from "@/components/Tier1Panel";
import Tier2Panel from "@/components/Tier2Panel";
import Tier3Panel from "@/components/Tier3Panel";
import CommandOutput from "@/components/CommandOutput";
import { Rocket, Github } from "lucide-react";

export default function Home() {
  const [tier, setTier] = useState<Tier>("tier1");
  const [jobs, setJobs] = useState<Job[]>([]);
  const [isAutopilotRunning, setIsAutopilotRunning] = useState(false);
  const [commands, setCommands] = useState<
    { cmd: string; output: string; status: "success" | "error" | "running" }[]
  >([]);

  useEffect(() => {
    setJobs(loadJobs());
  }, []);

  const persistJobs = useCallback((next: Job[]) => {
    setJobs(next);
    saveJobs(next);
  }, []);

  const addCommand = useCallback((cmd: string, output: string, status: "success" | "error" | "running") => {
    setCommands((prev) => [...prev.slice(-20), { cmd, output, status }]);
  }, []);

  const updateJobStep = useCallback((
    id: string,
    updates: Partial<Job>,
    currentJobs: Job[]
  ): Job[] => {
    const next = currentJobs.map((j) => (j.id === id ? { ...j, ...updates } : j));
    saveJobs(next);
    setJobs(next);
    return next;
  }, []);

  const simulatePipeline = useCallback(async (id: string, currentJobs?: Job[]) => {
    const base = currentJobs || jobs;
    const job = base.find((j) => j.id === id);
    if (!job) return;

    // Step 1: Fetch
    addCommand(
      `python3.12 tools/job_page_scraper.py --url "${job.url}"`,
      "Scraping job page...",
      "running"
    );
    let latest = updateJobStep(id, {
      steps: { ...job.steps, fetch: "running" },
    }, base);

    await delay(1500);
    const mockTitle = "Build a Python automation workflow with API integration";
    const mockDesc = "We need a developer to build an automated data pipeline that fetches data from multiple APIs, processes it, and pushes results to our dashboard. Must include error handling and scheduling.";
    latest = updateJobStep(
      id,
      {
        title: mockTitle,
        description: mockDesc,
        skills: ["Python", "API Integration", "Automation", "Data Processing"],
        budget: 350,
        steps: { ...job.steps, fetch: "done", score: "running" },
      },
      latest
    );
    addCommand(
      `python3.12 tools/job_page_scraper.py --url "${job.url}"`,
      `Scraped: "${mockTitle}" | Budget: $350 | Skills: Python, API, Automation`,
      "success"
    );

    // Step 2: Score
    await delay(1000);
    latest = updateJobStep(
      id,
      {
        score: 72,
        category: "api_endpoint",
        steps: { ...job.steps, fetch: "done", score: "done", build: "running" },
      },
      latest
    );
    addCommand(
      "Scoring job (AI-buildability: 24/30, Budget: 20/20, Clarity: 20/25, Penalties: -2)",
      "Score: 72/100 | Category: api_endpoint",
      "success"
    );

    // Step 3: Build MVP
    addCommand("Building MVP from templates/mvp_api_endpoint.py...", "", "running");
    await delay(2000);
    latest = updateJobStep(
      id,
      {
        steps: { ...job.steps, fetch: "done", score: "done", build: "done", deploy: "running" },
      },
      latest
    );
    addCommand(
      "Write .tmp/mvps/" + id + "/mvp_app.py",
      "MVP generated: Modal FastAPI endpoint with Bearer auth, data pipeline logic",
      "success"
    );

    // Step 4: Deploy
    addCommand("modal deploy .tmp/mvps/" + id + "/mvp_app.py", "Deploying to Modal...", "running");
    await delay(1500);
    const mvpUrl = `https://bowdy--mvp-${id.slice(0, 8)}-process.modal.run`;
    latest = updateJobStep(
      id,
      {
        mvpUrl,
        steps: { ...job.steps, fetch: "done", score: "done", build: "done", deploy: "done", frontend: "running" },
      },
      latest
    );
    addCommand(
      "modal deploy .tmp/mvps/" + id + "/mvp_app.py",
      `Deployed: ${mvpUrl}`,
      "success"
    );

    // Step 5: Frontend
    addCommand("npx vercel --yes --prod", "Deploying frontend...", "running");
    await delay(1500);
    const frontendUrl = `https://mvp-${id.slice(0, 8)}.vercel.app`;
    latest = updateJobStep(
      id,
      {
        frontendUrl,
        steps: { ...job.steps, fetch: "done", score: "done", build: "done", deploy: "done", frontend: "done", video: "running" },
      },
      latest
    );
    addCommand(
      "npx vercel --yes --prod",
      `Frontend deployed: ${frontendUrl}`,
      "success"
    );

    // Step 6: Video
    addCommand("npx remotion render src/index.ts DemoVideoComposition out/demo.mp4", "Rendering video...", "running");
    await delay(2000);
    latest = updateJobStep(
      id,
      {
        videoPath: `.tmp/mvps/${id}/demo-video/out/demo.mp4`,
        steps: { ...job.steps, fetch: "done", score: "done", build: "done", deploy: "done", frontend: "done", video: "done", proposal: "running" },
      },
      latest
    );
    addCommand(
      "npx remotion render src/index.ts DemoVideoComposition out/demo.mp4",
      "Video rendered: 30s, 1920x1080, 30fps",
      "success"
    );

    // Step 7: Proposal
    await delay(1000);
    const proposal = `Hi there, I built a working data pipeline MVP for your API integration project. Here's a live demo you can try right now: ${frontendUrl}
It has automated multi-API fetching & intelligent data processing, powered by AI, designed to plug straight into your dashboard.

Under the hood, the pipeline:
- Fetches data from multiple APIs concurrently with automatic retry & rate limiting
- Processes & transforms the data using configurable rules you can adjust per source
- Pushes structured results to your dashboard via webhook or direct API call
- Handles errors gracefully with logging & alerting so nothing gets silently dropped

The backend is live on Modal \u2014 I'd wire this into your actual APIs & dashboard in about 3-4 days, including scheduling via cron & proper error notifications.

I appreciate you've laid out clear requirements here \u2014 that's exactly the kind of spec I work best with.

Happy to jump on a quick call to walk you through it.

Cheers,
Rich`;

    latest = updateJobStep(
      id,
      {
        proposalText: proposal,
        steps: { ...job.steps, fetch: "done", score: "done", build: "done", deploy: "done", frontend: "done", video: "done", proposal: "done", submit: "running" },
      },
      latest
    );
    addCommand(
      "Generating proposal (Rich's voice, above-the-fold format)...",
      "Proposal generated: 156 words, demo link in sentence 1",
      "success"
    );

    // Step 8: Submit
    await delay(800);
    latest = updateJobStep(
      id,
      {
        steps: { ...job.steps, fetch: "done", score: "done", build: "done", deploy: "done", frontend: "done", video: "done", proposal: "done", submit: "done", track: "running" },
      },
      latest
    );
    addCommand(
      `python tools/open_job_page.py --job-url "${job.url}"`,
      "Job page opened in browser, proposal copied to clipboard",
      "success"
    );

    // Step 9: Track
    await delay(500);
    updateJobStep(
      id,
      {
        submittedAt: new Date().toISOString(),
        steps: { ...job.steps, fetch: "done", score: "done", build: "done", deploy: "done", frontend: "done", video: "done", proposal: "done", submit: "done", track: "done" },
      },
      latest
    );
    addCommand(
      `python tools/application_tracker.py add --job-id ${id}`,
      "Application tracked",
      "success"
    );
  }, [jobs, addCommand, updateJobStep]);

  const addJob = useCallback((job: Job) => {
    const next = [job, ...jobs];
    persistJobs(next);
    simulatePipeline(job.id, next);
  }, [jobs, persistJobs, simulatePipeline]);

  const addJobs = useCallback((newJobs: Job[]) => {
    const next = [...newJobs, ...jobs];
    persistJobs(next);
  }, [jobs, persistJobs]);

  const removeJob = useCallback((id: string) => {
    persistJobs(jobs.filter((j) => j.id !== id));
  }, [jobs, persistJobs]);

  const copyProposal = useCallback((id: string) => {
    const job = jobs.find((j) => j.id === id);
    if (job?.proposalText) {
      navigator.clipboard.writeText(job.proposalText);
      addCommand("pbcopy", "Proposal copied to clipboard", "success");
    }
  }, [jobs, addCommand]);

  const runAll = useCallback(() => {
    const pending = jobs.filter((j) =>
      Object.values(j.steps).some((s) => s === "pending")
    );
    pending.forEach((job, i) => {
      setTimeout(() => simulatePipeline(job.id), i * 500);
    });
  }, [jobs, simulatePipeline]);

  const toggleAutopilot = useCallback(() => {
    setIsAutopilotRunning((prev) => {
      const next = !prev;
      if (next) {
        const config = loadConfig();
        addCommand(
          "Starting continuous autopilot...",
          `Discovery loop active. Keywords: ${config.keywords.length} sets, interval: ${config.intervalMinutes}m`,
          "success"
        );
      } else {
        addCommand("Stopping autopilot...", "Autopilot stopped", "success");
      }
      return next;
    });
  }, [addCommand]);

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="border-b border-card-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
              <Rocket size={18} className="text-white" />
            </div>
            <div>
              <h1 className="text-sm font-bold tracking-tight">Upwork Autopilot</h1>
              <p className="text-[10px] text-muted">MVP Builder &middot; Proposal Generator &middot; Demo Creator</p>
            </div>
          </div>
          <a
            href="https://github.com/bowdy"
            target="_blank"
            rel="noopener"
            className="text-muted hover:text-foreground transition-colors"
          >
            <Github size={18} />
          </a>
        </div>
      </header>

      {/* Main */}
      <main className="max-w-4xl mx-auto px-6 py-8 space-y-8">
        {/* Tier Selector */}
        <TierSelector active={tier} onChange={setTier} />

        {/* Tier Panels */}
        {tier === "tier1" && (
          <Tier1Panel
            jobs={jobs}
            onAddJob={addJob}
            onRemoveJob={removeJob}
            onCopyProposal={copyProposal}
            onRunPipeline={(id) => simulatePipeline(id)}
          />
        )}

        {tier === "tier2" && (
          <Tier2Panel
            jobs={jobs}
            onAddJobs={addJobs}
            onRemoveJob={removeJob}
            onCopyProposal={copyProposal}
            onRunPipeline={(id) => simulatePipeline(id)}
            onRunAll={runAll}
          />
        )}

        {tier === "tier3" && (
          <Tier3Panel
            jobs={jobs}
            onRemoveJob={removeJob}
            onCopyProposal={copyProposal}
            onRunPipeline={(id) => simulatePipeline(id)}
            isAutopilotRunning={isAutopilotRunning}
            onToggleAutopilot={toggleAutopilot}
          />
        )}

        {/* Command Output */}
        <CommandOutput commands={commands} />
      </main>

      {/* Footer */}
      <footer className="border-t border-card-border py-6">
        <div className="max-w-4xl mx-auto px-6 flex items-center justify-between text-[10px] text-zinc-600">
          <span>Upwork Autopilot v1.0</span>
          <span>Built with Claude Code &middot; Modal &middot; Vercel</span>
        </div>
      </footer>
    </div>
  );
}

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
