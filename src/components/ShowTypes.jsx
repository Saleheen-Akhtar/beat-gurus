import React, { useRef, useState, useEffect } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import { FaArrowRight } from 'react-icons/fa';
import { showTypes as staticShows } from '../data/showData';
import { getShows } from '../sanity/api';

const ShowRow = ({ show, index, navigate }) => {
  const ref = useRef(null);
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start']
  });

  const isLeft = show.align === 'left';

  const yImg = useTransform(scrollYProgress, [0, 1], shouldReduceMotion ? ['0%', '0%'] : ['-10%', '10%']);

  const toShowPage = (event) => {
    event.preventDefault();
    navigate(`/shows/${show.slug}`);
  };

  return (
    <motion.div
      ref={ref}
      className={`showtype-row ${isLeft ? 'align-left' : 'align-right'}`}
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
    >
      <a href={`/shows/${show.slug}`} onClick={toShowPage} className="showtype-img-wrapper" aria-label={`Open ${show.title} details`}>
        <motion.img
          style={{ y: yImg }}
          src={show.heroImage}
          alt={show.title}
          className="showtype-img"
          loading="lazy"
          decoding="async"
        />
        <div className="showtype-img-overlay" />

        <div className="showtype-content-mobile">
          <h3 className="showtype-title">{show.title}</h3>
          <p className="showtype-desc">{show.cardDescription}</p>
          <span className="btn-outline mobile-btn">View Show Page <FaArrowRight size={12} style={{ marginLeft: '8px' }} /></span>
        </div>
      </a>

      <div className="showtype-content showtype-content-desktop">
        <h3 className="showtype-title">{show.title}</h3>
        <p className="showtype-desc">{show.cardDescription}</p>

        <a href={`/shows/${show.slug}`} onClick={toShowPage} className="btn-outline" data-cursor-hover>
          View Show Page <FaArrowRight size={12} style={{ marginLeft: '8px' }} />
        </a>
      </div>
    </motion.div>
  );
};

const ShowTypes = ({ navigate }) => {
  const [shows, setShows] = useState(staticShows);

  useEffect(() => {
    let isMounted = true;
    getShows().then((data) => {
      if (isMounted && Array.isArray(data) && data.length > 0) {
        setShows(data);
      }
    });
    return () => { isMounted = false; };
  }, []);

  return (
    <section id="showtypes" className="showtypes-section">
      <div className="container" style={{ overflowX: 'hidden' }}>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-120px' }}
          transition={{ duration: 0.7 }}
          className="showtypes-header"
        >
          <h2>TYPES OF <span style={{ color: 'var(--gold)' }}>SHOWS</span></h2>
        </motion.div>

        <div className="showtypes-list">
          {shows.map((show, idx) => (
            <ShowRow key={show.slug || show.id} show={show} index={idx} navigate={navigate} />
          ))}
        </div>

      </div>
    </section>
  );
};

export default ShowTypes;
