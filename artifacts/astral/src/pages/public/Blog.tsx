import { useState, useMemo } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { useListBlogPosts } from "@/lib/api-hooks";
import { Search, Loader2, ArrowRight, BookOpen, Clock } from "lucide-react";

export default function Blog() {
  const { data, isLoading } = useListBlogPosts();
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");

  const posts = data?.posts?.filter(p => p.isPublished) || [];

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(posts.map((p) => p.category).filter((c): c is string => !!c)))],
    [posts]
  );

  const filtered = useMemo(() => {
    let list = posts;
    if (category !== "All") list = list.filter((p) => p.category === category);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.excerpt?.toLowerCase().includes(q)
      );
    }
    return list;
  }, [posts, category, search]);

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      {/* Hero Section - Refactoring UI: Generous white space and hierarchy */}
      <section className="relative pt-32 pb-20 md:pt-48 md:pb-32 bg-white overflow-hidden border-b border-slate-50">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full opacity-[0.03] pointer-events-none">
          <div className="w-full h-full bg-[radial-gradient(#000_1px,transparent_1px)] [background-size:40px_40px]"></div>
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            <div className="flex items-center justify-center gap-4 mb-8">
              <div className="w-12 h-px bg-slate-200" />
              <span className="text-sm font-bold text-slate-500 uppercase tracking-widest">Our Journal</span>
              <div className="w-12 h-px bg-slate-200" />
            </div>
            <h1 className="text-5xl md:text-7xl font-black tracking-tighter text-slate-900 mb-8 leading-[0.9]">
              Astral <span className="text-slate-300 italic">Insights.</span>
            </h1>
            <p className="text-xl text-slate-500 max-w-2xl mx-auto mb-12 font-medium leading-relaxed">
              Deep dives into technology, repair guides, and the future of digital experiences crafted by our experts.
            </p>
            
            <div className="relative max-w-xl mx-auto">
              <div className="absolute inset-y-0 left-6 flex items-center pointer-events-none">
                <Search className="w-5 h-5 text-slate-400" />
              </div>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search articles, guides, tutorials..."
                className="w-full pl-14 pr-6 py-5 rounded-[2rem] bg-slate-50 border border-slate-100 focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/5 outline-none transition-all text-base font-medium shadow-sm"
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Content Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Categories - Professional Minimalist tabs */}
          <div className="flex flex-wrap gap-2 mb-16 justify-center">
            {categories.map((c) => (
              <button
                key={c}
                onClick={() => setCategory(c)}
                className={`px-8 py-3 rounded-full text-xs font-black uppercase tracking-widest transition-all duration-300 ${
                  category === c
                    ? "bg-slate-900 text-white shadow-xl shadow-slate-200 scale-105"
                    : "bg-slate-50 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          {/* Loading state */}
          {isLoading && (
            <div className="flex flex-col items-center justify-center py-32 gap-4">
              <Loader2 className="w-10 h-10 animate-spin text-primary" />
              <p className="text-xs font-black uppercase tracking-widest text-slate-400">Fetching insights...</p>
            </div>
          )}

          {/* Article Grid - Clean Modern Cards */}
          {!isLoading && filtered.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-16">
              {filtered.map((p, i) => (
                <motion.div
                  key={p.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                >
                  <Link href={`/blog/${p.id}`}>
                    <article className="group cursor-pointer flex flex-col h-full">
                      {/* Image Container with Custom Aspect Ratio */}
                      <div className="aspect-[4/3] rounded-[2.5rem] overflow-hidden bg-slate-100 relative mb-8 shadow-2xl shadow-slate-100/50 group-hover:shadow-primary/20 transition-all duration-500">
                        {p.imageUrl ? (
                          <img
                            src={p.imageUrl}
                            alt={p.title}
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                          />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
                             <BookOpen className="w-16 h-16 text-slate-200" />
                          </div>
                        )}
                        <div className="absolute top-6 left-6">
                           <span className="px-4 py-1.5 bg-white/90 backdrop-blur-md rounded-full text-[10px] font-black uppercase tracking-widest text-primary shadow-sm">
                             {p.category}
                           </span>
                        </div>
                      </div>

                      {/* Card Content - Hierarchy improvement */}
                      <div className="flex flex-col flex-grow px-2">
                        <div className="flex items-center gap-4 mb-4 text-[10px] font-black uppercase tracking-widest text-slate-400">
                          <span>{new Date(p.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span>
                          <span className="w-1 h-1 rounded-full bg-slate-200" />
                          <div className="flex items-center gap-1">
                             <Clock className="w-3 h-3" />
                             <span>5 min read</span>
                          </div>
                        </div>

                        <h3 className="text-2xl font-black text-slate-900 mb-4 group-hover:text-primary transition-colors leading-tight tracking-tight line-clamp-2">
                          {p.title}
                        </h3>
                        
                        <p className="text-slate-500 text-sm font-medium leading-relaxed line-clamp-3 mb-8 flex-grow">
                          {p.excerpt}
                        </p>

                        <div className="inline-flex items-center gap-3 text-xs font-black uppercase tracking-widest text-slate-900 group-hover:gap-5 transition-all duration-300">
                          Read Full Article <ArrowRight className="w-4 h-4 text-primary" />
                        </div>
                      </div>
                    </article>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}

          {/* Empty state improvement */}
          {!isLoading && filtered.length === 0 && (
            <div className="text-center py-32 border-2 border-dashed border-slate-100 rounded-[3rem]">
              <div className="w-20 h-20 bg-slate-50 rounded-3xl flex items-center justify-center mx-auto mb-6">
                 <BookOpen className="w-10 h-10 text-slate-200" />
              </div>
              <h3 className="text-xl font-black text-slate-900 mb-2 uppercase tracking-tight">No articles found</h3>
              <p className="text-slate-400 font-medium">Try adjusting your search or switching categories.</p>
              <button 
                onClick={() => {setCategory("All"); setSearch("");}}
                className="mt-8 text-sm font-black uppercase tracking-widest text-primary hover:underline"
              >
                View all articles
              </button>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}

