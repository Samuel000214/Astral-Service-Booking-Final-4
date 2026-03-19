import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "./hooks/use-auth";
import { CartProvider } from "./hooks/use-cart";
import { DashboardLayout } from "./components/layout/DashboardLayout";
import { FloatingChat } from "./components/layout/FloatingChat";
import { ScrollToTop } from "./components/layout/ScrollToTop";
import { useEffect, useState } from "react";
import { api } from "./lib/api-client";

// ── Public ──────────────────────────────────────────────────────────────────
import Home from "./pages/public/Home";
import Services from "./pages/public/Services";
import Shop from "./pages/public/Shop";
import Blog from "./pages/public/Blog";
import BlogPost from "./pages/public/BlogPost";
import About from "./pages/public/About";
import Contact from "./pages/public/Contact";
import Careers from "./pages/public/Careers";
import Terms from "./pages/public/Terms";
import Privacy from "./pages/public/Privacy";
import Refunds from "./pages/public/Refunds";

// ── Auth ─────────────────────────────────────────────────────────────────────
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import ForgotPassword from "./pages/auth/ForgotPassword";
import AuthCallback from "./pages/auth/AuthCallback";
import Setup from "./pages/auth/Setup";
import NotFound from "./pages/not-found";

// ── Customer ─────────────────────────────────────────────────────────────────
import CustomerOverview from "./pages/customer/CustomerOverview";
import NewBooking from "./pages/customer/NewBooking";
import Marketplace from "./pages/customer/Marketplace";
import CustomerBookings from "./pages/customer/CustomerBookings";
import CustomerOrders from "./pages/customer/CustomerOrders";
import CustomerChat from "./pages/customer/CustomerChat";
import CustomerSettings from "./pages/customer/CustomerSettings";

// ── Admin ─────────────────────────────────────────────────────────────────────
import AdminServices from "./pages/admin/AdminServices";
import AdminProducts from "./pages/admin/AdminProducts";
import AdminCategories from "./pages/admin/AdminCategories";
import AdminOverview from "./pages/admin/AdminOverview";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminBlog from "./pages/admin/AdminBlog";
import AdminTestimonials from "./pages/admin/AdminTestimonials";
import AdminChat from "./pages/admin/AdminChat";
import AdminBookings from "./pages/admin/AdminBookings";
import AdminOrders from "./pages/admin/AdminOrders";

// ── Technician ───────────────────────────────────────────────────────────────
import TechnicianOverview from "./pages/technician/TechnicianOverview";
import TechnicianJobBoard from "./pages/technician/TechnicianJobBoard";
import TechnicianMyJobs from "./pages/technician/TechnicianMyJobs";
import TechnicianEarnings from "./pages/technician/TechnicianEarnings";
import TechnicianChat from "./pages/technician/TechnicianChat";

// ─────────────────────────────────────────────────────────────────────────────

const queryClient = new QueryClient({
  defaultOptions: { 
    queries: { 
      retry: (count, error: any) => {
        // Don't retry on auth errors
        if (error?.status === 401 || error?.status === 403) return false;
        return count < 1;
      },
      refetchOnWindowFocus: false,
      staleTime: 1000 * 60 * 5, // 5 minutes cache to prevent excessive DB reads
      gcTime: 1000 * 60 * 15, // 15 minutes garbage collection
    },
    mutations: {
      onError: (error: any) => {
        if (error?.status === 401 || error?.status === 403) {
          // Force logout on token expiry
          window.location.href = `${import.meta.env.BASE_URL}login`;
        }
      }
    }
  },
});

/**
 * SetupGuard — runs on app load.
 * If no admin exists in public.users, redirects to /setup.
 */
function SetupGuard({ children }: { children: React.ReactNode }) {
  const [location, setLocation] = useLocation();
  const [checking, setChecking] = useState(true);
  const [hasAdmin, setHasAdmin] = useState<boolean | null>(null);

  useEffect(() => {
    // Let OAuth callbacks process without interruption
    if (location.startsWith("/auth/callback")) {
      setChecking(false);
      return;
    }

    // If we already know an admin exists, skip checking
    if (hasAdmin) {
      setChecking(false);
      return;
    }

    const checkAdmin = async () => {
      try {
        const data = await api.get("/auth/admin-check", { auth: false });
        const adminExists = !!data?.hasAdmin;
        setHasAdmin(adminExists);
        if (!adminExists && location !== "/setup") {
          setLocation("/setup");
        }
      } catch {
        setHasAdmin(true); // Assume exists on error to avoid redirect loops
      } finally {
        setChecking(false);
      }
    };
    
    checkAdmin();
  }, [location, setLocation, hasAdmin]);

  if (checking && location !== "/setup") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC]">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return <>{children}</>;
}

const ProtectedRoute = ({ component: Component, allowedRoles, title, variant }: any) => {
  const { user, isLoading } = useAuth();
  const [, setLocation] = useLocation();

  if (isLoading) return (
    <div className="min-h-screen flex items-center justify-center bg-muted/30">
      <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!user) { setLocation("/login"); return null; }
  if (allowedRoles && !allowedRoles.includes(user.role)) { setLocation("/"); return null; }

  return (
    <DashboardLayout title={title} variant={variant}>
      <Component />
    </DashboardLayout>
  );
};

function Router() {
  return (
    <Switch>
      {/* ── Public ── */}
      <Route path="/" component={Home} />
      <Route path="/services" component={Services} />
      <Route path="/shop" component={Shop} />
      <Route path="/blog" component={Blog} />
      <Route path="/blog/:id" component={BlogPost} />
      <Route path="/about" component={About} />
      <Route path="/contact" component={Contact} />
      <Route path="/careers" component={Careers} />
      <Route path="/terms" component={Terms} />
      <Route path="/privacy" component={Privacy} />
      <Route path="/refunds" component={Refunds} />

      {/* ── Auth ── */}
      <Route path="/setup" component={Setup} />
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      <Route path="/forgot-password" component={ForgotPassword} />
      <Route path="/auth/callback" component={AuthCallback} />

      {/* ── Customer ── */}
      <Route path="/dashboard/customer">{() => <ProtectedRoute component={CustomerOverview}  allowedRoles={["customer"]} title="Overview" />}</Route>
      <Route path="/dashboard/customer/new-booking">{() => <ProtectedRoute component={NewBooking} allowedRoles={["customer"]} title="New Booking" />}</Route>
      <Route path="/dashboard/customer/marketplace">{() => <ProtectedRoute component={Marketplace} allowedRoles={["customer"]} title="Marketplace" />}</Route>
      <Route path="/dashboard/customer/bookings">{() => <ProtectedRoute component={CustomerBookings} allowedRoles={["customer"]} title="My Bookings" />}</Route>
      <Route path="/dashboard/customer/orders">{() => <ProtectedRoute component={CustomerOrders} allowedRoles={["customer"]} title="My Orders" />}</Route>
      <Route path="/dashboard/customer/chat">{() => <ProtectedRoute component={CustomerChat} allowedRoles={["customer"]} title="Chat" variant="chat" />}</Route>
      <Route path="/dashboard/customer/settings">{() => <ProtectedRoute component={CustomerSettings} allowedRoles={["customer"]} title="Settings" />}</Route>

      {/* ── Admin ── */}
      <Route path="/dashboard/admin">{() => <ProtectedRoute component={AdminOverview}      allowedRoles={["admin"]} title="Analytics Overview" />}</Route>
      <Route path="/dashboard/admin/users">{() => <ProtectedRoute component={AdminUsers}   allowedRoles={["admin"]} title="User Management" />}</Route>
      <Route path="/dashboard/admin/services">{() => <ProtectedRoute component={AdminServices} allowedRoles={["admin"]} title="Services" />}</Route>
      <Route path="/dashboard/admin/categories">{() => <ProtectedRoute component={AdminCategories} allowedRoles={["admin"]} title="Service Categories" />}</Route>
      <Route path="/dashboard/admin/products">{() => <ProtectedRoute component={AdminProducts} allowedRoles={["admin"]} title="Products" />}</Route>
      <Route path="/dashboard/admin/bookings">{() => <ProtectedRoute component={AdminBookings} allowedRoles={["admin"]} title="Bookings" />}</Route>
      <Route path="/dashboard/admin/orders">{() => <ProtectedRoute component={AdminOrders}  allowedRoles={["admin"]} title="Orders" />}</Route>
      <Route path="/dashboard/admin/blog">{() => <ProtectedRoute component={AdminBlog}      allowedRoles={["admin"]} title="Blog Posts" />}</Route>
      <Route path="/dashboard/admin/testimonials">{() => <ProtectedRoute component={AdminTestimonials} allowedRoles={["admin"]} title="Testimonials" />}</Route>
      <Route path="/dashboard/admin/chat">{() => <ProtectedRoute component={AdminChat} allowedRoles={["admin"]} title="Messages" variant="chat" />}</Route>

      {/* ── Technician ── */}
      <Route path="/dashboard/technician">{() => <ProtectedRoute component={TechnicianOverview}  allowedRoles={["technician"]} title="Overview" />}</Route>
      <Route path="/dashboard/technician/jobs">{() => <ProtectedRoute component={TechnicianJobBoard} allowedRoles={["technician"]} title="Job Board" />}</Route>
      <Route path="/dashboard/technician/assignments">{() => <ProtectedRoute component={TechnicianMyJobs} allowedRoles={["technician"]} title="My Assignments" />}</Route>
      <Route path="/dashboard/technician/earnings">{() => <ProtectedRoute component={TechnicianEarnings} allowedRoles={["technician"]} title="Earnings" />}</Route>
      <Route path="/dashboard/technician/chat">{() => <ProtectedRoute component={TechnicianChat} allowedRoles={["technician"]} title="Chat" variant="chat" />}</Route>

      <Route component={NotFound} />
    </Switch>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
        <AuthProvider>
          <CartProvider>
            <TooltipProvider>
              <ScrollToTop />
              <SetupGuard>
                <Router />
              </SetupGuard>
              <Toaster />
              <FloatingChat />
            </TooltipProvider>
          </CartProvider>
        </AuthProvider>
      </WouterRouter>
    </QueryClientProvider>
  );
}
