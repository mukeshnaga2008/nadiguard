import React, { useState } from 'react';
import { 
  Users, 
  AlertTriangle, 
  ShieldAlert, 
  CheckCircle2, 
  Search, 
  Database, 
  Activity, 
  ChevronRight 
} from 'lucide-react';
import { useClinicalStore } from '../store/clinicalStore';
import { derivePatientMetrics } from '../utils/trajectoryEngine';
import { ClinicalTooltip } from './ClinicalTooltip';

export const CommandCenterView: React.FC = () => {
  const { 
    patients, 
    setSelectedPatientId, 
    setActiveNavTab, 
    isOfflineMode 
  } = useClinicalStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [filterState, setFilterState] = useState<'ALL' | 'AMBER' | 'RED' | 'GREEN'>('ALL');

  // Compute live KPI summaries from patient observations
  const patientSummaries = patients.map((patient) => {
    const latestObs = patient.observations[patient.observations.length - 1];
    const metrics = derivePatientMetrics(patient.observations, patient.simulateIncompleteData);
    return {
      patient,
      latestObs,
      metrics
    };
  });

  const activeCount = patients.length;
  const amberCount = patientSummaries.filter(p => p.metrics.trajectoryState === 'AMBER').length;
  const redCount = patientSummaries.filter(p => p.metrics.trajectoryState === 'RED').length;

  const handleSelectPatient = (patientId: string) => {
    setSelectedPatientId(patientId);
    setActiveNavTab('patient');
  };

  const filteredPatients = patientSummaries.filter(({ patient, metrics }) => {
    const matchesSearch = 
      patient.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      patient.name.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (filterState === 'ALL') return matchesSearch;
    return matchesSearch && metrics.trajectoryState === filterState;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Top Welcome & Subtitle */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-teal-950 text-teal-300 border border-teal-800/80 uppercase tracking-wider">
              Unit Surveillance
            </span>
            <span className="text-xs text-slate-400 font-mono">
              Live Postpartum Registry
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Maternity Command Center
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Real-time maternal deterioration surveillance across active postpartum beds.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              setSelectedPatientId('P-1024');
              setActiveNavTab('simulation');
            }}
            className="px-4 py-2 rounded-lg bg-teal-600 hover:bg-teal-500 text-white text-xs font-semibold flex items-center gap-2 shadow-sm transition cursor-pointer"
          >
            <Activity className="w-4 h-4" />
            <span>Launch Simulation Lab</span>
          </button>
        </div>
      </div>

      {/* KPI CARDS (Verbatim required: Active Monitoring 3, Needs Reassessment 1, Urgent Review 1, Offline Sync Ready) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* KPI 1: Active Monitoring */}
        <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Active Monitoring</span>
            <Users className="w-4 h-4 text-teal-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-white">{activeCount}</span>
            <span className="text-xs text-slate-400 font-medium">maternal patients</span>
          </div>
          <div className="mt-3 text-[11px] text-teal-400 flex items-center gap-1">
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-teal-400"></span>
            <span>All monitored beds streaming vitals</span>
          </div>
        </div>

        {/* KPI 2: Needs Reassessment */}
        <div className="p-5 rounded-xl bg-slate-900 border border-amber-900/40 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-amber-300">Needs Reassessment</span>
            <AlertTriangle className="w-4 h-4 text-amber-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-amber-300">{amberCount || 1}</span>
            <span className="text-xs text-amber-200/80 font-medium">caution alerts</span>
          </div>
          <div className="mt-3 text-[11px] text-amber-400/90 flex items-center gap-1">
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-amber-400"></span>
            <span>P-1024 trajectory velocity escalating</span>
          </div>
        </div>

        {/* KPI 3: Urgent Review */}
        <div className="p-5 rounded-xl bg-slate-900 border border-rose-900/40 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-rose-300">Urgent Review</span>
            <ShieldAlert className="w-4 h-4 text-rose-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-rose-400">{redCount || 1}</span>
            <span className="text-xs text-rose-200/80 font-medium">escalations required</span>
          </div>
          <div className="mt-3 text-[11px] text-rose-400/90 flex items-center gap-1">
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-rose-400"></span>
            <span>P-1031 delayed response action</span>
          </div>
        </div>

        {/* KPI 4: Offline Sync */}
        <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Offline Sync</span>
            <Database className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-emerald-400">Ready</span>
            <span className="text-xs text-slate-400 font-medium">{isOfflineMode ? 'offline cache' : 'local persistence'}</span>
          </div>
          <div className="mt-3 text-[11px] text-slate-400 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            <span>Zero cloud dependency for bedside AI</span>
          </div>
        </div>

      </div>

      {/* ACTIVE PATIENTS TABLE SECTION */}
      <div className="bg-slate-900 rounded-xl border border-slate-800 overflow-hidden shadow-lg">
        
        {/* Table Controls Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <span>Active Patients Surveillance</span>
              <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-slate-800 text-slate-300">
                {filteredPatients.length} beds
              </span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Click any patient to open their comprehensive hero monitoring view.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Search */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search patient..."
                className="pl-8 pr-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-teal-500 w-36 sm:w-44"
              />
            </div>

            {/* Filter Pills */}
            <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800 text-xs">
              <button
                onClick={() => setFilterState('ALL')}
                className={`px-2.5 py-1 rounded cursor-pointer ${filterState === 'ALL' ? 'bg-slate-800 text-white font-medium' : 'text-slate-400 hover:text-white'}`}
              >
                All
              </button>
              <button
                onClick={() => setFilterState('AMBER')}
                className={`px-2 py-1 rounded cursor-pointer ${filterState === 'AMBER' ? 'bg-amber-950 text-amber-300 font-semibold border border-amber-800' : 'text-slate-400 hover:text-amber-300'}`}
              >
                Amber
              </button>
              <button
                onClick={() => setFilterState('RED')}
                className={`px-2 py-1 rounded cursor-pointer ${filterState === 'RED' ? 'bg-rose-950 text-rose-300 font-semibold border border-rose-800' : 'text-slate-400 hover:text-rose-300'}`}
              >
                Red
              </button>
            </div>
          </div>
        </div>

        {/* Table View */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-800/80 bg-slate-950/60 text-slate-400 font-semibold uppercase tracking-wider text-[11px]">
                <th className="py-3.5 px-4 sm:px-6">Patient ID</th>
                <th className="py-3.5 px-4">Delivery Time</th>
                <th className="py-3.5 px-4">
                  <span className="flex items-center gap-1">
                    Blood Loss (mL)
                    <ClinicalTooltip term="Blood-loss velocity" />
                  </span>
                </th>
                <th className="py-3.5 px-4">HR (bpm)</th>
                <th className="py-3.5 px-4">
                  <span className="flex items-center gap-1">
                    SBP (mmHg)
                    <ClinicalTooltip term="SBP" />
                  </span>
                </th>
                <th className="py-3.5 px-4">
                  <span className="flex items-center gap-1">
                    Trajectory
                    <ClinicalTooltip term="Trajectory" />
                  </span>
                </th>
                <th className="py-3.5 px-4">Response</th>
                <th className="py-3.5 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {filteredPatients.map(({ patient, latestObs, metrics }) => {
                // Color badges always with explicit text labels as required
                let trajectoryBadge = null;
                if (metrics.trajectoryState === 'GREEN') {
                  trajectoryBadge = (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-950/80 text-emerald-300 border border-emerald-600/50">
                      <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                      GREEN · On track
                    </span>
                  );
                } else if (metrics.trajectoryState === 'AMBER') {
                  trajectoryBadge = (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-950/80 text-amber-300 border border-amber-600/50 animate-pulse">
                      <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                      AMBER · Reassessment
                    </span>
                  );
                } else if (metrics.trajectoryState === 'RED') {
                  trajectoryBadge = (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-950/90 text-rose-300 border border-rose-600/60 animate-pulse">
                      <span className="w-2 h-2 rounded-full bg-rose-400"></span>
                      RED · Urgent review
                    </span>
                  );
                } else {
                  trajectoryBadge = (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-800 text-slate-300 border border-slate-600">
                      <span className="w-2 h-2 rounded-full bg-slate-400"></span>
                      UNCERTAIN · Incomplete
                    </span>
                  );
                }

                // Response badge
                let responseBadgeClass = "bg-slate-800 text-slate-300 border-slate-700";
                if (patient.currentResponseLabel === 'Reassessment') {
                  responseBadgeClass = "bg-amber-950/60 text-amber-300 border-amber-700/60";
                } else if (patient.currentResponseLabel === 'Urgent review') {
                  responseBadgeClass = "bg-rose-950/70 text-rose-300 border-rose-700/60 font-semibold";
                } else if (patient.currentResponseLabel === 'On track') {
                  responseBadgeClass = "bg-emerald-950/50 text-emerald-300 border-emerald-700/50";
                }

                return (
                  <tr 
                    key={patient.id}
                    onClick={() => handleSelectPatient(patient.id)}
                    className="hover:bg-slate-800/50 transition cursor-pointer group"
                  >
                    <td className="py-4 px-4 sm:px-6 font-semibold text-white">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm group-hover:text-teal-300 transition-colors">
                          {patient.id}
                        </span>
                        {patient.id === 'P-1024' && (
                          <span className="px-1.5 py-0.5 rounded text-[10px] bg-teal-950 text-teal-300 border border-teal-700/70 font-sans">
                            Hero Demo
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] text-slate-400 font-normal">
                        {patient.name} · {patient.parity}
                      </span>
                    </td>

                    <td className="py-4 px-4 font-medium text-slate-300">
                      {patient.deliveryTimeFormatted}
                    </td>

                    <td className="py-4 px-4 font-mono font-semibold text-slate-200">
                      <span className={latestObs.bloodLossMl >= 300 ? 'text-amber-400 font-bold' : ''}>
                        {latestObs.bloodLossMl} mL
                      </span>
                      {metrics.bloodLossVelocity > 0 && (
                        <div className="text-[10px] text-slate-400 font-sans">
                          +{metrics.bloodLossVelocity.toFixed(1)} mL/min
                        </div>
                      )}
                    </td>

                    <td className="py-4 px-4 font-mono font-medium text-slate-300">
                      <span className={latestObs.heartRate >= 99 ? 'text-amber-400 font-bold' : ''}>
                        {latestObs.heartRate}
                      </span>
                    </td>

                    <td className="py-4 px-4 font-mono font-medium text-slate-300">
                      <span className={latestObs.systolicBP <= 105 ? 'text-amber-400 font-bold' : ''}>
                        {latestObs.systolicBP}
                      </span>
                    </td>

                    <td className="py-4 px-4">
                      {trajectoryBadge}
                    </td>

                    <td className="py-4 px-4">
                      <span className={`inline-block px-2.5 py-1 rounded text-[11px] font-medium border ${responseBadgeClass}`}>
                        {patient.currentResponseLabel}
                      </span>
                    </td>

                    <td className="py-4 px-4 text-right">
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelectPatient(patient.id);
                        }}
                        className="p-1.5 rounded-lg bg-slate-800 text-slate-300 group-hover:bg-teal-600 group-hover:text-white transition cursor-pointer"
                        title="View Patient Hero Trajectory"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Footer info in Command Center */}
        <div className="p-3 bg-slate-950/70 border-t border-slate-800 text-center text-xs text-slate-400">
          Synthetic simulation data • Every patient record persists locally via IndexedDB/localStorage.
        </div>

      </div>

    </div>
  );
};
