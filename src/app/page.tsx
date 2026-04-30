'use client';

import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import { useRef, useState, useEffect } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import ScrollReveal from '@/components/ScrollReveal';
import ParticleField from '@/components/ParticleField';
import { getProgress } from '@/lib/storage';

// Animated number from 0 to target
function AnimCount({ target }: { target: number }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (target === 0) return;
    let start = 0;
    const step = Math.max(1, Math.floor(target / 40));
    const timer = setInterval(() => {
      start = Math.min(start + step, target);
      setCount(start);
      if (start >= target) clearInterval(timer);
    }, 30);
    return () => clearInterval(timer);
  }, [target]);
  return <>{count}</>;
}

export default function HomePage() {
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const heroY = useTransform(scrollYProgress, [0, 1], ['0%', '30%']);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  const [sliderPos, setSliderPos] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const sliderRef = useRef<HTMLDivElement>(null);
  const [faqOpen, setFaqOpen] = useState<number | null>(null);
  const [typedText, setTypedText] = useState('');
  const [myStreak, setMyStreak] = useState(0);
  const [mySessions, setMySessions] = useState(0);
  const fullText = 'IDGAF';

  useEffect(() => {
    let i = 0;
    const timer = setInterval(() => {
      if (i <= fullText.length) {
        setTypedText(fullText.slice(0, i));
        i++;
      } else {
        clearInterval(timer);
      }
    }, 150);
    return () => clearInterval(timer);
  }, []);

  // Load real personal stats from localStorage
  useEffect(() => {
    const p = getProgress();
    setMyStreak(p.streak || 0);
    setMySessions(p.totalSessions || 0);
  }, []);

  // Slider logic
  const handleSliderMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDragging || !sliderRef.current) return;
    const rect = sliderRef.current.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const pos = Math.max(5, Math.min(95, ((clientX - rect.left) / rect.width) * 100));
    setSliderPos(pos);
  };

  const faqs = [
    { q: "Is this really free?", a: "Yes. Completely free. No subscriptions, no hidden charges. Just your 60 minutes." },
    { q: "Do I need headphones?", a: "Highly recommended. The ambient sound + prompts hit differently with headphones. But not required." },
    { q: "Can I do it in parts?", a: "Absolutely. Your progress saves automatically. Come back anytime." },
    { q: "How often can I do the reset?", a: "Daily if you need it. The experience adapts subtly each time." },
    { q: "Is this therapy?", a: "No. This is a guided experience for emotional clarity. It's not a substitute for professional mental health care." },
  ];

  return (
    <main className="min-h-screen bg-[#0B0B0B] overflow-x-hidden">
      <Navbar />

      {/* Hero */}
      <section ref={heroRef} className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Background auras */}
        <div className="aura w-[600px] h-[600px] bg-[#5B2CFF] opacity-20 top-[-100px] left-[-100px]" />
        <div className="aura w-[400px] h-[400px] bg-[#FF3EA5] opacity-15 bottom-[100px] right-[-50px]" style={{ animationDelay: '-3s' }} />
        <div className="aura w-[300px] h-[300px] bg-[#3AB8FF] opacity-10 top-[50%] left-[50%]" style={{ animationDelay: '-6s' }} />

        {/* Particles */}
        <ParticleField count={80} />

        {/* Blurred city lights effect */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {Array.from({ length: 12 }).map((_, i) => (
            <motion.div
              key={i}
              className="absolute rounded-full"
              style={{
                width: Math.random() * 200 + 50,
                height: Math.random() * 200 + 50,
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                background: ['#5B2CFF', '#FF3EA5', '#3AB8FF'][i % 3],
                filter: 'blur(80px)',
                opacity: 0.06 + Math.random() * 0.06,
              }}
              animate={{
                scale: [1, 1.3, 1],
                opacity: [0.05, 0.12, 0.05],
              }}
              transition={{
                duration: 6 + Math.random() * 4,
                repeat: Infinity,
                delay: Math.random() * 5,
              }}
            />
          ))}
        </div>

        <motion.div
          style={{ y: heroY, opacity: heroOpacity }}
          className="relative z-10 text-center px-6 max-w-5xl mx-auto"
        >
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="inline-flex items-center gap-2 glass rounded-full px-5 py-2.5 mb-10"
          >
            <span className="w-2 h-2 rounded-full bg-[#5B2CFF] animate-pulse" />
            <span className="text-sm text-white/70 tracking-widest font-medium">THE 60 MINUTE RESET</span>
          </motion.div>

          {/* Main heading */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.8 }}
            className="text-[clamp(80px,18vw,180px)] font-display font-bold leading-none tracking-tight mb-6"
            style={{ letterSpacing: '-0.02em' }}
          >
            <span className="text-glow-purple gradient-text">{typedText}</span>
            <span className="cursor-blink text-[#5B2CFF]">|</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="text-[clamp(20px,3vw,28px)] text-white/80 font-light tracking-wide mb-4"
          >
            One Hour To Feel Free Again.
          </motion.p>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.9 }}
            className="flex flex-col gap-1 mb-12 text-white/50 text-lg"
          >
            <p>Drop pressure.</p>
            <p>Drop noise.</p>
            <p className="text-white/80 font-medium">Keep your power.</p>
          </motion.div>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.1 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link href="/experience">
              <motion.button
                whileHover={{ scale: 1.05, y: -3 }}
                whileTap={{ scale: 0.97 }}
                className="btn-primary glow-purple text-base px-10 py-5"
                id="hero-start-btn"
              >
                <span>▶ START RESET</span>
              </motion.button>
            </Link>
            <Link href="/quick-reset">
              <motion.button
                whileHover={{ scale: 1.05, y: -3 }}
                whileTap={{ scale: 0.97 }}
                className="btn-ghost text-base px-10 py-5"
                id="hero-quick-btn"
              >
                ⚡ 5 MIN QUICK RESET
              </motion.button>
            </Link>
          </motion.div>

          {/* Scroll hint */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 2, duration: 1 }}
            className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
          >
            <span className="text-xs text-white/30 tracking-widest">SCROLL</span>
            <motion.div
              animate={{ y: [0, 8, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="w-px h-8 bg-gradient-to-b from-white/30 to-transparent"
            />
          </motion.div>
        </motion.div>
      </section>

      {/* Why It Works */}
      <section className="section">
        <div className="container-custom">
          <ScrollReveal>
            <div className="text-center mb-16">
              <p className="text-sm text-[#5B2CFF] tracking-widest font-medium mb-4">THE SCIENCE OF LETTING GO</p>
              <h2 className="text-[clamp(36px,5vw,64px)] font-display font-bold leading-tight">
                Why It <span className="gradient-text">Works</span>
              </h2>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: '🧠',
                title: 'Stops Overthinking',
                desc: 'Guided breathing breaks the anxiety loop. Your nervous system resets within minutes.',
                color: '#3AB8FF',
              },
              {
                icon: '🔓',
                title: 'Releases Emotional Burden',
                desc: 'Structured prompts help you identify and physically let go of what you\'ve been holding.',
                color: '#FF3EA5',
              },
              {
                icon: '⚡',
                title: 'Builds Calm Confidence',
                desc: 'Not the loud kind. The quiet, unshakable kind that doesn\'t need validation.',
                color: '#5B2CFF',
              },
              {
                icon: '🎯',
                title: 'Focuses On Reality',
                desc: 'Strips away noise, fear, and comparison. Leaves only what truly matters to you.',
                color: '#E7D9C8',
              },
            ].map((card, i) => (
              <ScrollReveal key={i} delay={i * 0.15}>
                <motion.div
                  whileHover={{ y: -8, scale: 1.02 }}
                  className="glass rounded-2xl p-8 h-full hover-card"
                  style={{ borderColor: card.color + '30' }}
                >
                  <div
                    className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl mb-6"
                    style={{ background: card.color + '20', border: `1px solid ${card.color}40` }}
                  >
                    {card.icon}
                  </div>
                  <h3 className="text-xl font-display font-semibold mb-3" style={{ color: card.color }}>
                    {card.title}
                  </h3>
                  <p className="text-white/60 leading-relaxed text-sm">{card.desc}</p>
                </motion.div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      <div className="divider" />

      {/* Before / After */}
      <section className="section">
        <div className="container-custom">
          <ScrollReveal>
            <div className="text-center mb-16">
              <p className="text-sm text-[#FF3EA5] tracking-widest font-medium mb-4">THE TRANSFORMATION</p>
              <h2 className="text-[clamp(36px,5vw,64px)] font-display font-bold">
                Before <span className="text-white/30">/</span> After
              </h2>
            </div>
          </ScrollReveal>

          <ScrollReveal>
            <div
              ref={sliderRef}
              className="slider-container relative h-64 md:h-80 select-none"
              onMouseMove={handleSliderMove}
              onMouseUp={() => setIsDragging(false)}
              onMouseLeave={() => setIsDragging(false)}
              onTouchMove={handleSliderMove}
              onTouchEnd={() => setIsDragging(false)}
            >
              {/* Before */}
              <div className="absolute inset-0 rounded-2xl overflow-hidden" style={{ background: 'linear-gradient(135deg, #1E1E1E, #0B0B0B)' }}>
                <div className="absolute inset-0 flex items-center justify-center flex-col gap-4 p-8">
                  <p className="text-sm text-white/40 tracking-widest">BEFORE</p>
                  {['Anxious & reactive', 'Attached to outcomes', 'Pressured by others', 'Lost in comparison'].map((t, i) => (
                    <div key={i} className="flex items-center gap-2 text-white/50">
                      <span className="text-red-400/60">✗</span>
                      <span className="text-sm">{t}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* After */}
              <div
                className="absolute inset-0 rounded-2xl overflow-hidden"
                style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)`, background: 'linear-gradient(135deg, #1a0f3a, #0B0B0B)' }}
              >
                <div className="absolute inset-0 flex items-center justify-center flex-col gap-4 p-8">
                  <p className="text-sm text-[#5B2CFF] tracking-widest">AFTER</p>
                  {['Calm & deliberate', 'Detached from drama', 'Powered from within', 'Running your own race'].map((t, i) => (
                    <div key={i} className="flex items-center gap-2 text-white/80">
                      <span className="text-[#5B2CFF]">✓</span>
                      <span className="text-sm">{t}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Handle */}
              <div
                className="absolute top-0 bottom-0 w-1 bg-white cursor-col-resize"
                style={{ left: `${sliderPos}%`, transform: 'translateX(-50%)' }}
                onMouseDown={() => setIsDragging(true)}
                onTouchStart={() => setIsDragging(true)}
              >
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-lg">
                  <span className="text-xs text-black font-bold">⇔</span>
                </div>
              </div>
              <p className="absolute bottom-3 right-3 text-xs text-white/30">← drag to reveal</p>
            </div>
          </ScrollReveal>
        </div>
      </section>

      <div className="divider" />

      {/* Personal Manifesto */}
      <section className="section">
        <div className="container-custom">
          <ScrollReveal>
            <div className="glass rounded-3xl p-12 md:p-20 text-center relative overflow-hidden">
              <div className="absolute inset-0 opacity-[0.04]" style={{ background: 'linear-gradient(135deg, #5B2CFF, #FF3EA5)' }} />
              <p className="text-sm text-[#5B2CFF] tracking-widest font-medium mb-8">THE PHILOSOPHY</p>
              <div className="flex flex-col gap-5 max-w-xl mx-auto">
                {[
                  { line: 'This is not about being lazy.', sub: false },
                  { line: 'It is about being free.', sub: false },
                  { line: 'Free from noise. From judgment. From comparison.', sub: true },
                  { line: 'From pressure that was never yours to carry.', sub: true },
                  { line: 'IDGAF is not apathy.', sub: false },
                  { line: 'It is clarity.', sub: false },
                ].map((item, i) => (
                  <ScrollReveal key={i} delay={i * 0.12}>
                    <p className={item.sub
                      ? 'text-white/40 text-base md:text-lg'
                      : 'text-white/90 text-xl md:text-2xl font-display font-semibold'
                    }>
                      {item.line}
                    </p>
                  </ScrollReveal>
                ))}
              </div>
              <div className="divider mt-12 mb-10" />
              <Link href="/experience">
                <motion.button
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  className="btn-primary glow-purple"
                  id="manifesto-cta-btn"
                >
                  <span>Begin Your Reset</span>
                </motion.button>
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </section>

      <div className="divider" />

      {/* Your Personal Stats */}
      <section className="section">
        <div className="container-custom">
          <ScrollReveal>
            <div className="text-center mb-12">
              <p className="text-sm text-[#3AB8FF] tracking-widest font-medium mb-4">YOUR JOURNEY</p>
              <h2 className="text-[clamp(32px,5vw,56px)] font-display font-bold">Your Progress</h2>
              <p className="text-white/40 mt-3 text-sm">Tracked locally. Private. Just yours.</p>
            </div>
          </ScrollReveal>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 max-w-2xl mx-auto">
            {[
              { label: 'Day Streak', value: myStreak, icon: '🔥', color: '#FF3EA5', empty: 'Start your first reset' },
              { label: 'Sessions Done', value: mySessions, icon: '✓', color: '#5B2CFF', empty: 'No sessions yet' },
              { label: 'Minutes Reset', value: mySessions * 60, icon: '⏱', color: '#3AB8FF', empty: '0 min so far' },
            ].map((stat, i) => (
              <ScrollReveal key={i} delay={i * 0.15}>
                <motion.div
                  whileHover={{ y: -6 }}
                  className="glass rounded-2xl p-8 text-center hover-card"
                  style={{ borderColor: stat.color + '30' }}
                >
                  <div className="text-3xl mb-3">{stat.icon}</div>
                  {stat.value > 0 ? (
                    <div className="text-4xl font-display font-bold mb-2" style={{ color: stat.color }}>
                      <AnimCount target={stat.value} />
                    </div>
                  ) : (
                    <div className="text-sm text-white/30 mb-2 py-2">{stat.empty}</div>
                  )}
                  <div className="text-xs text-white/40">{stat.label}</div>
                </motion.div>
              </ScrollReveal>
            ))}
          </div>
          {mySessions === 0 && (
            <ScrollReveal>
              <p className="text-center text-white/30 text-sm mt-8">
                Complete your first reset to start tracking. All data stays on your device.
              </p>
            </ScrollReveal>
          )}
        </div>
      </section>

      <div className="divider" />

      {/* FAQ */}
      <section className="section">
        <div className="container-custom max-w-2xl">
          <ScrollReveal>
            <div className="text-center mb-16">
              <p className="text-sm text-[#5B2CFF] tracking-widest font-medium mb-4">QUESTIONS</p>
              <h2 className="text-[clamp(36px,5vw,56px)] font-display font-bold">FAQ</h2>
            </div>
          </ScrollReveal>

          <div className="flex flex-col gap-3">
            {faqs.map((faq, i) => (
              <ScrollReveal key={i} delay={i * 0.1}>
                <motion.div
                  className="glass rounded-2xl overflow-hidden cursor-pointer"
                  onClick={() => setFaqOpen(faqOpen === i ? null : i)}
                >
                  <div className="flex items-center justify-between p-6">
                    <h3 className="font-semibold text-white/90">{faq.q}</h3>
                    <motion.span
                      animate={{ rotate: faqOpen === i ? 45 : 0 }}
                      className="text-[#5B2CFF] text-xl font-light"
                    >+</motion.span>
                  </div>
                  <AnimatePresence>
                    {faqOpen === i && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        className="px-6 pb-6"
                      >
                        <p className="text-white/50 leading-relaxed">{faq.a}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-12">
        <div className="container-custom flex flex-col md:flex-row items-center justify-between gap-4">
          <div>
            <p className="font-display font-bold text-xl gradient-text">IDGAF</p>
            <p className="text-xs text-white/30 mt-1">One Hour To Feel Free Again.</p>
          </div>
          <div className="flex gap-6 text-sm text-white/40">
            <Link href="/journal" className="hover:text-white transition-colors">Journal</Link>
            <Link href="/quotes" className="hover:text-white transition-colors">Quotes</Link>
            <Link href="/quick-reset" className="hover:text-white transition-colors">Quick Reset</Link>
          </div>
          <p className="text-xs text-white/30">Made with ♥ by <span className="text-[#5B2CFF] font-medium">Saksham More</span></p>
        </div>
      </footer>
    </main>
  );
}
