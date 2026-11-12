import React from 'react';
import { motion } from 'framer-motion';

const TermsOfUse = () => {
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
          Terms of Use
        </motion.h1>

        <motion.div
          className="text-base md:text-lg space-y-8 leading-relaxed bg-white/60 backdrop-blur-sm p-8 md:p-12 rounded-2xl shadow-sm border border-black/10"
          style={{ fontFamily: 'var(--font-main)' }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <p className="font-semibold text-sm uppercase tracking-wider text-black/60">Last Updated: May 3, 2024</p>
          <section>
            <h2 className="text-xl md:text-2xl font-bold mb-3" style={{ color: 'var(--text-dark)' }}>1. Agreement to Terms</h2>
            <p className="text-black/80 leading-relaxed">These Terms of Use constitute a legally binding agreement made between you and Beat Gurus ("we," "us," or "our"), concerning your access to and use of the website. By accessing the site, you agree that you have read, understood, and agreed to be bound by all of these Terms of Use.</p>
          </section>
          <section>
            <h2 className="text-xl md:text-2xl font-bold mb-3" style={{ color: 'var(--text-dark)' }}>2. Governing Law</h2>
            <p className="text-black/80 leading-relaxed">These Terms shall be governed by and defined following the laws of India. Beat Gurus and yourself irrevocably consent that the courts of Bangalore, Karnataka shall have exclusive jurisdiction to resolve any dispute which may arise in connection with these terms.</p>
          </section>
          <section>
            <h2 className="text-xl md:text-2xl font-bold mb-3" style={{ color: 'var(--text-dark)' }}>3. Event Bookings and Cancellations</h2>
            <p className="text-black/80 leading-relaxed">Any bookings made through inquiries on this website are subject to a separate formal contract. The initial deposit is generally non-refundable to secure the date. Cancellations must be communicated in writing.</p>
          </section>
        </motion.div>
      </div>
    </div>
  );
};

export default TermsOfUse;
