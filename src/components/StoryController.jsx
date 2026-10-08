import React, { useEffect, useState } from 'react';
import { 
  Play, 
  Pause, 
  ChevronLeft, 
  ChevronRight, 
  RotateCcw, 
  Sparkles, 
  Info,
  Clock,
  Compass,
  ArrowRight
} from 'lucide-react';
import { STORY_STEPS } from '../data/clinicalData';

export function StoryController({ 
  currentStepIndex, 
  onSelectStep, 
  onNext, 
  onPrev, 
  onReset 
}) {
  const [isPlaying, setIsPlaying] = useState(false);
  const currentStep = STORY_STEPS[currentStepIndex] || STORY_STEPS[0];

  // Auto-play timer for presentation mode (6 seconds per slide)
  useEffect(() => {
    let interval = null;
    if (isPlaying) {
      interval = setInterval(() => {
        if (currentStepIndex < STORY_STEPS.length - 1) {
          onSelectStep(currentStepIndex + 1);
        } else {
          setIsPlaying(false);
        }
      }, 6500);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isPlaying, currentStepIndex, onSelectStep]);

  // Keyboard navigation listener (Space = play/pause, Arrow keys = prev/next)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      if (e.code === 'Space') {
        e.preventDefault();
        setIsPlaying(prev => !prev);
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        if (currentStepIndex < STORY_STEPS.length - 1) onSelectStep(currentStepIndex + 1);
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        if (currentStepIndex > 0) onSelectStep(currentStepIndex - 1);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentStepIndex, onSelectStep]);

  return (
    <div className="bg-slate-900 border-y border-slate-700/80 text-white shadow-md sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
        
        {/* Top Control Bar */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          
          {/* Left: Current Stage Badge & Narrative Title */}
          <div className="flex items-center gap-3">
            <span className="px-2.5 py-1 rounded bg-teal-500/20 text-teal-300 border border-teal-500/40 text-xs font-mono font-bold tracking-wider">
              ACT {currentStep.stepNumber} OF {STORY_STEPS.length}
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-white tracking-tight">
                  {currentStep.title}
                </h3>
                <span className="text-xs text-amber-400 font-mono px-2 py-0.5 rounded bg-amber-950/60 border border-amber-600/30">
                  {currentStep.timeTag}
                </span>
              </div>
              <p className="text-xs text-slate-300 font-medium">
                {currentStep.subtitle}
              </p>
            </div>
          </div>

          {/* Right: Media Controls */}
          <div className="flex items-center gap-2 self-end md:self-auto">
            <button
              onClick={() => onSelectStep(Math.max(0, currentStepIndex - 1))}
              disabled={currentStepIndex === 0}
              className="p-1.5 rounded-md bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed text-slate-200 transition cursor-pointer"
              title="Previous Chapter (Left Arrow)"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition cursor-pointer ${
                isPlaying 
                  ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-sm' 
                  : 'bg-teal-500 hover:bg-teal-400 text-slate-950 shadow-sm'
              }`}
              title="Play/Pause Story Tour (Spacebar)"
            >
              {isPlaying ? (
                <>
                  <Pause className="w-3.5 h-3.5" />
                  <span>Pause Autoplay</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Play Narrative Tour</span>
                </>
              )}
            </button>

            <button
              onClick={() => onSelectStep(Math.min(STORY_STEPS.length - 1, currentStepIndex + 1))}
              disabled={currentStepIndex === STORY_STEPS.length - 1}
              className="p-1.5 rounded-md bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed text-slate-200 transition cursor-pointer"
              title="Next Chapter (Right Arrow)"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            <button
              onClick={onReset}
              className="p-1.5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 transition cursor-pointer ml-1"
              title="Reset Story to Baseline"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>

        </div>

        {/* Step Indicator Timeline Stepper */}
        <div className="grid grid-cols-9 gap-1.5 mt-3 pt-2.5 border-t border-slate-800">
          {STORY_STEPS.map((step, idx) => {
            const isActive = idx === currentStepIndex;
            const isCompleted = idx < currentStepIndex;
            
            return (
              <button
                key={step.id}
                onClick={() => {
                  setIsPlaying(false);
                  onSelectStep(idx);
                }}
                className={`group relative text-left py-1 px-1.5 rounded transition cursor-pointer ${
                  isActive 
                    ? 'bg-teal-950/80 border border-teal-500/60 shadow-sm' 
                    : isCompleted 
                      ? 'bg-slate-800/80 border border-slate-700/60 hover:bg-slate-800' 
                      : 'bg-slate-900/60 border border-slate-800 hover:bg-slate-800/60 opacity-60'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className={`text-[10px] font-mono font-bold ${
                    isActive ? 'text-teal-400' : isCompleted ? 'text-slate-300' : 'text-slate-500'
                  }`}>
                    0{step.stepNumber}
                  </span>
                  {isActive && (
                    <span className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-ping" />
                  )}
                </div>
                <div className={`text-[10px] truncate font-medium mt-0.5 ${
                  isActive ? 'text-white font-semibold' : 'text-slate-400'
                }`}>
                  {step.title.split(' ')[0]}
                </div>
              </button>
            );
          })}
        </div>

        {/* Clinical Narrative Commentary Card */}
        <div className="mt-2.5 bg-slate-950/90 rounded-lg p-2.5 border border-slate-800 flex items-start gap-3">
          <div className="w-5 h-5 rounded bg-teal-900/80 text-teal-400 flex items-center justify-center shrink-0 mt-0.5 text-xs font-bold">
            i
          </div>
          <div className="text-xs text-slate-300 flex-1 leading-relaxed">
            <span className="text-teal-300 font-semibold mr-1.5">Clinical Narrative:</span>
            {currentStep.description}
          </div>
          <div className="hidden lg:flex items-center gap-1.5 text-[11px] font-mono text-amber-400 px-2 py-1 rounded bg-amber-950/40 border border-amber-800/30 shrink-0">
            <span>Escalation Debt:</span>
            <strong>{currentStep.debtLabel}</strong>
          </div>
        </div>

      </div>
    </div>
  );
}
