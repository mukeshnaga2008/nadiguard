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
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2 border-b border-slate-800 pb-1">
            Hemodynamic Vitals
          </h4>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Systolic BP (mmHg)</label>
              <input
                type="number"
                value={systolicBP}
                onChange={(e) => setSystolicBP(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 font-mono text-xs text-slate-100 focus:border-teal-500 focus:outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Diastolic BP (mmHg)</label>
              <input
                type="number"
                value={diastolicBP}
                onChange={(e) => setDiastolicBP(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 font-mono text-xs text-slate-100 focus:border-teal-500 focus:outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Heart Rate (bpm)</label>
              <input
                type="number"
                value={heartRate}
                onChange={(e) => setHeartRate(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 font-mono text-xs text-slate-100 focus:border-teal-500 focus:outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Respiratory Rate</label>
              <input
                type="number"
                value={respiratoryRate}
                onChange={(e) => setRespiratoryRate(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 font-mono text-xs text-slate-100 focus:border-teal-500 focus:outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Oxygen Saturation (%)</label>
              <input
                type="number"
                value={oxygenSaturation}
                onChange={(e) => setOxygenSaturation(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 font-mono text-xs text-slate-100 focus:border-teal-500 focus:outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Consciousness (AVPU)</label>
              <select
                value={consciousness}
                onChange={(e) => setConsciousness(e.target.value as ConsciousnessLevel)}
                className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-100 focus:border-teal-500 focus:outline-none"
              >
                <option value="ALERT">Alert</option>
                <option value="VOICE">Voice</option>
                <option value="PAIN">Pain</option>
                <option value="UNRESPONSIVE">Unresponsive</option>
              </select>
            </div>
          </div>
        </div>

        {/* Blood Loss & Obstetric Assessment */}
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2 border-b border-slate-800 pb-1">
            Quantitative Blood Loss & Uterine Tone
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Interval Loss (mL)</label>
              <input
                type="number"
                value={measuredLossMl}
                onChange={(e) => setMeasuredLossMl(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 font-mono text-xs text-slate-100 focus:border-teal-500 focus:outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Collection Method</label>
              <select
                value={collectionMethod}
                onChange={(e) => setCollectionMethod(e.target.value as BloodLossMethod)}
                className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-100 focus:border-teal-500 focus:outline-none"
              >
                <option value="CALIBRATED_DRAPE">Calibrated Under-Buttocks Drape</option>
                <option value="GRAVIMETRIC_SCALE">Gravimetric Swab Scale</option>
                <option value="VISUAL_ESTIMATE">Visual Estimation (High Uncertainty)</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Uterine Tone</label>
              <select
                value={uterineTone}
                onChange={(e) => setUterineTone(e.target.value as UterineTone)}
                className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-100 focus:border-teal-500 focus:outline-none"
              >
                <option value="FIRM_CONTRACTED">Firm & Well Contracted</option>
                <option value="BOGGY_RELAXED">Boggy / Relaxed</option>
                <option value="ATONIC">Markedly Atonic</option>
              </select>
            </div>
          </div>
        </div>

        {/* Symptoms Checklist */}
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2 border-b border-slate-800 pb-1">
            Clinical Symptoms & Complaints
          </h4>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {[
              { id: 'PALLOR', label: 'Pallor' },
              { id: 'DIAPHORESIS', label: 'Diaphoresis' },
              { id: 'DIZZINESS', label: 'Dizziness / Syncope' },
              { id: 'SEVERE_HEADACHE', label: 'Severe Frontal Headache' },
              { id: 'VISUAL_DISTURBANCE', label: 'Visual Blurring / Scotomata' },
              { id: 'EPIGASTRIC_PAIN', label: 'Epigastric / RUQ Pain' },
              { id: 'RESTLESSNESS', label: 'Air Hunger / Restlessness' }
            ].map((sym) => {
              const isChecked = selectedSymptoms.includes(sym.id as SymptomType);
              return (
                <button
                  type="button"
                  key={sym.id}
                  onClick={() => toggleSymptom(sym.id as SymptomType)}
                  className={`px-2.5 py-1.5 rounded border text-left text-[11px] transition-colors ${
                    isChecked
                      ? 'bg-teal-500/20 border-teal-500 text-teal-200'
                      : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  {sym.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Clinical Note */}
        <div>
          <label className="block text-[11px] text-slate-400 mb-1">Bedside Notes</label>
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="e.g. Fundal massage performed, expelled small retroplacental clot..."
            className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-200 focus:border-teal-500 focus:outline-none"
          />
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" size="sm">
            Commit Observation to Local Pipeline
          </Button>
        </div>

      </form>
    </Modal>
  );
};
