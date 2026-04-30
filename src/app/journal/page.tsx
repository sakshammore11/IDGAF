'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import ScrollReveal from '@/components/ScrollReveal';
import ParticleField from '@/components/ParticleField';
import { getJournalEntries, saveJournalEntry, deleteJournalEntry, JournalEntry } from '@/lib/storage';

export default function JournalPage() {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [heavy, setHeavy] = useState('');
  const [release, setRelease] = useState('');
  const [matters, setMatters] = useState('');
  const [mood, setMood] = useState(5);
  const [saved, setSaved] = useState(false);
  const [view, setView] = useState<'write' | 'entries'>('write');

  useEffect(() => {
    setEntries(getJournalEntries());
  }, []);

  const handleSave = () => {
    if (!heavy && !release && !matters) return;
    const entry = saveJournalEntry({ heavy, release, matters, mood });
    if (entry) setEntries((p) => [entry, ...p]);
    setHeavy(''); setRelease(''); setMatters('');
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const handleDelete = (id: string) => {
    deleteJournalEntry(id);
    setEntries((p) => p.filter((e) => e.id !== id));
  };

  return (
    <main className="min-h-screen bg-[#0B0B0B] overflow-x-hidden">
      <Navbar />
      <ParticleField count={30} />
      <div className="aura w-[500px] h-[500px] bg-[#5B2CFF] opacity-10 top-0 right-0" />

      <div className="relative z-10 container-custom pt-32 pb-20 px-6 max-w-2xl">
        <ScrollReveal>
          <div className="mb-12">
            <p className="text-sm text-[#5B2CFF] tracking-widest font-medium mb-4">PRIVATE SPACE</p>
            <h1 className="text-[clamp(40px,6vw,72px)] font-display font-bold mb-2">
              Journal <span className="gradient-text">Vault</span>
            </h1>
            <p className="text-white/40">Write it out. Release it. Move on.</p>
          </div>
        </ScrollReveal>

        {/* Tab switcher */}
        <div className="flex gap-2 mb-10 glass rounded-full p-1 max-w-xs">
          {(['write', 'entries'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setView(tab)}
              className={`flex-1 py-2.5 rounded-full text-sm font-medium transition-all ${
                view === tab ? 'bg-[#5B2CFF] text-white' : 'text-white/40 hover:text-white'
              }`}
            >
              {tab === 'write' ? '✏️ Write' : `📚 Entries (${entries.length})`}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {view === 'write' ? (
            <motion.div
              key="write"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
            >
              {/* Mood */}
              <div className="glass rounded-2xl p-6 mb-5">
                <p className="text-white/60 text-sm mb-3">Current mood</p>
                <div className="flex justify-between text-xs text-white/40 mb-2">
                  <span>Heavy</span>
                  <span className="text-white font-bold">{mood}/10</span>
                  <span>Light</span>
                </div>
                <input type="range" min={1} max={10} value={mood}
                  onChange={(e) => setMood(Number(e.target.value))} className="mood-slider w-full" />
              </div>

              {[
                { label: 'What is heavy today?', value: heavy, set: setHeavy, placeholder: 'Let it all out. No filter needed...' },
                { label: 'What can be released?', value: release, set: setRelease, placeholder: "What are you holding that isn't yours to carry..." },
                { label: 'What truly matters now?', value: matters, set: setMatters, placeholder: 'Strip it back. What actually matters...' },
              ].map((field, i) => (
                <ScrollReveal key={i} delay={i * 0.1}>
                  <div className="mb-5">
                    <label className="text-white/60 text-sm block mb-2 font-medium">{field.label}</label>
                    <textarea
                      className="journal-textarea"
                      placeholder={field.placeholder}
                      value={field.value}
                      onChange={(e) => field.set(e.target.value)}
                    />
                  </div>
                </ScrollReveal>
              ))}

              <motion.button
                whileHover={{ scale: 1.02, y: -2 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleSave}
                className="btn-primary w-full justify-center py-5 mt-4"
                id="journal-save-btn"
              >
                <span>{saved ? '✓ Saved' : 'Save Entry'}</span>
              </motion.button>

              {saved && (
                <motion.p
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-center text-[#5B2CFF] text-sm mt-3"
                >
                  ✓ Entry saved. Release acknowledged.
                </motion.p>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="entries"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              {entries.length === 0 ? (
                <div className="text-center py-20 text-white/30">
                  <div className="text-5xl mb-4">📓</div>
                  <p>No entries yet. Start writing.</p>
                </div>
              ) : (
                <div className="flex flex-col gap-5">
                  {entries.map((entry, i) => (
                    <motion.div
                      key={entry.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className="glass rounded-2xl p-6 relative group"
                    >
                      <div className="flex items-center justify-between mb-4">
                        <p className="text-xs text-white/30">
                          {new Date(entry.date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                        </p>
                        <div className="flex items-center gap-3">
                          <span className="text-xs text-[#5B2CFF]">Mood: {entry.mood}/10</span>
                          <button
                            onClick={() => handleDelete(entry.id)}
                            className="text-white/20 hover:text-red-400 transition-colors text-sm opacity-0 group-hover:opacity-100"
                          >
                            ✕
                          </button>
                        </div>
                      </div>
                      {entry.heavy && (
                        <div className="mb-3">
                          <p className="text-xs text-white/30 mb-1">What was heavy</p>
                          <p className="text-white/70 text-sm leading-relaxed">{entry.heavy}</p>
                        </div>
                      )}
                      {entry.release && (
                        <div className="mb-3">
                          <p className="text-xs text-white/30 mb-1">Released</p>
                          <p className="text-white/70 text-sm leading-relaxed">{entry.release}</p>
                        </div>
                      )}
                      {entry.matters && (
                        <div>
                          <p className="text-xs text-white/30 mb-1">What matters</p>
                          <p className="text-white/70 text-sm leading-relaxed">{entry.matters}</p>
                        </div>
                      )}
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}
