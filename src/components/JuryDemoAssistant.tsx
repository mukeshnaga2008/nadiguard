import React, { useState } from 'react';
import { 
  Compass, 
  ChevronRight, 
  ChevronLeft, 
  CheckCircle2, 
  Play, 
  Maximize2, 
  Minimize2,
  Volume2
} from 'lucide-react';
import { useClinicalStore } from '../store/clinicalStore';

interface DemoStep {
  stepNumber: number;
  title: string;
  narration: string;
  actionLabel: string;
  execute: () => void;
}

export const JuryDemoAssistant: React.FC<{ isEmbedded?: boolean }> = ({ isEmbedded = false }) => {
  const { 
    setActiveNavTab, 
    setSelectedPatientId, 
    setSimulationStep, 
    setSimulationScenario, 
    acknowledgeAlert, 
    reassessPatient, 
    notifyClinician, 
    toggleOfflineMode,
    isOfflineMode,
    resetPatientToBaseline,
    resetAllToDemoDefaults
  } = useClinicalStore();

  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isMinimized, setIsMinimized] = useState(false);

  const demoSteps: DemoStep[] = [
    {
      stepNumber: 1,
      title: 'Open NadiGuard',
      narration: '“Welcome to NadiGuard AI: an explainable maternal clinical decision-support prototype.”',
      actionLabel: 'Go to Landing Screen',
      execute: () => {
        setActiveNavTab('landing');
      }
    },
    {
      stepNumber: 2,
      title: 'Enter Command Center',
      narration: '“In rural and district facilities, clinicians monitor multiple post-delivery beds in real time.”',
      actionLabel: 'Enter Command Center',
      execute: () => {
        setActiveNavTab('command');
      }
    },
    {
      stepNumber: 3,
      title: 'Select P-1024',
      narration: '“Let’s inspect patient P-1024: 29yo G2P2 who delivered 42 minutes ago.”',
      actionLabel: 'Open Patient P-1024',
      execute: () => {
        setSelectedPatientId('P-1024');
        setActiveNavTab('patient');
      }
    },
    {
      stepNumber: 4,
      title: 'Show Baseline',
      narration: '“Notice immediate post-delivery baseline: 80 mL blood loss, HR 78 bpm, SBP 116 mmHg.”',
      actionLabel: 'Reset P-1024 to Baseline',
      execute: () => {
        setSelectedPatientId('P-1024');
        resetPatientToBaseline('P-1024');
        setActiveNavTab('patient');
      }
    },
    {
      stepNumber: 5,
      title: 'Start Simulation',
      narration: '“Now we launch the Simulation Lab to demonstrate dynamic progression over time.”',
      actionLabel: 'Open Simulation Lab',
      execute: () => {
        setSimulationScenario('DETERIORATING');
        setSimulationStep(0);
        setActiveNavTab('simulation');
      }
    },
    {
      stepNumber: 6,
      title: 'Observation Progression (80 → 190 → 310 → 430 mL)',
      narration: '“Blood loss starts accelerating: from 80 mL to 190 mL, then 310 mL, and up to 430 mL.”',
      actionLabel: 'Advance to 310 mL (T+40m)',
      execute: () => {
        setSimulationStep(2);
      }
    },
    {
      stepNumber: 7,
      title: 'HR & SBP Drift',
      narration: '“Concurrently, heart rate drifts upward (78 → 99 bpm) while SBP trends downward (116 → 105 mmHg).”',
      actionLabel: 'Inspect Dual Vitals Drift',
      execute: () => {
        setSimulationStep(2);
      }
    },
    {
      stepNumber: 8,
      title: 'Chart Visibly Changes',
      narration: '“The Recharts trajectory visually charts the divergence in real-time velocity (6.0 mL/min).”',
      actionLabel: 'Open Monitoring Trajectory Chart',
      execute: () => {
        setSelectedPatientId('P-1024');
        setActiveNavTab('patient');
      }
    },
    {
      stepNumber: 9,
      title: 'State Moves GREEN → AMBER → RED',
      narration: '“The patient state transitions from GREEN to AMBER, and advances toward RED if unaddressed.”',
      actionLabel: 'Simulate Step 4 (RED)',
      execute: () => {
        setSimulationStep(3);
        setActiveNavTab('simulation');
      }
    },
    {
      stepNumber: 10,
      title: 'Explainable Alert Appears',
      narration: '“Instead of an opaque black box, NadiGuard displays 5 verifiable clinical reasons for the alert.”',
      actionLabel: 'View Explainable Checklist',
      execute: () => {
        setSelectedPatientId('P-1024');
        setActiveNavTab('patient');
      }
    },
    {
      stepNumber: 11,
      title: 'Click Acknowledge',
      narration: '“The bedside team acknowledges the amber alert, closing the recognition gap.”',
      actionLabel: 'Perform "Acknowledge"',
      execute: () => {
        acknowledgeAlert('P-1024');
      }
    },
    {
      stepNumber: 12,
      title: 'Click Reassess',
      narration: '“The team completes physical reassessment (fundal tone, calibrated draper check).”',
      actionLabel: 'Perform "Reassess"',
      execute: () => {
        reassessPatient('P-1024');
      }
    },
    {
      stepNumber: 13,
      title: 'Click Notify Clinician',
      narration: '“The midwife escalates to the senior obstetrician with structured trajectory evidence.”',
      actionLabel: 'Perform "Notify Clinician"',
      execute: () => {
        notifyClinician('P-1024');
      }
    },
    {
      stepNumber: 14,
      title: 'Timeline Updates',
      narration: '“Every action is logged in real-time with strict timestamps in the response timeline.”',
      actionLabel: 'Inspect Updated Timeline',
      execute: () => {
        setSelectedPatientId('P-1024');
        setActiveNavTab('patient');
      }
    },
    {
      stepNumber: 15,
      title: 'Show Offline Mode',
      narration: '“Rural maternity clinics often suffer internet dropouts. NadiGuard continues 100% locally.”',
      actionLabel: isOfflineMode ? 'Toggle Online' : 'Simulate Offline Dropout',
      execute: () => {
        toggleOfflineMode();
      }
    },
    {
      stepNumber: 16,
      title: 'Jury Conclusion',
      narration: '“NadiGuard connects the patient\'s evolving trajectory with the clinical response.”',
      actionLabel: 'Restart Demo Flow',
      execute: () => {
        resetAllToDemoDefaults();
        setActiveNavTab('landing');
        setCurrentStepIndex(0);
      }
    }
  ];

  const currentStep = demoSteps[currentStepIndex];

  const handleNext = () => {
    if (currentStepIndex < demoSteps.length - 1) {
      const nextIdx = currentStepIndex + 1;
      setCurrentStepIndex(nextIdx);
      demoSteps[nextIdx].execute();
    }
  };

  const handlePrev = () => {
    if (currentStepIndex > 0) {
      const prevIdx = currentStepIndex - 1;
      setCurrentStepIndex(prevIdx);
      demoSteps[prevIdx].execute();
    }
  };

  const handleRunCurrentAction = () => {
    currentStep.execute();
  };

  // If used as full page view (tab 'jury')
  if (isEmbedded) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-950 text-amber-300 border border-amber-800 text-xs font-semibold mb-3">
            <Compass className="w-3.5 h-3.5" />
            OFFICIAL 2-MINUTE HACKATHON JURY PROTOCOL
          </div>
          <h2 className="text-3xl font-extrabold text-white">
            16-Step Guided Demonstration
          </h2>
          <p className="text-sm text-slate-400 mt-2">
            Step-by-step presentation narrative covering the complete clinical innovation in 120 seconds.
          </p>
        </div>

        {/* Big Step Controller Card */}
        <div className="p-6 rounded-2xl bg-slate-900 border-2 border-teal-500/50 shadow-2xl">
          <div className="flex items-center justify-between text-xs font-mono text-slate-400 border-b border-slate-800 pb-3 mb-4">
            <span className="text-teal-400 font-bold">
              STEP {currentStep.stepNumber} OF {demoSteps.length}
            </span>
            <span>2-Minute Flow</span>
          </div>

          <h3 className="text-xl font-black text-white mb-2">
            {currentStep.title}
          </h3>

          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 mb-6 text-slate-200 text-sm italic flex items-start gap-3">
            <Volume2 className="w-5 h-5 text-teal-400 shrink-0 mt-0.5" />
            <p className="leading-relaxed font-sans">{currentStep.narration}</p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <div className="flex items-center gap-2">
              <button
                disabled={currentStepIndex === 0}
                onClick={handlePrev}
                className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                Previous Step
              </button>

              <button
                disabled={currentStepIndex === demoSteps.length - 1}
                onClick={handleNext}
                className="px-3.5 py-2 rounded-lg bg-teal-600 hover:bg-teal-500 disabled:opacity-40 text-white text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
              >
                <span>Next Step</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <button
              onClick={handleRunCurrentAction}
              className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black flex items-center gap-2 transition cursor-pointer shadow-md"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>{currentStep.actionLabel}</span>
            </button>
          </div>
        </div>

        {/* Steps List Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-8">
          {demoSteps.map((step, idx) => (
            <button
              key={step.stepNumber}
              onClick={() => {
                setCurrentStepIndex(idx);
                step.execute();
              }}
              className={`p-3 rounded-xl text-left border transition text-xs cursor-pointer ${
                idx === currentStepIndex
                  ? 'bg-teal-950 border-teal-500 text-teal-200 ring-1 ring-teal-500'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-300'
              }`}
            >
              <div className="flex items-center justify-between font-bold mb-1">
                <span>{step.stepNumber}. {step.title}</span>
                {idx < currentStepIndex && <CheckCircle2 className="w-3.5 h-3.5 text-teal-400" />}
              </div>
              <p className="text-[11px] text-slate-400 line-clamp-1 italic">
                {step.narration}
              </p>
            </button>
          ))}
        </div>

        {/* Verbatim Final Catchphrase */}
        <div className="p-6 rounded-xl bg-slate-950 border border-teal-900/60 text-center">
          <p className="text-base sm:text-lg font-bold text-teal-300 italic">
            “NadiGuard connects the patient's evolving trajectory with the clinical response.”
          </p>
        </div>
      </div>
    );
  }

  // Floating docked widget for presentation assistance across any screen
  return (
    <div className="fixed bottom-4 right-4 z-50 max-w-sm w-full transition-all duration-200">
      <div className="bg-slate-900/95 backdrop-blur-md border border-amber-500/50 rounded-xl shadow-2xl text-slate-100 overflow-hidden">
        
        {/* Floating Header */}
        <div className="p-2.5 bg-slate-950 border-b border-slate-800 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 rounded-full bg-amber-400 animate-pulse"></span>
            <span className="font-bold text-amber-300">Jury Demo Guide</span>
            <span className="text-[10px] text-slate-400 font-mono">
              ({currentStep.stepNumber}/16)
            </span>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={() => setIsMinimized(!isMinimized)}
              className="p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-white"
            >
              {isMinimized ? <Maximize2 className="w-3 h-3" /> : <Minimize2 className="w-3 h-3" />}
            </button>
          </div>
        </div>

        {!isMinimized && (
          <div className="p-3 text-xs space-y-2.5">
            <div>
              <div className="font-bold text-white text-xs">{currentStep.title}</div>
              <div className="text-[11px] text-slate-300 italic mt-0.5 line-clamp-2">
                {currentStep.narration}
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-800/80">
              <div className="flex items-center gap-1">
                <button
                  disabled={currentStepIndex === 0}
                  onClick={handlePrev}
                  className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-30 text-slate-300 cursor-pointer"
                  title="Previous step"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  disabled={currentStepIndex === demoSteps.length - 1}
                  onClick={handleNext}
                  className="p-1.5 rounded bg-teal-700 hover:bg-teal-600 disabled:opacity-30 text-white cursor-pointer"
                  title="Next step"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                onClick={handleRunCurrentAction}
                className="px-2.5 py-1 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-[11px] flex items-center gap-1.5 cursor-pointer"
              >
                <Play className="w-3 h-3 fill-current" />
                <span>Trigger</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
