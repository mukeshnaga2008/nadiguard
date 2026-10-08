import React, { useState, useEffect } from 'react';
import { HeartPulse, Check, Shield, Wifi, ArrowRight } from 'lucide-react';
import { cn } from '../lib/utils';

export interface InitializationScreenProps {
  onComplete: () => void;
}

export const InitializationScreen: React.FC<InitializationScreenProps> = ({ onComplete }) => {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isFadingOut, setIsFadingOut] = useState(false);

  const steps = [
    'Initializing local safety engine...',
    'Loading synthetic clinical timeline...',
    'Loading trajectory engine...',
    'Checking data confidence...',
    'Loading response monitor...',
    'Offline capability: READY',
    'SYSTEM READY'
  ];

  const timelineNodes = [
    { label: 'Observation', stepTrigger: 1 },
    { label: 'Trajectory', stepTrigger: 2 },
    { label: 'Response', stepTrigger: 4 },
    { label: 'Continuity', stepTrigger: 5 }
  ];

  useEffect(() => {
    // 1-2 second sequence total (approx 220ms per step)
    const interval = setInterval(() => {
      setCurrentStepIndex((prev) => {
        if (prev < steps.length - 1) {
          return prev + 1;
        } else {
          clearInterval(interval);
          setTimeout(() => {
            setIsFadingOut(true);
            setTimeout(onComplete, 350);
          }, 300);
          return prev;
        }
      });
    }, 220);

    return () => clearInterval(interval);
  }, [onComplete, steps.length]);

  const handleSkip = () => {
    setIsFadingOut(true);
    setTimeout(onComplete, 200);
  };

  return (
    <div
      className={cn(
        'fixed inset-0 z-50 bg-slate-950 text-slate-100 flex flex-col items-center justify-between p-6 sm:p-12 transition-opacity duration-300 select-none',
        isFadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
      )}
    >
      {/* Top Bar: Network Indicator */}
      <div className="w-full max-w-4xl flex items-center justify-between text-xs font-mono text-slate-500">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-teal-400 animate-pulse" />
          <span className="text-teal-400 font-semibold tracking-wider">LOCAL ENGINE READY</span>
          <span className="hidden sm:inline text-slate-600">· 100% Client-Side Simulation</span>
        </div>

        <button
          onClick={handleSkip}
          className="text-slate-400 hover:text-slate-200 transition-colors text-xs flex items-center gap-1 group"
        >
          <span>Skip intro</span>
          <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
        </button>
      </div>

      {/* Center: Branding & Animated Sequence */}
      <div className="flex flex-col items-center text-center max-w-lg w-full my-auto space-y-6">
        
        {/* Logo Emblem */}
        <div className="w-16 h-16 rounded-2xl bg-teal-500/10 border border-teal-500/30 flex items-center justify-center text-teal-400 shadow-xl shadow-teal-950/40">
          <HeartPulse className="w-8 h-8 animate-pulse" />
        </div>

        {/* Brand & Subtitle */}
        <div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-100">
            NADIGUARD <span className="text-teal-400">AI</span>
          </h1>
          <div className="mt-1 text-xs font-mono font-bold tracking-widest text-slate-400 uppercase">
            Maternal Safety Intelligence
          </div>
        </div>

        {/* Progressively Illuminated Timeline */}
        <div className="w-full py-2">
          <div className="flex items-center justify-between relative">
            <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-slate-800 -translate-y-1/2 z-0" />
            {timelineNodes.map((node, idx) => {
              const isIlluminated = currentStepIndex >= node.stepTrigger;
              return (
                <div key={node.label} className="flex flex-col items-center relative z-10">
                  <div
                    className={cn(
                      'w-7 h-7 rounded-full border flex items-center justify-center text-[10px] font-mono transition-all duration-300',
                      isIlluminated
                        ? 'bg-teal-500/20 border-teal-400 text-teal-300 shadow-sm shadow-teal-500/50'
                        : 'bg-slate-900 border-slate-700 text-slate-500'
                    )}
                  >
                    {isIlluminated ? <Check className="w-3.5 h-3.5" /> : idx + 1}
                  </div>
                  <span
                    className={cn(
                      'text-[10px] font-mono mt-1.5 uppercase tracking-wide transition-colors duration-300',
                      isIlluminated ? 'text-teal-300 font-semibold' : 'text-slate-500'
                    )}
                  >
                    {node.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Step Console Log Output */}
        <div className="w-full h-10 flex items-center justify-center">
          <div className="text-xs font-mono text-slate-300 flex items-center gap-2">
            {currentStepIndex === steps.length - 1 ? (
              <span className="text-teal-400 font-bold tracking-wider uppercase flex items-center gap-1.5">
                <Shield className="w-4 h-4" />
                SYSTEM READY
              </span>
            ) : (
              <>
                <svg className="animate-spin h-3.5 w-3.5 text-teal-400" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                <span className="text-slate-400">{steps[currentStepIndex]}</span>
              </>
            )}
          </div>
        </div>

      </div>

      {/* Bottom Safety Disclaimer */}
      <div className="text-center text-[10px] text-slate-600 font-mono">
        Synthetic Demo Environment · Research Prototype · Not for clinical decision-making
      </div>

    </div>
  );
};
