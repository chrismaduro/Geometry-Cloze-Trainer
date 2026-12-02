import React from 'react';
import { BookOpen, X, Sparkles } from 'lucide-react';

interface GameRulesModalProps {
  onClose: () => void;
}

export const GameRulesModal: React.FC<GameRulesModalProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border-2 border-cyan-500/50 rounded-3xl p-6 sm:p-8 max-w-2xl w-full space-y-6 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-400">
              <Sparkles className="w-4 h-4" />
            </div>
            <h3 className="font-extrabold text-white text-lg">Active Pedagogical & Game Rules</h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4 text-slate-300 text-sm max-h-[60vh] overflow-y-auto pr-2">
          <div className="bg-slate-950/70 border border-slate-800 p-4 rounded-xl space-y-1">
            <h4 className="font-bold text-cyan-400">1. Single Jeopardy Input (No Extra Controls)</h4>
            <p className="text-xs text-slate-400">
              The player does not move manually. Typing into the Jeopardy tile input drives the character forward and triggers jumps.
            </p>
          </div>

          <div className="bg-slate-950/70 border border-slate-800 p-4 rounded-xl space-y-1">
            <h4 className="font-bold text-cyan-400">2. Scaffolded Cloze Deletion & Greyed Out Start</h4>
            <p className="text-xs text-slate-400">
              New words start fully visible in grey/hint mode (&apos;rond&apos;). As mastery increases through SRS, cloze deletion increases (ron_ &rarr; _on_ &rarr; r___).
            </p>
          </div>

          <div className="bg-slate-950/70 border border-slate-800 p-4 rounded-xl space-y-1">
            <h4 className="font-bold text-cyan-400">3. Highlighted Jump Triggers & Spikes</h4>
            <p className="text-xs text-slate-400">
              Jeopardy tiles show highlighted jump letters. Typing those specific letters fires a precise jump over Geometry Dash triangle spikes.
            </p>
          </div>

          <div className="bg-slate-950/70 border border-slate-800 p-4 rounded-xl space-y-1">
            <h4 className="font-bold text-cyan-400">4. Flappy Bird Instant Death & Evolving Rules</h4>
            <p className="text-xs text-slate-400">
              Any typo or spike collision results in an instant level restart. Jump rules evolve from last letter &rarr; first letter &rarr; multi-jump per sentence.
            </p>
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full py-3 rounded-2xl bg-gradient-to-r from-cyan-500 to-teal-500 text-slate-950 font-extrabold text-xs uppercase tracking-wider shadow-lg shadow-cyan-500/30"
        >
          Got It, Return to Game
        </button>
      </div>
    </div>
  );
};
