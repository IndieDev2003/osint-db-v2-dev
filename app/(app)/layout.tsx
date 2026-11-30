import type { ReactNode } from "react";
import BlogHeader from "@/components/common/BlogHeader";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";

type Props = {
  children: ReactNode;
};

function BlogLayout({ children }: Props) {
  return (
    <main className="">
      <Header/>
      {children}
      <Footer/>
    </main>
  );
}

export default BlogLayout;
