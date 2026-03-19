import { ArrowRight, Code2, Layers, Shield } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";

export function WebsiteDevValuePropBlock() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  const handleStartProject = () => {
    if (!user) {
      // Redirect to login if not authenticated
      setLocation("/login?redirect=/dashboard/customer/new-booking");
    } else {
      // If logged in, go directly to the booking form
      setLocation("/dashboard/customer/new-booking");
    }
  };

  return (
    <section className="py-24 bg-white relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          
          {/* Left Column: Minimalist Content */}
          <div className="space-y-8 order-2 lg:order-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-slate-600">
              <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
              <span className="text-[10px] font-bold uppercase tracking-widest">Web Development</span>
            </div>
            
            <h2 className="text-4xl md:text-5xl font-bold text-slate-900 tracking-tight leading-[1.1]">
              Crafting digital <br />
              <span className="text-slate-400">experiences that matter.</span>
            </h2>
            
            <p className="text-lg text-slate-500 leading-relaxed font-medium max-w-lg">
              We help businesses to automate and be visible online. Creating websites and apps that drive real growth.
            </p>

            <div className="flex flex-col gap-6 pt-4">
              {[
                { icon: Layers, title: "Scalable Architecture", desc: "Built to grow with your needs." },
                { icon: Code2, title: "Modern Stack", desc: "React, Node, and everything in between." },
                { icon: Shield, title: "Secure by Design", desc: "Protection baked into every layer." },
              ].map((item, i) => (
                <div key={i} className="flex gap-4 items-start group">
                  <div className="w-10 h-10 rounded-lg bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-slate-900 group-hover:text-white transition-colors duration-300 shrink-0">
                    <item.icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">{item.title}</h3>
                    <p className="text-sm text-slate-500 mt-1">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-6">
              <button 
                onClick={handleStartProject}
                className="inline-flex items-center gap-2 text-sm font-bold text-slate-900 border-b-2 border-slate-900 pb-1 hover:text-primary hover:border-primary transition-colors cursor-pointer"
              >
                Start a Project <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Right Column: Studio Display */}
          <div className="order-1 lg:order-2 relative group">
            <div className="aspect-[4/5] rounded-[2rem] overflow-hidden bg-slate-100 relative shadow-2xl shadow-slate-200/50 border border-slate-100">
              <img 
                src={`${import.meta.env.BASE_URL}MAN SITTING ASTRAL STUDIO.jpg`} 
                alt="Astral Studio" 
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              
              {/* Minimalist Overlay Card */}
              <div className="absolute bottom-8 left-8 right-8 bg-white/90 backdrop-blur-md p-6 rounded-2xl border border-white/50 shadow-lg">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-slate-900 flex items-center justify-center text-white font-bold text-xs">
                    AS
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900">Astral Studio</p>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Est. 2024</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Decorative Element */}
            <div className="absolute -z-10 top-12 -right-12 w-full h-full rounded-[2rem] border border-slate-200 bg-transparent" />
          </div>

        </div>
      </div>
    </section>
  );
}
