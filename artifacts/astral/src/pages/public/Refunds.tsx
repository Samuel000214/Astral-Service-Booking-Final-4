import { motion } from "framer-motion";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export default function Refunds() {
  const fadeIn = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" as const } }
  };

  const sections = [
    {
      title: "1. General Policy",
      content: "At ASTRAL, we strive for 100% customer satisfaction. If you are not satisfied with our services or products, we offer refunds and returns according to the policies outlined below. All refund requests must be submitted within 30 days of the service or purchase date."
    },
    {
      title: "2. Service Bookings",
      content: "Refunds for service bookings are available if the service was not completed as described or if there was a major issue with the technical support provided. If you cancel a booking with at least 24 hours' notice, a full refund will be issued. Cancellations with less than 24 hours' notice may be subject to a partial refund or cancellation fee."
    },
    {
      title: "3. Product Returns",
      content: "Products purchased through our marketplace can be returned within 30 days of delivery if they are in their original, unopened packaging. Damaged or defective products will be replaced or refunded at no additional cost to you. Please contact our support team to initiate a return request."
    },
    {
      title: "4. Processing Time",
      content: "Once a refund is approved, it will be processed through the original payment method used for the transaction. Please allow 5-10 business days for the refund to appear in your account, depending on your financial institution's processing times."
    },
    {
      title: "5. Contact",
      content: "For any questions or concerns regarding our Refund Policy, please contact us at support@astral.ph or through our contact form. We are committed to resolving any issues and ensuring you have a positive experience with ASTRAL."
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
            <h1 className="text-4xl md:text-5xl font-black tracking-tight text-foreground mb-4">Refund Policy</h1>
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
