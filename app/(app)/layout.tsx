import type { ReactNode } from "react";
import BlogHeader from "@/components/common/BlogHeader";

type Props = {
  children: ReactNode;
};

function BlogLayout({ children }: Props) {
  return (
    <main className="">
      <BlogHeader />
      {children}
    </main>
  );
}

export default BlogLayout;
