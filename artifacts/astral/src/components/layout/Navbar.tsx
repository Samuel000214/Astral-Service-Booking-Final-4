import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useCart } from "@/hooks/use-cart";
import { ShoppingCart, User, Menu, X, LogOut } from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export function Navbar() {
  const { user, logout } = useAuth();
  const { items } = useCart();
  const [location] = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const getDashboardLink = () => {
    if (!user) return "/login";
    if (user.role === "admin") return "/dashboard/admin";
    if (user.role === "technician") return "/dashboard/technician";
    return "/dashboard/customer";
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-border/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          {/* Logo */}
          <Link href="/" className="flex items-center group">
            <img 
              src={`${import.meta.env.BASE_URL}astral-logo.png`} 
              alt="ASTRAL" 
              className="h-4 md:h-6 w-auto object-contain group-hover:scale-105 transition-transform duration-300"
            />
          </Link>

          {/* Desktop Links */}
          <div className="hidden md:flex items-center gap-8">
            <Link href="/" className={`text-sm font-medium hover:text-primary transition-colors ${location === '/' ? 'text-primary' : 'text-muted-foreground'}`}>Home</Link>
            <Link href="/services" className={`text-sm font-medium hover:text-primary transition-colors ${location === '/services' ? 'text-primary' : 'text-muted-foreground'}`}>Services</Link>
            <Link href="/shop" className={`text-sm font-medium hover:text-primary transition-colors ${location === '/shop' ? 'text-primary' : 'text-muted-foreground'}`}>Shop</Link>
            <Link href="/blog" className={`text-sm font-medium hover:text-primary transition-colors ${location === '/blog' ? 'text-primary' : 'text-muted-foreground'}`}>Blog</Link>
          </div>

          {/* Desktop Actions */}
          <div className="hidden md:flex items-center gap-4">
            {user?.role === 'customer' && (
              <Link href="/dashboard/customer/marketplace" className="relative p-2 text-muted-foreground hover:text-primary transition-colors rounded-full hover:bg-primary/5">
                <ShoppingCart className="w-5 h-5" />
                {items.length > 0 && (
                  <span className="absolute top-0 right-0 -mt-1 -mr-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                    {items.length}
                  </span>
                )}
              </Link>
            )}
            
            {user ? (
              <div className="flex items-center gap-4">
                <Link 
                  href={getDashboardLink()}
                  className="flex items-center gap-2 px-4 py-2 rounded-full bg-muted hover:bg-primary/5 border border-border/50 transition-colors"
                >
                  <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <span className="text-sm font-medium">{user.name.split(' ')[0]}</span>
                </Link>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link href="/login" className="text-sm font-medium text-foreground hover:text-primary transition-colors px-4 py-2">
                  Sign In
                </Link>
                <Link href="/register" className="text-sm font-semibold bg-primary text-primary-foreground px-6 py-2.5 rounded-full hover:bg-primary/90 shadow-md shadow-primary/20 transition-all hover:-translate-y-0.5">
                  Get Started
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button 
            className="md:hidden p-2 text-foreground"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t border-border bg-background"
          >
            <div className="px-4 pt-2 pb-6 flex flex-col gap-4">
              <Link href="/" className="p-3 font-medium text-foreground hover:bg-muted rounded-xl">Home</Link>
              <Link href="/services" className="p-3 font-medium text-foreground hover:bg-muted rounded-xl">Services</Link>
              <Link href="/shop" className="p-3 font-medium text-foreground hover:bg-muted rounded-xl">Shop</Link>
              
              <div className="h-px bg-border my-2"></div>
              
              {user ? (
                <>
                  <Link href={getDashboardLink()} className="p-3 font-medium text-primary hover:bg-primary/5 rounded-xl flex items-center gap-2">
                    <User className="w-5 h-5" /> Dashboard
                  </Link>
                  <button onClick={logout} className="p-3 font-medium text-destructive hover:bg-destructive/5 rounded-xl flex items-center gap-2 text-left w-full">
                    <LogOut className="w-5 h-5" /> Sign Out
                  </button>
                </>
              ) : (
                <div className="flex flex-col gap-3 mt-2">
                  <Link href="/login" className="p-3 text-center font-medium border border-border rounded-xl">Sign In</Link>
                  <Link href="/register" className="p-3 text-center font-bold bg-primary text-primary-foreground rounded-xl shadow-md">Get Started</Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
