import { requireSession } from "@/lib/session";
import AppHeader from "@/components/AppHeader";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  await requireSession();
  return <div className="min-h-screen bg-neutral-50">
    <AppHeader />
    <main className="max-w-7xl mx-auto px-5 md:px-8 py-8">{children}</main>
  </div>;
}
