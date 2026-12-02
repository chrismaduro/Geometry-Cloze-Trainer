/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { AppView, PosterDeck, VocabularyItem, UserStats } from './types';
import { INITIAL_POSTERS, INITIAL_VOCABULARY } from './data/posters';
import { Header } from './components/Header';
import { Dashboard } from './components/dashboard/Dashboard';
import { PosterEditor } from './components/dashboard/PosterEditor';
import { StatsView } from './components/stats/StatsView';
import { GameCanvas } from './components/game/GameCanvas';

export default function App() {
  const [currentView, setCurrentView] = useState<AppView>('dashboard');
  const [activePosterId, setActivePosterId] = useState<number>(7);
  const [muted, setMuted] = useState<boolean>(false);

  // Load state from localStorage or initialize defaults
  const [posters, setPosters] = useState<PosterDeck[]>(() => {
    const saved = localStorage.getItem('geom_vocab_posters');
    return saved ? JSON.parse(saved) : INITIAL_POSTERS;
  });

  const [vocabulary, setVocabulary] = useState<VocabularyItem[]>(() => {
    const saved = localStorage.getItem('geom_vocab_items');
    return saved ? JSON.parse(saved) : INITIAL_VOCABULARY;
  });

  const [stats, setStats] = useState<UserStats>(() => {
    const saved = localStorage.getItem('geom_vocab_stats');
    return saved ? JSON.parse(saved) : {
      streak: 5,
      lastStudyDate: new Date().toISOString().split('T')[0],
      totalXP: 1250,
      levelsCompleted: 2,
      wordsMastered: 4,
    };
  });

  useEffect(() => {
    localStorage.setItem('geom_vocab_posters', JSON.stringify(posters));
  }, [posters]);

  useEffect(() => {
    localStorage.setItem('geom_vocab_items', JSON.stringify(vocabulary));
  }, [vocabulary]);

  useEffect(() => {
    localStorage.setItem('geom_vocab_stats', JSON.stringify(stats));
  }, [stats]);

  const handleLaunchLevel = (posterId: number) => {
    setActivePosterId(posterId);
    setCurrentView('game');
  };

  const handleCompleteLevel = (updatedVocab: VocabularyItem[], xpEarned: number) => {
    setVocabulary(updatedVocab);
    setStats((prev) => ({
      ...prev,
      totalXP: prev.totalXP + xpEarned,
      levelsCompleted: prev.levelsCompleted + 1,
      wordsMastered: updatedVocab.filter((v) => v.stage >= 2).length,
    }));
    setCurrentView('dashboard');
  };

  const handleUpdateVocabOnly = (updatedVocab: VocabularyItem[]) => {
    setVocabulary(updatedVocab);
  };

  const handleUpdateVocabulary = (newVocab: VocabularyItem[]) => {
    setVocabulary(newVocab);
  };

  const handleAddPoster = (newPoster: PosterDeck) => {
    setPosters((prev) => [...prev, newPoster]);
  };

  const activePoster = posters.find((p) => p.id === activePosterId) || posters[0];

  return (
    <div className="min-h-screen bg-slate-950 text-white font-sans selection:bg-cyan-500 selection:text-slate-950">
      <Header
        currentView={currentView}
        setCurrentView={setCurrentView}
        stats={stats}
        muted={muted}
        setMuted={setMuted}
        onLaunchLevel={handleLaunchLevel}
      />

      <main className="pb-16">
        {currentView === 'dashboard' && (
          <Dashboard
            posters={posters}
            vocabulary={vocabulary}
            stats={stats}
            onLaunchLevel={handleLaunchLevel}
            onNavigate={(view) => setCurrentView(view)}
          />
        )}

        {currentView === 'game' && (
          <GameCanvas
            poster={activePoster}
            vocabulary={vocabulary}
            onCompleteLevel={handleCompleteLevel}
            onUpdateVocabOnly={handleUpdateVocabOnly}
            onExit={() => setCurrentView('dashboard')}
          />
        )}

        {currentView === 'posters' && (
          <PosterEditor
            posters={posters}
            vocabulary={vocabulary}
            onUpdateVocabulary={handleUpdateVocabulary}
            onAddPoster={handleAddPoster}
          />
        )}

        {currentView === 'stats' && (
          <StatsView
            stats={stats}
            vocabulary={vocabulary}
          />
        )}
      </main>
    </div>
  );
}
