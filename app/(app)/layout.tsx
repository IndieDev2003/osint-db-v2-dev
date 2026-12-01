import type { ReactNode } from "react";
import Footer from "@/components/common/Footer";
import Header from "@/components/common/Header";

type Props = {
  children: ReactNode;
};

function AppLayout({ children }: Props) {
  return (
    <main>
      <Header />
      {children}
      <Footer />
    </main>
  );
}

export default AppLayout;
