"use client";

import { useState, useEffect } from "react";
import { Job } from "@/lib/types";
import { AutopilotConfig } from "@/lib/types";
import { loadConfig, saveConfig, loadStats, Stats } from "@/lib/store";
import JobCard from "./JobCard";
import {
  Zap, Play, Square, Settings, Plus, X,
  TrendingUp, Send, SkipForward, Clock, BarChart3,
} from "lucide-react";

interface Tier3PanelProps {
  jobs: Job[];
  onRemoveJob: (id: string) => void;
  onCopyProposal: (id: string) => void;
  onRunPipeline: (id: string) => void;
  isAutopilotRunning: boolean;
  onToggleAutopilot: () => void;
}

export default function Tier3Panel({
  jobs,
  onRemoveJob,
  onCopyProposal,
  onRunPipeline,
  isAutopilotRunning,
  onToggleAutopilot,
}: Tier3PanelProps) {
  const [config, setConfig] = useState<AutopilotConfig>(loadConfig());
  const [stats, setStats] = useState<Stats>(loadStats());
  const [showSettings, setShowSettings] = useState(false);
  const [newKeyword, setNewKeyword] = useState("");

  useEffect(() => {
    setStats(loadStats());
  }, [jobs]);

  const updateConfig = (partial: Partial<AutopilotConfig>) => {
    const next = { ...config, ...partial };
    setConfig(next);
    saveConfig(next);
  };

  const addKeyword = () => {
    if (newKeyword.trim() && !config.keywords.includes(newKeyword.trim())) {
      updateConfig({ keywords: [...config.keywords, newKeyword.trim()] });
      setNewKeyword("");
    }
  };

  const removeKeyword = (kw: string) => {
    updateConfig({ keywords: config.keywords.filter((k) => k !== kw) });
  };

  return (
    <div className="space-y-6">
      {/* Control Panel */}
      <div className="bg-card border border-card-border rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className={`w-3 h-3 rounded-full ${isAutopilotRunning ? "bg-emerald-400 animate-pulse" : "bg-zinc-600"}`} />
            <h3 className="font-semibold text-sm">
              {isAutopilotRunning ? "Autopilot Active" : "Autopilot Idle"}
            </h3>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowSettings(!showSettings)}
              className={`p-2 rounded-lg transition-colors cursor-pointer ${showSettings ? "bg-zinc-800 text-foreground" : "text-muted hover:text-foreground"}`}
            >
              <Settings size={16} />
            </button>
            <button
              onClick={onToggleAutopilot}
              className={`
                flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer
                ${isAutopilotRunning
                  ? "bg-red-500/20 text-red-400 hover:bg-red-500/30 border border-red-500/30"
                  : "bg-gradient-to-r from-amber-500 to-orange-600 text-white hover:from-amber-600 hover:to-orange-700"
                }
              `}
            >
              {isAutopilotRunning ? (
                <>
                  <Square size={14} /> Stop
                </>
              ) : (
                <>
                  <Play size={14} /> Start Autopilot
                </>
              )}
            </button>
          </div>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-4 gap-3 mb-4">
          <StatCard icon={<BarChart3 size={14} />} label="Processed" value={stats.totalProcessed} />
          <StatCard icon={<Send size={14} />} label="Submitted" value={stats.totalSubmitted} />
          <StatCard icon={<SkipForward size={14} />} label="Skipped" value={stats.totalSkipped} />
          <StatCard icon={<TrendingUp size={14} />} label="Avg Score" value={stats.avgScore} />
        </div>

        {stats.lastRunAt && (
          <div className="flex items-center gap-1.5 text-xs text-muted">
            <Clock size={12} />
            Last run: {new Date(stats.lastRunAt).toLocaleString()}
          </div>
        )}

        {/* Settings panel */}
        {showSettings && (
          <div className="mt-4 pt-4 border-t border-card-border space-y-4">
            {/* Keywords */}
            <div>
              <label className="text-xs text-muted font-medium block mb-2">Search Keywords</label>
              <div className="flex flex-wrap gap-1.5 mb-2">
                {config.keywords.map((kw) => (
                  <span
                    key={kw}
                    className="flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg bg-zinc-800 text-zinc-300"
                  >
                    {kw}
                    <button onClick={() => removeKeyword(kw)} className="text-zinc-500 hover:text-red-400 cursor-pointer">
                      <X size={10} />
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newKeyword}
                  onChange={(e) => setNewKeyword(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addKeyword())}
                  placeholder="Add keyword set..."
                  className="flex-1 bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-1.5 text-xs placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-amber-500/50"
                />
                <button
                  onClick={addKeyword}
                  className="p-1.5 bg-zinc-800 rounded-lg text-muted hover:text-foreground cursor-pointer"
                >
                  <Plus size={14} />
                </button>
              </div>
            </div>

            {/* Sliders */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-muted font-medium block mb-1">
                  Min Score: {config.minScore}
                </label>
                <input
                  type="range"
                  min={20}
                  max={80}
                  value={config.minScore}
                  onChange={(e) => updateConfig({ minScore: Number(e.target.value) })}
                  className="w-full accent-amber-500"
                />
              </div>
              <div>
                <label className="text-xs text-muted font-medium block mb-1">
                  Max Jobs/Run: {config.maxJobs}
                </label>
                <input
                  type="range"
                  min={1}
                  max={20}
                  value={config.maxJobs}
                  onChange={(e) => updateConfig({ maxJobs: Number(e.target.value) })}
                  className="w-full accent-amber-500"
                />
              </div>
              <div>
                <label className="text-xs text-muted font-medium block mb-1">
                  Interval: {config.intervalMinutes}m
                </label>
                <input
                  type="range"
                  min={5}
                  max={120}
                  step={5}
                  value={config.intervalMinutes}
                  onChange={(e) => updateConfig({ intervalMinutes: Number(e.target.value) })}
                  className="w-full accent-amber-500"
                />
              </div>
              <div className="flex items-center gap-3">
                <label className="text-xs text-muted font-medium">Auto-submit</label>
                <button
                  onClick={() => updateConfig({ autoSubmit: !config.autoSubmit })}
                  className={`
                    w-10 h-5 rounded-full relative transition-colors cursor-pointer
                    ${config.autoSubmit ? "bg-amber-500" : "bg-zinc-700"}
                  `}
                >
                  <div
                    className={`
                      w-4 h-4 rounded-full bg-white absolute top-0.5 transition-all
                      ${config.autoSubmit ? "left-5" : "left-0.5"}
                    `}
                  />
                </button>
                {config.autoSubmit && (
                  <span className="text-[10px] text-amber-400">Caution: auto-submits proposals</span>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Empty state */}
      {jobs.length === 0 && !isAutopilotRunning && (
        <div className="text-center py-12">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-amber-500/10 mb-4">
            <Zap size={28} className="text-amber-400" />
          </div>
          <h3 className="text-sm font-medium mb-2">Continuous autopilot mode</h3>
          <p className="text-xs text-muted max-w-sm mx-auto">
            Discovers jobs via keyword search, scores them, builds MVPs for top candidates, generates proposals, and submits — all on a loop.
          </p>
        </div>
      )}

      {/* Discovered jobs */}
      {jobs.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-medium">
              Discovered Jobs ({jobs.length})
            </h3>
          </div>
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
      )}
    </div>
  );
}

function StatCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: number }) {
  return (
    <div className="bg-zinc-900/50 rounded-lg p-3">
      <div className="flex items-center gap-1.5 text-muted mb-1">
        {icon}
        <span className="text-[10px] uppercase tracking-wider">{label}</span>
      </div>
      <p className="text-lg font-bold font-mono">{value}</p>
    </div>
  );
}
