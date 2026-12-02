import React, { useState } from 'react';
import { PosterDeck, VocabularyItem } from '../../types';
import { Plus, Trash2, Edit3, Save, X, BookOpen, Layers } from 'lucide-react';

interface PosterEditorProps {
  posters: PosterDeck[];
  vocabulary: VocabularyItem[];
  onUpdateVocabulary: (newVocab: VocabularyItem[]) => void;
  onAddPoster: (poster: PosterDeck) => void;
}

export const PosterEditor: React.FC<PosterEditorProps> = ({
  posters,
  vocabulary,
  onUpdateVocabulary,
  onAddPoster,
}) => {
  const [selectedPosterId, setSelectedPosterId] = useState<number>(7);
  const [isAddingWord, setIsAddingWord] = useState<boolean>(false);
  const [isAddingPoster, setIsAddingPoster] = useState<boolean>(false);

  // Editing state
  const [editingItem, setEditingItem] = useState<VocabularyItem | null>(null);

  // New word form state
  const [newWord, setNewWord] = useState('');
  const [newDef, setNewDef] = useState('');
  const [newSentence, setNewSentence] = useState('');

  // New poster form state
  const [newPosterId, setNewPosterId] = useState(12);
  const [newPosterTitle, setNewPosterTitle] = useState('Poster 12');
  const [newPosterSubtitle, setNewPosterSubtitle] = useState('Advanced Vocabulary');

  const activeVocab = vocabulary.filter((v) => v.posterId === selectedPosterId);

  const handleAddWord = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWord || !newDef || !newSentence) return;

    const newItem: VocabularyItem = {
      id: `p${selectedPosterId}-${Date.now()}`,
      posterId: selectedPosterId,
      word: newWord.trim(),
      definition: newDef.trim(),
      sentence: newSentence.trim(),
      stage: 0,
      interval: 0,
      repetitions: 0,
      easeFactor: 2.5,
      dueDate: Date.now(),
      consecutiveCorrect: 0,
      totalAttempts: 0,
      correctAttempts: 0,
    };

    onUpdateVocabulary([...vocabulary, newItem]);
    setNewWord('');
    setNewDef('');
    setNewSentence('');
    setIsAddingWord(false);
  };

  const handleUpdateWord = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;

    const updated = vocabulary.map((v) => (v.id === editingItem.id ? editingItem : v));
    onUpdateVocabulary(updated);
    setEditingItem(null);
  };

  const handleDeleteWord = (id: string) => {
    onUpdateVocabulary(vocabulary.filter((v) => v.id !== id));
  };

  const handleAddPoster = (e: React.FormEvent) => {
    e.preventDefault();
    const newPoster: PosterDeck = {
      id: newPosterId,
      title: newPosterTitle,
      subtitle: newPosterSubtitle,
      isUnlocked: true,
      themeColor: '#3b82f6',
      badgeIcon: 'BookOpen',
    };
    onAddPoster(newPoster);
    setSelectedPosterId(newPosterId);
    setIsAddingPoster(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8 text-white">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Poster & Vocabulary Editor</h2>
          <p className="text-xs text-slate-400">Edit any vocabulary word, handwritten definition, or example sentence.</p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsAddingPoster(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs font-bold hover:bg-slate-700 transition-all"
          >
            <Plus className="w-4 h-4 text-cyan-400" />
            <span>New Poster Deck</span>
          </button>
        </div>
      </div>

      {/* Poster Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-slate-800">
        {posters.map((poster) => (
          <button
            key={poster.id}
            onClick={() => setSelectedPosterId(poster.id)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
              selectedPosterId === poster.id
                ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                : 'bg-slate-900/80 text-slate-300 hover:bg-slate-800 border border-slate-800'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>{poster.title}</span>
            <span className="px-1.5 py-0.5 rounded-full bg-slate-950/40 text-[10px]">
              {vocabulary.filter((v) => v.posterId === poster.id).length}
            </span>
          </button>
        ))}
      </div>

      {/* Add New Poster Modal */}
      {isAddingPoster && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-cyan-500/30 rounded-2xl p-6 max-w-md w-full space-y-4 shadow-2xl">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold">Create New Poster Deck</h3>
              <button onClick={() => setIsAddingPoster(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddPoster} className="space-y-4">
              <div>
                <label className="text-xs text-slate-400 font-mono">Poster Number / ID</label>
                <input
                  type="number"
                  value={newPosterId}
                  onChange={(e) => setNewPosterId(parseInt(e.target.value) || 12)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white text-sm"
                />
              </div>
              <div>
                <label className="text-xs text-slate-400 font-mono">Title</label>
                <input
                  type="text"
                  value={newPosterTitle}
                  onChange={(e) => setNewPosterTitle(e.target.value)}
                  placeholder="e.g. Poster 12"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white text-sm"
                />
              </div>
              <div>
                <label className="text-xs text-slate-400 font-mono">Subtitle / Topic</label>
                <input
                  type="text"
                  value={newPosterSubtitle}
                  onChange={(e) => setNewPosterSubtitle(e.target.value)}
                  placeholder="e.g. Economie & Wetenschap"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white text-sm"
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddingPoster(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-cyan-500 text-slate-950 text-xs font-bold"
                >
                  Create Poster
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Word Modal */}
      {editingItem && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-cyan-500/30 rounded-2xl p-6 max-w-lg w-full space-y-4 shadow-2xl">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold">Edit Vocabulary Item</h3>
              <button onClick={() => setEditingItem(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleUpdateWord} className="space-y-4">
              <div>
                <label className="text-xs text-slate-400 font-mono">Target Word / Phrase</label>
                <input
                  type="text"
                  value={editingItem.word}
                  onChange={(e) => setEditingItem({ ...editingItem, word: e.target.value })}
                  required
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white text-sm"
                />
              </div>
              <div>
                <label className="text-xs text-slate-400 font-mono">Definition / Meaning</label>
                <input
                  type="text"
                  value={editingItem.definition}
                  onChange={(e) => setEditingItem({ ...editingItem, definition: e.target.value })}
                  required
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white text-sm"
                />
              </div>
              <div>
                <label className="text-xs text-slate-400 font-mono">Example Sentence</label>
                <textarea
                  value={editingItem.sentence}
                  onChange={(e) => setEditingItem({ ...editingItem, sentence: e.target.value })}
                  required
                  rows={3}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white text-sm resize-none"
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-cyan-500 text-slate-950 text-xs font-bold"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Vocabulary List & Add Word */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold">Vocabulary Items for Poster {selectedPosterId}</h3>
            <p className="text-xs text-slate-400">Edit or add words, definitions, and example sentences.</p>
          </div>

          <button
            onClick={() => setIsAddingWord(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-cyan-500 text-slate-950 text-xs font-bold hover:bg-cyan-400 transition-all shadow-md shadow-cyan-500/20"
          >
            <Plus className="w-4 h-4" />
            <span>Add Vocabulary Word</span>
          </button>
        </div>

        {/* Add Word Modal */}
        {isAddingWord && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-slate-900 border border-cyan-500/30 rounded-2xl p-6 max-w-lg w-full space-y-4 shadow-2xl">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-bold">Add Vocabulary Item (Poster {selectedPosterId})</h3>
                <button onClick={() => setIsAddingWord(false)} className="text-slate-400 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handleAddWord} className="space-y-4">
                <div>
                  <label className="text-xs text-slate-400 font-mono">Target Word / Phrase</label>
                  <input
                    type="text"
                    value={newWord}
                    onChange={(e) => setNewWord(e.target.value)}
                    placeholder="e.g. omstreeks"
                    required
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400 font-mono">Definition / Synonym</label>
                  <input
                    type="text"
                    value={newDef}
                    onChange={(e) => setNewDef(e.target.value)}
                    placeholder="e.g. rond"
                    required
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400 font-mono">Example Sentence</label>
                  <textarea
                    value={newSentence}
                    onChange={(e) => setNewSentence(e.target.value)}
                    placeholder="e.g. Er is ingebroken omstreeks drie uur 's nachts."
                    required
                    rows={3}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white text-sm resize-none"
                  />
                </div>
                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsAddingWord(false)}
                    className="px-4 py-2 rounded-xl bg-slate-800 text-xs font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-cyan-500 text-slate-950 text-xs font-bold"
                  >
                    Save Word
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Vocab Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {activeVocab.map((item) => (
            <div
              key={item.id}
              className="bg-slate-900/90 border border-slate-800 hover:border-cyan-500/40 rounded-2xl p-5 space-y-3 transition-all"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="text-base font-bold text-cyan-400">{item.word}</h4>
                  <p className="text-xs text-slate-300 font-mono">Definition: {item.definition}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-full bg-slate-800 text-[10px] font-mono text-cyan-300">
                    Stage {item.stage}
                  </span>
                  <button
                    onClick={() => setEditingItem(item)}
                    className="p-1.5 rounded-lg bg-cyan-500/10 text-cyan-400 hover:bg-cyan-500/20 transition-all"
                    title="Edit Word"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteWord(item.id)}
                    className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 transition-all"
                    title="Delete Word"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <p className="text-xs text-slate-400 italic bg-slate-950/50 p-3 rounded-xl border border-slate-800/80">
                "{item.sentence}"
              </p>

              <div className="flex items-center justify-between text-[10px] font-mono text-slate-500 pt-1">
                <span>Repetitions: {item.repetitions}</span>
                <span>Attempts: {item.correctAttempts}/{item.totalAttempts}</span>
              </div>
            </div>
          ))}

          {activeVocab.length === 0 && (
            <div className="col-span-full py-12 text-center text-slate-400 space-y-2">
              <BookOpen className="w-10 h-10 mx-auto text-slate-600" />
              <p className="text-sm">No vocabulary items in this poster yet.</p>
              <button
                onClick={() => setIsAddingWord(true)}
                className="text-xs text-cyan-400 font-bold hover:underline"
              >
                Add your first word
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
