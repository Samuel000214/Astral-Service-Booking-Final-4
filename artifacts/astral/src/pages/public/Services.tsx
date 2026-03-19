import { useState, useMemo } from "react";
import { Link } from "wouter";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { useListServices } from "@/lib/api-hooks";
import { ArrowRight, Search, Loader2 } from "lucide-react";

export default function Services() {
  const { data, isLoading } = useListServices();
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");

  const services = data?.services || [];

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(services.map((s) => s.category)))],
    [services]
  );

  const filtered = useMemo(() => {
    let list = services;
    if (category !== "All") list = list.filter((s) => s.category === category);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (s) =>
          s.title.toLowerCase().includes(q) ||
          s.description.toLowerCase().includes(q)
      );
    }
    return list;
  }, [services, category, search]);

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      {/* Header */}
      <section className="pt-32 pb-16 md:pt-40 md:pb-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-5xl font-black tracking-tight text-slate-900 mb-4">
            Our Services
          </h1>
          <p className="text-lg text-muted-foreground max-w-xl mx-auto mb-8">
            {services.length} expert tech services. Fair pricing based on model. Book instantly.
          </p>
          <div className="relative max-w-md mx-auto">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search services..."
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
                {c}
                {c !== "All" && (
                  <span className="ml-1.5 text-xs opacity-70">
                    ({services.filter((s) => s.category === c).length})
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
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((s) => (
                <div
                  key={s.id}
                  className="bg-white border border-border rounded-2xl overflow-hidden hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 flex flex-col group"
                >
                  <div className="aspect-[16/10] bg-muted relative overflow-hidden">
                    {s.imageUrl ? (
                      <img 
                        src={s.imageUrl} 
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" 
                        alt={s.title} 
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-muted-foreground/30">
                        <Search className="w-10 h-10 opacity-20" />
                      </div>
                    )}
                    <div className="absolute top-4 left-4">
                      <span className="px-3 py-1 bg-white/90 backdrop-blur-sm border border-border rounded-full text-[10px] font-black uppercase tracking-widest text-primary shadow-sm">
                        {s.category}
                      </span>
                    </div>
                  </div>
                  <div className="p-6 flex flex-col flex-grow">
                    <h3 className="text-lg font-bold text-slate-900 mb-2">{s.title}</h3>
                    <p className="text-sm text-muted-foreground mb-6 line-clamp-2 flex-grow">
                      {s.description}
                    </p>
                    <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                      <div>
                        <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold block">
                          {s.priceType === "starting_at" ? "Starting at" : "Est. Price"}
                        </span>
                        <span className="text-xl font-black text-primary">
                          ₱{s.price.toLocaleString()}
                        </span>
                      </div>
                      <Link
                        href={`/dashboard/customer/new-booking?service=${s.id}`}
                        className="px-5 py-2 bg-slate-900 text-white text-xs font-black uppercase tracking-widest rounded-full hover:bg-primary transition-all shadow-md shadow-slate-200"
                      >
                        Book
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="mt-12 text-center">
            <p className="text-sm text-muted-foreground italic">
              * Final price depends on device model, parts required, and complexity of the repair.
            </p>
          </div>

          {/* Empty */}
          {!isLoading && filtered.length === 0 && (
            <div className="text-center py-20">
              <Search className="w-12 h-12 text-slate-200 mx-auto mb-3" />
              <h3 className="text-lg font-bold text-slate-900">No services found</h3>
              <p className="text-sm text-muted-foreground">Try a different search or category.</p>
            </div>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-slate-50 border-t border-slate-100">
        <div className="max-w-2xl mx-auto px-4 text-center">
          <h2 className="text-2xl font-black text-slate-900 mb-3">
            Need something custom?
          </h2>
          <p className="text-muted-foreground mb-6">
            Can't find the right service? Book a consultation and we'll create a tailored solution.
          </p>
          <Link href="/contact">
            <span className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-white font-bold rounded-full hover:bg-primary/90 transition-colors cursor-pointer">
              Contact Us <ArrowRight className="w-4 h-4" />
            </span>
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}
