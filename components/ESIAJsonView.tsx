import React from "react";

export function ESIAJsonView({ value }: { value: unknown }) {
  if (value === null || value === undefined || value === "") return <p className="text-sm text-neutral-400">No information recorded yet.</p>;
  return <div className="space-y-3">{renderValue(value, 0)}</div>;
}

function renderValue(value: unknown, depth: number): React.ReactNode {
  if (value === null || value === undefined || value === "") return <span className="text-neutral-400">Not recorded</span>;
  if (Array.isArray(value)) {
    if (value.length === 0) return <span className="text-neutral-400 text-sm">No entries recorded.</span>;
    return <div className="space-y-3">{value.map((item, index) => <div key={index} className="rounded-lg border border-neutral-200 p-3">{renderValue(item, depth + 1)}</div>)}</div>;
  }
  if (typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>);
    if (!entries.length) return <span className="text-neutral-400 text-sm">No details recorded.</span>;
    return <dl className={depth === 0 ? "grid md:grid-cols-2 gap-x-6 gap-y-3" : "space-y-2"}>
      {entries.map(([key, item]) => <div key={key} className="min-w-0">
        <dt className="text-[11px] uppercase tracking-wide font-semibold text-neutral-500 mb-1">{humanize(key)}</dt>
        <dd className="text-sm text-neutral-800 break-words">{renderValue(item, depth + 1)}</dd>
      </div>)}
    </dl>;
  }
  if (typeof value === "boolean") return <span>{value ? "Yes" : "No"}</span>;
  return <span className="whitespace-pre-wrap">{String(value)}</span>;
}

function humanize(value: string) {
  return value.replace(/([A-Z])/g, " $1").replace(/[_-]/g, " ").replace(/^./, c => c.toUpperCase());
}
