"use client";

import { useState } from "react";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";
import { CVUploadModal } from "@/components/cv/CVUploadModal";
import { useCVStore } from "@/store/cvStore";

interface MainLayoutProps {
  children: React.ReactNode;
}

export function MainLayout({ children }: MainLayoutProps) {
  const [uploadOpen, setUploadOpen] = useState(false);
  const { cvList } = useCVStore();

  const sortedCVs = [...cvList].sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  const latestCV = sortedCVs.length > 0 ? sortedCVs[sortedCVs.length - 1] : null;

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <Sidebar onUploadCV={() => setUploadOpen(true)} />
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <Topbar onUploadCV={() => setUploadOpen(true)} />
        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>

      {uploadOpen && (
        <CVUploadModal
          onClose={() => setUploadOpen(false)}
          latestCV={latestCV}
        />
      )}
    </div>
  );
}
