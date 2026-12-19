import React, { useEffect, useRef, useState, lazy, Suspense } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AnimatePresence } from 'framer-motion';
import { SpeedInsights } from '@vercel/speed-insights/react';

import Navbar from './components/Navbar';
import GlobalBackground from './components/GlobalBackground';
import Preloader from './components/Preloader';
import HomePage from './pages/HomePage';
import { showTypeMap } from './data/showData';

const ShowDetailPage = lazy(() => import('./pages/ShowDetailPage'));
const QrCodePage = lazy(() => import('./pages/QrCodePage'));
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy'));
const TermsOfUse = lazy(() => import('./pages/TermsOfUse'));
const Disclaimer = lazy(() => import('./pages/Disclaimer'));


const getRouteInfo = (pathname) => {
  if (pathname === '/') {
    return { page: 'home' };
  }

  if (pathname === '/privacy-policy') return { page: 'privacy-policy' };
  if (pathname === '/terms-of-use') return { page: 'terms-of-use' };
  if (pathname === '/disclaimer') return { page: 'disclaimer' };

  if (pathname === '/qr-code') {
    return { page: 'qr-code' };
  }

  if (pathname.startsWith('/shows/')) {
    const slug = pathname.replace('/shows/', '').replace(/\/$/, '');
    return { page: 'show', slug };
  }

  return { page: 'home' };
};

function App() {
  const [loadingComplete, setLoadingComplete] = useState(false);
  const [routeInfo, setRouteInfo] = useState(getRouteInfo(window.location.pathname));

  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const mouse = useRef({ x: 0, y: 0 });
  const ring = useRef({ x: 0, y: 0 });
  const rafId = useRef(null);
  const cursorEnabled = useRef(false);
  const activelyRendering = useRef(false);

  useEffect(() => {
    const onPopState = () => {
      setRouteInfo(getRouteInfo(window.location.pathname));
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    };

    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = (path) => {
    if (window.location.pathname === path) return;
    window.history.pushState({}, '', path);
    setRouteInfo(getRouteInfo(path));
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  };

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const lenis = new Lenis({
      duration: 0.85,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smooth: true,
      smoothTouch: false,
    });

    lenis.on('scroll', ScrollTrigger.update);
    const updateLenis = (time) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(updateLenis);
    gsap.ticker.lagSmoothing(0);
    window.requestAnimationFrame(() => ScrollTrigger.refresh());

    const hasAnyFinePointer = window.matchMedia('(any-pointer: fine)').matches;
    const hasPrimaryFinePointer = window.matchMedia('(pointer: fine)').matches;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    cursorEnabled.current = hasAnyFinePointer || hasPrimaryFinePointer;
    document.body.classList.toggle('custom-cursor-enabled', cursorEnabled.current);

    if (!cursorEnabled.current) {
      dotRef.current?.classList.add('is-hidden');
      ringRef.current?.classList.add('is-hidden');
    }

    const lerp = (a, b, t) => a + (b - a) * t;
    const stopCursorLoop = () => {
      activelyRendering.current = false;
      if (rafId.current != null) {
        cancelAnimationFrame(rafId.current);
        rafId.current = null;
      }
    };

    const tick = () => {
      if (!cursorEnabled.current || !activelyRendering.current) return;
      ring.current.x = lerp(ring.current.x, mouse.current.x, reduceMotion ? 1 : 0.15);
      ring.current.y = lerp(ring.current.y, mouse.current.y, reduceMotion ? 1 : 0.15);
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mouse.current.x}px, ${mouse.current.y}px, 0) translate(-50%, -50%)`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ring.current.x}px, ${ring.current.y}px, 0) translate(-50%, -50%)`;
      }
      rafId.current = requestAnimationFrame(tick);
    };

    const startCursorLoopIfNeeded = () => {
      if (!cursorEnabled.current || activelyRendering.current) return;
      activelyRendering.current = true;
      rafId.current = requestAnimationFrame(tick);
    };

    const onMove = (e) => {
      if (!cursorEnabled.current) return;

      if (e.pointerType === 'touch') {
        dotRef.current?.classList.add('is-hidden');
        ringRef.current?.classList.add('is-hidden');
        stopCursorLoop();
        return;
      }

      if (e.pointerType === 'mouse' || e.pointerType === 'pen') {
        mouse.current = { x: e.clientX, y: e.clientY };
        dotRef.current?.classList.remove('is-hidden');
        ringRef.current?.classList.remove('is-hidden');
        startCursorLoopIfNeeded();
      }
    };
    const onLeave = () => {
      dotRef.current?.classList.add('is-hidden');
      ringRef.current?.classList.add('is-hidden');
      stopCursorLoop();
    };
    const onPointerOut = (e) => {
      if (e.relatedTarget == null) onLeave();
    };

    window.addEventListener('pointermove', onMove);
    document.addEventListener('pointerout', onPointerOut);
    window.addEventListener('blur', onLeave);

    startCursorLoopIfNeeded();

    const onOver = (e) => {
      const target = e.target.closest('a, button, [data-cursor-hover]');
      if (target) {
        dotRef.current?.classList.add('hovered');
        ringRef.current?.classList.add('hovered');
      }
    };
    const onOut = (e) => {
      const target = e.target.closest('a, button, [data-cursor-hover]');
      if (target) {
        dotRef.current?.classList.remove('hovered');
        ringRef.current?.classList.remove('hovered');
      }
    };
    document.addEventListener('mouseover', onOver);
    document.addEventListener('mouseout', onOut);

    return () => {
      lenis.off('scroll', ScrollTrigger.update);
      gsap.ticker.remove(updateLenis);
      lenis.destroy();
      document.body.classList.remove('custom-cursor-enabled');
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerout', onPointerOut);
      window.removeEventListener('blur', onLeave);
      stopCursorLoop();
      document.removeEventListener('mouseover', onOver);
      document.removeEventListener('mouseout', onOut);
    };
  }, []);

  const showExists = routeInfo.page === 'show' && showTypeMap[routeInfo.slug];

  return (
    <div className="app">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <div ref={dotRef} className="cursor-dot" />
      <div ref={ringRef} className="cursor-ring" />

      <AnimatePresence>
        {!loadingComplete && (
          <Preloader onComplete={() => setLoadingComplete(true)} />
        )}
      </AnimatePresence>

      <GlobalBackground />
      {routeInfo.page !== 'qr-code' && <Navbar isHomeRoute={routeInfo.page === 'home'} />}

      <Suspense fallback={<div style={{ minHeight: '100vh', background: 'var(--bg-sand)' }} />}>
        {routeInfo.page === 'qr-code' && <QrCodePage />}
        {routeInfo.page === 'home' && <HomePage navigate={navigate} />}
        {routeInfo.page === 'show' && showExists && <ShowDetailPage slug={routeInfo.slug} />}
        {routeInfo.page === 'show' && !showExists && <ShowDetailPage slug="" />}
        {routeInfo.page === 'privacy-policy' && <PrivacyPolicy />}
        {routeInfo.page === 'terms-of-use' && <TermsOfUse />}
        {routeInfo.page === 'disclaimer' && <Disclaimer />}
      </Suspense>

      <SpeedInsights />
    </div>
  );
}

export default App;
