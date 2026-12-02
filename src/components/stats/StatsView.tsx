import React from 'react';
import { UserStats, VocabularyItem } from '../../types';
import { BarChart3, Award, Flame, CheckCircle2, TrendingUp, Zap } from 'lucide-react';

interface StatsViewProps {
  stats: UserStats;
  vocabulary: VocabularyItem[];
}

export const StatsView: React.FC<StatsViewProps> = ({ stats, vocabulary }) => {
  const totalWords = vocabulary.length;
  const masteredWords = vocabulary.filter((v) => v.stage >= 2).length;
  const learningWords = vocabulary.filter((v) => v.stage === 1).length;
  const newWords = vocabulary.filter((v) => v.stage === 0).length;

  const totalAttempts = vocabulary.reduce((acc, v) => acc + v.totalAttempts, 0);
  const correctAttempts = vocabulary.reduce((acc, v) => acc + v.correctAttempts, 0);
  const accuracyRate = totalAttempts > 0 ? Math.round((correctAttempts / totalAttempts) * 100) : 100;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8 text-white">
      <div>
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Performance & SRS Analytics</h2>
        <p className="text-xs text-slate-400">Track your spaced repetition retention, active recall accuracy, and level mastery.</p>
      </div>

      {/* Top Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900/90 border border-slate-800 p-6 rounded-2xl space-y-2 shadow-lg">
          <div className="flex items-center justify-between text-slate-400 text-xs font-mono">
            <span>TOTAL STREAK</span>
            <Flame className="w-5 h-5 text-amber-400 fill-amber-400" />
          </div>
          <div className="text-3xl font-extrabold text-amber-400">{stats.streak} Days</div>
          <p className="text-xs text-slate-400">Consistent daily review</p>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 p-6 rounded-2xl space-y-2 shadow-lg">
          <div className="flex items-center justify-between text-slate-400 text-xs font-mono">
            <span>ACCURACY RATE</span>
            <TrendingUp className="w-5 h-5 text-emerald-400" />
          </div>
          <div className="text-3xl font-extrabold text-emerald-400">{accuracyRate}%</div>
          <p className="text-xs text-slate-400">{correctAttempts} of {totalAttempts} correct</p>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 p-6 rounded-2xl space-y-2 shadow-lg">
          <div className="flex items-center justify-between text-slate-400 text-xs font-mono">
            <span>MASTERED WORDS</span>
            <Award className="w-5 h-5 text-cyan-400" />
          </div>
          <div className="text-3xl font-extrabold text-cyan-400">{masteredWords} / {totalWords}</div>
          <p className="text-xs text-slate-400">Stage 2 & 3 cloze mastery</p>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 p-6 rounded-2xl space-y-2 shadow-lg">
          <div className="flex items-center justify-between text-slate-400 text-xs font-mono">
            <span>XP EARNED</span>
            <Zap className="w-5 h-5 text-purple-400" />
          </div>
          <div className="text-3xl font-extrabold text-purple-400">{stats.totalXP} XP</div>
          <p className="text-xs text-slate-400">Level completion bonus</p>
        </div>
      </div>

      {/* SRS Breakdown */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-6">
        <h3 className="text-lg font-bold flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-cyan-400" />
          <span>Spaced Repetition Scaffolding Stages</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-slate-950/60 border border-slate-800 p-5 rounded-xl space-y-2">
            <div className="text-xs font-mono text-cyan-400">STAGE 0: LEARN PHASE</div>
            <div className="text-2xl font-bold">{newWords} words</div>
            <p className="text-xs text-slate-400">Full sentence and definition displayed for initial memorization.</p>
          </div>

          <div className="bg-slate-950/60 border border-slate-800 p-5 rounded-xl space-y-2">
            <div className="text-xs font-mono text-teal-400">STAGE 1 & 2: CLOZE HINTS</div>
            <div className="text-2xl font-bold">{learningWords} words</div>
            <p className="text-xs text-slate-400">1-2 letters missing or full word blanked out during gameplay.</p>
          </div>

          <div className="bg-slate-950/60 border border-slate-800 p-5 rounded-xl space-y-2">
            <div className="text-xs font-mono text-emerald-400">STAGE 3: HARD RECALL</div>
            <div className="text-2xl font-bold">{masteredWords} words</div>
            <p className="text-xs text-slate-400">Fully committed to long-term memory with spaced intervals.</p>
          </div>
        </div>
      </div>

      {/* Vocabulary Performance List */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4">
        <h3 className="text-lg font-bold flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          <span>Active Vocabulary Retention Status</span>
        </h3>

        <div className="space-y-3">
          {vocabulary.map((item) => (
            <div
              key={item.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-950/50 border border-slate-800 p-4 rounded-xl"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-cyan-400">{item.word}</span>
                  <span className="text-xs text-slate-400">({item.definition})</span>
                </div>
                <p className="text-xs text-slate-500 truncate max-w-md">{item.sentence}</p>
              </div>

              <div className="flex items-center gap-4 text-xs font-mono">
                <span className="px-2.5 py-1 rounded-full bg-slate-800 text-cyan-300">
                  Stage {item.stage}
                </span>
                <span className="text-slate-400">
                  Interval: {item.interval} days
                </span>
                <span className="text-emerald-400 font-bold">
                  {item.totalAttempts > 0 ? Math.round((item.correctAttempts / item.totalAttempts) * 100) : 0}% Acc
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
