import { useState, useMemo } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { useListProducts } from "@/lib/api-hooks";
import { useAuth } from "@/hooks/use-auth";
import { useCart } from "@/hooks/use-cart";
import { useToast } from "@/hooks/use-toast";
import { Search, Loader2, Package, ArrowRight, ShoppingCart, Cpu, MousePointer2, Sparkles } from "lucide-react";

export default function Shop() {
  const { data, isLoading } = useListProducts();
  const { user } = useAuth();
  const { addItem, items } = useCart();
  const { toast } = useToast();
  
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");

  const products = data?.products || [];

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(products.map((p) => p.category)))],
    [products]
  );

  const filtered = useMemo(() => {
    let list = products;
    if (category !== "All") list = list.filter((p) => p.category === category);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.description?.toLowerCase().includes(q)
      );
    }
    return list;
  }, [products, category, search]);

  const handleAddToCart = (product: any) => {
    if (!user) {
      toast({
        title: "Sign in required",
        description: "Please sign in to add items to your cart.",
        variant: "destructive"
      });
      return;
    }
    
    addItem(product);
    toast({
      title: "Added to cart",
      description: `${product.title} was added to your cart.`
    });
  };

  const cartItemsCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      {/* Header */}
      <section className="pt-32 pb-16 md:pt-40 md:pb-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative">
          
          {user && cartItemsCount > 0 && (
            <div className="absolute top-0 right-4 sm:right-8 bg-white border border-border shadow-md rounded-2xl p-4 flex items-center gap-4">
              <div className="relative">
                <ShoppingCart className="w-6 h-6 text-slate-700" />
                <span className="absolute -top-2 -right-2 w-5 h-5 bg-primary text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                  {cartItemsCount}
                </span>
              </div>
              <Link href="/dashboard/customer/marketplace">
                <span className="text-sm font-bold text-primary hover:underline cursor-pointer">
                  Checkout
                </span>
              </Link>
            </div>
          )}

          <h1 className="text-4xl md:text-5xl font-black tracking-tight text-slate-900 mb-4">
            Tech Shop
          </h1>
          <p className="text-lg text-muted-foreground max-w-xl mx-auto mb-8">
            Premium hardware, peripherals, and software at transparent prices.
          </p>
          <div className="relative max-w-md mx-auto">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products..."
              className="w-full pl-11 pr-4 py-3 rounded-full bg-white border border-border focus:border-primary focus:ring-2 focus:ring-primary/10 outline-none transition-all text-sm"
            />
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="py-12 md:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Category Tabs */}
          <div className="flex flex-wrap gap-2 mb-10 justify-center">
            {categories.map((c) => (
              <button
                key={c}
                onClick={() => setCategory(c)}
                className={`px-5 py-2 rounded-full text-sm font-semibold transition-all ${
                  category === c
                    ? "bg-primary text-white shadow-md shadow-primary/20"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {c || "Uncategorized"}
                {c !== "All" && (
                  <span className="ml-1.5 text-xs opacity-70">
                    ({products.filter((p) => p.category === c).length})
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Loading */}
          {isLoading && (
            <div className="flex justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          )}

          {/* Grid */}
          {!isLoading && filtered.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {filtered.map((p) => (
                <div
                  key={p.id}
                  className="bg-white border border-border rounded-2xl overflow-hidden hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 flex flex-col"
                >
                  <div className="aspect-square bg-slate-100 p-6 flex items-center justify-center relative">
                    {p.imageUrl ? (
                      <img src={p.imageUrl} alt={p.title} className="max-w-full max-h-full object-contain" />
                    ) : (
                      <Package className="w-16 h-16 text-slate-300" />
                    )}
                    {(p.stock || 0) <= 0 && (
                      <div className="absolute top-3 right-3 px-2.5 py-1 bg-slate-900/80 backdrop-blur text-white text-[10px] font-bold uppercase tracking-wider rounded-md">
                        Out of Stock
                      </div>
                    )}
                  </div>
                  
                  <div className="p-5 flex flex-col flex-grow">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-primary mb-2">
                      {p.category || "General"}
                    </span>
                    <h3 className="text-base font-bold text-slate-900 mb-1 line-clamp-2">{p.title}</h3>
                    <p className="text-xs text-muted-foreground mb-4 line-clamp-2 flex-grow">
                      {p.description}
                    </p>
                    <div className="flex items-center justify-between pt-4 border-t border-slate-100 mt-auto">
                      <span className="text-lg font-black text-primary">
                        ₱{p.price?.toLocaleString()}
                      </span>
                      <button
                        onClick={() => handleAddToCart(p)}
                        disabled={(p.stock || 0) <= 0}
                        className="px-4 py-2 bg-slate-900 text-white text-xs font-bold rounded-full hover:bg-slate-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5"
                      >
                        Add
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Empty */}
          {!isLoading && filtered.length === 0 && (
            <div className="text-center py-20">
              <Package className="w-12 h-12 text-slate-200 mx-auto mb-3" />
              <h3 className="text-lg font-bold text-slate-900">No products found</h3>
              <p className="text-sm text-muted-foreground">Try a different search or category.</p>
            </div>
          )}
        </div>
      </section>

      {/* Clean Minimalist CTA Section */}
      <section className="py-24 md:py-32 bg-slate-50 border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white border border-slate-200 rounded-[2rem] p-10 md:p-16 shadow-sm flex flex-col lg:flex-row items-center justify-between gap-12">
            
            <div className="flex-1 space-y-6 text-center lg:text-left">
              <h2 className="text-3xl md:text-5xl font-black text-slate-900 tracking-tight leading-tight">
                Still unsure <br className="hidden md:block" />
                what you need?
              </h2>
              
              <p className="text-slate-600 text-lg font-medium max-w-xl mx-auto lg:mx-0">
                Our specialists don't just sell hardware—we architect solutions. 
                Get a setup recommendation tailored precisely to your workflow and budget.
              </p>

              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-6 pt-4">
                <Link href="/contact">
                  <button className="inline-flex items-center gap-2 px-8 py-4 bg-slate-900 text-white font-bold rounded-xl hover:bg-slate-800 transition-colors shadow-sm text-sm">
                    Get Expert Advice 
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </Link>
                
                <div className="flex items-center gap-3">
                  <div className="flex -space-x-3">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="w-10 h-10 rounded-full border-2 border-white bg-slate-100 overflow-hidden">
                        <img src={`/picoffounder${i}.jpg`} alt="Specialist" className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all" />
                      </div>
                    ))}
                  </div>
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Talk to our team
                  </span>
                </div>
              </div>
            </div>

            <div className="lg:w-1/3 w-full">
              <div className="grid grid-cols-2 gap-4">
                {[
                  { icon: Cpu, label: "Processors" },
                  { icon: MousePointer2, label: "Peripherals" },
                  { icon: ShoppingCart, label: "Custom Builds" },
                  { icon: Package, label: "Setup Packs" }
                ].map((item, i) => (
                  <div 
                    key={i}
                    className="bg-slate-50 border border-slate-100 p-6 rounded-2xl flex flex-col items-center justify-center gap-3 hover:bg-slate-100 hover:border-slate-200 transition-colors"
                  >
                    <item.icon className="w-6 h-6 text-slate-700" />
                    <span className="text-[10px] font-bold text-slate-600 uppercase tracking-widest text-center">{item.label}</span>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
