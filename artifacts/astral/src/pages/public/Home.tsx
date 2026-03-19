import { Link } from "wouter";
import { format } from "date-fns";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import HeroSection from "@/components/home/HeroSection";
import HeroScrollDemo from "@/components/home/HeroScrollDemo";
import { WebsiteDevValuePropBlock } from "@/components/home/WebsiteDevValuePropBlock";
import { AnimatedTestimonialsSection } from "@/components/home/AnimatedTestimonialsSection";
import {
  LaptopRepairIllustration,
  SmartphoneRepairIllustration,
  WebAppDevIllustration,
} from "@/components/home/ServiceIllustrations";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion";
import {
  Dialog,
  DialogContent,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useListBlogPosts, useListServices } from "@/lib/api-hooks";
import {
  ArrowRight, Monitor, Smartphone, Globe, ShieldCheck, Wrench, CalendarCheck, MapPin, ExternalLink, Loader2, Zap
} from "lucide-react";

export default function Home() {
  const { data: blogData } = useListBlogPosts();
  const { data: servicesData, isLoading: servicesLoading } = useListServices();

  const posts = blogData?.posts.filter((p) => p.isPublished).slice(0, 3) || [];
  const featuredServices = servicesData?.services.slice(0, 3) || [];

  return (
    <div className="min-h-screen bg-white overflow-x-hidden">
      <Navbar />
      
      {/* 1. HeroSection */}
      <HeroSection />
      
      {/* 2. HeroScrollDemo */}
      <HeroScrollDemo />

      {/* 3. PremiumTechServicesSection */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-50 border border-slate-100 mb-4">
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Live Services</span>
            </div>
            <h2 className="text-3xl md:text-5xl font-black tracking-tight text-slate-900 mb-3 uppercase">
              Reliable Tech Support
            </h2>
            <p className="text-slate-500 font-medium max-w-lg mx-auto">
              Professional repairs and digital solutions. Real-time pricing and availability.
            </p>
          </div>

          {servicesLoading ? (
            <div className="flex justify-center py-20">
               <Loader2 className="w-10 h-10 animate-spin text-primary opacity-20" />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {featuredServices.map((service) => (
                <div
                  key={service.id}
                  className="group flex flex-col rounded-[2.5rem] border border-slate-200 bg-white overflow-hidden hover:shadow-2xl hover:shadow-slate-200/50 hover:-translate-y-1 transition-all duration-500"
                >
                  <div className="flex justify-center pt-10 pb-2">
                    <span className="inline-flex items-center gap-2 px-5 py-2 rounded-full border border-slate-100 bg-white shadow-sm text-[10px] font-black text-slate-700 uppercase tracking-widest">
                      <Zap className="w-3 h-3 text-primary" />
                      {service.category}
                    </span>
                  </div>

                  <div className="mx-6 rounded-[2rem] flex items-center justify-center overflow-hidden aspect-square bg-slate-50 border border-slate-100">
                    {service.imageUrl ? (
                      <img 
                        src={service.imageUrl} 
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" 
                        alt={service.title} 
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                         <Monitor className="w-12 h-12 text-slate-200" />
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col flex-grow px-8 pt-8 pb-10">
                    <h3 className="text-xl font-black text-slate-900 mb-2 tracking-tight leading-tight group-hover:text-primary transition-colors line-clamp-1">
                      {service.title}
                    </h3>
                    <p className="text-sm text-slate-500 font-medium leading-relaxed mb-6 flex-grow line-clamp-2">
                      {service.description}
                    </p>
                    <div className="flex items-center justify-between pt-6 border-t border-slate-50">
                       <div className="flex flex-col">
                          <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Starting at</span>
                          <span className="text-lg font-black text-primary">₱{service.price.toLocaleString()}</span>
                       </div>
                       <Link
                          href={`/dashboard/customer/new-booking?service=${service.id}`}
                          className="px-6 py-3 bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-primary transition-all shadow-lg shadow-slate-100"
                        >
                          Book
                        </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="text-center mt-16">
            <Link href="/services">
              <span className="inline-flex items-center gap-3 px-10 py-5 bg-slate-900 text-white font-black rounded-2xl hover:bg-primary transition-all cursor-pointer text-xs uppercase tracking-[0.2em] shadow-2xl shadow-slate-200">
                View All Services <ArrowRight className="w-5 h-5" />
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* 4. WebsiteDevValuePropBlock */}
      <WebsiteDevValuePropBlock />

      {/* 5. LatestPostsSection */}
      {posts.length > 0 && (
        <section className="py-24 bg-slate-50/50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-16">
              <div>
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-slate-100 mb-4">
                  <span className="text-[10px] font-black uppercase tracking-[0.2em] text-primary">News & Updates</span>
                </div>
                <h2 className="text-3xl md:text-5xl font-black tracking-tight text-slate-900 mb-2 uppercase">
                  Latest Insights
                </h2>
                <p className="text-slate-500 font-medium">Expert technical guides and industry news.</p>
              </div>
              <Link href="/blog" className="flex items-center gap-3 px-8 py-4 bg-white border border-slate-200 rounded-2xl text-[10px] font-black text-slate-900 uppercase tracking-widest hover:bg-slate-50 transition-all shadow-sm">
                Explore All Posts <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {posts.map((post) => (
                <Link key={post.id} href={`/blog/${post.id}`}>
                  <article className="bg-white rounded-[2.5rem] border border-slate-100 overflow-hidden hover:shadow-2xl hover:shadow-slate-200/50 transition-all duration-500 cursor-pointer group h-full flex flex-col">
                    <div className="aspect-[16/10] bg-slate-100 overflow-hidden relative">
                      {post.imageUrl ? (
                        <img
                          src={post.imageUrl}
                          alt={post.title}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-slate-100 to-slate-200" />
                      )}
                      <div className="absolute top-4 left-4">
                         <span className="px-4 py-1.5 bg-white/90 backdrop-blur-md rounded-xl text-[9px] font-black uppercase tracking-widest text-primary shadow-sm border border-white/50">
                           {post.category || "General"}
                         </span>
                      </div>
                    </div>
                    <div className="p-8 flex flex-col flex-grow">
                      <h3 className="text-xl font-black text-slate-900 mb-4 line-clamp-2 group-hover:text-primary transition-colors flex-grow leading-tight tracking-tight">
                        {post.title}
                      </h3>
                      <div className="flex items-center justify-between pt-6 border-t border-slate-50">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                          {format(new Date(post.createdAt), "MMM d, yyyy")}
                        </span>
                        <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-all">
                           <ArrowRight className="w-4 h-4" />
                        </div>
                      </div>
                    </div>
                  </article>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 6. AnimatedTestimonialsSection */}
      <AnimatedTestimonialsSection />

      {/* ── FAQs ── */}
      <section className="py-24 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-black tracking-tight text-slate-900 mb-4 uppercase">
              Frequently Asked Questions
            </h2>
            <p className="text-slate-500 font-medium max-w-md mx-auto">
              Quick answers to common questions about our services and process.
            </p>
          </div>

          <Accordion type="single" collapsible className="space-y-4">
            {[
              {
                q: "How do I book a repair service?",
                a: "Create an account or sign in, browse our services, pick the one you need, choose a date and time, and confirm your booking. A technician will be assigned to you shortly.",
              },
              {
                q: "What devices do you repair?",
                a: "We service laptops, desktops, smartphones, and tablets — all major brands including Apple, Samsung, Lenovo, HP, Dell, ASUS, and more.",
              },
              {
                q: "How long does a typical repair take?",
                a: "Most standard repairs (screen replacement, battery swap, OS reinstall) are completed within 1–3 hours. Complex hardware issues may take 1–2 business days.",
              },
              {
                q: "Do you offer on-site repairs?",
                a: "Yes. For select services, our technicians can come to your location. You can choose between on-site and drop-off during the booking process.",
              },
              {
                q: "What payment methods do you accept?",
                a: "We accept GCash, bank transfers, credit/debit cards, and cash on delivery. Payment proof can be uploaded directly through the platform.",
              },
              {
                q: "Is there a warranty on repairs?",
                a: "All repairs come with a 30-day service warranty. If the same issue reoccurs within the warranty period, we'll fix it at no additional cost.",
              },
              {
                q: "Can you build a custom website or app for my business?",
                a: "Absolutely. We design and develop responsive websites, e-commerce stores, and cross-platform mobile applications. Reach out through our booking system or contact page to discuss your project.",
              },
            ].map((faq, i) => (
              <AccordionItem
                key={i}
                value={`faq-${i}`}
                className="bg-slate-50 rounded-[2rem] border border-slate-100 px-8 data-[state=open]:bg-white data-[state=open]:shadow-xl data-[state=open]:shadow-slate-200/40 transition-all duration-500"
              >
                <AccordionTrigger className="text-base font-black text-slate-900 hover:no-underline py-6 gap-4 text-left tracking-tight">
                  {faq.q}
                </AccordionTrigger>
                <AccordionContent className="text-sm text-slate-500 font-medium leading-relaxed pb-8">
                  {faq.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      {/* ── Enhanced CTA Section ── */}
      <section className="py-24 relative overflow-hidden">
        {/* Background Accents */}
        <div className="absolute inset-0 bg-slate-900 -z-20" />
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-[120px] -z-10 animate-pulse" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-orange-500/10 rounded-full blur-[120px] -z-10" />

        <div className="max-w-6xl mx-auto px-4">
          <div className="flex flex-col items-center gap-12">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 backdrop-blur-md">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-ping" />
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white/70">Technicians Online Now</span>
            </div>

            <div className="w-full relative rounded-[3rem] overflow-hidden border border-white/10 shadow-2xl group/loc-hub bg-slate-800">
              {/* Main Picture - FULL VIEW, NO DIM, EXPANDABLE */}
              <Dialog>
                <DialogTrigger asChild>
                  <img 
                    src="/GINGOOG CITY.jpg" 
                    alt="Gingoog City" 
                    className="w-full h-auto block group-hover/loc-hub:scale-105 transition-transform duration-1000 cursor-zoom-in"
                  />
                </DialogTrigger>
                <DialogContent className="max-w-[95vw] w-full max-h-[95vh] h-full p-0 overflow-hidden border-none bg-transparent shadow-none flex items-center justify-center">
                  <img 
                    src="/GINGOOG CITY.jpg" 
                    alt="Gingoog City Full View" 
                    className="max-w-full max-h-full object-contain rounded-2xl" 
                  />
                </DialogContent>
              </Dialog>
              
              {/* Content Overlay - Locked Top & Bottom - Responsive Sidebar */}
              <div className="absolute top-0 left-0 z-20 h-full w-[85%] max-w-[280px] sm:max-w-[320px] md:w-1/3 lg:w-1/4">
                <div className="bg-white/95 md:bg-white/90 backdrop-blur-2xl border-r h-full border-white/20 p-5 sm:p-8 lg:p-10 shadow-2xl space-y-6 sm:space-y-8 lg:space-y-10 flex flex-col justify-center overflow-y-auto scrollbar-hide">
                  <div className="space-y-3 lg:space-y-5">
                    <h2 className="text-xl sm:text-2xl lg:text-3xl font-black text-slate-900 tracking-tight leading-[0.9] uppercase">
                      Expert Help <br />
                      <span className="text-primary italic">Without the Wait</span>
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-600 font-bold leading-relaxed">
                      Skip the market hassle. Professional repairs delivered to your door in Gingoog City.
                    </p>
                  </div>

                  <div className="flex flex-col gap-6 lg:gap-8">
                    {/* Service Areas */}
                    <div className="flex flex-col gap-1.5 lg:gap-2">
                      <div className="flex items-center gap-2.5 lg:gap-3">
                        <div className="flex items-center justify-center w-7 h-7 lg:w-9 lg:h-9 rounded-full bg-blue-100 text-blue-600 shrink-0 shadow-sm">
                          <MapPin className="w-3.5 h-3.5 lg:w-4.5 lg:h-4.5" />
                        </div>
                        <h4 className="text-[11px] lg:text-xs font-bold text-slate-900 uppercase tracking-wider">Service Areas</h4>
                      </div>
                      <p className="text-[10px] lg:text-[11px] text-slate-600 leading-relaxed font-medium pl-9 lg:pl-12">
                        Lunao, Gingoog City & provinces.
                      </p>
                    </div>

                    {/* 30-Day Warranty */}
                    <div className="flex flex-col gap-1.5 lg:gap-2">
                      <div className="flex items-center gap-2.5 lg:gap-3">
                        <div className="flex items-center justify-center w-7 h-7 lg:w-9 lg:h-9 rounded-full bg-emerald-100 text-emerald-600 shrink-0 shadow-sm">
                          <ShieldCheck className="w-3.5 h-3.5 lg:w-4.5 lg:h-4.5" />
                        </div>
                        <h4 className="text-[11px] lg:text-xs font-bold text-slate-900 uppercase tracking-wider">30-Day Warranty</h4>
                      </div>
                      <p className="text-[10px] lg:text-[11px] text-slate-600 leading-relaxed font-medium pl-9 lg:pl-12">
                        Free fixes if issues return.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Map Overlay - Top Right - With Gaps from Edges */}
              <div className="absolute top-4 right-4 sm:top-6 sm:right-6 lg:top-8 lg:right-8 w-20 h-20 sm:w-32 sm:h-32 md:w-64 md:h-64 rounded-2xl sm:rounded-3xl overflow-hidden border border-white/20 shadow-2xl z-20 group/map-preview hover:scale-105 transition-all duration-300">
                <iframe 
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d63084.74391666667!2d125.0666667!3d8.8166667!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x32ff67303f8f15e7%3A0x6a0c0b3c6e0e0e0!2sGingoog%2C%20Misamis%20Oriental!5e0!3m2!1sen!2sph!4v1647512345678!5m2!1sen!2sph"
                  width="100%" 
                  height="100%" 
                  style={{ border: 0 }} 
                  allowFullScreen={true} 
                  loading="lazy" 
                  referrerPolicy="no-referrer-when-downgrade"
                  className="grayscale contrast-125 opacity-90 hover:opacity-100 hover:grayscale-0 transition-all duration-700 pointer-events-none"
                />
                <a 
                  href="https://www.google.com/maps/place/Gingoog,+Misamis+Oriental/@8.8166667,125.0666667,13z" 
                  target="_blank" 
                  rel="noreferrer"
                  className="absolute inset-0 z-30 flex items-center justify-center bg-white/0 hover:bg-white/10 transition-all duration-300 group/map-link"
                  title="Open in Google Maps"
                >
                  <div className="flex items-center gap-1.5 px-2.5 py-1.5 sm:px-3 sm:py-2 bg-primary/90 text-white rounded-lg opacity-0 group-hover/map-preview:opacity-100 transform translate-y-2 group-hover/map-preview:translate-y-0 transition-all duration-300 shadow-xl backdrop-blur-md">
                    <ExternalLink className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                    <span className="text-[8px] sm:text-[10px] font-black uppercase tracking-widest hidden sm:inline">Open</span>
                  </div>
                </a>
              </div>

              {/* Bottom Center Buttons Overlay - Positioned more towards the bottom edge */}
              <div className="absolute bottom-0 left-0 right-0 z-30 flex flex-wrap gap-4 justify-center w-full p-8 bg-gradient-to-t from-slate-900/60 to-transparent">
                <Link href="/register">
                  <span className="group relative inline-flex items-center gap-3 px-8 py-4 bg-primary text-white font-black rounded-2xl hover:bg-primary/90 transition-all cursor-pointer shadow-2xl shadow-primary/40 active:scale-95 text-[10px] uppercase tracking-[0.2em]">
                    Book Your Tech <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </span>
                </Link>
                <Link href="/blog">
                  <span className="inline-flex items-center gap-3 px-8 py-4 bg-white/10 text-white font-black rounded-2xl hover:bg-white/20 transition-all cursor-pointer border border-white/20 backdrop-blur-xl active:scale-95 text-[10px] uppercase tracking-[0.2em]">
                    See Our Projects
                  </span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
