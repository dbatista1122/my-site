"use client";

import { useSidebar } from "@/components/sidebar-context";
import { cn } from "@/lib/utils";

export function MainContent({ children }: { children: React.ReactNode }) {
  const { collapsed } = useSidebar();
  return (
    <div
      className={cn(
        "flex min-w-0 flex-1 flex-col transition-[padding] duration-200",
        collapsed ? "lg:pl-16" : "lg:pl-56"
      )}
    >
      {children}
    </div>
  );
}
