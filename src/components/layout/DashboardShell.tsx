import React from 'react';
import TopAppBar from './TopAppBar';

interface DashboardShellProps {
  children: React.ReactNode;
}

export default function DashboardShell({ children }: DashboardShellProps) {
  return (
    <div className="min-h-screen bg-surface">
      <TopAppBar />
      <main className="pt-16 min-h-screen">
        <div className="p-4 lg:p-8 w-full">
          {children}
        </div>
      </main>
    </div>
  );
}
