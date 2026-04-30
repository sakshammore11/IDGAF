'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getProgress, updateStreak, resetProgress } from '@/lib/storage';
import ParticleField from '@/components/ParticleField';
import Link from 'next/link';

function ConfettiPiece({ i }: { i: number }) {
  const colors = ['#5B2CFF', '#FF3EA5', '#3AB8FF', '#E7D9C8', '#ffffff'];
  return (
    <motion.div
      className="fixed pointer-events-none rounded-sm"
      style={{
        width: Math.random() * 10 + 5,
        height: Math.random() * 10 + 5,
        left: `${Math.random() * 100}%`,
        top: -20,
        background: colors[i % colors.length],
        zIndex: 100,
      }}
      animate={{
        y: ['0vh', '110vh'],
        rotate: [0, 360 + Math.random() * 360],
        x: [0, (Math.random() - 0.5) * 200],
      }}
      transition={{
        duration: 3 + Math.random() * 2,
        delay: Math.random() * 2,
        ease: 'easeIn',
      }}
    />
  );
}

export default function CompletePage() {
  const router = useRouter();
  const [streak, setStreak] = useState(0);
  const [totalSessions, setTotalSessions] = useState(0);
  const [moodBefore, setMoodBefore] = useState(5);
  const [moodAfter, setMoodAfter] = useState(9);
  const [userName, setUserName] = useState('');
  const [showCert, setShowCert] = useState(false);
  const [confetti, setConfetti] = useState(true);

  useEffect(() => {
    const progress = getProgress();
    const s = updateStreak();
    setStreak(s);
    setTotalSessions(progress.totalSessions || 1);
    setMoodBefore(progress.moodBefore || 5);
    setTimeout(() => setConfetti(false), 5000);
    resetProgress();
  }, []);

  const moodShift = Math.round(((moodAfter - moodBefore) / (10 - moodBefore)) * 100);

  const handleDownloadCert = () => {
    setShowCert(true);
    setTimeout(() => {
      const el = document.getElementById('certificate');
      if (el) {
        const win = window.open('', '_blank');
        win?.document.write(el.outerHTML);
        win?.print();
      }
    }, 500);
  };

  const stats = [
    { label: 'Minutes Completed', value: '60', icon: '⏱️', color: '#5B2CFF' },
    { label: 'Day Streak', value: `${streak}`, icon: '🔥', color: '#FF3EA5' },
    { label: 'Mood Shift', value: `+${Math.max(0, moodShift)}%`, icon: '📈', color: '#3AB8FF' },
    { label: 'Total Sessions', value: `${totalSessions}`, icon: '✓', color: '#E7D9C8' },
  ];

  return (
    <main className="min-h-screen bg-[#0B0B0B] overflow-x-hidden relative">
      {/* Confetti */}
      {confetti && Array.from({ length: 60 }).map((_, i) => <ConfettiPiece key={i} i={i} />)}

      {/* Background */}
      <div className="fixed inset-0 pointer-events-none">
        <ParticleField count={60} />
        <div className="aura w-[600px] h-[600px] bg-[#5B2CFF] opacity-25 top-[-100px] left-1/2 -translate-x-1/2" />
        <div className="aura w-[400px] h-[400px] bg-[#FF3EA5] opacity-15 bottom-0 right-0" style={{ animationDelay: '-3s' }} />
        {/* Silver sunrise effect */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 3 }}
          className="absolute bottom-0 left-0 right-0 h-48"
          style={{ background: 'linear-gradient(to top, rgba(231,217,200,0.1), transparent)' }}
        />
      </div>

      <div className="relative z-10 container-custom py-24 px-6">
        {/* Main reveal */}
        <div className="text-center mb-20">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, ease: [0.4, 0, 0.2, 1] }}
            className="mb-8"
          >
            <div className="text-7xl mb-6">✨</div>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.8 }}
            className="text-[clamp(48px,10vw,120px)] font-display font-bold leading-none text-glow-white gradient-text mb-6"
          >
            YOU FEEL LIGHT.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9 }}
            className="text-xl text-white/60 max-w-xl mx-auto leading-relaxed mb-4"
          >
            Nothing trivial owns your mind anymore.
          </motion.p>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2 }}
            className="text-white/30 text-sm"
          >
            Made with ♥ by <span className="text-[#5B2CFF]">Saksham More</span>
          </motion.p>
        </div>

        {/* Mood check after */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.4 }}
          className="glass rounded-3xl p-8 max-w-sm mx-auto text-center mb-12"
        >
          <p className="text-white/60 text-sm mb-4">How are you feeling now?</p>
          <div className="flex justify-between text-xs text-white/40 mb-3">
            <span>Heavy</span>
            <span className="text-white font-bold text-2xl">{moodAfter}/10</span>
            <span>Free</span>
          </div>
          <input
            type="range" min={1} max={10} value={moodAfter}
            onChange={(e) => setMoodAfter(Number(e.target.value))}
            className="mood-slider w-full"
          />
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.6 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-16"
        >
          {stats.map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 1.6 + i * 0.15 }}
              className="glass rounded-2xl p-6 text-center hover-card"
              style={{ borderColor: stat.color + '30' }}
            >
              <div className="text-3xl mb-2">{stat.icon}</div>
              <div className="text-3xl font-display font-bold mb-1" style={{ color: stat.color }}>
                {stat.value}
              </div>
              <div className="text-xs text-white/40">{stat.label}</div>
            </motion.div>
          ))}
        </motion.div>

        {/* Certificate name input */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 2 }}
          className="max-w-md mx-auto mb-12"
        >
          <input
            type="text"
            placeholder="Your name for the certificate..."
            value={userName}
            onChange={(e) => setUserName(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white text-center outline-none focus:border-[#5B2CFF] transition-colors"
          />
        </motion.div>

        {/* Action buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 2.2 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-20"
        >
          <Link href="/experience">
            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }} className="btn-primary" id="restart-btn">
              <span>↺ Restart</span>
            </motion.button>
          </Link>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => {
              if (navigator.share) {
                navigator.share({ title: 'IDGAF — The 60 Minute Reset', text: 'I just completed the 60-minute reset and feel completely free. Try it.', url: window.location.origin });
              }
            }}
            className="btn-ghost"
            id="share-btn"
          >
            ↗ Share
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.97 }}
            onClick={handleDownloadCert}
            className="btn-ghost"
            id="cert-btn"
          >
            ↓ Certificate
          </motion.button>
          <Link href="/">
            <button className="btn-ghost" id="home-btn">← Home</button>
          </Link>
        </motion.div>
      </div>

      {/* Certificate (hidden, for print) */}
      <AnimatePresence>
        {showCert && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-6"
            onClick={() => setShowCert(false)}
          >
            <motion.div
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              id="certificate"
              className="max-w-lg w-full text-center p-12 rounded-3xl relative overflow-hidden"
              style={{ background: 'linear-gradient(135deg, #1E1E1E, #0B0B0B)', border: '1px solid rgba(91,44,255,0.3)' }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="text-4xl mb-4">✨</div>
              <p className="text-[#5B2CFF] text-sm tracking-widest font-medium mb-6">IDGAF — THE 60 MINUTE RESET</p>
              <div className="divider mb-6" />
              <p className="text-white/60 text-sm mb-3">This certifies that</p>
              <h2 className="text-4xl font-display font-bold gradient-text mb-3">
                {userName || 'The Unbothered One'}
              </h2>
              <p className="text-white/60 text-sm mb-6">has successfully completed the</p>
              <h3 className="text-2xl font-display font-semibold text-white mb-2">IDGAF 60 Minute Reset</h3>
              <p className="text-white/40 text-sm mb-8">and is hereby certified</p>
              <div className="text-3xl font-display font-bold gradient-text-warm mb-8">
                Certified Unbothered™
              </div>
              <div className="divider mb-6" />
              <p className="text-white/30 text-xs">{new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
              <p className="text-white/20 text-xs mt-2">Made by Saksham More</p>
              <button onClick={() => setShowCert(false)} className="absolute top-4 right-4 text-white/40 hover:text-white">✕</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
