import React, { useState } from 'react';
import { 
  X, 
  Save, 
  Activity, 
  AlertCircle, 
  Heart, 
  Check, 
  Clock, 
  Stethoscope, 
  Droplet
} from 'lucide-react';

export function BedsideObservationModal({ isOpen, onClose, onSaveObservation }) {
  const [formData, setFormData] = useState({
    hr: 114,
    sbp: 94,
    dbp: 60,
    rr: 24,
    spo2: 95,
    temp: 36.8,
    lochiaPadsPerHour: 3.2,
    uterineTone: "Boggy / Atonic",
    mentalStatus: "Pallor, thirsty, lethargic",
    nurseNotes: "Uterus fails to stay contracted after massage. Heavy lochial clots observed on sterile pad."
  });

  const [saving, setSaving] = useState(false);

  if (!isOpen) return null;

  const shockIndex = (formData.hr / formData.sbp).toFixed(2);
  const map = Math.round((2 * Number(formData.dbp) + Number(formData.sbp)) / 3);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      onSaveObservation({
        ...formData,
        shockIndex: Number(shockIndex),
        map
      });
      onClose();
    }, 400);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-xl shadow-2xl border border-slate-200 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        
        {/* Header */}
        <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between border-b border-slate-700">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-teal-500/20 text-teal-400 border border-teal-500/40 flex items-center justify-center">
              <Stethoscope className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">
                Bedside Observation &amp; Trajectory Input
              </h3>
              <p className="text-xs text-slate-400">
                Patient: Sunita Devi (Bed 04) · Postpartum T+6.5h
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          
          {/* Computed Dynamic Indices Preview */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 bg-slate-50 p-3 rounded-lg border border-slate-200">
            <div>
              <span className="text-[10px] text-slate-500 uppercase font-medium block">Shock Index</span>
              <span className={`text-lg font-mono font-bold ${shockIndex >= 1.0 ? 'text-rose-600' : 'text-slate-900'}`}>
                {shockIndex}
              </span>
              <span className="text-[10px] text-slate-400 block">{shockIndex >= 1.0 ? 'FIGO Critical' : 'Acceptable'}</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-500 uppercase font-medium block">Mean Arterial Press.</span>
              <span className="text-lg font-mono font-bold text-slate-900">{map} mmHg</span>
              <span className="text-[10px] text-slate-400 block">MAP = (2DBP+SBP)/3</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-500 uppercase font-medium block">Pulse Pressure</span>
              <span className="text-lg font-mono font-bold text-slate-900">{formData.sbp - formData.dbp} mmHg</span>
              <span className="text-[10px] text-slate-400 block">{formData.sbp - formData.dbp < 35 ? 'Narrowing (Shock)' : 'Normal'}</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-500 uppercase font-medium block">Projected Escalation</span>
              <span className="text-lg font-mono font-bold text-rose-600">Tier 2 Alert</span>
              <span className="text-[10px] text-rose-500 block">Immediate Review</span>
            </div>
          </div>

          {/* Vitals Input Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Heart Rate (bpm)
              </label>
              <input
                type="number"
                min="40"
                max="180"
                value={formData.hr}
                onChange={(e) => setFormData({ ...formData, hr: Number(e.target.value) })}
                className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-sm font-mono focus:ring-2 focus:ring-teal-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Systolic BP (mmHg)
              </label>
              <input
                type="number"
                min="50"
                max="220"
                value={formData.sbp}
                onChange={(e) => setFormData({ ...formData, sbp: Number(e.target.value) })}
                className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-sm font-mono focus:ring-2 focus:ring-teal-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Diastolic BP (mmHg)
              </label>
              <input
                type="number"
                min="30"
                max="140"
                value={formData.dbp}
                onChange={(e) => setFormData({ ...formData, dbp: Number(e.target.value) })}
                className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-sm font-mono focus:ring-2 focus:ring-teal-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Respiratory Rate (/min)
              </label>
              <input
                type="number"
                min="10"
                max="50"
                value={formData.rr}
                onChange={(e) => setFormData({ ...formData, rr: Number(e.target.value) })}
                className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-sm font-mono focus:ring-2 focus:ring-teal-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                SpO2 Saturation (%)
              </label>
              <input
                type="number"
                min="70"
                max="100"
                value={formData.spo2}
                onChange={(e) => setFormData({ ...formData, spo2: Number(e.target.value) })}
                className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-sm font-mono focus:ring-2 focus:ring-teal-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Temp (°C)
              </label>
              <input
                type="number"
                step="0.1"
                min="34"
                max="41"
                value={formData.temp}
                onChange={(e) => setFormData({ ...formData, temp: Number(e.target.value) })}
                className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-sm font-mono focus:ring-2 focus:ring-teal-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Clinical Maternal Specifics: Lochia & Uterine Tone */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Lochia Pad Saturation Rate
              </label>
              <select
                value={formData.lochiaPadsPerHour}
                onChange={(e) => setFormData({ ...formData, lochiaPadsPerHour: Number(e.target.value) })}
                className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-teal-500 focus:outline-none"
              >
                <option value={0.5}>Normal physiologic flow (&lt;1 pad / 2 hrs)</option>
                <option value={1.2}>Moderate rubra lochia (~1 pad / hr)</option>
                <option value={2.1}>Heavy saturation (~2 pads / hr with small clots)</option>
                <option value={3.2}>Severe hemorrhage (&gt;3 pads / hr, continuous trickling)</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Uterine Fundal Tone
              </label>
              <select
                value={formData.uterineTone}
                onChange={(e) => setFormData({ ...formData, uterineTone: e.target.value })}
                className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-teal-500 focus:outline-none"
              >
                <option value="Firm / Contracted">Firm &amp; well contracted at umbilicus</option>
                <option value="Soft / Moderately Relaxed">Soft, relaxes intermittently</option>
                <option value="Boggy / Atonic">Boggy, poorly contracted, high fundus</option>
                <option value="Atonic / Flaccid">Atonic, ballooned fundus with heavy clots</option>
              </select>
            </div>
          </div>

          {/* Midwife Observation Notes */}
          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">
              Bedside Clinical Notes &amp; Observations
            </label>
            <textarea
              rows={2}
              value={formData.nurseNotes}
              onChange={(e) => setFormData({ ...formData, nurseNotes: e.target.value })}
              className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-teal-500 focus:outline-none"
            />
          </div>

          {/* Action buttons */}
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold shadow-sm transition cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{saving ? 'Updating Trajectory...' : 'Commit & Recompute Escalation Debt'}</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
}
