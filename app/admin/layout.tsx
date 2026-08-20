import { AdminSidebar } from "@/components/admin-sidebar";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <AdminSidebar />
      <div className="pl-64">
        <header className="fixed top-0 left-64 right-0 h-16 bg-surface/80 backdrop-blur-md border-b border-outline-variant z-40 flex items-center justify-between px-8">
          <span className="font-body-md text-body-md text-on-surface-variant">
            Administrator View
          </span>
        </header>
        <main className="relative pt-16 bg-background min-h-screen">
          <div className="flex flex-col w-full px-8 pb-12 gap-8 pt-8">{children}</div>
        </main>
      </div>
    </div>
  );
}
