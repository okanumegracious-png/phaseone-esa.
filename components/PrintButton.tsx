"use client";
export function PrintButton() {
  return <button onClick={() => window.print()} className="bg-neutral-900 text-white text-sm rounded px-4 py-2 no-print">Print / Save PDF</button>;
}
