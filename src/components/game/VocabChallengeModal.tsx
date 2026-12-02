import React, { useState, useEffect } from 'react';
import { VocabularyItem } from '../../types';
import { generateCloze, processAnswer } from '../../utils/srs';
import { soundManager } from '../../utils/audio';
import { Sparkles, CheckCircle2, XCircle, ArrowRight, BookOpen } from 'lucide-react';

interface VocabChallengeModalProps {
  item: VocabularyItem;
  onComplete: (updatedItem: VocabularyItem, isCorrect: boolean) => void;
}

export const VocabChallengeModal: React.FC<VocabChallengeModalProps> = ({ item, onComplete }) => {
  const clozeData = generateCloze(item);
  const [userInput, setUserInput] = useState('');
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);

  useEffect(() => {
    setUserInput('');
    setFeedback(null);
  }, [item]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (feedback !== null) return;

    if (clozeData.stage === 0) {
      // Stage 0 is study phase
      const updated = processAnswer(item, true, 5);
      soundManager.playSuccess();
      setFeedback('correct');
      setTimeout(() => onComplete(updated, true), 800);
      return;
    }

    const cleanInput = userInput.trim().toLowerCase();
    const target = clozeData.targetAnswer.trim().toLowerCase();
    const synonyms = item.synonyms?.map((s) => s.toLowerCase()) || [];

    const isCorrect = cleanInput === target || synonyms.includes(cleanInput);

    if (isCorrect) {
      soundManager.playSuccess();
      setFeedback('correct');
      const updated = processAnswer(item, true, 4);
      setTimeout(() => onComplete(updated, true), 1000);
    } else {
      soundManager.playFail();
      setFeedback('incorrect');
      const updated = processAnswer(item, false, 1);
      setTimeout(() => onComplete(updated, false), 1500);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-cyan-500/50 rounded-3xl p-6 sm:p-8 max-w-xl w-full space-y-6 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-400">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-extrabold text-white text-base">Checkpoint Active Recall</h3>
              <p className="text-[10px] text-cyan-300 font-mono">
                Stage {clozeData.stage}: {clozeData.stage === 0 ? 'Study Handwritten Definition' : 'Cloze Definition Typing'}
              </p>
            </div>
          </div>
          <span className="px-3 py-1 rounded-full bg-slate-800 text-xs font-mono text-cyan-400">
            Poster {item.posterId}
          </span>
        </div>

        {/* Prompt Word & Scaffolded Definition */}
        <div className="space-y-4 bg-slate-950/80 border border-slate-800 p-6 rounded-2xl text-center">
          <div className="text-xs font-mono text-cyan-400 uppercase tracking-wider">{clozeData.hint}</div>
          
          <div className="space-y-1">
            <span className="text-xs text-slate-400 font-mono">Word to learn:</span>
            <div className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-teal-300">
              {clozeData.promptWord}
            </div>
          </div>

          <div className="pt-2 border-t border-slate-800/80 space-y-1">
            <span className="text-xs text-slate-400 font-mono">Handwritten Definition Cloze:</span>
            <div className="text-2xl font-mono tracking-widest text-pink-400 font-bold">
              {clozeData.displayText}
            </div>
          </div>

          <p className="text-xs text-slate-400 italic pt-2">
            "{clozeData.sentence}"
          </p>
        </div>

        {/* Input Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {clozeData.stage === 0 ? (
            <button
              type="submit"
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-cyan-500 to-teal-500 text-slate-950 font-extrabold text-sm uppercase tracking-wider shadow-lg shadow-cyan-500/30 flex items-center justify-center gap-2 hover:scale-[1.02] transition-all"
            >
              <span>I Have Memorized It, Continue!</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          ) : (
            <div className="space-y-3">
              <div className="relative">
                <input
                  type="text"
                  value={userInput}
                  onChange={(e) => setUserInput(e.target.value)}
                  placeholder="Type the handwritten definition..."
                  autoFocus
                  disabled={feedback !== null}
                  className="w-full bg-slate-950 border-2 border-cyan-500/40 focus:border-cyan-400 rounded-2xl px-5 py-4 text-white text-lg font-bold placeholder:text-slate-600 outline-none text-center shadow-inner tracking-wider"
                />
              </div>

              <button
                type="submit"
                disabled={!userInput.trim() || feedback !== null}
                className="w-full py-4 rounded-2xl bg-gradient-to-r from-cyan-500 to-teal-500 disabled:opacity-50 text-slate-950 font-extrabold text-sm uppercase tracking-wider shadow-lg shadow-cyan-500/30 flex items-center justify-center gap-2 hover:scale-[1.02] transition-all"
              >
                <span>Submit Definition</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          )}

          {/* Feedback Overlay */}
          {feedback === 'correct' && (
            <div className="flex items-center justify-center gap-2 p-4 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 font-bold animate-pulse">
              <CheckCircle2 className="w-6 h-6" />
              <span>Correct! Accelerating neon speed...</span>
            </div>
          )}

          {feedback === 'incorrect' && (
            <div className="flex items-center justify-center gap-2 p-4 rounded-2xl bg-rose-500/20 border border-rose-500/40 text-rose-400 font-bold">
              <XCircle className="w-6 h-6" />
              <span>Not quite. Definition was: <span className="underline">{clozeData.targetAnswer}</span></span>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};
