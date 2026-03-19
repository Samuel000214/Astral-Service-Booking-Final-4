import { motion, AnimatePresence } from "framer-motion";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Users, Lightbulb, Zap, Smile, ShieldCheck, Award, Briefcase, ChevronRight, ChevronLeft } from "lucide-react";
import { useState } from "react";

const FOUNDER_IMAGES = [
  "/picoffounder1.jpg",
  "/picoffounder2.jpg",
  "/picoffounder3.jpg",
  "/picoffounder4.jpg",
];

export default function About() {
  const [currentIndex, setCurrentIndex] = useState(0);

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % FOUNDER_IMAGES.length);
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + FOUNDER_IMAGES.length) % FOUNDER_IMAGES.length);
  };

  const fadeIn = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" as const } }
  };

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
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
            We Are ASTRAL
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-lg text-muted-foreground leading-relaxed max-w-3xl mx-auto"
          >
            We are here to make technology easy for everyone in Gingoog City. 
            Whether you need a professional repair or quality tech products, 
            we bring expert help directly to you so you don't have to worry about your devices.
          </motion.p>
        </div>
      </section>

      {/* Stats Row */}
      <section className="py-16 bg-white border-y border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-8">
            {[
              { label: "Service Requests", value: "25+", icon: Smile },
              { label: "Community Techs", value: "3", icon: Users },
              { label: "Customer Satisfaction", value: "100%", icon: ShieldCheck },
              { label: "Est. 2023", value: "Active", icon: Award },
            ].map((stat, i) => (
              <motion.div 
                key={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeIn}
                className="group flex flex-col items-center p-4"
              >
                <div className="flex items-center gap-3 mb-2">
                  <stat.icon className="w-5 h-5 text-slate-400 group-hover:text-primary transition-colors" />
                  <div className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight">{stat.value}</div>
                </div>
                <div className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Our Story */}
      <section className="py-20 md:py-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeIn}
            >
              <h2 className="text-4xl font-black tracking-tight mb-6">Our Story</h2>
              <p className="text-muted-foreground leading-relaxed mb-4 text-justify indent-12">
                I am Samuel Campion, the founder of ASTRAL. My journey began in 2023 during my Grade 11 high school days. 
                It all started with a "Practical Research" project that challenged me to think deeply. 
                I decided to dive into research and coding to create something meaningful. 
                I named it ASTRAL because it represents reaching beyond our planet—turning the impossible into the possible.
              </p>
              <p className="text-muted-foreground leading-relaxed mb-4 text-justify indent-12">
                ASTRAL was born from a desire to support people who struggle with technology and to provide opportunities 
                for talented technicians who may not have the budget to open a physical shop. 
                I realized that many devices, like desktop PCs, are hard to carry to a market or store. 
                I thought: "What if expert help could come directly to the customer's door?"
              </p>
              <p className="text-muted-foreground leading-relaxed text-justify indent-12">
                From that day on, I dedicated myself to building a fully functional platform that connects 
                customers with the tech support they need, right at their doorstep. 
                Today, ASTRAL stands as a bridge between technical expertise and everyday convenience.
              </p>
            </motion.div>
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeIn}
              className="relative w-full aspect-square md:aspect-[4/5] flex items-center justify-center group"
            >
              <div className="relative w-full h-full flex items-center justify-center">
                <AnimatePresence mode="popLayout">
                  {FOUNDER_IMAGES.map((img, idx) => {
                    const isCurrent = idx === currentIndex;
                    const offset = (idx - currentIndex + FOUNDER_IMAGES.length) % FOUNDER_IMAGES.length;
                    
                    // Only show current and next 2 for performance and clean stack
                    if (offset > 2) return null;

                    return (
                      <motion.div
                        key={img}
                        initial={{ scale: 0.8, opacity: 0, x: 50, rotate: 10 }}
                        animate={{ 
                          scale: 1 - offset * 0.05,
                          opacity: 1 - offset * 0.2,
                          x: offset * 20,
                          y: offset * -10,
                          rotate: offset * 2,
                          zIndex: FOUNDER_IMAGES.length - offset,
                        }}
                        exit={{ scale: 0.8, opacity: 0, x: -100, rotate: -20 }}
                        transition={{ type: "spring", stiffness: 300, damping: 30 }}
                        className="absolute inset-0 w-full h-full rounded-3xl overflow-hidden shadow-2xl border-4 border-white"
                      >
                        <img 
                          src={img} 
                          alt={`Founder Photo ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                        {/* Glass Overlay for depth */}
                        {offset > 0 && (
                          <div className="absolute inset-0 bg-white/20 backdrop-blur-[1px]" />
                        )}
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>

              {/* Navigation Controls */}
              <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-4 z-50">
                <button 
                  onClick={handlePrev}
                  className="w-12 h-12 rounded-full bg-white shadow-lg border border-slate-100 flex items-center justify-center text-slate-600 hover:text-primary hover:scale-110 transition-all active:scale-95"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <div className="px-4 py-2 rounded-full bg-white/80 backdrop-blur-md shadow-sm border border-slate-100 text-xs font-black tracking-widest text-slate-400 uppercase">
                  {currentIndex + 1} / {FOUNDER_IMAGES.length}
                </div>
                <button 
                  onClick={handleNext}
                  className="w-12 h-12 rounded-full bg-white shadow-lg border border-slate-100 flex items-center justify-center text-slate-600 hover:text-primary hover:scale-110 transition-all active:scale-95"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              </div>

              {/* Decorative Accent */}
              <div className="absolute -top-6 -right-6 w-32 h-32 bg-primary/10 rounded-full blur-3xl -z-10 animate-pulse" />
              <div className="absolute -bottom-6 -left-6 w-32 h-32 bg-slate-200/50 rounded-full blur-3xl -z-10" />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-20 md:py-28 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.h2 
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeIn}
            className="text-4xl font-black tracking-tight mb-16"
          >
            The Founder
          </motion.h2>
          <div className="flex justify-center">
            {[
              { name: "Samuel Campion", role: "Founder & CEO", image: "/Technician.png" },
            ].map((member, i) => (
              <motion.div
                key={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeIn}
                className="bg-white border border-border rounded-3xl p-10 shadow-sm max-w-sm w-full group hover:shadow-xl hover:shadow-primary/5 transition-all duration-500"
              >
                <div className="w-48 h-48 rounded-2xl overflow-hidden mx-auto mb-8 border border-slate-100 shadow-inner group-hover:scale-105 transition-transform duration-700">
                  <img 
                    src={member.image} 
                    alt={member.name} 
                    className="w-full h-full object-cover"
                  />
                </div>
                <h3 className="text-2xl font-bold text-slate-900 mb-2">{member.name}</h3>
                <p className="text-primary font-bold text-sm uppercase tracking-[0.2em]">{member.role}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Values Section - Editorial Professional Style with Gingoog City Backdrop */}
      <section className="relative py-24 md:py-32 overflow-hidden">
        {/* Background Image with Cloudy/Misty Effects */}
        <div className="absolute inset-0 z-0">
          <img 
            src="/GINGOOG CITY.jpg" 
            alt="Gingoog City Backdrop" 
            className="w-full h-full object-cover opacity-40 scale-110"
          />
          {/* Professional Cloudy/Misty Overlays */}
          <div className="absolute inset-0 bg-white/60 backdrop-blur-[3px]" />
          <div className="absolute inset-0 bg-gradient-to-b from-white via-transparent to-white" />
          <div className="absolute inset-0 bg-gradient-to-r from-white via-white/40 to-transparent" />
          
          {/* Animated "Cloud" Accents */}
          <div className="absolute top-1/4 -left-24 w-96 h-96 bg-slate-200/50 rounded-full blur-[120px] animate-pulse" />
          <div className="absolute bottom-1/4 -right-24 w-96 h-96 bg-primary/5 rounded-full blur-[120px]" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row gap-16 lg:gap-24 items-start">
            <div className="lg:w-1/3 sticky top-32">
              <div className="bg-white/40 backdrop-blur-md border border-white/40 p-8 rounded-[2.5rem] shadow-xl shadow-slate-200/20">
                <h2 className="text-5xl font-black tracking-tighter text-slate-900 mb-6 uppercase">Our <br/>Core <br/><span className="text-primary italic">Values</span></h2>
                <p className="text-slate-600 text-lg font-medium leading-relaxed">
                  The principles that guide every decision I make and every service I deliver to the community.
                </p>
              </div>
            </div>
            
            <div className="lg:w-2/3 space-y-16 md:space-y-24">
              {[
                { 
                  title: "Innovation", 
                  desc: "I constantly research and experiment with new technologies to bring the latest technical solutions to Gingoog City. Reaching beyond the 'impossible' is at the heart of everything I build.", 
                  icon: Lightbulb,
                  number: "01"
                },
                { 
                  title: "Reliability", 
                  desc: "Trust is earned through consistency. Whether it's a simple repair or a complex build, I ensure that the work is solid, professional, and built to last.", 
                  icon: ShieldCheck,
                  number: "02"
                },
                { 
                  title: "Community First", 
                  desc: "ASTRAL exists to serve. My focus is on helping my neighbors understand their tech and providing a platform for local technicians to thrive without the burden of overhead costs.", 
                  icon: Users,
                  number: "03"
                },
              ].map((value, i) => (
                <motion.div 
                  key={i} 
                  initial={{ opacity: 0, x: 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1, duration: 0.8 }}
                  className="group relative"
                >
                  <div className="bg-white/60 backdrop-blur-xl border border-white/40 p-10 md:p-12 rounded-[3rem] shadow-2xl shadow-slate-900/5 transition-all duration-500 hover:bg-white/80 hover:shadow-primary/5">
                    <div className="flex flex-col md:flex-row gap-8 items-start relative">
                      <div className="text-7xl font-black text-slate-300 group-hover:text-primary transition-colors duration-500 select-none leading-none">
                        {value.number}
                      </div>
                      <div className="flex-1 space-y-6">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-2xl bg-white shadow-sm border border-slate-100 flex items-center justify-center text-slate-400 group-hover:text-primary group-hover:border-primary/30 transition-all duration-500">
                            <value.icon className="w-6 h-6" />
                          </div>
                          <h3 className="text-3xl font-bold text-slate-900 uppercase tracking-tight">{value.title}</h3>
                        </div>
                        <p className="text-slate-700 text-xl leading-relaxed text-justify indent-10 font-medium">
                          {value.desc}
                        </p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
