import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Sidebar } from './layout/Sidebar';
import { TopBar } from './layout/TopBar';
import { BreakReminderToast } from './ui/BreakReminderToast';
import { EnvironmentPickerModal } from './ui/EnvironmentPickerModal';
import { useAuth } from '../auth/AuthContext';

import { progressApi } from '../api/services';

export const Layout: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user } = useAuth();

  // Fetch streak for sidebar — only for students; independent query so it never breaks the shell
  const { data: progress } = useQuery({
    queryKey: ['progress', 'me'],
    queryFn: () => progressApi.getMyProgress(),
    enabled: user?.role === 'student',
    staleTime: 60_000,
  });

  return (
    <div className="flex h-screen overflow-hidden bg-[var(--color-bg-base)] text-[var(--color-text-main)] font-sans">
      {/* Sidebar */}
      <Sidebar
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
        streak={progress?.current_streak_days}
      />

      {/* Main content area */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        {/* Top bar */}
        <TopBar onMobileMenuOpen={() => setMobileOpen(true)} />

        {/* Page content */}
        <main
          className="flex-1 overflow-y-auto"
          id="main-content"
        >
          <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <Outlet />
          </div>
        </main>
      </div>

      {/* Non-blocking eye comfort break toast */}
      <BreakReminderToast />

      {/* Global Environment Picker Modal */}
      <EnvironmentPickerModal />
    </div>
  );
};
