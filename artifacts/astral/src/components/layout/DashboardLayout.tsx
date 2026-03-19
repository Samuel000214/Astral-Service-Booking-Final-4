import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { 
  LayoutDashboard, CalendarDays, ShoppingBag, ShoppingCart, 
  MessageSquare, Settings, Users, Settings2, Package, FileText, 
  Star, ClipboardList, Wallet, LogOut, ChevronRight, LayoutGrid
} from "lucide-react";
import { ClickableAvatar } from "@/components/ui/clickable-avatar";

interface SidebarItem {
  icon: React.ElementType;
  label: string;
  href: string;
}

const CUSTOMER_NAV: SidebarItem[] = [
  { icon: LayoutDashboard, label: "Overview", href: "/dashboard/customer" },
  { icon: CalendarDays, label: "My Bookings", href: "/dashboard/customer/bookings" },
  { icon: ShoppingBag, label: "Marketplace", href: "/dashboard/customer/marketplace" },
  { icon: ShoppingCart, label: "My Orders", href: "/dashboard/customer/orders" },
  { icon: MessageSquare, label: "Chat", href: "/dashboard/customer/chat" },
  { icon: Settings, label: "Settings", href: "/dashboard/customer/settings" },
];

const ADMIN_NAV: SidebarItem[] = [
  { icon: LayoutDashboard, label: "Overview", href: "/dashboard/admin" },
  { icon: Users, label: "Users", href: "/dashboard/admin/users" },
  { icon: MessageSquare, label: "Chat", href: "/dashboard/admin/chat" },
  { icon: Settings2, label: "Services", href: "/dashboard/admin/services" },
  { icon: LayoutGrid, label: "Categories", href: "/dashboard/admin/categories" },
  { icon: Package, label: "Products", href: "/dashboard/admin/products" },
  { icon: CalendarDays, label: "Bookings", href: "/dashboard/admin/bookings" },
  { icon: ShoppingCart, label: "Orders", href: "/dashboard/admin/orders" },
  { icon: FileText, label: "Blog", href: "/dashboard/admin/blog" },
  { icon: Star, label: "Testimonials", href: "/dashboard/admin/testimonials" },
];

const TECH_NAV: SidebarItem[] = [
  { icon: LayoutDashboard, label: "Overview", href: "/dashboard/technician" },
  { icon: ClipboardList, label: "Job Board", href: "/dashboard/technician/jobs" },
  { icon: CalendarDays, label: "My Assignments", href: "/dashboard/technician/assignments" },
  { icon: Wallet, label: "Earnings", href: "/dashboard/technician/earnings" },
  { icon: MessageSquare, label: "Chat", href: "/dashboard/technician/chat" },
];

export function DashboardLayout({ children, title, variant = "default" }: { children: ReactNode, title: string, variant?: "default" | "chat" }) {
  const { user, logout } = useAuth();
  const [location] = useLocation();

  if (!user) return null;

  const navItems = 
    user.role === "admin" ? ADMIN_NAV : 
    user.role === "technician" ? TECH_NAV : 
    CUSTOMER_NAV;

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col md:flex-row relative overflow-hidden">
      {/* Background Decorative Elements */}
      <div className="fixed top-0 right-0 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[120px] -z-10 pointer-events-none" />
      <div className="fixed bottom-0 left-0 w-[500px] h-[500px] bg-orange-500/5 rounded-full blur-[120px] -z-10 pointer-events-none" />

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-72 flex-col fixed inset-y-0 z-50 bg-white/80 backdrop-blur-xl border-r border-border/40 shadow-2xl shadow-slate-200/50">
        <div className="h-24 flex items-center px-8">
          <Link href="/" className="flex items-center group w-full">
            <img 
              src={`${import.meta.env.BASE_URL}astral-logo.png`} 
              alt="ASTRAL" 
              className="h-5 w-auto object-contain group-hover:scale-105 transition-transform duration-300"
            />
          </Link>
        </div>
        
        <div className="flex-1 overflow-y-auto py-4 px-4 flex flex-col gap-1">
          <div className="mb-6 px-4">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">{user.role} Control Panel</p>
          </div>
          
          {navItems.map((item) => {
            const isActive = location === item.href || (item.href !== `/dashboard/${user.role}` && location.startsWith(item.href));
            return (
              <Link 
                key={item.href} 
                href={item.href}
                className={`
                  flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-300 text-sm font-bold group
                  ${isActive 
                    ? 'bg-primary text-white shadow-lg shadow-primary/25 translate-x-1' 
                    : 'text-slate-500 hover:text-primary hover:bg-primary/5 hover:translate-x-1'
                  }
                `}
              >
                <item.icon className={`w-5 h-5 transition-transform duration-300 ${isActive ? 'scale-110' : 'group-hover:scale-110'}`} />
                {item.label}
              </Link>
            )
          })}
        </div>

        <div className="p-6 border-t border-border/40">
          <div className="flex items-center gap-3 p-3 mb-4 rounded-2xl bg-slate-50/80 border border-border/40">
            <ClickableAvatar className="w-10 h-10 rounded-xl" />
            <div className="flex flex-col min-w-0">
              <span className="text-sm font-black text-slate-900 truncate">{user.name}</span>
              <span className="text-[10px] font-bold text-slate-400 truncate uppercase tracking-tight">{user.role}</span>
            </div>
          </div>
          <button 
            onClick={logout}
            className="flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-300 text-sm font-bold w-full text-red-500 hover:bg-red-50 hover:translate-x-1"
          >
            <LogOut className="w-5 h-5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 md:pl-72 flex flex-col min-h-screen">
        <header className="h-20 bg-white/60 backdrop-blur-xl border-b border-border/40 sticky top-0 z-40 flex items-center justify-between px-6 md:px-10">
          <div className="flex items-center gap-4">
            <Link href="/" className="md:hidden flex items-center group">
              <img 
                src={`${import.meta.env.BASE_URL}astral-logo.png`} 
                alt="ASTRAL" 
                className="h-4 w-auto object-contain"
              />
            </Link>
            <div className="flex items-center gap-2">
              <div className="hidden sm:flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-widest">
                <span>Dashboard</span>
                <ChevronRight className="w-3 h-3" />
              </div>
              <span className="text-lg font-black text-slate-900">{title}</span>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
             <ClickableAvatar className="w-10 h-10 rounded-full md:hidden" />
             <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-primary/10 hover:text-primary transition-colors cursor-pointer">
                <Settings className="w-5 h-5" />
             </div>
          </div>
        </header>

        {variant === "chat" ? (
          <div className="flex-1 overflow-hidden flex flex-col">
            {children}
          </div>
        ) : (
          <div className="flex-1 p-6 md:p-10 overflow-x-hidden">
            <div className="max-w-6xl mx-auto w-full">
              {children}
            </div>
          </div>
        )}
        
        {/* Padding for mobile nav */}
        <div className="h-20 md:hidden" />
      </main>

      {/* Mobile Bottom Tab Bar */}
      <nav className="md:hidden fixed bottom-4 left-4 right-4 z-50 bg-white/80 backdrop-blur-xl border border-border/40 rounded-[2rem] shadow-2xl shadow-slate-900/10 pb-safe px-2 overflow-hidden">
        <div className="flex items-center justify-around h-16">
          {navItems.slice(0, 5).map((item) => {
            const isActive = location === item.href || (item.href !== `/dashboard/${user.role}` && location.startsWith(item.href));
            return (
              <Link 
                key={item.href} 
                href={item.href}
                className={`
                  flex flex-col items-center justify-center gap-1 w-full h-full transition-all duration-300
                  ${isActive ? 'text-primary' : 'text-slate-400'}
                `}
              >
                <div className={`
                  p-2 rounded-xl transition-all duration-300
                  ${isActive ? 'bg-primary/10' : ''}
                `}>
                  <item.icon className={`w-5 h-5 ${isActive ? 'fill-primary/20' : ''}`} />
                </div>
                <span className={`text-[9px] font-black uppercase tracking-tighter transition-all duration-300 ${isActive ? 'opacity-100 scale-100' : 'opacity-0 scale-75'}`}>
                  {item.label}
                </span>
              </Link>
            )
          })}
        </div>
      </nav>
    </div>
  );
}
