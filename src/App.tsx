import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, Music as MusicIcon, Disc } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import SnakeGame from './components/SnakeGame';

const TRACKS = [
  {
    id: 1,
    title: "Neon Pulse",
    artist: "AI Genesis",
    cover: "https://picsum.photos/seed/album1/400/400",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"
  },
  {
    id: 2,
    title: "Cyber Drift",
    artist: "Synthetic Soul",
    cover: "https://picsum.photos/seed/album2/400/400",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3"
  },
  {
    id: 3,
    title: "Glitch Horizon",
    artist: "Void Runner",
    cover: "https://picsum.photos/seed/album3/400/400",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3"
  }
];

export default function App() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const currentTrack = TRACKS[currentTrackIndex];

  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play().catch(e => console.error("Audio error:", e));
      }
      setIsPlaying(!isPlaying);
    }
  };

  const skipForward = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
    setIsPlaying(true);
  };

  const skipBackward = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
    setIsPlaying(true);
  };

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.src = currentTrack.url;
      if (isPlaying) {
        audioRef.current.play().catch(e => console.error("Audio play error:", e));
      }
    }
  }, [currentTrackIndex]);

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
      setDuration(audioRef.current.duration || 0);
      const p = (audioRef.current.currentTime / audioRef.current.duration) * 100;
      setProgress(p || 0);
    }
  };

  const formatTime = (time: number) => {
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="h-screen bg-[#050505] text-white font-sans overflow-hidden flex flex-col selection:bg-cyan-500/30">
      <audio 
        ref={audioRef} 
        onTimeUpdate={handleTimeUpdate}
        onEnded={skipForward}
      />

      {/* Header */}
      <header className="h-16 border-b border-white/10 flex items-center justify-between px-8 bg-black/40 backdrop-blur-md z-50">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-purple-600 flex items-center justify-center shadow-[0_0_15px_rgba(34,211,238,0.4)]">
             <div className="w-4 h-4 bg-white rounded-full"></div>
          </div>
          <h1 className="text-xl font-bold tracking-widest uppercase italic text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-400">Synth-Snake OS</h1>
        </div>
        <div className="flex gap-6 text-[10px] font-mono uppercase tracking-widest opacity-60">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 shadow-[0_0_8px_#22d3ee]"></span>
            <span>CPU: 12%</span>
          </div>
          <span>BPM: 128</span>
          <span className="text-cyan-400">System Stable</span>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="flex-1 flex overflow-hidden">
        {/* Sidebar: Playlist */}
        <aside className="w-80 border-r border-white/5 bg-black/20 p-6 flex flex-col gap-6 overflow-y-auto">
          <div>
            <h2 className="text-[10px] uppercase tracking-[0.2em] text-cyan-500 mb-6 font-bold flex items-center gap-2">
              <Disc className="w-3 h-3 animate-spin" />
              Active Playlist
            </h2>
            <div className="space-y-3">
              {TRACKS.map((track, idx) => (
                <div 
                  key={track.id}
                  onClick={() => {
                    setCurrentTrackIndex(idx);
                    setIsPlaying(true);
                  }}
                  className={`p-4 rounded-xl border transition-all cursor-pointer group ${
                    currentTrackIndex === idx 
                      ? 'bg-white/5 border-cyan-500/30' 
                      : 'border-transparent hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className={`text-sm font-medium transition-colors ${
                        currentTrackIndex === idx ? 'text-white' : 'text-white/60 group-hover:text-white'
                      }`}>{track.title}</div>
                      <div className="text-[10px] opacity-40 uppercase tracking-wider">{track.artist}</div>
                    </div>
                    {currentTrackIndex === idx && isPlaying ? (
                       <div className="flex gap-0.5 h-3 items-end">
                          {[1, 2, 3].map(i => (
                            <motion.div 
                              key={i}
                              animate={{ height: ['40%', '100%', '40%'] }}
                              transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.1 }}
                              className="w-1 bg-cyan-400 rounded-full"
                            />
                          ))}
                       </div>
                    ) : (
                      <div className="text-[10px] opacity-30 font-mono">03:42</div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          <div className="mt-auto">
            <div className="p-4 rounded-xl bg-gradient-to-b from-purple-900/20 to-transparent border border-purple-500/20">
              <div className="text-[10px] uppercase mb-4 opacity-50 tracking-[0.2em] font-bold">Neural Visualizer</div>
              <div className="flex items-end gap-1.5 h-16">
                {[40, 70, 90, 50, 85, 30, 60, 45, 95, 20].map((h, i) => (
                  <motion.div 
                    key={i}
                    animate={isPlaying ? { height: [`${h}%`, `${Math.min(100, h+20)}%`, `${h}%`] } : { height: `${h}%` }}
                    transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.1 }}
                    className="flex-1 bg-cyan-400/60 rounded-t-sm"
                  />
                ))}
              </div>
            </div>
          </div>
        </aside>

        {/* Center: Snake Game */}
        <section className="flex-1 relative flex items-center justify-center bg-[radial-gradient(circle_at_center,_#111_0%,_#050505_100%)]">
          {/* Grid Background */}
          <div className="absolute inset-0 opacity-[0.05]" style={{ backgroundImage: 'radial-gradient(#fff 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>
          
          <SnakeGame score={score} setScore={setScore} highScore={highScore} setHighScore={setHighScore} />
        </section>

        {/* Right Sidebar: Stats moved to inside SnakeGame for logical preservation or lifted if needed */}
        {/* The design theme has a separate sidebar for stats, I'll add it here and sync with SnakeGame via shared state if possible or just visual mock as requested by Theme */}
        <aside className="w-72 border-l border-white/5 bg-black/20 p-8 flex flex-col gap-10 overflow-y-auto">
           <div>
            <h2 className="text-[10px] uppercase tracking-[0.2em] text-purple-400 mb-6 font-bold">Performance</h2>
            <div className="space-y-8">
              <div>
                <motion.div 
                  key={score}
                  initial={{ scale: 1.1, color: '#22d3ee' }}
                  animate={{ scale: 1, color: '#ffffff' }}
                  className="text-5xl font-light font-mono tracking-tighter"
                >
                  {score.toLocaleString()}
                </motion.div>
                <div className="text-[10px] uppercase opacity-40 tracking-[0.2em] mt-1 font-bold">Current Score</div>
              </div>
              <div>
                <div className="text-2xl font-light font-mono tracking-tighter text-white/50">{highScore.toLocaleString()}</div>
                <div className="text-[10px] uppercase opacity-40 tracking-[0.2em] mt-1 font-bold">System Record</div>
              </div>
            </div>
          </div>
          
          <div>
            <h2 className="text-[10px] uppercase tracking-[0.2em] text-purple-400 mb-6 font-bold">Environment</h2>
            <div className="space-y-4 text-[11px] font-mono">
              <div className="flex justify-between border-b border-white/5 pb-2">
                <span className="text-white/40">Grid Scale:</span>
                <span>20x20</span>
              </div>
              <div className="flex justify-between border-b border-white/5 pb-2">
                <span className="text-white/40">Tick Rate:</span>
                <span>150ms</span>
              </div>
              <div className="flex justify-between border-b border-white/5 pb-2">
                <span className="text-white/40">Multiplier:</span>
                <span className="text-cyan-400 font-bold">x1.0</span>
              </div>
            </div>
          </div>

          <div className="mt-auto p-5 border border-white/10 rounded-2xl bg-white/[0.02] text-center">
            <div className="text-[10px] uppercase opacity-40 mb-4 tracking-[0.1em] font-bold">Command Inputs</div>
            <div className="flex justify-center gap-3">
              <kbd className="w-8 h-8 flex items-center justify-center bg-white/5 rounded border border-white/10 text-[10px] font-mono shadow-inner shadow-white/5">W</kbd>
              <div className="flex flex-col gap-3">
                <div className="flex gap-3">
                  <kbd className="w-8 h-8 flex items-center justify-center bg-white/5 rounded border border-white/10 text-[10px] font-mono shadow-inner shadow-white/5">A</kbd>
                  <kbd className="w-8 h-8 flex items-center justify-center bg-white/5 rounded border border-white/10 text-[10px] font-mono shadow-inner shadow-white/5">S</kbd>
                  <kbd className="w-8 h-8 flex items-center justify-center bg-white/5 rounded border border-white/10 text-[10px] font-mono shadow-inner shadow-white/5">D</kbd>
                </div>
              </div>
            </div>
          </div>
        </aside>
      </main>

      {/* Footer: Music Player Controls */}
      <footer className="h-24 bg-black border-t border-white/10 px-8 flex items-center gap-12 z-50">
        {/* Now Playing info */}
        <div className="flex items-center gap-4 w-72 shrink-0">
          <div className="relative w-14 h-14 bg-purple-900/20 rounded-lg overflow-hidden border border-purple-500/30 group">
             <img src={currentTrack.cover} alt={currentTrack.title} className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity" />
             {isPlaying && (
               <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                 <MusicIcon className="w-5 h-5 text-cyan-400 animate-pulse" />
               </div>
             )}
          </div>
          <div className="min-w-0">
            <div className="text-sm font-bold text-white truncate">{currentTrack.title}</div>
            <div className="text-[10px] text-white/40 uppercase tracking-widest italic truncate">{currentTrack.artist}</div>
          </div>
        </div>

        {/* Progress & Central Controls */}
        <div className="flex-1 flex flex-col items-center gap-3 max-w-2xl mx-auto">
          <div className="flex items-center gap-10">
            <button onClick={skipBackward} className="opacity-40 hover:opacity-100 transition-all hover:scale-110 active:scale-95 cursor-pointer">
              <SkipBack className="w-5 h-5 fill-current" />
            </button>
            <button 
              onClick={togglePlay}
              className="w-12 h-12 rounded-full bg-white text-black flex items-center justify-center transition-all hover:scale-110 active:scale-95 shadow-[0_0_20px_rgba(255,255,255,0.2)] hover:bg-cyan-400 cursor-pointer"
            >
              {isPlaying ? <Pause className="w-6 h-6 fill-current" /> : <Play className="w-6 h-6 fill-current ml-1" />}
            </button>
            <button onClick={skipForward} className="opacity-40 hover:opacity-100 transition-all hover:scale-110 active:scale-95 cursor-pointer">
              <SkipForward className="w-5 h-5 fill-current" />
            </button>
          </div>
          
          <div className="w-full flex items-center gap-4">
            <span className="text-[10px] font-mono text-white/30 tabular-nums w-10">{formatTime(currentTime)}</span>
            <div className="flex-1 h-1 bg-white/10 rounded-full overflow-hidden relative group cursor-pointer">
              <motion.div 
                className="absolute left-0 top-0 h-full bg-gradient-to-r from-cyan-400 to-purple-500 shadow-[0_0_10px_#22d3ee] rounded-full"
                animate={{ width: `${progress}%` }}
              />
            </div>
            <span className="text-[10px] font-mono text-white/30 tabular-nums w-10">{formatTime(duration)}</span>
          </div>
        </div>

        {/* Volume & Extras */}
        <div className="w-72 flex justify-end items-center gap-4 shrink-0">
          <Volume2 className="w-4 h-4 text-white/30" />
          <div className="w-24 h-1 bg-white/10 rounded-full overflow-hidden">
            <div className="h-full w-[80%] bg-white/40 rounded-full"></div>
          </div>
        </div>
      </footer>
    </div>
  );
}
