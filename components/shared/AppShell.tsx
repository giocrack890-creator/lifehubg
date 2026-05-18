"use client";

import { Sidebar } from "./Sidebar";
import { Header } from "./Header";
import { MobileNav } from "./MobileNav";
import { GlobalSearch } from "./GlobalSearch";
import { QuickAddFab } from "./QuickAddFab";
import { OnboardingWizard } from "./OnboardingWizard";
import { AppLoading } from "./AppLoading";
import { useAppReady } from "@/hooks/useAppReady";

export function AppShell({ children }: { children: React.ReactNode }) {
  const ready = useAppReady();

  if (!ready) {
    return <AppLoading />;
  }

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex flex-1 flex-col min-w-0 pb-16 md:pb-0">
        <Header />
        <main className="flex-1 p-4 md:p-6">{children}</main>
      </div>
      <MobileNav />
      <GlobalSearch />
      <QuickAddFab />
      <OnboardingWizard />
    </div>
  );
}
