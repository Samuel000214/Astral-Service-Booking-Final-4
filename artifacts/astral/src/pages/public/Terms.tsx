import { motion } from "framer-motion";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export default function Terms() {
  const fadeIn = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" as const } }
  };

  const sections = [
    {
      title: "1. Acceptance of Terms",
      content: "By accessing or using the ASTRAL platform, you agree to be bound by these Terms of Service and all applicable laws and regulations. If you do not agree with any of these terms, you are prohibited from using or accessing this site."
    },
    {
      title: "2. Services",
      content: "ASTRAL provides a platform for booking technical services and purchasing products. We reserve the right to modify or discontinue any service or product at any time without notice. We strive for accuracy in service descriptions and product information but do not warrant that they are error-free."
    },
    {
      title: "3. User Accounts",
      content: "To access certain features, you must create an account. You are responsible for maintaining the confidentiality of your account credentials and for all activities that occur under your account. You must notify us immediately of any unauthorized use of your account."
    },
    {
      title: "4. Bookings & Payments",
      content: "All bookings made through the platform are subject to availability. Payment must be made at the time of booking or upon service completion as specified. We use secure third-party payment processors and do not store sensitive payment information on our servers."
    },
    {
      title: "5. Cancellations & Rescheduling",
      content: "Users may cancel or reschedule service bookings subject to our cancellation policy. Cancellations made within 24 hours of the scheduled service time may incur a cancellation fee. Refunds for cancelled bookings will be processed according to our Refund Policy."
    },
    {
      title: "6. Privacy",
      content: "Your use of ASTRAL is also governed by our Privacy Policy. Please review our Privacy Policy to understand how we collect, use, and protect your personal information."
    },
    {
      title: "7. Prohibited Use",
      content: "You may not use the platform for any illegal purpose or in any way that violates these terms. This includes, but is not limited to, attempting to interfere with the platform's security, transmitting malware, or engaging in fraudulent activity."
    },
    {
      title: "8. Governing Law",
      content: "These terms and conditions are governed by and construed in accordance with the laws of the Republic of the Philippines, and you irrevocably submit to the exclusive jurisdiction of the courts in that location."
    }
  ];

  return (
    <div className="min-h-screen bg-white font-sans overflow-x-hidden">
      <Navbar />

      <section className="relative pt-32 pb-20 md:pt-40 md:pb-28 bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={fadeIn}
          >
            <h1 className="text-4xl md:text-5xl font-black tracking-tight text-foreground mb-4">Terms of Service</h1>
            <p className="text-muted-foreground mb-12">Last updated: January 2026</p>

            <div className="space-y-10">
              {sections.map((section, i) => (
                <div key={i} className="space-y-4">
                  <h2 className="text-2xl font-bold text-foreground">{section.title}</h2>
                  <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">
                    {section.content}
                  </p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
