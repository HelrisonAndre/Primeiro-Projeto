import React from 'react';

interface FeatureToggleProps {
  label: string;
  enabled: boolean;
  onChange: (enabled: boolean) => void;
  title?: string;
}

export default function FeatureToggle({ label, enabled, onChange, title }: FeatureToggleProps) {
  return (
    <div className="flex items-center justify-between p-4 bg-[var(--card-bg)] border border-[var(--border-color)] rounded-xl" title={title}>
      <span className="font-mono text-sm">{label}</span>
      <button
        onClick={() => onChange(!enabled)}
        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${enabled ? 'bg-accent' : 'bg-[var(--ink)]/20'}`}
      >
        <span className={`inline-block h-4 w-4 transform rounded-full bg-[var(--paper)] transition-transform ${enabled ? 'translate-x-6' : 'translate-x-1'}`} />
      </button>
    </div>
  );
}
