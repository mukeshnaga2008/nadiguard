import React, { useState } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { usePatientStore } from '../../stores/patientStore';
import { useNetworkStore } from '../../stores/networkStore';
import { useUIStore } from '../../stores/uiStore';
import { BloodLossMethod, ConsciousnessLevel, SymptomType, UterineTone } from '../../types';

export interface NewObservationModalProps {
  isOpen: boolean;
  onClose: () => void;
  patientId: string;
}

export const NewObservationModal: React.FC<NewObservationModalProps> = ({
  isOpen,
  onClose,
  patientId
}) => {
  const { getPatientById, addObservation } = usePatientStore();
  const { queueOfflineAction } = useNetworkStore();
  const { clinicianName } = useUIStore();

  const patient = getPatientById(patientId);
  const lastObs = patient?.observations[patient.observations.length - 1];

  // Form State initialized to last known or reasonable postpartum defaults
  const [systolicBP, setSystolicBP] = useState(lastObs?.vitals.systolicBP || 110);
  const [diastolicBP, setDiastolicBP] = useState(lastObs?.vitals.diastolicBP || 70);
  const [heartRate, setHeartRate] = useState(lastObs?.vitals.heartRate || 80);
  const [respiratoryRate, setRespiratoryRate] = useState(lastObs?.vitals.respiratoryRate || 18);
  const [oxygenSaturation, setOxygenSaturation] = useState(lastObs?.vitals.oxygenSaturation || 98);
  const [consciousness, setConsciousness] = useState<ConsciousnessLevel>('ALERT');

  // Blood loss
  const [measuredLossMl, setMeasuredLossMl] = useState(50);
  const [collectionMethod, setCollectionMethod] = useState<BloodLossMethod>('CALIBRATED_DRAPE');
  const [uterineTone, setUterineTone] = useState<UterineTone>('FIRM_CONTRACTED');
  const [activeBleeding, setActiveBleeding] = useState(false);

  // Symptoms
  const [selectedSymptoms, setSelectedSymptoms] = useState<SymptomType[]>([]);
  const [notes, setNotes] = useState('');

  const toggleSymptom = (sym: SymptomType) => {
    setSelectedSymptoms((prev) =>
      prev.includes(sym) ? prev.filter((s) => s !== sym) : [...prev, sym]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!patient) return;

    const cumulativeLoss = (lastObs?.bloodLoss.cumulativeLossMl || 0) + Number(measuredLossMl);
    const lossRate = Number(measuredLossMl) / 15; // rough mL/min rate over interval

    const obsPayload = {
      vitals: {
        systolicBP: Number(systolicBP),
        diastolicBP: Number(diastolicBP),
        heartRate: Number(heartRate),
        respiratoryRate: Number(respiratoryRate),
        oxygenSaturation: Number(oxygenSaturation),
        temperature: 36.8,
        consciousness
      },
      bloodLoss: {
        measuredLossMl: Number(measuredLossMl),
        collectionMethod,
        cumulativeLossMl: cumulativeLoss,
        lossRateMlMin: Number(lossRate.toFixed(1)),
        uterineTone,
        activeBleeding
      },
      symptoms: selectedSymptoms,
      clinicalNotes: notes,
      recordedBy: clinicianName
    };

    addObservation(patientId, obsPayload);
    queueOfflineAction('NEW_OBSERVATION', obsPayload, patientId);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Record Bedside Observation — ${patient?.name || patientId}`}
      subtitle={`Ward: ${patient?.wardUnit} · Bed: ${patient?.bedNumber}`}
      maxWidth="xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        
        {/* Vital Signs Grid */}
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-700 mb-2 border-b border-slate-100 pb-1 font-mono">
            Hemodynamic Vitals
          </h4>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] text-slate-600 mb-1">Systolic BP (mmHg)</label>
              <input
                type="number"
                required
                value={systolicBP}
                onChange={(e) => setSystolicBP(Number(e.target.value))}
                className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 font-mono font-bold focus:border-teal-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-600 mb-1">Diastolic BP (mmHg)</label>
              <input
                type="number"
                required
                value={diastolicBP}
                onChange={(e) => setDiastolicBP(Number(e.target.value))}
                className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 font-mono font-bold focus:border-teal-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-600 mb-1">Heart Rate (bpm)</label>
              <input
                type="number"
                required
                value={heartRate}
                onChange={(e) => setHeartRate(Number(e.target.value))}
                className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 font-mono font-bold focus:border-teal-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-600 mb-1">Resp Rate (bpm)</label>
              <input
                type="number"
                value={respiratoryRate}
                onChange={(e) => setRespiratoryRate(Number(e.target.value))}
                className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 font-mono focus:border-teal-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-600 mb-1">SpO2 (%)</label>
              <input
                type="number"
                value={oxygenSaturation}
                onChange={(e) => setOxygenSaturation(Number(e.target.value))}
                className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 font-mono focus:border-teal-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-600 mb-1">Consciousness</label>
              <select
                value={consciousness}
                onChange={(e) => setConsciousness(e.target.value as ConsciousnessLevel)}
                className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 focus:border-teal-600 focus:outline-none"
              >
                <option value="ALERT">Alert</option>
                <option value="VOICE_RESPONSIVE">Voice</option>
                <option value="PAIN_RESPONSIVE">Pain</option>
                <option value="UNRESPONSIVE">Unresponsive</option>
              </select>
            </div>
          </div>
        </div>

        {/* Quantitative Blood Loss Section */}
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-700 mb-2 border-b border-slate-100 pb-1 font-mono">
            Quantitative Blood Loss (QBL)
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] text-slate-600 mb-1">Incremental Loss (mL)</label>
              <input
                type="number"
                required
                value={measuredLossMl}
                onChange={(e) => setMeasuredLossMl(Number(e.target.value))}
                className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 font-mono font-bold focus:border-teal-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-600 mb-1">Collection Method</label>
              <select
                value={collectionMethod}
                onChange={(e) => setCollectionMethod(e.target.value as BloodLossMethod)}
                className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 focus:border-teal-600 focus:outline-none"
              >
                <option value="CALIBRATED_DRAPE">Calibrated Drape</option>
                <option value="GRAVIMETRIC_SWABS">Gravimetric (Swabs)</option>
                <option value="VISUAL_ESTIMATE">Visual Estimate</option>
                <option value="SUCTION_CANISTER">Suction Canister</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] text-slate-600 mb-1">Uterine Tone</label>
              <select
                value={uterineTone}
                onChange={(e) => setUterineTone(e.target.value as UterineTone)}
                className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 focus:border-teal-600 focus:outline-none"
              >
                <option value="FIRM_CONTRACTED">Firm & Contracted</option>
                <option value="BOGGY_RELAXED">Boggy / Relaxed</option>
                <option value="ATONIC">Atonic (Severe)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Symptoms Multi-Check */}
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-700 mb-2 border-b border-slate-100 pb-1 font-mono">
            Observed Maternal Symptoms
          </h4>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            {(
              [
                { id: 'DIZZINESS', label: 'Dizziness' },
                { id: 'WEAKNESS_FATIGUE', label: 'Weakness' },
                { id: 'PALLOR', label: 'Pallor' },
                { id: 'INCREASED_BLEEDING', label: 'Bleeding' },
                { id: 'SYNCOPE_PRE_SYNCOPE', label: 'Near Fainting' },
                { id: 'ABDOMINAL_PAIN', label: 'Severe Pain' },
                { id: 'NAUSEA', label: 'Nausea' },
                { id: 'SHORTNESS_OF_BREATH', label: 'Dyspnea' }
              ] as const
            ).map((sym) => (
              <label
                key={sym.id}
                className={`p-2 rounded-lg border flex items-center gap-2 cursor-pointer transition-colors ${
                  selectedSymptoms.includes(sym.id)
                    ? 'bg-teal-50 border-teal-300 text-teal-900 font-medium'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <input
                  type="checkbox"
                  checked={selectedSymptoms.includes(sym.id)}
                  onChange={() => toggleSymptom(sym.id)}
                  className="rounded border-slate-300 text-teal-700"
                />
                <span className="truncate">{sym.label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Clinical Notes */}
        <div>
          <label className="block text-[11px] text-slate-600 mb-1">Clinical Note</label>
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="e.g. Uterine massage initiated; bleeding actively measured via drape..."
            className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 focus:border-teal-600 focus:outline-none"
          />
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" size="sm" className="font-bold">
            Commit Observation
          </Button>
        </div>

      </form>
    </Modal>
  );
};
