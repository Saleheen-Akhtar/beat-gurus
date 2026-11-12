import React from 'react';
import { motion } from 'framer-motion';

const PrivacyPolicy = () => {
  return (
    <div className="min-h-screen pt-32 pb-20 relative z-10 font-sans" style={{ backgroundColor: 'var(--bg-sand)', color: 'var(--text-dark)' }}>
      <div className="container mx-auto px-6 max-w-4xl relative z-10">
        <motion.h1
          className="text-4xl md:text-5xl font-bold mb-8 text-center"
          style={{ fontFamily: 'var(--font-main)', color: 'var(--text-dark)' }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          Privacy Policy
        </motion.h1>

        <motion.div
          className="text-base md:text-lg space-y-8 leading-relaxed bg-white/60 backdrop-blur-sm p-8 md:p-12 rounded-2xl shadow-sm border border-black/10"
          style={{ fontFamily: 'var(--font-main)' }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <p className="font-semibold text-sm uppercase tracking-wider text-black/60">Effective Date: May 3, 2024</p>
          <section>
            <h2 className="text-xl md:text-2xl font-bold mb-3" style={{ color: 'var(--text-dark)' }}>1. Information We Collect</h2>
            <p className="text-black/80 leading-relaxed">We may collect personal information that you voluntarily provide to us when expressing an interest in obtaining information about us or our services, such as when booking the band, filling out a contact form, or participating in activities on our Website. The personal information we collect may include: names, phone numbers, email addresses, and event details.</p>
          </section>
          <section>
            <h2 className="text-xl md:text-2xl font-bold mb-3" style={{ color: 'var(--text-dark)' }}>2. How We Use Your Information</h2>
            <p className="text-black/80 leading-relaxed">We process your personal information for a variety of reasons, depending on how you interact with our Website, including: to facilitate event bookings and communications, to respond to user inquiries and offer support, and to send administrative information to you.</p>
          </section>
          <section>
            <h2 className="text-xl md:text-2xl font-bold mb-3" style={{ color: 'var(--text-dark)' }}>3. Legal Basis for Processing (India)</h2>
            <p className="text-black/80 leading-relaxed">Our processing of your personal data is in compliance with the provisions of the Information Technology Act, 2000, and the Information Technology (Reasonable Security Practices and Procedures and Sensitive Personal Data or Information) Rules, 2011. We collect and process data based on your consent and for the performance of our contract (e.g., booking services).</p>
          </section>
          <section>
            <h2 className="text-xl md:text-2xl font-bold mb-3" style={{ color: 'var(--text-dark)' }}>4. Sharing Your Information</h2>
            <p className="text-black/80 leading-relaxed">We do not share, sell, rent, or trade your personal information with third parties for their commercial purposes. We may share information with trusted third-party service providers strictly for the purpose of operating our website and business, subject to strict confidentiality obligations.</p>
          </section>
        </motion.div>
      </div>
    </div>
  );
};

export default PrivacyPolicy;
