import React, { useEffect, useRef, useState } from 'react';
import { VocabularyItem, PosterDeck } from '../../types';
import { processAnswer } from '../../utils/srs';
import { soundManager } from '../../utils/audio';
import { GameRulesModal } from './GameRulesModal';
import { ArrowLeft, Play, Award, Sparkles, RotateCcw, HelpCircle, Keyboard } from 'lucide-react';

interface GameCanvasProps {
  poster: PosterDeck;
  vocabulary: VocabularyItem[];
  onCompleteLevel: (updatedVocab: VocabularyItem[], xpEarned: number) => void;
  onUpdateVocabOnly: (updatedVocab: VocabularyItem[]) => void;
  onExit: () => void;
}

interface PremadeObstacle {
  x: number;
  y: number;
  width: number;
  height: number;
  vocabItem: VocabularyItem;
  jumpIndex: number;
  wordIndexInLevel: number;
  cleared?: boolean;
}

interface PlatformBlock {
  x: number;
  y: number;
  width: number;
  height: number;
}

export const GameCanvas: React.FC<GameCanvasProps> = ({
  poster,
  vocabulary,
  onCompleteLevel,
  onUpdateVocabOnly,
  onExit,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [gameStarted, setGameStarted] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [levelCompleted, setLevelCompleted] = useState(false);
  const [showRules, setShowRules] = useState(false);

  // Live typing & cloze state
  const [userInput, setUserInput] = useState('');
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [currentVocabItem, setCurrentVocabItem] = useState<VocabularyItem | null>(null);
  const [targetDefinition, setTargetDefinition] = useState('');
  const [displayCloze, setDisplayCloze] = useState('');
  const [jumpIndices, setJumpIndices] = useState<number[]>([]);

  const posterVocab = vocabulary.filter((v) => v.posterId === poster.id);
  const preplannedLevelRef = useRef<{
    obstacles: PremadeObstacle[];
    platforms: PlatformBlock[];
    wordSequence: { item: VocabularyItem; jumpIndices: number[]; definition: string; cloze: string }[];
    totalDistance: number;
  }>({ obstacles: [], platforms: [], wordSequence: [], totalDistance: 1000 });

  const canvasWidth = 900;
  const canvasHeight = 330;
  const groundY = 270;
  const playerSize = 32;

  // Pregenerate level: 1 unique word per level step
  const generatePremadeLevel = () => {
    if (posterVocab.length === 0) return;

    const sequence: VocabularyItem[] = [...posterVocab];

    const wordSequence: { item: VocabularyItem; jumpIndices: number[]; definition: string; cloze: string }[] = [];
    const obstacles: PremadeObstacle[] = [];
    const platforms: PlatformBlock[] = [];
    let currentX = 350;

    sequence.forEach((item, wIndex) => {
      const def = item.definition.toLowerCase().trim();

      let cloze = def;
      if (item.stage === 1) cloze = maskString(def, 1);
      else if (item.stage >= 2) cloze = maskString(def, Math.max(2, Math.floor(def.length / 2)));

      let indices: number[] = [];
      if (wIndex < 3) indices = [def.length - 1];
      else if (wIndex < 6) indices = [0];
      else indices = [Math.floor(def.length / 2), def.length - 1];

      indices = indices.filter((idx) => def[idx] !== ' ');
      if (indices.length === 0) indices = [def.length - 1];

      // Push ONCE per vocabulary word item
      wordSequence.push({
        item,
        jumpIndices: indices,
        definition: def,
        cloze,
      });

      if (wIndex % 2 === 1) {
        platforms.push({
          x: currentX - 20,
          y: groundY - 60,
          width: 100,
          height: 18,
        });
      }

      indices.forEach((jumpIdx) => {
        obstacles.push({
          x: currentX,
          y: groundY,
          width: 28,
          height: 32,
          vocabItem: item,
          jumpIndex: jumpIdx,
          wordIndexInLevel: wIndex,
          cleared: false,
        });
        currentX += 140;
      });

      currentX += 100;
    });

    preplannedLevelRef.current = {
      obstacles,
      platforms,
      wordSequence,
      totalDistance: currentX + 300,
    };

    if (wordSequence.length > 0) {
      setCurrentWordIndex(0);
      setCurrentVocabItem(wordSequence[0].item);
      setTargetDefinition(wordSequence[0].definition);
      setDisplayCloze(wordSequence[0].cloze);
      setJumpIndices(wordSequence[0].jumpIndices);
    }
  };

  function maskString(str: string, count: number): string {
    const chars = str.split('');
    let masked = 0;
    for (let i = chars.length - 1; i >= 0 && masked < count; i--) {
      if (chars[i].match(/[a-zA-ZÀ-ÿ]/)) {
        chars[i] = '_';
        masked++;
      }
    }
    return chars.join('');
  }

  const stateRef = useRef({
    x: 100,
    y: groundY - playerSize,
    vy: 0,
    isGrounded: true,
    distance: 0,
    speed: 3.5,
  });

  const resetGame = () => {
    stateRef.current = {
      x: 100,
      y: groundY - playerSize,
      vy: 0,
      isGrounded: true,
      distance: 0,
      speed: 3.5,
    };
    generatePremadeLevel();
    setGameOver(false);
    setGameStarted(true);
    setUserInput('');
  };

  useEffect(() => {
    generatePremadeLevel();
  }, [posterVocab]);

  useEffect(() => {
    if (!gameOver) return;
    const timer = setTimeout(() => {
      resetGame();
    }, 1000);
    return () => clearTimeout(timer);
  }, [gameOver]);

  // Global Keydown typing listener
  useEffect(() => {
    if (!gameStarted || gameOver || levelCompleted || !currentVocabItem) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'F1' || e.key === 'F12' || e.key === 'Tab' || e.key === 'Escape') return;

      if (e.key === 'Backspace') {
        setUserInput((prev) => prev.slice(0, -1));
        return;
      }

      if (e.key.length === 1 && e.key.match(/[a-zA-ZÀ-ÿ0-9\s.-]/)) {
        e.preventDefault();
        const char = e.key.toLowerCase();
        const nextInput = userInput + char;

        if (!targetDefinition.startsWith(nextInput)) {
          soundManager.playFail();
          setGameOver(true);
          return;
        }

        setUserInput(nextInput);

        const typedIndex = nextInput.length - 1;
        if (jumpIndices.includes(typedIndex)) {
          soundManager.playSuccess();
          stateRef.current.vy = -11.5;
          stateRef.current.isGrounded = false;
        }

        if (nextInput === targetDefinition) {
          soundManager.playSuccess();
          const updatedItem = processAnswer(currentVocabItem, true, 5);
          const updatedVocab = vocabulary.map((v) => (v.id === updatedItem.id ? updatedItem : v));
          onUpdateVocabOnly(updatedVocab);

          setUserInput('');
          const nextWordIdx = currentWordIndex + 1;
          const seq = preplannedLevelRef.current.wordSequence;

          if (nextWordIdx < seq.length) {
            setCurrentWordIndex(nextWordIdx);
            setCurrentVocabItem(seq[nextWordIdx].item);
            setTargetDefinition(seq[nextWordIdx].definition);
            setDisplayCloze(seq[nextWordIdx].cloze);
            setJumpIndices(seq[nextWordIdx].jumpIndices);
          } else {
            setLevelCompleted(true);
            soundManager.playLevelComplete();
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameStarted, gameOver, levelCompleted, currentVocabItem, userInput, targetDefinition, jumpIndices, currentWordIndex, vocabulary, onUpdateVocabOnly]);

  // Constant Rate Auto-Runner Game Loop
  useEffect(() => {
    if (!gameStarted || gameOver || levelCompleted) return;

    let animationFrameId: number;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const render = () => {
      const state = stateRef.current;
      const levelData = preplannedLevelRef.current;

      state.distance += state.speed;
      state.vy += 0.75;
      state.y += state.vy;

      if (state.y >= groundY - playerSize) {
        state.y = groundY - playerSize;
        state.vy = 0;
        state.isGrounded = true;
      }

      if (state.distance >= levelData.totalDistance) {
        setLevelCompleted(true);
        soundManager.playLevelComplete();
        return;
      }

      const playerBox = {
        x: state.x,
        y: state.y,
        w: playerSize,
        h: playerSize,
      };

      levelData.platforms.forEach((plat) => {
        const platScreenX = plat.x - state.distance;
        if (
          playerBox.x + playerBox.w > platScreenX &&
          playerBox.x < platScreenX + plat.width &&
          playerBox.y + playerBox.h >= plat.y &&
          playerBox.y + playerBox.h <= plat.y + 12 &&
          state.vy > 0
        ) {
          state.y = plat.y - playerSize;
          state.vy = 0;
          state.isGrounded = true;
        }
      });

      levelData.obstacles.forEach((obs) => {
        const spikeScreenX = obs.x - state.distance;
        const spikeLeft = spikeScreenX;
        const spikeRight = spikeScreenX + obs.width;
        const spikeTipY = groundY - obs.height;

        if (
          !obs.cleared &&
          playerBox.x + playerBox.w > spikeLeft + 6 &&
          playerBox.x < spikeRight - 6 &&
          playerBox.y + playerBox.h > spikeTipY + 5 &&
          playerBox.y < groundY
        ) {
          soundManager.playFail();
          setGameOver(true);
        }
      });

      // Clear Canvas
      const bgGrad = ctx.createLinearGradient(0, 0, 0, canvas.height);
      bgGrad.addColorStop(0, '#1a0b2e');
      bgGrad.addColorStop(1, '#090d16');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.strokeStyle = 'rgba(217, 70, 239, 0.15)';
      ctx.lineWidth = 1;
      const gridOffset = (state.distance * 0.8) % 40;
      for (let x = -gridOffset; x < canvas.width; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, groundY);
        ctx.stroke();
      }

      levelData.platforms.forEach((plat) => {
        const platScreenX = plat.x - state.distance;
        if (platScreenX > -120 && platScreenX < canvas.width + 120) {
          ctx.shadowBlur = 15;
          ctx.shadowColor = '#d946ef';
          ctx.fillStyle = '#701a75';
          ctx.strokeStyle = '#d946ef';
          ctx.lineWidth = 2;
          ctx.fillRect(platScreenX, plat.y, plat.width, plat.height);
          ctx.strokeRect(platScreenX, plat.y, plat.width, plat.height);
          ctx.shadowBlur = 0;
        }
      });

      ctx.fillStyle = '#06b6d4';
      ctx.fillRect(0, groundY, canvas.width, canvas.height - groundY);
      ctx.fillStyle = '#22d3ee';
      ctx.fillRect(0, groundY, canvas.width, 4);

      levelData.obstacles.forEach((obs) => {
        const spikeScreenX = obs.x - state.distance;
        if (spikeScreenX > -60 && spikeScreenX < canvas.width + 60) {
          ctx.shadowBlur = 15;
          ctx.shadowColor = '#ec4899';
          ctx.fillStyle = '#ec4899';
          ctx.strokeStyle = '#fbcfe8';
          ctx.lineWidth = 1.5;

          ctx.beginPath();
          ctx.moveTo(spikeScreenX, groundY);
          ctx.lineTo(spikeScreenX + obs.width / 2, groundY - obs.height);
          ctx.lineTo(spikeScreenX + obs.width, groundY);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.shadowBlur = 0;
        }
      });

      ctx.shadowBlur = 25;
      ctx.shadowColor = '#38bdf8';
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(state.x, state.y, playerSize, playerSize);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(state.x + 8, state.y + 8, 16, 16);
      ctx.shadowBlur = 0;

      if (currentVocabItem) {
        const boardWidth = 280;
        const boardHeight = 46;
        const boardX = canvas.width / 2 - boardWidth / 2;
        const boardY = 15;

        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(boardX + 30, 0);
        ctx.lineTo(boardX + 30, boardY);
        ctx.moveTo(boardX + boardWidth - 30, 0);
        ctx.lineTo(boardX + boardWidth - 30, boardY);
        ctx.stroke();

        ctx.fillStyle = '#1e1b4b';
        ctx.strokeStyle = '#c084fc';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(boardX, boardY, boardWidth, boardHeight, 10);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#e879f9';
        ctx.font = 'bold 16px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(currentVocabItem.word.toUpperCase(), canvas.width / 2, boardY + 28);
        ctx.textAlign = 'left';
      }

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animationFrameId);
  }, [gameStarted, gameOver, levelCompleted, currentVocabItem]);

  const handleFinishLevelClick = () => {
    const xp = posterVocab.length * 100;
    onCompleteLevel(vocabulary, xp);
  };

  const levelData = preplannedLevelRef.current;
  const progressPercent = Math.min(100, Math.round((stateRef.current.distance / levelData.totalDistance) * 100));

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-6 text-white">
      {/* Top Bar */}
      <div className="flex items-center justify-between bg-slate-900/90 border border-slate-800 p-4 rounded-2xl">
        <div className="flex items-center gap-3">
          <button
            onClick={onExit}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-all"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h3 className="font-extrabold text-cyan-400">Geometry Dash Art Track: {poster.title}</h3>
            <p className="text-xs text-slate-400">Word {currentWordIndex + 1} of {posterVocab.length} ({currentVocabItem?.word})</p>
          </div>
        </div>

        <div className="flex items-center gap-6 font-mono text-xs">
          <div className="bg-slate-950 px-4 py-2 rounded-xl border border-slate-800">
            Progress: <span className="text-cyan-400 font-bold">{progressPercent}%</span>
          </div>
          <button
            onClick={() => setShowRules(true)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-cyan-300 hover:bg-slate-700 transition-all"
          >
            <HelpCircle className="w-4 h-4" />
            <span>Game Rules</span>
          </button>
        </div>
      </div>

      {/* Canvas Area */}
      <div className="relative rounded-3xl overflow-hidden border-2 border-purple-500/40 shadow-2xl bg-slate-950">
        <canvas
          ref={canvasRef}
          width={canvasWidth}
          height={canvasHeight}
          className="w-full h-[330px] object-cover block"
        />

        {/* Start Overlay */}
        {!gameStarted && !gameOver && !levelCompleted && (
          <div className="absolute inset-0 bg-slate-950/85 backdrop-blur-sm flex flex-col items-center justify-center p-6 space-y-4 text-center">
            <div className="w-16 h-16 rounded-2xl bg-purple-500/20 border border-purple-500/40 flex items-center justify-center text-purple-400 animate-pulse">
              <Sparkles className="w-8 h-8" />
            </div>
            <h2 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500">
              Geometry Dash Art Level
            </h2>
            <p className="text-sm text-slate-300 max-w-md">
              Progress through all {posterVocab.length} unique words in sequence without repetition!
            </p>
            <button
              onClick={() => {
                setGameStarted(true);
                resetGame();
              }}
              className="px-8 py-4 rounded-2xl bg-gradient-to-r from-purple-600 to-pink-600 text-white font-extrabold text-sm uppercase tracking-wider shadow-lg shadow-purple-500/30 hover:scale-105 transition-all flex items-center gap-2"
            >
              <Play className="w-5 h-5 fill-white" />
              <span>Start Level Run</span>
            </button>
          </div>
        )}

        {/* Game Over / Crash Overlay */}
        {gameOver && (
          <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-md flex flex-col items-center justify-center p-6 space-y-6 text-center animate-pulse">
            <div className="w-20 h-20 rounded-3xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center text-rose-400">
              <RotateCcw className="w-10 h-10 animate-spin" />
            </div>
            <div>
              <h2 className="text-3xl font-extrabold text-rose-400">Spike Crash! Auto-Restarting in 1s...</h2>
              <p className="text-sm text-slate-300 mt-2">
                Neon art level retry loop active.
              </p>
            </div>
          </div>
        )}

        {/* Level Complete Overlay */}
        {levelCompleted && (
          <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-md flex flex-col items-center justify-center p-6 space-y-6 text-center">
            <div className="w-20 h-20 rounded-3xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 animate-bounce">
              <Award className="w-10 h-10" />
            </div>
            <div>
              <h2 className="text-3xl font-extrabold text-amber-400">Geometry Dash Level Cleared!</h2>
              <p className="text-sm text-slate-300 mt-2">
                All unique poster words conquered successfully!
              </p>
            </div>
            <button
              onClick={handleFinishLevelClick}
              className="px-8 py-4 rounded-2xl bg-gradient-to-r from-amber-400 to-amber-600 text-slate-950 font-extrabold text-sm uppercase tracking-wider shadow-lg shadow-amber-500/30 hover:scale-105 transition-all"
            >
              Claim Reward & Return to Dashboard
            </button>
          </div>
        )}
      </div>

      {/* Ground Footer Jeopardy Tile Board */}
      {gameStarted && !gameOver && !levelCompleted && currentVocabItem && (
        <div className="bg-gradient-to-r from-purple-950 via-slate-900 to-indigo-950 border-2 border-purple-500/70 p-5 rounded-2xl shadow-2xl flex flex-col items-center gap-4">
          <div className="flex items-center gap-3 text-xs font-mono text-purple-300">
            <Keyboard className="w-4 h-4 text-purple-400" />
            <span>TYPE DEFINITION:</span>
            <span className="text-cyan-300">Hint: {displayCloze}</span>
            <span className="text-slate-400">({currentWordIndex + 1}/{posterVocab.length})</span>
          </div>

          {/* Jeopardy Tile Board */}
          <div className="flex flex-wrap items-center justify-center gap-1.5 py-1">
            {targetDefinition.split('').map((char, idx) => {
              const isTyped = idx < userInput.length;
              const typedChar = isTyped ? userInput[idx] : '_';
              const isSpace = char === ' ';
              const isJumpTrigger = jumpIndices.includes(idx);

              if (isSpace) {
                return <div key={idx} className="w-4" />;
              }

              return (
                <div
                  key={idx}
                  className={`w-10 h-12 sm:w-12 sm:h-14 rounded-lg border-2 flex flex-col items-center justify-center font-black font-mono shadow-md transition-all ${
                    isJumpTrigger
                      ? 'border-purple-400 bg-purple-500/20 text-purple-200 ring-2 ring-purple-400/50'
                      : 'border-indigo-900 bg-slate-950 text-indigo-400/40'
                  } ${isTyped ? 'text-white' : ''}`}
                >
                  <span className="text-xl sm:text-2xl">{isTyped ? typedChar.toUpperCase() : '_'}</span>
                  {isJumpTrigger && !isTyped && (
                    <span className="text-[8px] text-purple-300 tracking-tighter uppercase font-sans">JUMP</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {showRules && <GameRulesModal onClose={() => setShowRules(false)} />}
    </div>
  );
};
