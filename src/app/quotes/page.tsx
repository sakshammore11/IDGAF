'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import ScrollReveal from '@/components/ScrollReveal';
import ParticleField from '@/components/ParticleField';
import { QUOTES } from '@/lib/data';

type Category = keyof typeof QUOTES;

const CATEGORY_META: Record<Category, { icon: string; color: string; label: string }> = {
  detachment: { icon: '🌊', color: '#3AB8FF', label: 'Detachment' },
  confidence: { icon: '⚡', color: '#FF3EA5', label: 'Confidence' },
  presence: { icon: '🌿', color: '#5B2CFF', label: 'Presence' },
  freedom: { icon: '🕊️', color: '#E7D9C8', label: 'Freedom' },
  discipline: { icon: '🔥', color: '#FF3EA5', label: 'Discipline' },
  peace: { icon: '☯️', color: '#3AB8FF', label: 'Peace' },
};

export default function QuotesPage() {
  const [activeCategory, setActiveCategory] = useState<Category>('detachment');
  const [randomQuote, setRandomQuote] = useState<{ text: string; author: string } | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  const getRandomQuote = () => {
    const all = Object.values(QUOTES).flat();
    setRandomQuote(all[Math.floor(Math.random() * all.length)]);
  };

  useEffect(() => { getRandomQuote(); }, []);

  const copyQuote = (text: string, author: string) => {
    navigator.clipboard.writeText(`"${text}" — ${author}`);
    setCopied(text);
    setTimeout(() => setCopied(null), 2000);
  };

  const meta = CATEGORY_META[activeCategory];

  return (
    <main className="min-h-screen bg-[#0B0B0B] overflow-x-hidden">
      <Navbar />
      <ParticleField count={40} />
      <div className="aura w-[500px] h-[500px] bg-[#5B2CFF] opacity-10 top-0 left-0" />
      <div className="aura w-[300px] h-[300px] bg-[#FF3EA5] opacity-08 bottom-0 right-0" style={{ animationDelay: '-4s' }} />

      <div className="relative z-10 container-custom pt-32 pb-20 px-6">
        <ScrollReveal>
          <div className="text-center mb-16">
            <p className="text-sm text-[#5B2CFF] tracking-widest font-medium mb-4">WORDS THAT HIT DIFFERENT</p>
            <h1 className="text-[clamp(40px,6vw,72px)] font-display font-bold mb-4">
              Quote <span className="gradient-text">Vault</span>
            </h1>
          </div>
        </ScrollReveal>

        {/* Random quote feature */}
        <ScrollReveal>
          <motion.div
            className="glass-purple rounded-3xl p-8 md:p-12 text-center mb-16 relative overflow-hidden"
            key={randomQuote?.text}
          >
            <div className="absolute inset-0 opacity-5" style={{ background: 'linear-gradient(135deg, #5B2CFF, #FF3EA5)' }} />
            <p className="text-4xl font-display mb-6 text-white/20">"</p>
            <AnimatePresence mode="wait">
              <motion.p
                key={randomQuote?.text}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="text-[clamp(18px,3vw,28px)] font-display font-light text-white/90 leading-relaxed mb-6 italic"
              >
                {randomQuote?.text}
              </motion.p>
            </AnimatePresence>
            <p className="text-white/40 text-sm mb-8">— {randomQuote?.author}</p>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.97 }}
              onClick={getRandomQuote}
              className="btn-primary"
              id="random-quote-btn"
            >
              <span>✦ New Quote</span>
            </motion.button>
          </motion.div>
        </ScrollReveal>

        {/* Category filter */}
        <div className="flex flex-wrap gap-3 justify-center mb-12">
          {(Object.entries(CATEGORY_META) as [Category, typeof CATEGORY_META[Category]][]).map(([key, m]) => (
            <motion.button
              key={key}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setActiveCategory(key)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium transition-all ${
                activeCategory === key
                  ? 'text-white'
                  : 'glass text-white/50 hover:text-white'
              }`}
              style={activeCategory === key ? { background: m.color + '30', border: `1px solid ${m.color}60` } : {}}
            >
              {m.icon} {m.label}
            </motion.button>
          ))}
        </div>

        {/* Quote grid */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeCategory}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="grid grid-cols-1 md:grid-cols-2 gap-5"
          >
            {QUOTES[activeCategory].map((quote, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="glass rounded-2xl p-7 quote-card group relative"
              >
                <div
                  className="w-8 h-0.5 mb-4 rounded"
                  style={{ background: meta.color }}
                />
                <p className="text-white/80 text-lg leading-relaxed mb-4 font-light italic">
                  "{quote.text}"
                </p>
                <div className="flex items-center justify-between">
                  <p className="text-sm text-white/40">— {quote.author}</p>
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    onClick={() => copyQuote(quote.text, quote.author)}
                    className="text-white/20 hover:text-white transition-colors text-sm"
                  >
                    {copied === quote.text ? '✓ Copied' : '⧉ Copy'}
                  </motion.button>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>
    </main>
  );
}
