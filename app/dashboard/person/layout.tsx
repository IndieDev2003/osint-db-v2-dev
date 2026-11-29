"use client";
import { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
type Props = {
  children: ReactNode;
};

function PersonPageLayout({ children }: Props) {
  const queryClient = new QueryClient();
  return (
    <QueryClientProvider client={queryClient}>
      <div suppressHydrationWarning>{children}</div>
    </QueryClientProvider>
  );
}

export default PersonPageLayout;
