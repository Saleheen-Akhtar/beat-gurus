import React, { useRef, useState, useEffect } from 'react';
import { motion, useTransform, useReducedMotion, useMotionValue, useSpring } from 'framer-motion';
import { getMilestones } from '../sanity/api';

const achievements = [
  {
    title: "Official Home Band for RCB",
    desc: "Beat Gurus has played for 5 consecutive years for RCB as their official home band.",
    image: "/assets/achievements/IMG-20260503-WA0041.webp",
    size: "large",
  },
  {
    title: "The Hindu Coverage",
    desc: "Showcasing an all-woman ensemble at the iconic Bengaluru Ganesh Utsava, featuring performers from age 16 to 67.",
    image: "/assets/achievements/IMG-20260503-WA0038.webp",
    size: "small",
  },
  {
    title: "Kantara",
    desc: "Mr. Ganesh Govindswamy, the founder of Beat Gurus has played Didgeridoo for both Kantara and Kantara Chapter 1.",
    image: "/assets/achievements/IMG-20260503-WA0040.webp",
    size: "small",
  },
  {
    title: "Vijay Karnataka Recognition",
    desc: "Featured in Vijay Karnataka for pioneering acoustic fusion performances and cultural impact.",
    image: "/assets/achievements/IMG-20260503-WA0042.webp",
    size: "small",
  },
  {
    title: "Sentia 2018",
    desc: "Headlined the state-level inter-collegiate cultural fest alongside major artists.",
    image: "/assets/achievements/IMG-20260503-WA0036.webp",
    size: "small",
  },
  {
    title: "Marriott Holiday Season",
    desc: "Featured performers for the Marriott Holiday Spirit season, bringing festive acoustic energy.",
    image: "/assets/achievements/IMG-20260503-WA0039.webp",
    size: "small",
  }];


const AchievementCard = ({ item }) => {
  const ref = useRef(null);
  const prefersReducedMotion = useReducedMotion();

  // Mouse position values
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  // Smooth springs for the 3D rotation
  const mouseXSpring = useSpring(x, { stiffness: 300, damping: 30 });
  const mouseYSpring = useSpring(y, { stiffness: 300, damping: 30 });

  // Transform mouse position into rotation degrees (-10 to 10 degrees)
  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["7.5deg", "-7.5deg"]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-7.5deg", "7.5deg"]);

  const handleMouseMove = (e) => {
    if (prefersReducedMotion || !ref.current) return;

    const rect = ref.current.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;

    // Calculate normalized mouse position relative to center (-0.5 to 0.5)
    const mouseX = (e.clientX - rect.left) / width - 0.5;
    const mouseY = (e.clientY - rect.top) / height - 0.5;

    x.set(mouseX);
    y.set(mouseY);
  };

  const handleMouseLeave = () => {
    if (prefersReducedMotion) return;
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onMouseEnter={handleMouseLeave}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.6 }}
      style={{
        rotateX: prefersReducedMotion ? 0 : rotateX,
        rotateY: prefersReducedMotion ? 0 : rotateY,
        transformPerspective: 1000,
        transformStyle: "preserve-3d",
      }}
      className={`relative overflow-hidden rounded-2xl group cursor-pointer min-h-[300px] md:min-h-[360px] ${
        item.size === 'large'
          ? 'md:col-span-2 md:row-span-1 min-h-[340px] md:min-h-[400px]'
          : 'col-span-1'
      }`}
    >
      {/* Background Image Container */}
      <motion.div
        className="absolute inset-0 w-full h-full"
        style={{ transform: "translateZ(-30px) scale(1.05)" }}
      >
        <img
          src={item.image}
          alt={item.title}
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
      </motion.div>

      {/* Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/80 to-transparent opacity-90 transition-opacity duration-300" />

      {/* Content */}
      <motion.div
        className="absolute inset-0 p-6 md:p-8 flex flex-col justify-end"
        style={{ transform: "translateZ(30px)" }}
      >
        <h3 className="text-xl md:text-3xl font-accent text-white font-bold mb-2 relative z-10 drop-shadow-md">
          {item.title}
        </h3>
        <p className="text-sm md:text-base text-white/90 font-main font-normal leading-relaxed relative z-10 drop-shadow-sm">
          {item.desc}
        </p>
      </motion.div>
    </motion.div>
  );
};

const Achievements = () => {
  const [items, setItems] = useState(achievements);

  useEffect(() => {
    let isMounted = true;
    getMilestones(achievements).then((res) => {
      if (isMounted && Array.isArray(res) && res.length > 0) {
        setItems(res.map((item, index) => ({
          title: item.title,
          desc: item.description || item.desc,
          image: item.image,
          size: item.size || (index === 0 ? 'large' : 'small'),
        })));
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <section id="milestones" className="relative bg-[var(--bg-sand)] section overflow-hidden">
      <div className="container relative z-10">
        {/* Section Header */}
        <div className="mb-10 md:mb-14">
          <motion.h2
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.6 }}
            className="text-4xl md:text-6xl lg:text-7xl font-display text-[var(--gold)]"
          >
            Milestones
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-lg md:text-2xl text-[var(--text-grey)] font-main mt-4 max-w-2xl leading-relaxed"
          >
            A legacy of raw acoustic energy, echoing across borders and screens.
          </motion.p>
        </div>

        {/* Responsive Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {items.map((item, index) => (
            <AchievementCard key={index} item={item} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default Achievements;
