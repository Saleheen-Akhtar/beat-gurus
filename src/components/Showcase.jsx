import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaArrowRight, FaChevronLeft, FaChevronRight } from 'react-icons/fa';

const projects = [
  { id: 2, title: 'DJ Nights', category: 'Cultural', img: 'https://github.com/user-attachments/assets/3ea36c7c-be32-485f-8cb9-2e833de1794c', desc: 'Rhythmic energy at Bangalore\'s finest festivals' },
  { id: 3, title: 'Corporate Gala', category: 'Event', img: 'https://github.com/user-attachments/assets/ffaf31f2-1ca7-4097-9a35-2ddba0a8b344', desc: 'High-energy performances for prestigious events' },
  { id: 4, title: 'Cultural Evening', category: 'International', img: 'https://github.com/user-attachments/assets/ce35c80c-66a9-4563-acf3-4d55071c62ce', desc: 'Vibe with Fun' },
  { id: 5, title: 'Gather & Groove', category: 'Team Building', img: 'https://github.com/user-attachments/assets/4ed58045-5745-452c-a44b-d1adba32fca3', desc: 'Interactive drum circles that unite teams' },
];

const Showcase = () => {
  const [active, setActive] = useState(0);
  const [direction, setDirection] = useState(1);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);

  const next = useCallback(() => {
    setDirection(1);
    setActive((prev) => (prev + 1) % projects.length);
  }, []);

  const prev = useCallback(() => {
    setDirection(-1);
    setActive((prev) => (prev - 1 + projects.length) % projects.length);
  }, []);

  const goTo = useCallback((i) => {
    setDirection(i > active ? 1 : -1);
    setActive(i);
  }, [active]);

  // Auto-advance
  useEffect(() => {
    if (!isAutoPlaying) return;
    const timer = setInterval(next, 4500);
    return () => clearInterval(timer);
  }, [isAutoPlaying, next]);

  // Pause on hover
  const pause = () => setIsAutoPlaying(false);
  const resume = () => setIsAutoPlaying(true);

  // Get visible cards (prev, active, next)
  const getIndex = (offset) => (active + offset + projects.length) % projects.length;

  const slideVariants = {
    enter: (dir) => ({ x: dir > 0 ? '100%' : '-100%', scale: 0.85, opacity: 0, rotateY: dir > 0 ? 15 : -15 }),
    center: { x: 0, scale: 1, opacity: 1, rotateY: 0, zIndex: 10 },
    exit: (dir) => ({ x: dir > 0 ? '-100%' : '100%', scale: 0.85, opacity: 0, rotateY: dir > 0 ? -15 : 15, zIndex: 0 }),
  };

  return (
    <section id="work" className="showcase-section">
      <div className="container">
        <div className="showcase-header">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-120px' }}
            transition={{ duration: 0.7 }}
          >
            <h2 style={{ margin: 0 }}>LIVE <span style={{ color: 'var(--gold)' }}>MOMENTS</span></h2>
          </motion.div>

          <div className="showcase-controls">

            <motion.a
              href="https://m.youtube.com/@BeatGurus"
              target="_blank"
              rel="noreferrer"
              className="btn-outline"
              whileHover={{ scale: 1.04 }}
            >
              View All <FaArrowRight size={11} />
            </motion.a>
          </div>
        </div>
      </div>

      {/* Main Carousel */}
      <div className="showcase-carousel">
        {/* Side preview cards */}
        <div
          role="button"
          tabIndex={0}
          aria-label={`Previous project: ${projects[getIndex(-1)].title}`}
          className="showcase-side-card showcase-side-left"
          onClick={() => { pause(); prev(); }}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pause(); prev(); } }}
          data-cursor-hover
        >
          <img src={projects[getIndex(-1)].img} alt={projects[getIndex(-1)].title} />
          <div className="showcase-side-overlay" />
        </div>

        {/* Active card */}
        <div className="showcase-main-card" style={{ perspective: '1200px' }}>
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={projects[active].id}
              className="showcase-active-card"
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.2}
              onDragEnd={(e, { offset, velocity }) => {
                const swipe = Math.abs(offset.x) * velocity.x;
                if (swipe < -10000) next();
                else if (swipe > 10000) prev();
              }}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            >
              <img src={projects[active].img} alt={projects[active].title} />
              <div className="showcase-card-info">
                <motion.span
                  className="showcase-card-cat"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  {projects[active].category}
                </motion.span>
                <motion.h3
                  className="showcase-card-title"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.35 }}
                >
                  {projects[active].title}
                </motion.h3>
                <motion.p
                  className="showcase-card-desc"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                >
                  {projects[active].desc}
                </motion.p>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Right preview */}
        <div
          role="button"
          tabIndex={0}
          aria-label={`Next project: ${projects[getIndex(1)].title}`}
          className="showcase-side-card showcase-side-right"
          onClick={() => { pause(); next(); }}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pause(); next(); } }}
          data-cursor-hover
        >
          <img src={projects[getIndex(1)].img} alt={projects[getIndex(1)].title} />
          <div className="showcase-side-overlay" />
        </div>
      </div>

      {/* Dots + counter */}
      <div className="showcase-footer">
        <div className="showcase-nav-arrows">
          <button onClick={() => { pause(); prev(); }} className="showcase-arrow-btn" aria-label="Previous" data-cursor-hover>
            <FaChevronLeft size={14} />
          </button>
          <button onClick={() => { pause(); next(); }} className="showcase-arrow-btn" aria-label="Next" data-cursor-hover>
            <FaChevronRight size={14} />
          </button>
        </div>
        <div className="showcase-dots">
          {projects.map((_, i) => (
            <button
              key={i}
              className={`showcase-dot${i === active ? ' active' : ''}`}
              onClick={() => { pause(); goTo(i); }}
              aria-label={`Go to slide ${i + 1}`}
              data-cursor-hover
            />
          ))}
        </div>
        {/* Progress bar */}
        <div className="showcase-progress-track">
          <motion.div
            className="showcase-progress-fill"
            key={active}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: isAutoPlaying ? 1 : 0 }}
            transition={{ duration: isAutoPlaying ? 4.5 : 0, ease: 'linear' }}
          />
        </div>
      </div>
    </section>
  );
};

export default Showcase;
