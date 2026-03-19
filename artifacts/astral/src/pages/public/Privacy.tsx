import { motion } from "framer-motion";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export default function Privacy() {
  const fadeIn = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" as const } }
  };

  const sections = [
    {
      title: "1. Information We Collect",
      content: "We collect information you provide directly to us when you create an account, book a service, or contact us. This may include your name, email address, phone number, address, and payment information. We also collect information automatically through cookies and similar technologies when you use our platform."
    },
    {
      title: "2. How We Use It",
      content: "We use the information we collect to provide and maintain our services, process your bookings and payments, communicate with you about your account and services, and improve our platform and user experience. We may also use your information for marketing purposes with your consent."
    },
    {
      title: "3. Data Sharing",
      content: "We do not sell your personal information to third parties. We may share your information with service providers who help us operate our platform and provide our services, such as payment processors and delivery services. We may also share information as required by law or to protect our rights and safety."
    },
    {
      title: "4. Cookies",
      content: "We use cookies and similar technologies to enhance your experience on our platform. Cookies help us remember your preferences, understand how you use our site, and deliver personalized content and advertisements. You can manage your cookie preferences through your browser settings."
    },
    {
      title: "5. Data Retention",
      content: "We retain your personal information for as long as necessary to provide our services and fulfill the purposes outlined in this Privacy Policy. We will securely delete or anonymize your information when it is no longer needed for these purposes, or as required by law."
    },
    {
      title: "6. Your Rights",
      content: "You have certain rights regarding your personal information, including the right to access, correct, or delete your information. You may also have the right to object to or restrict certain processing activities. To exercise these rights, please contact us at the email address provided below."
    },
    {
      title: "7. Contact Us",
      content: "If you have any questions or concerns about this Privacy Policy or our data practices, please contact us at privacy@astral.ph. We will respond to your inquiry as soon as possible."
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
            <h1 className="text-4xl md:text-5xl font-black tracking-tight text-foreground mb-4">Privacy Policy</h1>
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
