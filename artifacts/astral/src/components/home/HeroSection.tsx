import { Link } from "wouter";
import { motion } from "framer-motion";
import { FiArrowRight } from "react-icons/fi";

interface HeroSectionProps {
  onGetStarted?: (e: React.MouseEvent) => void;
}

export default function HeroSection({ onGetStarted }: HeroSectionProps) {
  return (
    <section
      className="relative overflow-hidden py-32 px-6 min-h-screen flex items-center"
    >
      {/* Responsive Background Image */}
      <div className="absolute inset-0 z-0">
        <img 
          src={`${import.meta.env.BASE_URL}A man sitting.png`} 
          alt="Background" 
          className="w-full h-full object-cover object-[75%_center] sm:object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-white/20 via-transparent to-transparent" />
      </div>

      <div className="container relative z-10 mx-auto">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="max-w-md text-gray-900 bg-white/60 backdrop-blur-2xl p-6 md:p-8 rounded-[2rem] border border-white/40 shadow-2xl shadow-primary/10"
        >
          <div className="mb-4 inline-flex items-center rounded-full bg-primary/10 px-4 py-1.5 backdrop-blur-md">
            <span className="text-xs font-medium text-primary uppercase tracking-wider">
              Fast Tech Support
            </span>
          </div>

          <h1 className="mb-4 text-3xl font-bold leading-tight md:text-4xl">
            Expert Techs <br />
            <span className="text-primary italic">To Your Door</span>
          </h1>

          <p className="mb-8 text-sm text-gray-600 md:text-base leading-relaxed">
            Skip the market. Book online, we come to you. 
            Face-to-face or remote help.
          </p>

          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              href="/blog"
              className="inline-flex items-center justify-center rounded-xl bg-white border border-primary/20 px-6 py-3 text-base font-bold text-primary shadow-sm transition-all hover:bg-gray-50 hover:scale-105"
            >
              Learn More
              <FiArrowRight className="ml-2" />
            </Link>
            <Link
              href="/register"
              className="inline-flex items-center justify-center rounded-xl bg-orange-500 px-6 py-3 text-base font-bold text-white shadow-md shadow-orange-500/20 transition-all hover:bg-orange-600 hover:scale-105"
            >
              Book Now
            </Link>
          </div>
        </motion.div>
      </div>

    </section>
  )
}
