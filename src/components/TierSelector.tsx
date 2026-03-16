"use client";

import { Tier } from "@/lib/types";
import { Crosshair, Layers, Zap } from "lucide-react";

const tiers: { key: Tier; label: string; subtitle: string; icon: React.ReactNode; color: string }[] = [
  {
    key: "tier1",
    label: "Single Job",
    subtitle: "Paste one URL, get MVP + proposal + video",
    icon: <Crosshair size={24} />,
    color: "from-indigo-500 to-purple-600",
  },
  {
    key: "tier2",
    label: "Batch",
    subtitle: "Process 5-10 jobs in parallel",
    icon: <Layers size={24} />,
    color: "from-cyan-500 to-blue-600",
  },
  {
    key: "tier3",
    label: "Continuous",
    subtitle: "24/7 discovery, build & submit",
    icon: <Zap size={24} />,
    color: "from-amber-500 to-orange-600",
  },
];

interface TierSelectorProps {
  active: Tier;
  onChange: (tier: Tier) => void;
}

export default function TierSelector({ active, onChange }: TierSelectorProps) {
  return (
    <div className="flex gap-3">
      {tiers.map((tier) => {
        const isActive = active === tier.key;
        return (
          <button
            key={tier.key}
            onClick={() => onChange(tier.key)}
            className={`
              flex-1 relative rounded-xl p-4 text-left transition-all duration-200 border cursor-pointer
              ${isActive
                ? `bg-gradient-to-br ${tier.color} border-transparent shadow-lg shadow-accent/20 pulse-glow`
                : "bg-card border-card-border hover:border-muted/50"
              }
            `}
          >
            <div className="flex items-center gap-3 mb-2">
              <div className={`${isActive ? "text-white" : "text-muted"}`}>
                {tier.icon}
              </div>
              <span className={`font-semibold text-sm ${isActive ? "text-white" : "text-foreground"}`}>
                {tier.label}
              </span>
            </div>
            <p className={`text-xs ${isActive ? "text-white/80" : "text-muted"}`}>
              {tier.subtitle}
            </p>
          </button>
        );
      })}
    </div>
  );
}
