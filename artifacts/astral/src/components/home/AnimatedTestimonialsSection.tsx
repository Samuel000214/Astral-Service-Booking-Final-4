import { motion } from "framer-motion";
import { Star } from "lucide-react";
import { useListTestimonials } from "@/lib/api-hooks";

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0].toUpperCase())
    .join("");
}

// Fallback shown while loading or if DB has no testimonials
const FALLBACK_TESTIMONIALS = [
  { name: "Maria Santos", role: "Business Owner | Gingoog City", content: "Astral made it so easy to find a reliable technician for my office network setup in Lunao. Outstanding service!", rating: 5, avatarUrl: null },
  { name: "Jomer Alfeche", role: "Freelancer | Cagayan de Oro", content: "Grabe ka paspas ang service! My laptop was overheating, and they fixed it within the day. Sulit kaayo!", rating: 5, avatarUrl: null },
  { name: "Elena Cruz", role: "Teacher | Medina", content: "Fast, transparent, and professional. The only place I trust for my MacBook repairs. Highly recommended!", rating: 5, avatarUrl: null },
  { name: "Ramil Torres", role: "Gamer | Gingoog City", content: "Solid kaayo ang PC build na ilang gi-recommend. Smooth na kaayo akong duwa. Salamat Astral!", rating: 5, avatarUrl: null },
  { name: "Sarah Lim", role: "Student | Butuan City", content: "The smartphone restoration service is top-tier. My phone looks and works like new again. Thank you Astral!", rating: 5, avatarUrl: null },
  { name: "Ricardo Reyes", role: "Store Manager | Balingoan", content: "Grateful for the on-site support. They fixed our POS system issues in no time. Reliable local experts.", rating: 5, avatarUrl: null },
];

export function AnimatedTestimonialsSection() {
  const { data } = useListTestimonials();

  const activeTestimonials = (data?.testimonials || []).filter((t) => t.isActive);
  const testimonials = activeTestimonials.length >= 2 ? activeTestimonials : FALLBACK_TESTIMONIALS;

  // Duplicate for seamless infinite scroll; need at least 2 copies
  const displayList = [...testimonials, ...testimonials];

  return (
    <section className="py-24 bg-white overflow-hidden border-y border-slate-50">
      <div className="max-w-7xl mx-auto px-4 mb-16 text-center">
        <h2 className="text-3xl md:text-4xl font-black tracking-tight text-slate-900 mb-4 uppercase">Trusted by Local Residents</h2>
        <p className="text-slate-500 font-medium max-w-xl mx-auto">Real feedback from our first clients in Gingoog City and beyond.</p>
      </div>

      <div className="relative flex overflow-x-hidden">
        <motion.div 
          animate={{ x: ["0%", "-50%"] }}
          transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
          className="flex gap-6 pr-6 whitespace-nowrap py-10"
        >
          {displayList.map((t, i) => (
            <div 
              key={i} 
              className="w-[350px] bg-slate-50 rounded-[2.5rem] p-8 border border-slate-100 flex flex-col gap-6 shadow-sm hover:shadow-xl hover:shadow-slate-200/50 transition-all group"
            >
              <div className="flex gap-1 text-primary">
                {[...Array(t.rating ?? 5)].map((_, j) => (
                  <Star key={j} className="w-4 h-4 fill-primary" />
                ))}
              </div>
              
              <p className="text-slate-600 font-medium text-sm leading-relaxed whitespace-normal italic">
                "{t.content}"
              </p>

              <div className="flex items-center gap-4 mt-auto">
                {t.avatarUrl ? (
                  <img
                    src={t.avatarUrl}
                    alt={t.name}
                    className="w-12 h-12 rounded-2xl object-cover shadow-inner"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-2xl bg-slate-900 text-white flex items-center justify-center font-black text-lg shadow-inner group-hover:bg-primary transition-colors">
                    {getInitials(t.name)}
                  </div>
                )}
                <div className="flex flex-col">
                  <span className="font-black text-slate-900 text-sm tracking-tight">{t.name}</span>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{t.role}</span>
                </div>
              </div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
