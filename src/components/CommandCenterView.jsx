import React, { useState } from 'react';
import { 
  Users, 
  AlertTriangle, 
  Activity, 
  ArrowRight, 
  Bed, 
  Clock, 
  Search, 
  Filter, 
  ShieldAlert,
  Flame,
  CheckCircle2,
  Stethoscope
} from 'lucide-react';
import { WARD_BEDS } from '../data/clinicalData';

export function CommandCenterView({ onSelectPatientBed }) {
  const [filterSeverity, setFilterSeverity] = useState('all'); // 'all', 'critical', 'watch', 'stable'
  const [searchQuery, setSearchQuery] = useState('');

  const filteredBeds = WARD_BEDS.filter(bed => {
    const matchesFilter = filterSeverity === 'all' || bed.severity === filterSeverity;
    const matchesSearch = bed.patient.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          bed.bed.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="space-y-6">
      
      {/* Ward Status Overview Bar */}
      <div className="bg-slate-900 text-white rounded-xl p-5 border border-slate-700 shadow-md">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-white tracking-tight">
                Maternity Ward Triage Command Center
              </h2>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-teal-950 text-teal-300 border border-teal-500/40">
                Unit A · Sub-District Hospital Badlapur
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-0.5">
              Real-time trajectory drift surveillance across all active postpartum recovery beds
            </p>
          </div>

          {/* Quick Aggregate Indicators */}
          <div className="flex items-center gap-3">
            <div className="text-right">
              <span className="text-[10px] text-slate-400 block uppercase font-mono">Ward Escalation Debt</span>
              <span className="text-lg font-bold font-mono text-rose-400 flex items-center gap-1 justify-end">
                <Flame className="w-4 h-4 text-rose-500" />
                120 units
              </span>
            </div>
            <div className="h-8 w-px bg-slate-700" />
            <div className="text-right">
              <span className="text-[10px] text-slate-400 block uppercase font-mono">Active Beds</span>
              <span className="text-lg font-bold font-mono text-white">6 / 6 Occupied</span>
            </div>
          </div>
        </div>

        {/* Aggregate KPI Badges */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4 pt-4 border-t border-slate-800">
          <div className="bg-slate-800/80 rounded-lg p-2.5 border border-slate-700">
            <span className="text-[10px] text-slate-400 uppercase font-mono block">Critical Alerts</span>
            <span className="text-base font-bold text-rose-400 font-mono">1 Bed (Bed 04)</span>
          </div>
          <div className="bg-slate-800/80 rounded-lg p-2.5 border border-slate-700">
            <span className="text-[10px] text-slate-400 uppercase font-mono block">Subtle Drift Watch</span>
            <span className="text-base font-bold text-amber-400 font-mono">2 Beds (02, 05)</span>
          </div>
          <div className="bg-slate-800/80 rounded-lg p-2.5 border border-slate-700">
            <span className="text-[10px] text-slate-400 uppercase font-mono block">Physiologic Stable</span>
            <span className="text-base font-bold text-emerald-400 font-mono">3 Beds</span>
          </div>
          <div className="bg-slate-800/80 rounded-lg p-2.5 border border-slate-700">
            <span className="text-[10px] text-slate-400 uppercase font-mono block">Avg Triage Latency</span>
            <span className="text-base font-bold text-slate-200 font-mono">14.2 min</span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-3 rounded-xl border border-slate-200 shadow-2xs">
        <div className="flex items-center gap-1.5 w-full sm:w-auto">
          <button
            onClick={() => setFilterSeverity('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              filterSeverity === 'all' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            All Beds (6)
          </button>
          <button
            onClick={() => setFilterSeverity('critical')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              filterSeverity === 'critical' ? 'bg-rose-600 text-white' : 'text-rose-700 hover:bg-rose-50'
            }`}
          >
            Critical (1)
          </button>
          <button
            onClick={() => setFilterSeverity('watch')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              filterSeverity === 'watch' ? 'bg-amber-600 text-white' : 'text-amber-700 hover:bg-amber-50'
            }`}
          >
            Watchful Drift (2)
          </button>
          <button
            onClick={() => setFilterSeverity('stable')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              filterSeverity === 'stable' ? 'bg-emerald-600 text-white' : 'text-emerald-700 hover:bg-emerald-50'
            }`}
          >
            Stable (3)
          </button>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search bed or patient..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>
      </div>

      {/* Beds Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredBeds.map((bed) => {
          const isCritical = bed.severity === 'critical';
          const isWatch = bed.severity === 'moderate';

          return (
            <div
              key={bed.bed}
              onClick={() => onSelectPatientBed(bed.bed)}
              className={`rounded-xl border transition-all duration-200 p-4 cursor-pointer relative bg-white hover:shadow-md ${
                isCritical 
                  ? 'border-rose-400 ring-2 ring-rose-500/20 shadow-sm' 
                  : isWatch 
                    ? 'border-amber-300 hover:border-amber-400' 
                    : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              {/* Bed Header */}
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-0.5 rounded text-xs font-mono font-bold ${
                    isCritical 
                      ? 'bg-rose-100 text-rose-800 border border-rose-200' 
                      : isWatch 
                        ? 'bg-amber-100 text-amber-800' 
                        : 'bg-slate-100 text-slate-700'
                  }`}>
                    {bed.bed}
                  </span>
                  <strong className="text-sm text-slate-900 font-semibold">{bed.patient}</strong>
                </div>

                <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-bold uppercase ${
                  isCritical 
                    ? 'bg-rose-600 text-white animate-pulse' 
                    : isWatch 
                      ? 'bg-amber-100 text-amber-800 border border-amber-300' 
                      : 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                }`}>
                  {bed.status}
                </span>
              </div>

              {/* Patient Meta */}
              <div className="text-xs text-slate-500 mt-2 flex items-center justify-between">
                <span>{bed.age} yrs · {bed.parity}</span>
                <span className="font-mono text-[11px] text-slate-600">Postpartum: {bed.hoursPostpartum}</span>
              </div>

              <div className="text-xs font-medium text-slate-800 mt-1">
                {bed.statusText}
              </div>

              {/* Vitals Snapshot */}
              <div className="grid grid-cols-3 gap-2 bg-slate-50 p-2.5 rounded-lg border border-slate-100 mt-3 text-xs">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase block">HR</span>
                  <span className={`font-mono font-bold ${bed.vitals.hr > 100 ? 'text-rose-600' : 'text-slate-800'}`}>
                    {bed.vitals.hr} bpm
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase block">BP</span>
                  <span className="font-mono font-bold text-slate-800">
                    {bed.vitals.bp}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase block">Shock Index</span>
                  <span className={`font-mono font-bold ${bed.vitals.shockIndex >= 1.0 ? 'text-rose-600' : 'text-slate-800'}`}>
                    {bed.vitals.shockIndex}
                  </span>
                </div>
              </div>

              {/* Escalation Debt & Trajectory footer */}
              <div className="flex items-center justify-between pt-3 mt-3 border-t border-slate-100 text-xs">
                <div className="flex items-center gap-1.5">
                  <Flame className={`w-3.5 h-3.5 ${isCritical ? 'text-rose-600' : 'text-slate-400'}`} />
                  <span className="text-slate-600">Debt:</span>
                  <strong className={`font-mono ${isCritical ? 'text-rose-600' : 'text-slate-800'}`}>
                    {bed.debt} pts
                  </strong>
                </div>

                <div className="flex items-center gap-1 text-teal-700 font-semibold text-xs hover:text-teal-800">
                  <span>Open Patient</span>
                  <ArrowRight className="w-3 h-3" />
                </div>
              </div>

            </div>
          );
        })}
      </div>

    </div>
  );
}
