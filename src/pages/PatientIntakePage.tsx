import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePatientStore } from '../stores/patientStore';
import { useUIStore } from '../stores/uiStore';
import { useNetworkStore } from '../stores/networkStore';
import {
  UserPlus,
  Activity,
  Clock,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  HeartPulse,
  Droplets,
  Stethoscope,
  FileText,
  ShieldCheck,
  ArrowRight
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { SymptomType } from '../types';

export const PatientIntakePage: React.FC = () => {
  const navigate = useNavigate();
  const { patients, addObservation, setSelectedPatientId } = usePatientStore();
  const { clinicianName } = useUIStore();
  const { queueOfflineAction } = useNetworkStore();

  // Patient Info Form State
  const [patientName, setPatientName] = useState('Priya Sharma');
  const [age, setAge] = useState('28');
  const [deliveryDate, setDeliveryDate] = useState('2025-04-26');
  const [deliveryTime, setDeliveryTime] = useState('08:45');
  const [postpartumTime, setPostpartumTime] = useState('2 hours (within 2 hours)');
  const [deliveryMode, setDeliveryMode] = useState<'Normal Delivery' | 'Cesarean Section'>('Normal Delivery');

  // Observation Inputs Form State
  const [bloodLoss, setBloodLoss] = useState('190');
  const [heartRate, setHeartRate] = useState('89');
  const [systolicBP, setSystolicBP] = useState('111');
  const [diastolicBP, setDiastolicBP] = useState('74');
  const [spo2, setSpo2] = useState('98');
  const [temperature, setTemperature] = useState('36.8');
  const [notes, setNotes] = useState('Postpartum observation recorded post-delivery. Mild dizziness on elevation.');

  // Symptoms Selection
  const allSymptoms: { id: SymptomType; label: string }[] = [
    { id: 'DIZZINESS', label: 'Dizziness' },
    { id: 'WEAKNESS_FATIGUE', label: 'Weakness' },
    { id: 'SYNCOPE_PRE_SYNCOPE', label: 'Fainting / near-fainting' },
    { id: 'INCREASED_BLEEDING', label: 'Increased bleeding' },
    { id: 'ABDOMINAL_PAIN', label: 'Abdominal pain' },
    { id: 'PALLOR', label: 'Pallor' },
    { id: 'ALTERED_MENTAL_STATUS', label: 'Altered consciousness' },
    { id: 'OTHER', label: 'Other' }
  ];

  const [selectedSymptoms, setSelectedSymptoms] = useState<SymptomType[]>(['DIZZINESS', 'INCREASED_BLEEDING']);

  const toggleSymptom = (sym: SymptomType) => {
    setSelectedSymptoms((prev) =>
      prev.includes(sym) ? prev.filter((s) => s !== sym) : [...prev, sym]
    );
  };

  const handleStartMonitoring = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Automatically generate or use NG-024 for demo continuity
    const targetPatientId = 'NG-024';

    const obsPayload = {
      vitals: {
        systolicBP: Number(systolicBP) || 111,
        diastolicBP: Number(diastolicBP) || 74,
        heartRate: Number(heartRate) || 89,
        respiratoryRate: 18,
        oxygenSaturation: Number(spo2) || 98,
        temperature: Number(temperature) || 36.8,
        consciousness: 'ALERT' as const
      },
      bloodLoss: {
        measuredLossMl: Number(bloodLoss) || 190,
        collectionMethod: 'CALIBRATED_DRAPE' as const,
        cumulativeLossMl: Number(bloodLoss) || 190,
        lossRateMlMin: Number(((Number(bloodLoss) || 190) / 15).toFixed(1)),
        uterineTone: 'BOGGY_RELAXED' as const,
        activeBleeding: true
      },
      symptoms: selectedSymptoms,
      clinicalNotes: notes,
      recordedBy: clinicianName
    };

    addObservation(targetPatientId, obsPayload);
    queueOfflineAction('NEW_OBSERVATION', obsPayload, targetPatientId);
    setSelectedPatientId(targetPatientId);
    navigate(`/patient/${targetPatientId}`);
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      
      {/* 1. Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-teal-700" />
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
              Add New Patient
            </h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Enter patient information to start monitoring. Connects bedside vitals into one evolving trajectory.
          </p>
        </div>

        <div className="text-xs font-mono text-teal-800 bg-teal-50 px-3 py-1 rounded-lg border border-teal-200 font-semibold flex items-center gap-1.5 self-start">
          <Clock className="w-3.5 h-3.5 text-teal-700" />
          <span>Patient ID: Auto-generated (NG-024)</span>
        </div>
      </div>

      {/* 2. Main Intake Form: Split Layout */}
      <form onSubmit={handleStartMonitoring} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Left Card: Patient Information */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-sm font-bold tracking-tight text-slate-900 uppercase flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-teal-600" />
                Patient Information
              </h2>
              <span className="text-[10px] font-mono text-slate-400 uppercase font-semibold">Step 1 of 2</span>
            </div>

            {/* Patient Name & Age */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2 space-y-1">
                <label className="text-xs font-semibold text-slate-700">Patient Name *</label>
                <input
                  type="text"
                  required
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-lg border border-slate-300 focus:border-teal-600 focus:ring-1 focus:ring-teal-600 focus:outline-none bg-white text-slate-900"
                  placeholder="e.g. Priya Sharma"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Age (optional)</label>
                <div className="relative">
                  <input
                    type="number"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    className="w-full text-xs p-2.5 rounded-lg border border-slate-300 focus:border-teal-600 focus:ring-1 focus:ring-teal-600 focus:outline-none bg-white text-slate-900 pr-10"
                    placeholder="28"
                  />
                  <span className="absolute right-3 top-2.5 text-xs text-slate-400 font-mono">years</span>
                </div>
              </div>
            </div>

            {/* Delivery Date & Time */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">Delivery Date & Time *</label>
              <div className="grid grid-cols-2 gap-3">
                <div className="relative">
                  <input
                    type="date"
                    required
                    value={deliveryDate}
                    onChange={(e) => setDeliveryDate(e.target.value)}
                    className="w-full text-xs p-2.5 rounded-lg border border-slate-300 focus:border-teal-600 focus:ring-1 focus:ring-teal-600 focus:outline-none bg-white text-slate-900"
                  />
                </div>
                <div className="relative">
                  <input
                    type="time"
                    required
                    value={deliveryTime}
                    onChange={(e) => setDeliveryTime(e.target.value)}
                    className="w-full text-xs p-2.5 rounded-lg border border-slate-300 focus:border-teal-600 focus:ring-1 focus:ring-teal-600 focus:outline-none bg-white text-slate-900"
                  />
                </div>
              </div>
            </div>

            {/* Postpartum Time */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">Postpartum Time *</label>
              <input
                type="text"
                value={postpartumTime}
                onChange={(e) => setPostpartumTime(e.target.value)}
                className="w-full text-xs p-2.5 rounded-lg border border-slate-300 focus:border-teal-600 focus:ring-1 focus:ring-teal-600 focus:outline-none bg-white text-slate-900"
                placeholder="2 hours (within 2 hours)"
              />
            </div>

            {/* Mode of Delivery */}
            <div className="space-y-1 pt-1">
              <label className="text-xs font-semibold text-slate-700">Mode of Delivery *</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setDeliveryMode('Normal Delivery')}
                  className={`p-3 rounded-xl border text-xs font-semibold transition-all flex items-center justify-center gap-2 ${
                    deliveryMode === 'Normal Delivery'
                      ? 'bg-teal-50 border-teal-600 text-teal-900 font-bold shadow-xs ring-1 ring-teal-600'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Activity className="w-4 h-4 text-teal-700" />
                  <span>Normal Delivery</span>
                </button>

                <button
                  type="button"
                  onClick={() => setDeliveryMode('Cesarean Section')}
                  className={`p-3 rounded-xl border text-xs font-semibold transition-all flex items-center justify-center gap-2 ${
                    deliveryMode === 'Cesarean Section'
                      ? 'bg-teal-50 border-teal-600 text-teal-900 font-bold shadow-xs ring-1 ring-teal-600'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Stethoscope className="w-4 h-4 text-teal-700" />
                  <span>Cesarean Section</span>
                </button>
              </div>
            </div>

            {/* Demo Helper Note */}
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 leading-relaxed font-mono">
              <span className="font-bold text-slate-800">Automatic Trajectory Setup:</span> Observation timestamp will be automatically captured upon submission. First observation seeds baseline trajectory vectors.
            </div>

          </div>

          {/* Right Card: Observation Entry */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-sm font-bold tracking-tight text-slate-900 uppercase flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-teal-600" />
                Observation Entry
              </h2>
              <div className="flex items-center gap-1.5 text-[11px] font-mono text-teal-800 bg-teal-50 px-2 py-0.5 rounded border border-teal-200">
                <span className="w-1.5 h-1.5 rounded-full bg-teal-600 animate-pulse" />
                <span>Timestamp: Auto-captured Now</span>
              </div>
            </div>

            {/* Vital Signs Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-700">Blood Loss (mL) *</label>
                <input
                  type="number"
                  required
                  value={bloodLoss}
                  onChange={(e) => setBloodLoss(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-lg border border-slate-300 focus:border-teal-600 focus:ring-1 focus:ring-teal-600 focus:outline-none bg-white text-slate-900 font-mono font-bold"
                  placeholder="190"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-700">Heart Rate (bpm) *</label>
                <input
                  type="number"
                  required
                  value={heartRate}
                  onChange={(e) => setHeartRate(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-lg border border-slate-300 focus:border-teal-600 focus:ring-1 focus:ring-teal-600 focus:outline-none bg-white text-slate-900 font-mono font-bold"
                  placeholder="89"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-700">Systolic BP (mmHg) *</label>
                <input
                  type="number"
                  required
                  value={systolicBP}
                  onChange={(e) => setSystolicBP(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-lg border border-slate-300 focus:border-teal-600 focus:ring-1 focus:ring-teal-600 focus:outline-none bg-white text-slate-900 font-mono font-bold"
                  placeholder="111"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-700">Diastolic BP (mmHg) *</label>
                <input
                  type="number"
                  required
                  value={diastolicBP}
                  onChange={(e) => setDiastolicBP(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-lg border border-slate-300 focus:border-teal-600 focus:ring-1 focus:ring-teal-600 focus:outline-none bg-white text-slate-900 font-mono font-bold"
                  placeholder="74"
                />
              </div>
            </div>

            {/* Optional Vitals */}
            <div className="grid grid-cols-2 gap-3 pt-1">
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-slate-600">SpO2 (%) (Optional)</label>
                <input
                  type="number"
                  value={spo2}
                  onChange={(e) => setSpo2(e.target.value)}
                  className="w-full text-xs p-2 rounded-lg border border-slate-300 focus:outline-none bg-white text-slate-900 font-mono"
                  placeholder="98"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-medium text-slate-600">Temperature (°C) (Optional)</label>
                <input
                  type="number"
                  step="0.1"
                  value={temperature}
                  onChange={(e) => setTemperature(e.target.value)}
                  className="w-full text-xs p-2 rounded-lg border border-slate-300 focus:outline-none bg-white text-slate-900 font-mono"
                  placeholder="36.8"
                />
              </div>
            </div>

            {/* Symptoms Checkboxes */}
            <div className="space-y-2 pt-1">
              <label className="text-xs font-semibold text-slate-700">Symptoms Observed:</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {allSymptoms.map((sym) => {
                  const isChecked = selectedSymptoms.includes(sym.id);
                  return (
                    <label
                      key={sym.id}
                      onClick={() => toggleSymptom(sym.id)}
                      className={`flex items-center gap-2 p-2 rounded-lg border text-xs cursor-pointer transition-colors ${
                        isChecked
                          ? 'bg-teal-50 border-teal-300 text-teal-900 font-medium'
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => {}}
                        className="rounded border-slate-300 text-teal-700 focus:ring-teal-600"
                      />
                      <span className="truncate">{sym.label}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Clinical Notes */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">Bedside Clinical Notes:</label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full text-xs p-2.5 rounded-lg border border-slate-300 focus:border-teal-600 focus:ring-1 focus:ring-teal-600 focus:outline-none bg-white text-slate-900 resize-none"
                placeholder="Enter nursing or midwife observations..."
              />
            </div>

            {/* Calculated Preview Pill */}
            <div className="p-3 rounded-xl bg-teal-50/70 border border-teal-200 flex items-center justify-between text-xs font-mono">
              <span className="text-slate-600">Calculated Shock Index:</span>
              <span className="font-bold text-teal-900">
                {(Number(heartRate) / (Number(systolicBP) || 1)).toFixed(2)} (HR {heartRate} / SBP {systolicBP})
              </span>
            </div>

            {/* Submit Button */}
            <div className="pt-2">
              <Button
                type="submit"
                size="lg"
                variant="primary"
                className="w-full font-bold shadow-md"
              >
                <span>Start Monitoring</span>
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>

          </div>

        </div>
      </form>

    </div>
  );
};

export default PatientIntakePage;
