'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import Navbar from '@/components/Navbar';
import ParticleField from '@/components/ParticleField';
import ScrollReveal from '@/components/ScrollReveal';

const RESETS = {
  anxiety: {
    label: 'Anxiety Reset',
    icon: '😰',
    color: '#3AB8FF',
    steps: [
      { title: 'Ground Yourself', desc: 'Name 5 things you can see right now.', duration: 60 },
      { title: 'Box Breath', desc: 'In 4 counts. Hold 4. Out 4. Hold 4. Repeat.', duration: 90, hasBreathe: true },
      { title: 'Reality Check', desc: 'Will this matter in 5 years? Probably not. Breathe.', duration: 60 },
      { title: 'Release Statement', desc: 'Say aloud: "I release what I cannot control."', duration: 60 },
      { title: 'Reset Complete', desc: 'You are safe. You are here. You are okay.', duration: 30 },
    ],
  },
  anger: {
    label: 'Anger Reset',
    icon: '😤',
    color: '#FF3EA5',
    steps: [
      { title: 'Pause', desc: 'Stop. Put the phone down if needed. Just stop.', duration: 30 },
      { title: 'Cool Down Breath', desc: 'Breathe in through nose, out through mouth. Long exhale.', duration: 90, hasBreathe: true },
      { title: 'Zoom Out', desc: "You are bigger than this moment. This is temporary.", duration: 60 },
      { title: 'Redirect Energy', desc: 'Channel this into something productive later. For now, just breathe.', duration: 60 },
      { title: 'Return Calm', desc: "You chose peace over reaction. That's power.", duration: 30 },
    ],
  },
  rejection: {
    label: 'Rejection Reset',
    icon: '💔',
    color: '#5B2CFF',
    steps: [
      { title: 'Feel It', desc: "It's okay to hurt. Rejection is real. Don't suppress it.", duration: 60 },
      { title: 'Perspective', desc: 'Rejection redirects. This closed door means another opens.', duration: 60 },
      { title: 'Self Worth', desc: 'Your value was never determined by their yes or no.', duration: 60, hasBreathe: true },
      { title: 'Release', desc: 'Their opinion is just data. Not truth. Not final.', duration: 60 },
      { title: 'Move Forward', desc: 'You survived this. You will thrive beyond it.', duration: 30 },
    ],
  },
  overthinking: {
    label: 'Overthinking Reset',
    icon: '🌀',
    color: '#3AB8FF',
    steps: [
      { title: 'Pattern Interrupt', desc: 'Say "stop" out loud. Literally. Do it.', duration: 30 },
      { title: 'One Thing', desc: 'What is the one next action you can take right now? Just one.', duration: 60 },
      { title: 'Let Go of Perfect', desc: "Done is better than perfect. Action breaks the cycle.", duration: 60 },
      { title: 'Breath Reset', desc: 'Slow your breathing. Your thoughts follow your body.', duration: 90, hasBreathe: true },
      { title: 'Clarity', desc: 'Most of what you worry about never happens.', duration: 30 },
    ],
  },
  motivation: {
    label: 'Motivation Reset',
    icon: '⚡',
    color: '#E7D9C8',
    steps: [
      { title: 'Start Tiny', desc: 'Do just 2 minutes of the thing. Just 2. That is your only job.', duration: 60 },
      { title: 'Remember Why', desc: 'Why did you start? Reconnect with that reason.', duration: 60 },
      { title: 'Energy Breath', desc: 'Three deep power breaths. Inhale strength, exhale stagnation.', duration: 60, hasBreathe: true },
      { title: 'Identity', desc: "You are the type of person who does the work. Act from identity.", duration: 60 },
      { title: 'Go', desc: 'Close this. Open your work. Begin. Right now.', duration: 30 },
    ],
  },
};

type ResetKey = keyof typeof RESETS;

function BreathingCircle({ color }: { color: string }) {
  return (
    <div className="flex items-center justify-center my-4">
      <motion.div
        className="w-20 h-20 rounded-full"
        style={{ background: `radial-gradient(circle, ${color}40, transparent)`, border: `2px solid ${color}80` }}
        animate={{ scale: [1, 1.4, 1], opacity: [0.6, 1, 0.6] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
      />
    </div>
  );
}

export default function QuickResetPage() {
  const [selected, setSelected] = useState<ResetKey | null>(null);
  const [step, setStep] = useState(0);
  const [started, setStarted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const [done, setDone] = useState(false);

  const reset = RESETS[selected!];
  const currentStep = reset?.steps[step];

  const startStep = () => {
    if (!selected) return;
    setStarted(true);
    setTimeLeft(currentStep.duration);
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          if (step < reset.steps.length - 1) {
            setStep((s) => s + 1);
            setStarted(false);
          } else {
            setDone(true);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const selectReset = (key: ResetKey) => {
    setSelected(key);
    setStep(0);
    setStarted(false);
    setDone(false);
    setTimeLeft(0);
  };

  const goBack = () => {
    setSelected(null);
    setStep(0);
    setStarted(false);
    setDone(false);
  };

  return (
    <main className="min-h-screen bg-[#0B0B0B] overflow-x-hidden">
      <Navbar />
      <ParticleField count={30} />
      <div className="aura w-[400px] h-[400px] bg-[#5B2CFF] opacity-15 top-20 left-0" />

      <div className="relative z-10 container-custom pt-32 pb-20 px-6">
        {!selected ? (
          <>
            <ScrollReveal>
              <div className="text-center mb-16">
                <p className="text-sm text-[#FF3EA5] tracking-widest font-medium mb-4">EMERGENCY RESET</p>
                <h1 className="text-[clamp(40px,6vw,72px)] font-display font-bold mb-4">
                  5-Minute <span className="gradient-text">Reset</span>
                </h1>
                <p className="text-white/50 text-lg">For bad days. Pick your mode.</p>
              </div>
            </ScrollReveal>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 max-w-3xl mx-auto">
              {(Object.entries(RESETS) as [ResetKey, typeof RESETS[ResetKey]][]).map(([key, r], i) => (
                <ScrollReveal key={key} delay={i * 0.1}>
                  <motion.button
                    whileHover={{ y: -6, scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => selectReset(key)}
                    className="glass rounded-2xl p-8 text-left w-full hover-card"
                    style={{ borderColor: r.color + '30' }}
                    id={`reset-${key}-btn`}
                  >
                    <div
                      className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl mb-5"
                      style={{ background: r.color + '20', border: `1px solid ${r.color}40` }}
                    >
                      {r.icon}
                    </div>
                    <h3 className="font-display font-bold text-lg mb-1" style={{ color: r.color }}>
                      {r.label}
                    </h3>
                    <p className="text-white/40 text-sm">{r.steps.length} steps · ~5 min</p>
                  </motion.button>
                </ScrollReveal>
              ))}
            </div>
          </>
        ) : done ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center max-w-md mx-auto"
          >
            <div className="text-6xl mb-6">🌟</div>
            <h2 className="text-4xl font-display font-bold gradient-text mb-4">Reset Complete</h2>
            <p className="text-white/60 mb-8">You showed up. That matters more than you know.</p>
            <div className="flex flex-col gap-3">
              <button onClick={goBack} className="btn-primary w-full justify-center py-4" id="try-another-btn">
                <span>Try Another</span>
              </button>
              <a href="/experience">
                <button className="btn-ghost w-full justify-center py-4">Go Full 60 Min Reset</button>
              </a>
            </div>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-md mx-auto"
          >
            <button onClick={goBack} className="text-white/40 hover:text-white text-sm mb-8 transition-colors flex items-center gap-2">
              ← Back
            </button>

            <div className="flex items-center gap-3 mb-8">
              <span className="text-3xl">{reset.icon}</span>
              <h2 className="text-2xl font-display font-bold" style={{ color: reset.color }}>
                {reset.label}
              </h2>
            </div>

            {/* Progress dots */}
            <div className="flex gap-2 mb-10">
              {reset.steps.map((_, i) => (
                <div
                  key={i}
                  className="flex-1 h-1 rounded-full transition-all"
                  style={{ background: i <= step ? reset.color : 'rgba(255,255,255,0.1)' }}
                />
              ))}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -30 }}
                className="glass rounded-3xl p-8 text-center mb-8"
              >
                <p className="text-xs text-white/40 tracking-widest mb-4">STEP {step + 1} OF {reset.steps.length}</p>
                <h3 className="text-2xl font-display font-bold mb-4" style={{ color: reset.color }}>
                  {currentStep.title}
                </h3>
                <p className="text-white/70 leading-relaxed mb-6">{currentStep.desc}</p>

                {currentStep.hasBreathe && <BreathingCircle color={reset.color} />}

                {started && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="text-4xl font-display font-bold mb-4"
                    style={{ color: reset.color }}
                  >
                    {timeLeft}s
                  </motion.div>
                )}
              </motion.div>
            </AnimatePresence>

            {!started ? (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.97 }}
                onClick={startStep}
                className="btn-primary w-full justify-center py-5"
                id="step-start-btn"
              >
                <span>{step === 0 ? '▶ Begin' : '▶ Continue'}</span>
              </motion.button>
            ) : (
              <div className="progress-bar">
                <motion.div
                  className="progress-fill"
                  style={{ background: reset.color }}
                  animate={{ width: `${(1 - timeLeft / currentStep.duration) * 100}%` }}
                />
              </div>
            )}
          </motion.div>
        )}
      </div>
    </main>
  );
}
