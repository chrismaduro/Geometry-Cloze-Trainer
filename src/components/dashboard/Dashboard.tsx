import React from 'react';
import { PosterDeck, VocabularyItem, UserStats } from '../../types';
import { Play, Sparkles, BookOpen, Layers, Award, CheckCircle2, ArrowRight } from 'lucide-react';

interface DashboardProps {
  posters: PosterDeck[];
  vocabulary: VocabularyItem[];
  stats: UserStats;
  onLaunchLevel: (posterId: number) => void;
  onNavigate: (view: 'posters' | 'stats') => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  posters,
  vocabulary,
  stats,
  onLaunchLevel,
  onNavigate,
}) => {
  const poster7Items = vocabulary.filter((v) => v.posterId === 7);
  const masteredCount = vocabulary.filter((v) => v.stage >= 2).length;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8 text-white">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-cyan-500/30 p-8 shadow-2xl">
        <div className="absolute -right-10 -bottom-10 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -left-10 -top-10 w-96 h-96 bg-pink-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-mono">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Spaced Repetition & Geometry Dash Trainer</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-teal-200 to-indigo-300">
            Master Vocabulary Through Rhythm & Active Recall
          </h2>

          <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
            Study your handwritten definitions (Poster 7 pre-loaded). Experience scaffolded cloze deletion where sentences gradually blank out letters and words as you progress through neon levels.
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-4">
            <button
              onClick={() => onLaunchLevel(7)}
              className="flex items-center gap-3 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-cyan-500 to-teal-500 text-slate-950 font-extrabold shadow-lg shadow-cyan-500/30 hover:scale-105 transition-all text-sm uppercase tracking-wider"
            >
              <Play className="w-5 h-5 fill-slate-950" />
              <span>Play Level 1 (Poster 7)</span>
            </button>

            <button
              onClick={() => onNavigate('posters')}
              className="flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-slate-800/80 border border-slate-700 text-white font-semibold hover:bg-slate-800 transition-all text-sm"
            >
              <Layers className="w-4 h-4 text-cyan-400" />
              <span>Manage Posters & Decks</span>
            </button>
          </div>
        </div>
      </div>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900/80 border border-slate-800 p-5 rounded-2xl space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs font-mono">
            <span>POSTER 7 PROGRESS</span>
            <BookOpen className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-bold text-white">
            {poster7Items.filter((i) => i.stage >= 2).length} / {poster7Items.length}
          </div>
          <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
            <div
              className="bg-cyan-500 h-full transition-all"
              style={{
                width: `${(poster7Items.filter((i) => i.stage >= 2).length / poster7Items.length) * 100}%`,
              }}
            />
          </div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 p-5 rounded-2xl space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs font-mono">
            <span>WORDS MASTERED</span>
            <Award className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold text-white">{masteredCount} Total</div>
          <p className="text-xs text-slate-400">Active recall retention active</p>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 p-5 rounded-2xl space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs font-mono">
            <span>STUDY STREAK</span>
            <span className="text-amber-400 font-bold">{stats.streak} Days</span>
          </div>
          <div className="text-2xl font-bold text-amber-400">🔥 On Fire</div>
          <p className="text-xs text-slate-400">Keep daily engagement high</p>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 p-5 rounded-2xl space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs font-mono">
            <span>SCAFFOLDING STAGES</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-sm font-semibold text-emerald-400">0: Learn → 3: Hard Cloze</div>
          <p className="text-xs text-slate-400">Adapts to your error rate</p>
        </div>
      </div>

      {/* Level / Poster Decks Section */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold tracking-tight text-white">Poster Levels & Decks</h3>
            <p className="text-xs text-slate-400">Poster 7 is ready to play. Unlock and add Posters 8, 9, 11.</p>
          </div>
          <button
            onClick={() => onNavigate('posters')}
            className="text-xs text-cyan-400 hover:underline flex items-center gap-1 font-semibold"
          >
            <span>View All Decks</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {posters.map((poster) => {
            const items = vocabulary.filter((v) => v.posterId === poster.id);
            const isLevel1 = poster.id === 7;

            return (
              <div
                key={poster.id}
                className={`rounded-2xl border p-6 flex flex-col justify-between transition-all relative overflow-hidden bg-slate-900/90 ${
                  isLevel1 ? 'border-cyan-500/60 shadow-lg shadow-cyan-500/10' : 'border-slate-800'
                }`}
              >
                {isLevel1 && (
                  <div className="absolute top-0 right-0 bg-cyan-500 text-slate-950 text-[10px] font-extrabold px-3 py-1 rounded-bl-xl tracking-wider">
                    LEVEL 1 ACTIVE
                  </div>
                )}

                <div className="space-y-4">
                  <div className="w-12 h-12 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-cyan-400 font-extrabold text-lg">
                    {poster.id}
                  </div>

                  <div>
                    <h4 className="text-lg font-bold text-white">{poster.title}</h4>
                    <p className="text-xs text-slate-400">{poster.subtitle}</p>
                  </div>

                  <div className="space-y-1 pt-2 border-t border-slate-800">
                    <div className="flex justify-between text-xs text-slate-400 font-mono">
                      <span>Vocabulary Items:</span>
                      <span className="text-white font-bold">{items.length} words</span>
                    </div>
                    <div className="flex justify-between text-xs text-slate-400 font-mono">
                      <span>Mastery:</span>
                      <span className="text-cyan-400 font-bold">
                        {items.filter((i) => i.stage >= 2).length} / {items.length}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-6">
                  <button
                    onClick={() => onLaunchLevel(poster.id)}
                    className={`w-full py-3 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all ${
                      isLevel1
                        ? 'bg-gradient-to-r from-cyan-500 to-teal-500 text-slate-950 shadow-lg shadow-cyan-500/30 hover:opacity-90'
                        : 'bg-slate-800 hover:bg-slate-700 text-white border border-slate-700'
                    }`}
                  >
                    <Play className="w-4 h-4 fill-current" />
                    <span>Launch Level ({poster.title})</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
