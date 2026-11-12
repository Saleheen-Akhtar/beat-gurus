import React from 'react';
import { motion } from 'framer-motion';

const Disclaimer = () => {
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
          Disclaimer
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
            <h2 className="text-xl md:text-2xl font-bold mb-3" style={{ color: 'var(--text-dark)' }}>1. Website Information</h2>
            <p className="text-black/80 leading-relaxed">The information provided by Beat Gurus ("we," "us," or "our") on this website is for general informational purposes only. All information on the Site is provided in good faith, however, we make no representation or warranty of any kind, express or implied, regarding the accuracy, adequacy, validity, reliability, availability, or completeness of any information on the Site.</p>
          </section>
          <section>
            <h2 className="text-xl md:text-2xl font-bold mb-3" style={{ color: 'var(--text-dark)' }}>2. Limitation of Liability</h2>
            <p className="text-black/80 leading-relaxed">Under no circumstance shall we have any liability to you for any loss or damage of any kind incurred as a result of the use of the site or reliance on any information provided on the site. Your use of the site and your reliance on any information on the site is solely at your own risk.</p>
          </section>
        </motion.div>
      </div>
    </div>
  );
};

export default Disclaimer;
