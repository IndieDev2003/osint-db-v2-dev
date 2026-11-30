import type { ReactNode } from "react";
import { Card, CardContent } from "@/components/ui/card";

type Props = {
  children: ReactNode;
};

function BlogsDashboardLayout({ children }: Props) {
  return (
    <div>
      <Card className="w-full min-h-screen">
        <CardContent>{children}</CardContent>
      </Card>
    </div>
  );
}

export default BlogsDashboardLayout;
