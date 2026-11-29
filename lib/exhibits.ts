type PhotoInput = { id: string; station: string; description: string | null; takenAt: Date; order: number };
type RecordInput = { id: string; type: string; source: string | null; year: number | null };
export type PhotoEntry = { n: number; id: string; station: string; description: string | null; takenAt: Date };
export type AppendixEntry = { id: string; label: string; source: string | null; year: number | null };
export type Appendix = { letter: string; title: string; items: AppendixEntry[] };
export type ExhibitIndex = { photos: PhotoEntry[]; appendices: Appendix[] };
const APPENDIX_ORDER = ["EDR / Regulatory Database", "Sanborn Map", "Aerial Photograph", "City Directory", "Topographic Map", "Historical Deed / Title", "Other"];
function letterFor(i: number) { return String.fromCharCode(65 + i); }
export function buildExhibitIndex(photos: PhotoInput[], records: RecordInput[]): ExhibitIndex {
  const ordered = [...photos].sort((a, b) => a.order !== b.order ? a.order - b.order : a.takenAt.getTime() - b.takenAt.getTime());
  const photoEntries = ordered.map((p, i) => ({ n: i + 1, id: p.id, station: p.station, description: p.description, takenAt: p.takenAt }));
  const groups = new Map<string, RecordInput[]>();
  for (const r of records) {
    const key = APPENDIX_ORDER.includes(r.type) ? r.type : "Other";
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(r);
  }
  const appendices: Appendix[] = [];
  let idx = 0;
  for (const title of APPENDIX_ORDER) {
    const items = groups.get(title);
    if (!items?.length) continue;
    const letter = letterFor(idx++);
    appendices.push({ letter, title, items: items.map((r, i) => ({
      id: r.id, label: `${letter}-${i + 1}`, source: r.source, year: r.year,
    })) });
  }
  return { photos: photoEntries, appendices };
}
