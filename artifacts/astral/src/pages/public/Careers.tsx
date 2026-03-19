import { motion } from "framer-motion";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Globe, Briefcase, TrendingUp, Heart } from "lucide-react";
import { toast } from "sonner";

export default function Careers() {
  const fadeIn = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" as const } }
  };

  const handleApply = () => {
    toast.info("Applications open soon!");
  };

  return (
    <div className="min-h-screen bg-white font-sans overflow-x-hidden">
      <Navbar />

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 md:pt-40 md:pb-28 overflow-hidden bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl font-black tracking-tight text-foreground mb-6"
          >
            Join Our Team
          </motion.h1>
          <p className="text-lg text-muted-foreground leading-relaxed max-w-2xl mx-auto">
            Build the future of tech service with us. We're looking for passionate individuals to join our growing team.
          </p>
        </div>
      </section>

      {/* Why ASTRAL Section */}
      <section className="py-20 md:py-28 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-black tracking-tight mb-4">Why ASTRAL?</h2>
            <p className="text-muted-foreground">We value our people and provide the environment they need to thrive.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { title: "Remote Work", desc: "Flexible work arrangements for a healthy work-life balance.", icon: Globe },
              { title: "Competitive Pay", desc: "Above-market compensation packages for top talent.", icon: Briefcase },
              { title: "Growth", desc: "Opportunities for professional development and career advancement.", icon: TrendingUp },
              { title: "Benefits", desc: "Comprehensive health coverage and wellness programs.", icon: Heart },
            ].map((perk, i) => (
              <motion.div
                key={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeIn}
                className="bg-white border border-border rounded-2xl p-8 shadow-sm"
              >
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary mb-6">
                  <perk.icon className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold mb-3">{perk.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{perk.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Open Positions */}
      <section className="py-20 md:py-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-black tracking-tight mb-4">Open Positions</h2>
            <p className="text-muted-foreground">Current opportunities to join our team.</p>
          </div>
          <div className="space-y-6 max-w-4xl mx-auto">
            {[
              { 
                title: "Field Technician", 
                type: "Full-time", 
                location: "Makati", 
                desc: "Expert in computer hardware repair and network troubleshooting. Must have relevant certifications and experience." 
              },
              { 
                title: "Customer Support Specialist", 
                type: "Full-time", 
                location: "Remote / Makati", 
                desc: "The first point of contact for our users. Helping them resolve issues and navigate our platform with excellence." 
              },
              { 
                title: "Sales Associate", 
                type: "Full-time", 
                location: "Makati", 
                desc: "Driving growth by connecting businesses with our IT solutions and managing partner relations." 
              },
            ].map((job, i) => (
              <motion.div
                key={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeIn}
                className="bg-white border border-border rounded-2xl p-8 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-6"
              >
                <div className="flex-grow">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-xl font-bold">{job.title}</h3>
                    <span className="px-3 py-1 bg-primary/10 text-primary text-[10px] font-bold rounded-full uppercase tracking-wider">{job.type}</span>
                  </div>
                  <p className="text-sm font-medium text-muted-foreground mb-4">{job.location}</p>
                  <p className="text-muted-foreground text-sm max-w-2xl">{job.desc}</p>
                </div>
                <button 
                  onClick={handleApply}
                  className="bg-primary text-primary-foreground px-8 py-3 rounded-full font-bold hover:bg-primary/90 shadow-md shadow-primary/20 hover:-translate-y-0.5 transition-all shrink-0"
                >
                  Apply Now
                </button>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
