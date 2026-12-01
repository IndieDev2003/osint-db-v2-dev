"use client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { type ReactNode, useState } from "react";

type Props = {
  children: ReactNode;
};

function PersonPageLayout({ children }: Props) {
  const [queryClient] = useState(() => new QueryClient());
  return (
    <QueryClientProvider client={queryClient}>
      <div suppressHydrationWarning>{children}</div>
    </QueryClientProvider>
  );
}

export default PersonPageLayout;
