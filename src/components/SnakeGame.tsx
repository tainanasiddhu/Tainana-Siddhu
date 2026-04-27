import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Trophy, RefreshCw, Play } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const GRID_SIZE = 20;
const INITIAL_SNAKE = [
  { x: 10, y: 10 },
  { x: 10, y: 11 },
  { x: 10, y: 12 },
];
const INITIAL_DIRECTION = { x: 0, y: -1 };

interface SnakeGameProps {
  score: number;
  setScore: React.Dispatch<React.SetStateAction<number>>;
  highScore: number;
  setHighScore: React.Dispatch<React.SetStateAction<number>>;
}

export default function SnakeGame({ score, setScore, highScore, setHighScore }: SnakeGameProps) {
  const [snake, setSnake] = useState(INITIAL_SNAKE);
  const [food, setFood] = useState({ x: 5, y: 5 });
  const [direction, setDirection] = useState(INITIAL_DIRECTION);
  const [isGameOver, setIsGameOver] = useState(false);
  const [isStarted, setIsStarted] = useState(false);
  const gameLoopRef = useRef<NodeJS.Timeout | null>(null);

  const generateFood = useCallback(() => {
    let newFood;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      // Don't spawn food on snake body
      const isOnSnake = snake.some(segment => segment.x === newFood.x && segment.y === newFood.y);
      if (!isOnSnake) break;
    }
    setFood(newFood);
  }, [snake]);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setIsGameOver(false);
    setIsStarted(true);
    setScore(0);
    generateFood();
  };

  const moveSnake = useCallback(() => {
    if (isGameOver || !isStarted) return;

    setSnake((prevSnake) => {
      const head = prevSnake[0];
      const newHead = {
        x: (head.x + direction.x + GRID_SIZE) % GRID_SIZE,
        y: (head.y + direction.y + GRID_SIZE) % GRID_SIZE,
      };

      // Check collision with self
      if (prevSnake.some((segment) => segment.x === newHead.x && segment.y === newHead.y)) {
        setIsGameOver(true);
        if (score > highScore) setHighScore(score);
        return prevSnake;
      }

      const newSnake = [newHead, ...prevSnake];

      // Check food collision
      if (newHead.x === food.x && newHead.y === food.y) {
        setScore((s) => s + 10);
        generateFood();
      } else {
        newSnake.pop();
      }

      return newSnake;
    });
  }, [direction, food, isGameOver, isStarted, score, highScore, generateFood]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
          if (direction.y === 0) setDirection({ x: 0, y: -1 });
          break;
        case 'ArrowDown':
        case 's':
          if (direction.y === 0) setDirection({ x: 0, y: 1 });
          break;
        case 'ArrowLeft':
        case 'a':
          if (direction.x === 0) setDirection({ x: -1, y: 0 });
          break;
        case 'ArrowRight':
        case 'd':
          if (direction.x === 0) setDirection({ x: 1, y: 0 });
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [direction]);

  useEffect(() => {
    if (isStarted && !isGameOver) {
      gameLoopRef.current = setInterval(moveSnake, 150);
    } else {
      if (gameLoopRef.current) clearInterval(gameLoopRef.current);
    }
    return () => {
      if (gameLoopRef.current) clearInterval(gameLoopRef.current);
    };
  }, [isStarted, isGameOver, moveSnake]);

  return (
    <div className="relative p-2 rounded-2xl border border-white/10 bg-black/40 shadow-2xl backdrop-blur-md">
      {/* Background Glow */}
      <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 via-transparent to-purple-500/5 opacity-50 pointer-events-none" />
      
      <div 
        id="game-grid"
        className="grid bg-[#050505] border border-white/5 rounded-lg overflow-hidden relative shadow-[0_0_50px_-12px_rgba(34,211,238,0.2)]"
        style={{
          gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`,
          width: 'min(80vh, 500px)',
          aspectRatio: '1/1',
        }}
      >
        {/* Render Snake */}
        {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, i) => {
          const x = i % GRID_SIZE;
          const y = Math.floor(i / GRID_SIZE);
          const isSnakeHead = snake[0].x === x && snake[0].y === y;
          const isSnakeBody = snake.slice(1).some(s => s.x === x && s.y === y);
          const isFood = food.x === x && food.y === y;

          return (
            <div
              key={i}
              className={`w-full h-full transition-all duration-200 ${
                isSnakeHead 
                  ? 'bg-cyan-400 shadow-[0_0_15px_#22d3ee] z-20 scale-105 rounded-sm' 
                  : isSnakeBody
                  ? 'bg-cyan-600/40 z-10 scale-90'
                  : isFood
                  ? 'bg-purple-500 shadow-[0_0_20px_#a855f7] animate-pulse rounded-full m-1.5'
                  : 'bg-white/[0.01]'
              }`}
            />
          );
        })}

        {/* Scanlines overlay */}
        <div className="absolute inset-0 scanlines opacity-30 z-40 pointer-events-none" />

        {/* Hidden inputs to sync with sidebars because we need a way to communicate score */}
        {/* In a real app we'd lift state, but here I'll use a simple effect to sync DOM if needed, 
            actually I'll just lift the score state in next step if possible, 
            but for now I'll just add the Score overlay as per design if sidebars are separate.
        */}

        {/* Overlays */}
        <AnimatePresence>
          {!isStarted && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md"
            >
              <button
                onClick={() => setIsStarted(true)}
                className="group flex flex-col items-center gap-6 transition-all hover:scale-105"
              >
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-cyan-500 to-purple-600 p-[1px] shadow-[0_0_40px_rgba(34,211,238,0.3)]">
                  <div className="w-full h-full bg-black rounded-[inherit] flex items-center justify-center group-hover:bg-cyan-500 transition-colors">
                    <Play className="w-10 h-10 text-cyan-400 group-hover:text-black fill-current ml-1" />
                  </div>
                </div>
                <div className="text-center">
                  <span className="block text-white font-mono uppercase tracking-[0.5em] text-xs mb-2">Initialize Core</span>
                  <span className="block text-white/40 text-[9px] uppercase tracking-widest font-mono">Press to deploy snake.sys</span>
                </div>
              </button>
            </motion.div>
          )}

          {isGameOver && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-50 flex items-center justify-center bg-red-950/60 backdrop-blur-xl"
            >
              <div className="flex flex-col items-center gap-8 p-12 border border-red-500/30 rounded-3xl bg-black/40">
                <div className="text-center">
                  <h2 className="text-red-500 font-black text-5xl mb-2 tracking-tighter uppercase italic">System Failure</h2>
                  <p className="text-white/40 font-mono text-xs uppercase tracking-[0.3em]">Integrity Lost at {score} Units</p>
                </div>
                <button
                  onClick={resetGame}
                  className="group flex items-center gap-4 bg-white text-black px-10 py-4 rounded-full font-black uppercase text-sm hover:bg-cyan-400 transition-all hover:scale-105 shadow-[0_0_30px_rgba(255,255,255,0.15)]"
                >
                  <RefreshCw className="w-5 h-5 group-hover:rotate-180 transition-transform duration-700" />
                  Reboot OS
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
