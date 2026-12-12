import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePatientStore } from '../stores/patientStore';
import { useUIStore } from '../stores/uiStore';
import {
  ArrowLeft,
  Calendar,
  Clock,
  User,
  Info,
  ArrowRight,
  Baby,
  Stethoscope,
  ShieldCheck
} from 'lucide-react';
import { cn } from '../lib/utils';

export const PatientDetailsEntryPage: React.FC = () => {
  const navigate = useNavigate();
  const { setSelectedPatientId, updatePatientInfo } = usePatientStore();
  const { nurseName, setNurseName } = useUIStore();

  const [patientName, setPatientName] = useState('Priya Sharma');
  const [attendingNurse, setAttendingNurse] = useState(nurseName || 'Sister S. Rao, RM');
  const [age, setAge] = useState('28');
  const [deliveryDate, setDeliveryDate] = useState('Apr 26, 2025');
  const [deliveryTime, setDeliveryTime] = useState('08:45 AM');
  const [postpartumTime, setPostpartumTime] = useState('2 hours (within 2 hours)');
  const [deliveryMode, setDeliveryMode] = useState<'NORMAL' | 'CESAREAN'>('NORMAL');

  const handleStartMonitoring = (e: React.FormEvent) => {
    e.preventDefault();
    const finalNurse = attendingNurse.trim() || 'Sister S. Rao, RM';
    const finalPatient = patientName.trim() || 'Priya Sharma';
    const finalAge = parseInt(age) || 28;
    const finalDeliveryTime = `${deliveryDate} · ${deliveryTime}`;
    const finalDeliveryType = deliveryMode === 'NORMAL' ? 'VAGINAL_SPONTANEOUS' : 'ELECTIVE_CESAREAN';

    // 1. Store Nurse Name in UI State
    setNurseName(finalNurse);

    // 2. Store Patient Information in Patient Store
    updatePatientInfo('NG-024', {
      name: finalPatient,
      age: finalAge,
      deliveryTimestamp: finalDeliveryTime,
      deliveryType: finalDeliveryType as any,
      primaryMidwife: finalNurse
    });
    setSelectedPatientId('NG-024');

    // 3. Store first in Command Center as requested
    navigate('/command-center');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#ebf5fb] via-[#f3f8fd] to-[#ffffff] flex flex-col justify-between p-4 sm:p-6 lg:p-10 font-sans selection:bg-teal-500/20">
      
      {/* Top Breadcrumb Navigation without numbers */}
      <div className="w-full max-w-xl mx-auto flex items-center justify-between pb-3">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-700">Patient Intake</span>
          <span className="text-slate-300">/</span>
          <span className="text-xs font-semibold text-teal-700">Admission Details</span>
        </div>
        <div className="flex items-center gap-2 text-xs font-mono">
          <button
            onClick={() => navigate('/role-selection')}
            className="text-slate-400 hover:text-slate-600"
          >
            ← Back
          </button>
        </div>
      </div>

      {/* Main Container */}
      <div className="w-full max-w-xl mx-auto my-auto space-y-3">
        
        {/* Step Title above Card */}
        <h2 className="text-xl font-bold text-[#0e2a47] tracking-tight text-left pl-1">
          Patient Details Entry
        </h2>

        {/* White Rounded Card */}
        <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100 p-6 sm:p-8">
          
          {/* Card Header with Back Button */}
          <div className="flex items-start gap-3 pb-4 border-b border-slate-100">
            <button
              type="button"
              onClick={() => navigate('/role-selection')}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-50 transition-colors mt-0.5"
              title="Go back to Role Selection"
            >
              <ArrowLeft className="w-5 h-5 text-[#0e2a47]" />
            </button>
            <div>
              <h3 className="text-xl font-bold text-[#0e2a47] tracking-tight">
                Add New Patient
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Enter patient information to start monitoring
              </p>
            </div>
          </div>

          {/* Form Content */}
          <form onSubmit={handleStartMonitoring} className="pt-4 space-y-4">
            
            {/* Section Header: Patient Information */}
            <h4 className="text-sm font-bold text-[#0e2a47] text-left">
              Patient Information
            </h4>

            {/* Attending Nurse Name Field */}
            <div className="space-y-1.5 text-left bg-teal-50/50 p-3 rounded-xl border border-teal-100">
              <label className="block text-xs font-bold text-teal-900 flex items-center justify-between">
                <span>Attending Nurse / Midwife <span className="text-rose-500">*</span></span>
                <span className="text-[10px] text-teal-700 font-normal">Active Shift Clinician</span>
              </label>
              <input
                type="text"
                required
                value={attendingNurse}
                onChange={(e) => setAttendingNurse(e.target.value)}
                placeholder="e.g. Sister S. Rao, RM"
                className="w-full px-3 py-2 rounded-lg border border-teal-200 bg-white text-sm text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 transition-all"
              />
            </div>

            {/* Row 1: Patient Name & Age */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">
                  Patient Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 transition-all"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">
                  Age (optional)
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    type="number"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    placeholder="Age in years"
                    className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 transition-all"
                  />
                </div>
              </div>
            </div>

            {/* Row 2: Delivery Date & Time */}
            <div className="space-y-1.5 text-left">
              <label className="block text-xs font-semibold text-slate-700">
                Delivery Date & Time <span className="text-rose-500">*</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={deliveryDate}
                    onChange={(e) => setDeliveryDate(e.target.value)}
                    className="w-full pl-3 pr-9 py-2 rounded-lg border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 transition-all"
                  />
                  <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-slate-400">
                    <Calendar className="w-4 h-4" />
                  </div>
                </div>

                <div className="relative">
                  <input
                    type="text"
                    required
                    value={deliveryTime}
                    onChange={(e) => setDeliveryTime(e.target.value)}
                    className="w-full pl-3 pr-9 py-2 rounded-lg border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 transition-all"
                  />
                  <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-slate-400">
                    <Clock className="w-4 h-4" />
                  </div>
                </div>
              </div>
            </div>

            {/* Row 3: Postpartum Time */}
            <div className="space-y-1.5 text-left">
              <label className="block text-xs font-semibold text-slate-700">
                Postpartum Time <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <select
                  value={postpartumTime}
                  onChange={(e) => setPostpartumTime(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm text-slate-900 appearance-none focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 transition-all cursor-pointer"
                >
                  <option value="2 hours (within 2 hours)">2 hours (within 2 hours)</option>
                  <option value="1 hour (within 1 hour)">1 hour (within 1 hour)</option>
                  <option value="4 hours">4 hours</option>
                  <option value="6 hours">6 hours</option>
                </select>
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-slate-400">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Row 4: Mode of Delivery */}
            <div className="space-y-1.5 text-left">
              <label className="block text-xs font-semibold text-slate-700">
                Mode of Delivery <span className="text-rose-500">*</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setDeliveryMode('NORMAL')}
                  className={cn(
                    'w-full py-2.5 px-4 rounded-lg flex items-center justify-center gap-2 text-xs font-semibold transition-all border',
                    deliveryMode === 'NORMAL'
                      ? 'border-2 border-sky-400 bg-sky-50 text-sky-900 shadow-xs'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                  )}
                >
                  <Baby className="w-4 h-4 text-sky-600" />
                  <span>Normal Delivery</span>
                </button>

                <button
                  type="button"
                  onClick={() => setDeliveryMode('CESAREAN')}
                  className={cn(
                    'w-full py-2.5 px-4 rounded-lg flex items-center justify-center gap-2 text-xs font-semibold transition-all border',
                    deliveryMode === 'CESAREAN'
                      ? 'border-2 border-sky-400 bg-sky-50 text-sky-900 shadow-xs'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                  )}
                >
                  <Stethoscope className="w-4 h-4 text-slate-500" />
                  <span>Cesarean Section</span>
                </button>
              </div>
            </div>

            {/* Information Banner */}
            <div className="bg-sky-50/70 border border-sky-100 rounded-lg p-3 flex items-start gap-2.5 text-left text-xs text-sky-900 mt-2">
              <Info className="w-4 h-4 text-sky-600 flex-shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                Observation timestamp will be captured automatically when you submit the first observation.
              </p>
            </div>

            {/* Submit CTA Buttons */}
            <div className="pt-3 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  const finalNurse = attendingNurse.trim() || 'Sister S. Rao, RM';
                  const finalPatient = patientName.trim() || 'Priya Sharma';
                  const finalAge = parseInt(age) || 28;
                  const finalDeliveryTime = `${deliveryDate} · ${deliveryTime}`;
                  const finalDeliveryType = deliveryMode === 'NORMAL' ? 'VAGINAL_SPONTANEOUS' : 'ELECTIVE_CESAREAN';

                  setNurseName(finalNurse);
                  updatePatientInfo('NG-024', {
                    name: finalPatient,
                    age: finalAge,
                    deliveryTimestamp: finalDeliveryTime,
                    deliveryType: finalDeliveryType as any,
                    primaryMidwife: finalNurse
                  });
                  setSelectedPatientId('NG-024');
                  navigate('/observation-entry');
                }}
                className="text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors"
              >
                Skip directly to Observation Entry →
              </button>

              <button
                type="submit"
                className="w-full sm:w-auto bg-[#102a43] hover:bg-[#0c1f35] active:bg-[#0a1829] text-white py-2.5 px-6 rounded-lg font-bold text-sm transition-all shadow-md shadow-slate-900/10 flex items-center justify-center gap-2"
              >
                <span>Save to Command Center</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

          </form>

        </div>
      </div>

      {/* Bottom Footer */}
      <div className="w-full max-w-xl mx-auto pt-6 text-center text-xs text-slate-400">
        Local Synthetic Ingestion · Zero PHI Local Mode
      </div>

    </div>
  );
};
