import { useState } from "react";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import ContentDrawer from "@/components/ContentDrawer";

export default function Layout({ title, breadcrumb, children }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header title={title} breadcrumb={breadcrumb} onMenuClick={() => setMenuOpen(true)} />
        <main className="mx-auto w-full max-w-[1400px] flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>
      <ContentDrawer />
    </div>
  );
}
