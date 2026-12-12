import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePatientStore } from '../stores/patientStore';
import {
  RotateCcw,
  Clock,
  Play,
  Pause,
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Activity,
  FileText,
  UserCheck,
  HeartPulse
} from 'lucide-react';
import { cn } from '../lib/utils';

export const SafetyReplayPage: React.FC = () => {
  const navigate = useNavigate();
  const { patients, selectedPatientId, getPatientById } = usePatientStore();
  const patient = getPatientById(selectedPatientId || 'NG-024') || patients[0];

  const [isPlaying, setIsPlaying] = useState(false);
  const [timelinePosition, setTimelinePosition] = useState(61); // slider percent 0 to 100

  // Workflow Barriers state
  const [barriers, setBarriers] = useState<Record<string, boolean>>({
    'High workload / competing tasks': true,
    'Delayed reassessment': true,
    'Communication handoff lag': false,
    'Equipment availability': false,
    'IV access difficulty': false,
    'Shared documentation lag': false
  });

  const toggleBarrier = (key: string) => {
    setBarriers((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  // Live timer for playback
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isPlaying) {
      timer = setInterval(() => {
        setTimelinePosition((prev) => (prev >= 100 ? 0 : prev + 2));
      }, 350);
    }
    return () => clearInterval(timer);
  }, [isPlaying]);

  // Dynamically compute current timestamp, vitals and delay from scrubber
  const totalMinutes = Math.round((timelinePosition / 100) * 150); // 0 to 150 mins from 08:30
  const currentHour = 8 + Math.floor((30 + totalMinutes) / 60);
  const currentMin = (30 + totalMinutes) % 60;
  const currentFormattedTime = `${String(currentHour).padStart(2, '0')}:${String(currentMin).padStart(2, '0')}`;

  const currentLoss = Math.round(120 + timelinePosition * 2.25);
  const currentHR = Math.round(80 + timelinePosition * 0.2);
  const currentSBP = Math.round(118 - timelinePosition * 0.14);
  const currentSI = (currentHR / currentSBP).toFixed(2);
  const currentGap = Math.max(3, Math.round(4 + timelinePosition * 0.1));

  // Determine active milestone in sequence
  const activeMilestone =
    timelinePosition < 20 ? 'Observation' :
    timelinePosition < 45 ? 'Alert' :
    timelinePosition < 65 ? 'Response' :
    timelinePosition < 85 ? 'Escalation' : 'Outcome';

  return (
    <div className="space-y-6 text-left selection:bg-teal-500/20 max-w-5xl mx-auto">
      
      {/* 1. Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/offline')}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-colors"
            title="Back to Offline Center"
          >
            <ArrowLeft className="w-5 h-5 text-[#0e2a47]" />
          </button>
          <div>
            <h2 className="text-xl font-bold text-[#0e2a47] tracking-tight">
              Safety Replay
            </h2>
            <p className="text-xs text-slate-500">
              Learn from workflow delays. Improve the system.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate('/insights')}
            className="bg-[#0e2a47] hover:bg-[#0a1e33] text-white py-2 px-4 rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all"
          >
            <span>Insights</span>
            <ArrowRight className="w-3.5 h-3.5 text-teal-400" />
          </button>
        </div>
      </div>

      {/* Dynamic Simulated Status Bar */}
      <div className="bg-gradient-to-r from-teal-50/80 via-sky-50/80 to-white border border-teal-200/80 rounded-xl p-3.5 shadow-2xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-teal-600 text-white flex items-center justify-center font-bold">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] uppercase font-bold text-slate-400">Replay Position</div>
            <div className="text-sm font-extrabold text-[#0e2a47] font-mono">
              {currentFormattedTime} <span className="text-xs text-teal-700 font-semibold">(T+{totalMinutes} min)</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs font-mono">
          <div className="bg-white px-2.5 py-1 rounded border border-slate-200">
            <span className="text-slate-400 block text-[9px] uppercase font-bold">Loss</span>
            <span className="font-bold text-rose-600">{currentLoss} mL</span>
          </div>
          <div className="bg-white px-2.5 py-1 rounded border border-slate-200">
            <span className="text-slate-400 block text-[9px] uppercase font-bold">Heart Rate</span>
            <span className="font-bold text-emerald-700">{currentHR} bpm</span>
          </div>
          <div className="bg-white px-2.5 py-1 rounded border border-slate-200">
            <span className="text-slate-400 block text-[9px] uppercase font-bold">SBP</span>
            <span className="font-bold text-sky-700">{currentSBP} mmHg</span>
          </div>
          <div className="bg-white px-2.5 py-1 rounded border border-slate-200">
            <span className="text-slate-400 block text-[9px] uppercase font-bold">Shock Index</span>
            <span className="font-bold text-purple-700">{currentSI}</span>
          </div>
        </div>
      </div>

      {/* 2. Top Events Sequence Row with active highlighting */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className={cn(
          'border rounded-xl p-3 shadow-2xs transition-all',
          activeMilestone === 'Observation' ? 'bg-emerald-50 border-emerald-400 ring-2 ring-emerald-300' : 'bg-white border-slate-200'
        )}>
          <div className="flex items-center gap-1.5 text-emerald-800 text-[11px] font-semibold">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>Observation</span>
          </div>
          <div className="text-base font-bold font-mono text-emerald-950 mt-1">
            08:30
          </div>
        </div>

        <div className={cn(
          'border rounded-xl p-3 shadow-2xs transition-all',
          activeMilestone === 'Alert' ? 'bg-rose-50 border-rose-400 ring-2 ring-rose-300' : 'bg-white border-slate-200'
        )}>
          <div className="flex items-center gap-1.5 text-rose-800 text-[11px] font-semibold">
            <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
            <span>Alert</span>
          </div>
          <div className="text-base font-bold font-mono text-rose-950 mt-1">
            09:30
          </div>
        </div>

        <div className={cn(
          'border rounded-xl p-3 shadow-2xs transition-all',
          activeMilestone === 'Response' ? 'bg-emerald-50 border-emerald-400 ring-2 ring-emerald-300' : 'bg-white border-slate-200'
        )}>
          <div className="flex items-center gap-1.5 text-emerald-800 text-[11px] font-semibold">
            <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Response</span>
          </div>
          <div className="text-base font-bold font-mono text-emerald-950 mt-1">
            09:35
          </div>
        </div>

        <div className={cn(
          'border rounded-xl p-3 shadow-2xs transition-all',
          activeMilestone === 'Escalation' ? 'bg-purple-50 border-purple-400 ring-2 ring-purple-300' : 'bg-white border-slate-200'
        )}>
          <div className="flex items-center gap-1.5 text-purple-800 text-[11px] font-semibold">
            <Activity className="w-3.5 h-3.5 text-purple-600" />
            <span>Escalation</span>
          </div>
          <div className="text-base font-bold font-mono text-purple-950 mt-1">
            09:45
          </div>
        </div>

        <div className={cn(
          'border rounded-xl p-3 shadow-2xs col-span-2 sm:col-span-1 transition-all',
          activeMilestone === 'Outcome' ? 'bg-sky-50 border-sky-400 ring-2 ring-sky-300' : 'bg-white border-slate-200'
        )}>
          <div className="flex items-center gap-1.5 text-slate-700 text-[11px] font-semibold">
            <FileText className="w-3.5 h-3.5 text-slate-500" />
            <span>Outcome</span>
          </div>
          <div className="text-base font-bold font-mono text-slate-900 mt-1">
            10:15
          </div>
        </div>
      </div>

      {/* 3. Two-Column Split: Workflow Barriers & Process Gap Matching Image 2 */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
        
        {/* Left Card: Workflow Barriers */}
        <div className="md:col-span-7 bg-white border border-slate-200 rounded-xl p-5 shadow-2xs space-y-3">
          <h3 className="text-sm font-bold text-[#0e2a47] tracking-tight">
            Workflow Barriers
          </h3>

          <div className="space-y-2 pt-1 text-xs">
            {Object.keys(barriers).map((key) => {
              const isChecked = barriers[key];
              return (
                <div
                  key={key}
                  onClick={() => toggleBarrier(key)}
                  className={`p-3 rounded-xl border flex items-center gap-3 cursor-pointer transition-all ${
                    isChecked
                      ? 'bg-rose-50/70 border-rose-200 text-rose-950 font-medium'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => {}}
                    className="rounded border-slate-300 text-rose-600 h-4 w-4 accent-rose-600"
                  />
                  <span>{key}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Card: Process Gap */}
        <div className="md:col-span-5 bg-white border border-slate-200 rounded-xl p-5 shadow-2xs flex flex-col justify-between">
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-[#0e2a47] tracking-tight">
              Process Gap
            </h3>

            <div className="text-center py-4">
              <div className="inline-flex items-center justify-center gap-2 p-3 rounded-full bg-rose-50 border border-rose-200 mb-2">
                <Clock className="w-5 h-5 text-rose-600" />
                <span className="text-3xl font-black font-mono text-rose-700">{currentGap} min</span>
              </div>
              <p className="text-[11px] text-slate-500">
                Documented delay between protocol alert and completed assessment at {currentFormattedTime}
              </p>
            </div>

            <div className="space-y-2 text-xs">
              <div className="p-3 rounded-lg bg-rose-50/70 border border-rose-200 flex items-center justify-between">
                <span className="text-rose-900 font-medium">Reassessment due</span>
                <span className="font-mono font-bold text-rose-700">10:22</span>
              </div>

              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between">
                <span className="text-slate-700 font-medium">Simulated current timestamp</span>
                <span className="font-mono font-bold text-slate-900">{currentFormattedTime}</span>
              </div>
            </div>
          </div>

          <div className="pt-4 text-[11px] text-slate-400 leading-relaxed text-center">
            Zero staff blame: Identifies operational delays to optimize unit staffing and equipment flow.
          </div>
        </div>

      </div>

      {/* 4. Bottom Card: Replay Scrubber Matching Image 2 */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs space-y-4">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 font-mono">
          Replay Scrubber
        </h4>

        <div className="flex items-center gap-4">
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="bg-[#102a43] hover:bg-[#0c1f35] text-white py-2 px-5 rounded-lg text-xs font-bold flex items-center gap-2 shadow-sm transition-all"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isPlaying ? 'Pause' : 'Play'}</span>
          </button>

          <div className="flex-1 flex items-center gap-3">
            <span className="text-xs font-mono text-slate-400">08:30</span>
            <input
              type="range"
              min="0"
              max="100"
              value={timelinePosition}
              onChange={(e) => setTimelinePosition(Number(e.target.value))}
              className="flex-1 h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#102a43]"
            />
            <span className="text-xs font-mono text-slate-400">11:00</span>
          </div>
        </div>

        <div className="text-[11px] text-slate-400 italic text-center pt-1">
          *The replay feature is a simulated event timeline. Provided solely for training and quality improvement.
        </div>
      </div>

      {/* 5. Navigation Bar */}
      <div className="pt-4 flex items-center justify-between border-t border-slate-200">
        <button
          onClick={() => navigate('/offline')}
          className="px-4 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center gap-1.5 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Offline Center</span>
        </button>

        <button
          onClick={() => navigate('/insights')}
          className="bg-[#0e2a47] hover:bg-[#0a1e33] text-white px-5 py-2.5 rounded-lg text-xs font-bold flex items-center gap-2 shadow-sm transition-all"
        >
          <span>Insights</span>
          <ArrowRight className="w-4 h-4 text-teal-400" />
        </button>
      </div>

    </div>
  );
};

export default SafetyReplayPage;
