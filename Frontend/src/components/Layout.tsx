import Navbar from "./Navbar";
import Header from "./Header";
import Footer from "./Footer";
import { FloatingChatWidget } from "./ChatWidget";

const Layout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="min-h-screen flex flex-col font-body">
      <Header />
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
      <FloatingChatWidget />
    </div>
  );
};

export default Layout;
