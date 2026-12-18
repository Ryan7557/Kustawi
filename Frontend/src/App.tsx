import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { Suspense, lazy, Component, ReactNode } from "react";
import AdminLayout from "./components/admin/AdminLayout";
import AdminLogin from "./pages/admin/AdminLogin";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminStudents from "./pages/admin/AdminStudents";
import AdminStudentProfile from "./pages/admin/AdminStudentProfile";
import AdminOrganizations from "./pages/admin/AdminOrganizations";
import AdminOrganizationProfile from "./pages/admin/AdminOrganizationProfile";
import Layout from "./components/Layout";
import PageSkeleton from "./components/PageSkeleton";
import IndexSkeleton from "./components/skeletons/IndexSkeleton";
import AboutSkeleton from "./components/skeletons/AboutSkeleton";
import ProgramsSkeleton from "./components/skeletons/ProgramsSkeleton";
import AdmissionsSkeleton from "./components/skeletons/AdmissionsSkeleton";
import ShopSkeleton from "./components/skeletons/ShopSkeleton";
import ResourcesSkeleton from "./components/skeletons/ResourcesSkeleton";
import ContactSkeleton from "./components/skeletons/ContactSkeleton";
import NewsSkeleton from "./components/skeletons/NewsSkeleton";
import PageTransition from "./components/PageTransition";
import ScrollToTop from "./components/ScrollToTop";
import { AnimatePresence } from "framer-motion";

class ErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean; error: Error | null }
> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("App Render Error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            padding: "40px",
            color: "#d32f2f",
            fontFamily: "monospace",
            textAlign: "center",
            background: "#fff5f5",
            minHeight: "100vh",
          }}
        >
          <h1>Something went wrong rendering the app.</h1>

          <pre
            style={{
              textAlign: "left",
              background: "#ffebee",
              padding: "20px",
              borderRadius: "8px",
              overflow: "auto",
              maxWidth: "800px",
              margin: "0 auto",
            }}
          >
            {this.state.error?.toString()}
          </pre>
        </div>
      );
    }

    return this.props.children;
  }
}

const Index = lazy(() => import("./pages/Index"));
const About = lazy(() => import("./pages/About"));
const Programs = lazy(() => import("./pages/Programs"));
const Admissions = lazy(() => import("./pages/Admissions"));
const Shop = lazy(() => import("./pages/Shop"));
const Resources = lazy(() => import("./pages/Resources"));
const Contact = lazy(() => import("./pages/Contact"));
const News = lazy(() => import("./pages/News"));
const Team = lazy(() => import("./pages/Team"));
const Search = lazy(() => import("./pages/Search"));
const NotFound = lazy(() => import("./pages/NotFound"));

const queryClient = new QueryClient();

const AnimatedRoutes = () => {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        {/* PUBLIC SITE */}
        <Route
          path="/"
          element={
            <Suspense fallback={<IndexSkeleton />}>
              <PageTransition>
                <Index />
              </PageTransition>
            </Suspense>
          }
        />

        <Route
          path="/about"
          element={
            <Suspense fallback={<AboutSkeleton />}>
              <PageTransition>
                <About />
              </PageTransition>
            </Suspense>
          }
        />

        <Route
          path="/programs"
          element={
            <Suspense fallback={<ProgramsSkeleton />}>
              <PageTransition>
                <Programs />
              </PageTransition>
            </Suspense>
          }
        />

        <Route
          path="/admissions"
          element={
            <Suspense fallback={<AdmissionsSkeleton />}>
              <PageTransition>
                <Admissions />
              </PageTransition>
            </Suspense>
          }
        />

        <Route
          path="/shop"
          element={
            <Suspense fallback={<ShopSkeleton />}>
              <PageTransition>
                <Shop />
              </PageTransition>
            </Suspense>
          }
        />

        <Route
          path="/resources"
          element={
            <Suspense fallback={<ResourcesSkeleton />}>
              <PageTransition>
                <Resources />
              </PageTransition>
            </Suspense>
          }
        />

        <Route
          path="/contact"
          element={
            <Suspense fallback={<ContactSkeleton />}>
              <PageTransition>
                <Contact />
              </PageTransition>
            </Suspense>
          }
        />

        <Route
          path="/news"
          element={
            <Suspense fallback={<NewsSkeleton />}>
              <PageTransition>
                <News />
              </PageTransition>
            </Suspense>
          }
        />

        <Route
          path="/team"
          element={
            <Suspense fallback={<PageSkeleton />}>
              <PageTransition>
                <Team />
              </PageTransition>
            </Suspense>
          }
        />

        <Route
          path="/search"
          element={
            <Suspense fallback={<PageSkeleton />}>
              <PageTransition>
                <Search />
              </PageTransition>
            </Suspense>
          }
        />

        {/* ADMIN LOGIN (PUBLIC) */}
        <Route path="/admin/login" element={<AdminLogin />} />

        {/* ADMIN AREA (PROTECTED) */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="students" element={<AdminStudents />} />
          <Route path="students/:id" element={<AdminStudentProfile />} />
          <Route path="organizations" element={<AdminOrganizations />} />
          <Route path="organizations/:id" element={<AdminOrganizationProfile />} />
        </Route>

        <Route
          path="*"
          element={
            <Suspense fallback={<PageSkeleton />}>
              <PageTransition>
                <NotFound />
              </PageTransition>
            </Suspense>
          }
        />
      </Routes>
    </AnimatePresence>
  );
};

const App = () => (
  <ErrorBoundary>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />

        <BrowserRouter>
          <ScrollToTop />

          <Layout>
            <AnimatedRoutes />
          </Layout>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  </ErrorBoundary>
);

export default App;