'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useState, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { MODULE_DATA } from '@/lib/data';
import { getProgress, saveProgress } from '@/lib/storage';
import ParticleField from '@/components/ParticleField';

const TOTAL_TIME = 60 * 60; // 60 minutes in seconds
const MODULE_DURATION = 10 * 60; // 10 min per module

const AMBIENT_TRACKS = [
  { id: 'rain', label: '🌧 Rain Night', freq: 200, type: 'lowpass' as BiquadFilterType },
  { id: 'synth', label: '🎹 Soft Synth', freq: 800, type: 'bandpass' as BiquadFilterType },
  { id: 'ocean', label: '🌊 Ocean Calm', freq: 400, type: 'lowpass' as BiquadFilterType },
  { id: 'focus', label: '🎵 Deep Focus', freq: 100, type: 'lowpass' as BiquadFilterType },
  { id: 'silence', label: '🔇 Silence', freq: 0, type: 'lowpass' as BiquadFilterType },
];

function formatTime(secs: number) {
  const m = Math.floor(secs / 60).toString().padStart(2, '0');
  const s = (secs % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

export default function ExperiencePage() {
  const router = useRouter();
  const [started, setStarted] = useState(false);
  const [paused, setPaused] = useState(false);
  const [timeLeft, setTimeLeft] = useState(TOTAL_TIME);
  const [currentModule, setCurrentModule] = useState(0);
  const [promptIdx, setPromptIdx] = useState(0);
  const [moodBefore, setMoodBefore] = useState(5);
  const [showMoodCheck, setShowMoodCheck] = useState(true);
  const [fearText, setFearText] = useState('');
  const [fearDissolved, setFearDissolved] = useState(false);
  const [soundTrack, setSoundTrack] = useState('silence');
  const [volume, setVolume] = useState(0.5);
  const [showExit, setShowExit] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [breathPhase, setBreathPhase] = useState<'in' | 'hold' | 'out'>('in');
  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const breathRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Load saved progress
  useEffect(() => {
    const progress = getProgress();
    if (progress.currentModule > 0 && progress.startedAt) {
      const elapsed = Math.floor((Date.now() - progress.startedAt) / 1000);
      const remaining = Math.max(0, TOTAL_TIME - elapsed);
      setTimeLeft(remaining);
      setCurrentModule(Math.min(5, Math.floor((TOTAL_TIME - remaining) / MODULE_DURATION)));
    }
  }, []);

  // Timer
  useEffect(() => {
    if (!started || paused) return;
    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        const next = prev - 1;
        const mod = Math.min(5, Math.floor((TOTAL_TIME - next) / MODULE_DURATION));
        setCurrentModule(mod);
        saveProgress({ currentModule: mod, startedAt: Date.now() - (TOTAL_TIME - next) * 1000 });
        if (next <= 0) {
          clearInterval(timerRef.current!);
          router.push('/complete');
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(timerRef.current!);
  }, [started, paused, router]);

  // Breathing animation
  useEffect(() => {
    if (!started) return;
    const phases: Array<'in' | 'hold' | 'out'> = ['in', 'hold', 'out'];
    let i = 0;
    breathRef.current = setInterval(() => {
      i = (i + 1) % 3;
      setBreathPhase(phases[i]);
    }, 4000);
    return () => clearInterval(breathRef.current!);
  }, [started]);

  // Prompt cycling
  useEffect(() => {
    if (!started) return;
    const t = setInterval(() => {
      setPromptIdx((p) => (p + 1) % MODULE_DATA[currentModule].prompts.length);
    }, 8000);
    return () => clearInterval(t);
  }, [started, currentModule]);

  // Audio
  const startAudio = useCallback((trackId: string, vol: number) => {
    if (trackId === 'silence') {
      if (gainRef.current) gainRef.current.gain.value = 0;
      return;
    }
    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioContext();
    }
    const ctx = audioCtxRef.current;
    const track = AMBIENT_TRACKS.find((t) => t.id === trackId);
    if (!track) return;

    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = track.type;
    filter.frequency.value = track.freq;

    const gain = ctx.createGain();
    gain.gain.value = vol * 0.3;
    gainRef.current = gain;

    source.connect(filter).connect(gain).connect(ctx.destination);
    source.start();
  }, []);

  useEffect(() => {
    if (started) startAudio(soundTrack, volume);
  }, [soundTrack, started, volume, startAudio]);

  const handleStart = () => {
    saveProgress({ startedAt: Date.now(), moodBefore, currentModule: 0 });
    setShowMoodCheck(false);
    setStarted(true);
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const dissolve = () => {
    if (!fearText.trim()) return;
    setFearDissolved(true);
    setTimeout(() => { setFearText(''); setFearDissolved(false); }, 3000);
  };

  const progress = ((TOTAL_TIME - timeLeft) / TOTAL_TIME) * 100;
  const module = MODULE_DATA[currentModule];
  const moduleProgress = ((TOTAL_TIME - timeLeft - currentModule * MODULE_DURATION) / MODULE_DURATION) * 100;

  const breathScale = breathPhase === 'in' ? 1.4 : breathPhase === 'hold' ? 1.4 : 1;
  const breathLabel = breathPhase === 'in' ? 'Breathe In' : breathPhase === 'hold' ? 'Hold' : 'Release';

  // Mood check screen
  if (showMoodCheck) {
    return (
      <div className="min-h-screen bg-[#0B0B0B] flex items-center justify-center px-6 relative overflow-hidden">
        <ParticleField count={40} />
        <div className="aura w-[400px] h-[400px] bg-[#5B2CFF] opacity-20 top-0 left-0" />
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass rounded-3xl p-10 max-w-md w-full text-center relative z-10"
        >
          <div className="text-5xl mb-6">🌙</div>
          <h2 className="text-2xl font-display font-bold mb-2">Before We Begin</h2>
          <p className="text-white/50 mb-8 text-sm">How are you feeling right now?</p>

          <div className="mb-8">
            <div className="flex justify-between text-xs text-white/40 mb-3">
              <span>Heavy</span>
              <span className="text-white font-bold text-2xl">{moodBefore}/10</span>
              <span>Good</span>
            </div>
            <input
              type="range" min={1} max={10} value={moodBefore}
              onChange={(e) => setMoodBefore(Number(e.target.value))}
              className="mood-slider w-full"
            />
          </div>

          <p className="text-white/50 text-sm mb-8 leading-relaxed">
            Whatever you're feeling is valid. You're here, and that's the first step.
          </p>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.97 }}
            onClick={handleStart}
            className="btn-primary w-full justify-center py-5 glow-purple"
            id="begin-experience-btn"
          >
            <span>▶ Begin The Reset</span>
          </motion.button>

          <p className="text-xs text-white/20 mt-4">Headphones recommended</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen relative overflow-hidden flex flex-col"
      style={{ background: `radial-gradient(ellipse at center, ${module.color}10 0%, #0B0B0B 70%)` }}
    >
      <ParticleField count={50} />

      {/* Ambient aura */}
      <div
        className="aura w-[800px] h-[800px] top-[-200px] left-1/2 -translate-x-1/2 pointer-events-none"
        style={{ background: module.color, opacity: 0.08 }}
      />

      {/* Top bar */}
      <div className="relative z-10 flex items-center justify-between px-6 py-4 glass-dark">
        <div className="flex items-center gap-4">
          <span className="font-display font-bold tracking-widest gradient-text text-sm">IDGAF</span>
          <span className="text-white/20">|</span>
          <span className="text-white/50 text-sm">{module.icon} {module.title}</span>
        </div>
        <div className="flex items-center gap-3">
          {/* Sound */}
          <select
            value={soundTrack}
            onChange={(e) => setSoundTrack(e.target.value)}
            className="bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white/70 outline-none cursor-pointer"
          >
            {AMBIENT_TRACKS.map((t) => (
              <option key={t.id} value={t.id} className="bg-[#1E1E1E]">{t.label}</option>
            ))}
          </select>
          <input
            type="range" min={0} max={1} step={0.05} value={volume}
            onChange={(e) => setVolume(Number(e.target.value))}
            className="mood-slider w-20"
          />
          <button onClick={toggleFullscreen} className="text-white/40 hover:text-white transition-colors text-sm">
            {isFullscreen ? '⊡' : '⛶'}
          </button>
          <button onClick={() => setShowExit(true)} className="text-white/40 hover:text-white/80 transition-colors text-sm">
            ✕
          </button>
        </div>
      </div>

      {/* Progress bar */}
      <div className="relative z-10 px-6 py-2">
        <div className="flex items-center gap-3 mb-1">
          <span className="text-xs text-white/30">Module {currentModule + 1} of 6</span>
          <span className="text-xs text-white/30 ml-auto">{module.duration}</span>
        </div>
        <div className="progress-bar">
          <motion.div
            className="progress-fill"
            style={{ width: `${progress}%` }}
            animate={{ width: `${progress}%` }}
          />
        </div>
        <div className="flex gap-1 mt-2">
          {MODULE_DATA.map((m, i) => (
            <div
              key={i}
              className="flex-1 h-1 rounded-full transition-all"
              style={{
                background: i < currentModule ? m.color : i === currentModule ? m.color + '80' : 'rgba(255,255,255,0.1)'
              }}
            />
          ))}
        </div>
      </div>

      {/* Main content */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 py-8 gap-12">
        {/* Timer */}
        <motion.div
          animate={{ scale: paused ? 0.95 : 1 }}
          className="text-center"
        >
          <div className="text-[clamp(60px,10vw,100px)] font-display font-bold leading-none"
            style={{ color: module.color, textShadow: `0 0 40px ${module.color}60` }}
          >
            {formatTime(timeLeft)}
          </div>
          <p className="text-white/30 text-sm mt-2">{paused ? 'Paused' : 'Remaining'}</p>
        </motion.div>

        {/* Breathing circle */}
        <div className="relative flex items-center justify-center">
          {[3, 2, 1].map((ring) => (
            <motion.div
              key={ring}
              className="absolute rounded-full border"
              style={{ borderColor: module.color + '30' }}
              animate={{ scale: breathScale * ring * 0.5, opacity: 0.2 / ring }}
              transition={{ duration: 3, ease: 'easeInOut' }}
            />
          ))}
          <motion.div
            className="w-40 h-40 rounded-full flex items-center justify-center flex-col gap-2"
            style={{ background: `radial-gradient(circle, ${module.color}30, transparent)`, border: `2px solid ${module.color}50` }}
            animate={{ scale: breathScale }}
            transition={{ duration: 4, ease: 'easeInOut' }}
          >
            <span className="text-4xl">{module.icon}</span>
            <span className="text-xs text-white/60">{breathLabel}</span>
          </motion.div>
        </div>

        {/* Animated prompt */}
        <div className="max-w-2xl text-center">
          <AnimatePresence mode="wait">
            <motion.p
              key={`${currentModule}-${promptIdx}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.8 }}
              className="text-[clamp(22px,4vw,42px)] font-display font-light text-white/90 leading-tight"
            >
              {module.prompts[promptIdx]}
            </motion.p>
          </AnimatePresence>
          <motion.p
            key={`inst-${currentModule}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
            className="text-sm text-white/40 mt-6 max-w-lg mx-auto leading-relaxed"
          >
            {module.instruction}
          </motion.p>
        </div>

        {/* Module 3: Fear input */}
        {module.hasInput && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass rounded-2xl p-6 max-w-sm w-full text-center"
          >
            <p className="text-white/50 text-sm mb-4">Type one fear. Watch it dissolve.</p>
            <AnimatePresence>
              {!fearDissolved ? (
                <motion.div exit={{ opacity: 0, scale: 0 }}>
                  <input
                    type="text"
                    value={fearText}
                    onChange={(e) => setFearText(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && dissolve()}
                    placeholder="Write your fear here..."
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white/80 text-center outline-none focus:border-[#5B2CFF] transition-colors text-sm mb-4"
                  />
                  <button onClick={dissolve} className="btn-primary w-full justify-center py-3 text-sm">
                    <span>Dissolve It</span>
                  </button>
                </motion.div>
              ) : (
                <motion.div
                  initial={{ scale: 1, opacity: 1 }}
                  animate={{ scale: 3, opacity: 0 }}
                  transition={{ duration: 2 }}
                  className="text-white/60 text-lg py-6"
                >
                  {fearText}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}

        {/* Controls */}
        <div className="flex items-center gap-4">
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setPaused(!paused)}
            className="glass rounded-full w-16 h-16 flex items-center justify-center text-2xl hover:bg-white/10 transition-colors"
            id="pause-btn"
          >
            {paused ? '▶' : '⏸'}
          </motion.button>
          <div className="text-center">
            <p className="text-xs text-white/30">Module {currentModule + 1}/6</p>
            <p className="text-sm text-white/60">{module.title}</p>
          </div>
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowExit(true)}
            className="glass rounded-full w-12 h-12 flex items-center justify-center text-lg hover:bg-white/10 transition-colors text-white/40"
          >
            ✕
          </motion.button>
        </div>
      </div>

      {/* Module list sidebar hint */}
      <div className="relative z-10 px-6 pb-6">
        <div className="flex gap-2 overflow-x-auto pb-2">
          {MODULE_DATA.map((m, i) => (
            <div
              key={i}
              className={`flex-shrink-0 rounded-xl px-4 py-2 text-xs transition-all ${
                i === currentModule
                  ? 'text-white font-semibold'
                  : i < currentModule
                  ? 'text-white/30'
                  : 'text-white/20'
              }`}
              style={{
                background: i === currentModule ? m.color + '20' : 'transparent',
                border: `1px solid ${i === currentModule ? m.color + '50' : 'transparent'}`,
              }}
            >
              {m.icon} {m.title.split(' ')[0]}
            </div>
          ))}
        </div>
      </div>

      {/* Exit modal */}
      <AnimatePresence>
        {showExit && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center px-6"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="glass rounded-3xl p-10 max-w-sm w-full text-center"
            >
              <h3 className="text-2xl font-display font-bold mb-3">Exit Reset?</h3>
              <p className="text-white/50 text-sm mb-8">Your progress will be saved. You can resume anytime.</p>
              <div className="flex flex-col gap-3">
                <button onClick={() => setShowExit(false)} className="btn-primary w-full justify-center py-4">
                  <span>Continue Reset</span>
                </button>
                <button
                  onClick={() => router.push('/')}
                  className="btn-ghost w-full justify-center py-4"
                >
                  Exit & Save
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
