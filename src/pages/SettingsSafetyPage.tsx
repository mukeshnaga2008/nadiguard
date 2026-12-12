import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePatientStore } from '../stores/patientStore';
import { useUIStore } from '../stores/uiStore';
import { useAuthStore } from '../stores/authStore';
import {
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  RotateCcw,
  Cpu,
  Database,
  Sliders,
  CheckCircle2,
  Lock,
  GitBranch,
  Settings,
  Info,
  ArrowLeft,
  ArrowRight,
  Eye,
  Activity,
  Sparkles,
  Clock,
  Share2,
  TrendingUp,
  Server,
  Layers,
  FileText,
  User,
  Key,
  Mail,
  Building,
  Check
} from 'lucide-react';
import { MLResearchDashboard } from '../components/ml/MLResearchDashboard';

export const SettingsSafetyPage: React.FC = () => {
  const navigate = useNavigate();
  const { resetToDemoDefaults } = usePatientStore();
  const { activeRole, clinicianName, nurseName, setNurseName } = useUIStore();
  const { activeUser, updateUserProfile } = useAuthStore();

  const [activeTab, setActiveTab] = useState<'SAFETY' | 'DATA' | 'INTELLIGENCE' | 'PROTOTYPE' | 'PROFILE' | 'SYSTEM'>('SAFETY');

  // Profile Edit State
  const [profName, setProfName] = useState(activeUser?.name || clinicianName || 'Sister S. Rao, RM');
  const [profNurseTitle, setProfNurseTitle] = useState(activeUser?.nurseName || nurseName || 'Sister S. Rao, RM');
  const [profFacility, setProfFacility] = useState(activeUser?.facility || 'St. Mary’s Maternity Hospital · Ward 3');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [profileMessage, setProfileMessage] = useState<{ text: string; isError: boolean } | null>(null);

  // Prototype Configuration state matching Image 4
  const [trajectoryWeight, setTrajectoryWeight] = useState('0.4');
  const [responseDecayCoeff, setResponseDecayCoeff] = useState('0.5');
  const [maxEscalationDebt, setMaxEscalationDebt] = useState('100');
  const [baseObservationPeriod, setBaseObservationPeriod] = useState('15');

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMessage(null);

    if (!profName.trim()) {
      setProfileMessage({ text: 'Please enter a valid full name.', isError: true });
      return;
    }

    if (newPassword) {
      if (!currentPassword) {
        setProfileMessage({ text: 'Current password is required to set a new password.', isError: true });
        return;
      }
      if (newPassword.length < 6) {
        setProfileMessage({ text: 'New password must be at least 6 characters.', isError: true });
        return;
      }
      if (newPassword !== confirmPassword) {
        setProfileMessage({ text: 'New passwords do not match.', isError: true });
        return;
      }
    }

    const res = updateUserProfile({
      name: profName,
      nurseName: profNurseTitle,
      facility: profFacility,
      currentPassword: currentPassword || undefined,
      newPassword: newPassword || undefined
    });

    if (!res.success) {
      setProfileMessage({ text: res.error || 'Failed to update profile.', isError: true });
      return;
    }

    setNurseName(profNurseTitle);
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setProfileMessage({ text: '✓ Profile and credentials successfully updated in persistent store!', isError: false });
    setTimeout(() => setProfileMessage(null), 4000);
  };

  const handleResetData = () => {
    if (window.confirm('Reset all synthetic patient trajectories to initial state?')) {
      resetToDemoDefaults();
    }
  };

  return (
    <div className="space-y-7 text-left selection:bg-teal-500/20 max-w-5xl mx-auto pb-10">
      
      {/* 1. Header Matching Image 4 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/insights')}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-colors"
            title="Back to Insights"
          >
            <ArrowLeft className="w-5 h-5 text-[#0e2a47]" />
          </button>
          <div>
            <h2 className="text-xl font-bold text-[#0e2a47] tracking-tight">
              Settings & Trust Center
            </h2>
            <p className="text-xs text-slate-500">
              Ethical governance · Trajectory algorithm disclosures · Prototype calibration
            </p>
          </div>
        </div>

        <button
          onClick={handleResetData}
          className="px-3.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center gap-1.5 shadow-2xs transition-all"
        >
          <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
          <span>Reset Demo Data</span>
        </button>
      </div>

      {/* 2. Horizontal Tab Navigation Matching Image 4 */}
      <div className="flex items-center gap-1.5 border-b border-slate-200 pb-2 overflow-x-auto text-xs font-semibold">
        {[
          { id: 'SAFETY', label: 'Safety' },
          { id: 'DATA', label: 'Data' },
          { id: 'PROFILE', label: 'Nurse Profile & Credentials' },
          { id: 'INTELLIGENCE', label: 'Intelligence & ML Subsystem' },
          { id: 'PROTOTYPE', label: 'Prototype Configuration' },
          { id: 'SYSTEM', label: 'Validation Roadmap' }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-3.5 py-1.5 rounded-lg transition-all ${
              activeTab === tab.id
                ? 'bg-[#0e2a47] text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* 3. The 4 Cards Row Matching Image 4 Exactly */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        
        {/* Card 1: Safety */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs flex flex-col justify-between">
          <div className="space-y-2">
            <h3 className="text-xs font-bold text-[#0e2a47] uppercase tracking-wide">
              Safety
            </h3>
            <p className="text-[11px] text-slate-600 leading-snug">
              NadiGuard AI is a research and simulation prototype.
            </p>
            <ul className="text-[11px] text-slate-500 space-y-1 pt-1 list-disc list-inside">
              <li>Not clinically validated.</li>
              <li>Not for clinical decision-making.</li>
              <li>Human-in-the-loop oversight.</li>
            </ul>
          </div>
          <div className="pt-3 border-t border-slate-100 mt-3">
            <span className="text-[10px] font-mono text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded font-semibold">
              Advisory Role Only
            </span>
          </div>
        </div>

        {/* Card 2: Data */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs flex flex-col justify-between">
          <div className="space-y-2">
            <h3 className="text-xs font-bold text-[#0e2a47] uppercase tracking-wide">
              Data
            </h3>
            <ul className="text-[11px] text-slate-600 space-y-1.5 list-disc list-inside">
              <li>Synthetic demonstration dataset.</li>
              <li>Local-storage first architecture.</li>
              <li>No patient cloud transmission.</li>
              <li>Client-side deterministic math.</li>
            </ul>
          </div>
          <div className="pt-3 border-t border-slate-100 mt-3">
            <span className="text-[10px] font-mono text-teal-700 bg-teal-50 px-2 py-0.5 rounded font-semibold">
              Zero PII Egress
            </span>
          </div>
        </div>

        {/* Card 3: Intelligence */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs flex flex-col justify-between">
          <div className="space-y-2">
            <h3 className="text-xs font-bold text-[#0e2a47] uppercase tracking-wide">
              Intelligence
            </h3>
            <ul className="text-[11px] text-slate-600 space-y-1.5 list-disc list-inside">
              <li>Explainable trajectory logic.</li>
              <li>Temporal feature extraction.</li>
              <li>Epistemic feature fallback.</li>
              <li>Gradient-boosted decision trees.</li>
            </ul>
          </div>
          <div className="pt-3 border-t border-slate-100 mt-3">
            <span className="text-[10px] font-mono text-purple-700 bg-purple-50 px-2 py-0.5 rounded font-semibold">
              v1.2-temporal-gbdt
            </span>
          </div>
        </div>

        {/* Card 4: Prototype Configuration */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs flex flex-col justify-between">
          <div className="space-y-2">
            <h3 className="text-xs font-bold text-[#0e2a47] uppercase tracking-wide">
              Prototype Configuration
            </h3>
            
            <div className="space-y-1.5 text-[11px]">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Trajectory Weight:</span>
                <input
                  type="text"
                  value={trajectoryWeight}
                  onChange={(e) => setTrajectoryWeight(e.target.value)}
                  className="w-12 text-center py-0.5 px-1 font-mono font-bold text-slate-800 border border-slate-200 rounded bg-slate-50 text-[11px]"
                />
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-500">Response decay coeff:</span>
                <input
                  type="text"
                  value={responseDecayCoeff}
                  onChange={(e) => setResponseDecayCoeff(e.target.value)}
                  className="w-12 text-center py-0.5 px-1 font-mono font-bold text-slate-800 border border-slate-200 rounded bg-slate-50 text-[11px]"
                />
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-500">Max Escalation Debt:</span>
                <input
                  type="text"
                  value={maxEscalationDebt}
                  onChange={(e) => setMaxEscalationDebt(e.target.value)}
                  className="w-12 text-center py-0.5 px-1 font-mono font-bold text-slate-800 border border-slate-200 rounded bg-slate-50 text-[11px]"
                />
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-500">Base obs period (min):</span>
                <input
                  type="text"
                  value={baseObservationPeriod}
                  onChange={(e) => setBaseObservationPeriod(e.target.value)}
                  className="w-12 text-center py-0.5 px-1 font-mono font-bold text-slate-800 border border-slate-200 rounded bg-slate-50 text-[11px]"
                />
              </div>
            </div>
          </div>

          <div className="pt-2 mt-2">
            <div className="p-1.5 rounded-md bg-rose-50 border border-rose-200 text-rose-800 text-[9px] font-mono font-bold text-center">
              DEMO CONFIGURATION — NOT CLINICAL STANDARD
            </div>
          </div>
        </div>

      </div>

      {/* 4. Tab Context Details */}
      {activeTab === 'INTELLIGENCE' && (
        <div className="pt-2 animate-fade-in">
          <MLResearchDashboard />
        </div>
      )}

      {activeTab === 'SAFETY' && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs space-y-4 animate-fade-in">
          <div className="flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-bold text-[#0e2a47]">
                Safety Governance & Ethical Human-in-the-Loop Contract
              </h4>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                NadiGuard AI is explicitly designed as a supportive situational awareness instrument. It never diagnoses postpartum hemorrhage, never recommends therapeutic dosing, and never supersedes bedside clinical judgment.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs">
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
              <span className="font-bold text-[#0e2a47] block">1. Trajectory Detection</span>
              <p className="text-slate-500 text-[11px]">Calculates rates of physiological drift across blood loss, shock index, and symptoms over time.</p>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
              <span className="font-bold text-[#0e2a47] block">2. Escalation Debt</span>
              <p className="text-slate-500 text-[11px]">Measures institutional response lag between deterioration flags and confirmed bedside reviews.</p>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
              <span className="font-bold text-[#0e2a47] block">3. Epistemic Fallback</span>
              <p className="text-slate-500 text-[11px]">When vital data is stale, missing, or contradictory, the system mandates an 'UNCERTAIN' risk state.</p>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'DATA' && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs space-y-4 animate-fade-in">
          <h4 className="text-sm font-bold text-[#0e2a47]">
            Client-Side Data Architecture & Privacy Guarantee
          </h4>
          <p className="text-xs text-slate-500 leading-relaxed">
            All physiological records, trajectory models, and protocol checkpoints execute strictly inside client memory and browser IndexedDB. Zero patient identifiable health data (PHI) is ever transmitted to remote cloud servers.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-1">
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
              <span className="font-bold text-slate-900 block font-mono">ENCRYPTION AT REST</span>
              <p className="text-slate-500 text-[11px]">Client browser IndexedDB storage protected by standard browser origin isolation boundaries.</p>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
              <span className="font-bold text-slate-900 block font-mono">AUDIT TRAIL LOGGING</span>
              <p className="text-slate-500 text-[11px]">Every bedside observation and escalation acknowledgment is hashed with UTC timestamp and clinician role signature.</p>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'PROFILE' && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-2xs space-y-5 animate-fade-in">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h4 className="text-sm font-bold text-[#0e2a47]">
                Nurse Profile & Security Credentials
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">
                Manage attending nurse identity, assigned maternity ward, and account login password
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-teal-50 border border-teal-200 text-teal-800">
              Active Session: {activeUser?.email || 'Authenticated'}
            </span>
          </div>

          {profileMessage && (
            <div className={`p-3 rounded-lg text-xs font-semibold ${
              profileMessage.isError
                ? 'bg-rose-50 border border-rose-200 text-rose-800'
                : 'bg-emerald-50 border border-emerald-200 text-emerald-800'
            }`}>
              {profileMessage.text}
            </div>
          )}

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Full Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={profName}
                    onChange={(e) => setProfName(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 font-medium"
                    placeholder="e.g. Sister S. Rao"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Attending Clinical Title / Role
                </label>
                <div className="relative">
                  <Activity className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={profNurseTitle}
                    onChange={(e) => setProfNurseTitle(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 font-medium"
                    placeholder="e.g. Sister S. Rao, RM"
                    required
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Hospital Facility / Ward Unit
                </label>
                <div className="relative">
                  <Building className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={profFacility}
                    onChange={(e) => setProfFacility(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 font-medium"
                    placeholder="e.g. St. Mary’s Maternity Hospital · Ward 3"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Hospital Email (Account Login)
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="email"
                    value={activeUser?.email || 'you@hospital.org'}
                    disabled
                    className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-lg bg-slate-50 text-slate-500 font-mono"
                  />
                </div>
                <p className="text-[10px] text-slate-400 mt-1">
                  Email serves as your unique isolation key for patient observations.
                </p>
              </div>
            </div>

            {/* Change Password Sub-Card */}
            <div className="border border-slate-200 rounded-xl p-4 bg-slate-50/50 space-y-3 mt-2">
              <div className="flex items-center gap-2 text-xs font-bold text-[#0e2a47]">
                <Key className="w-4 h-4 text-teal-600" />
                <span>Change Password (Leave blank to keep existing password)</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Current Password
                  </label>
                  <input
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-teal-600"
                    placeholder="Current password"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    New Password
                  </label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-teal-600"
                    placeholder="Min 6 characters"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-teal-600"
                    placeholder="Confirm new password"
                  />
                </div>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                className="bg-[#0e2a47] hover:bg-[#0a1e33] text-white px-5 py-2.5 rounded-xl text-xs font-bold shadow-sm transition-all flex items-center gap-2"
              >
                <Check className="w-4 h-4 text-teal-400" />
                <span>Save Profile & Password</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {activeTab === 'SYSTEM' && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs space-y-3 animate-fade-in">
          <h4 className="text-sm font-bold text-[#0e2a47]">
            6-Stage Clinical Validation Roadmap
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs pt-1">
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
              <span className="font-bold text-teal-800 block text-[10px] font-mono">STAGE 01</span>
              <strong className="text-slate-900 block">Retrospective Audit</strong>
              <p className="text-slate-500 text-[11px]">Evaluate against 5,000 anonymized historic maternal delivery trajectories.</p>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
              <span className="font-bold text-teal-800 block text-[10px] font-mono">STAGE 02</span>
              <strong className="text-slate-900 block">Silent Shadow Trial</strong>
              <p className="text-slate-500 text-[11px]">Run concurrent trajectory models without exposing outputs to staff.</p>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
              <span className="font-bold text-teal-800 block text-[10px] font-mono">STAGE 03</span>
              <strong className="text-slate-900 block">Human Factors Study</strong>
              <p className="text-slate-500 text-[11px]">Measure alarm fatigue, cognitive burden, and bedside response speeds.</p>
            </div>
          </div>
        </div>
      )}

      {/* Embedded ML Playground preview if not in Intelligence tab */}
      {activeTab !== 'INTELLIGENCE' && (
        <div className="pt-2">
          <MLResearchDashboard />
        </div>
      )}

      {/* ========================================================= */}
      {/* 5. GRAND DEMO JOURNEY BANNER MATCHING IMAGE 5 EXACTLY */}
      {/* ========================================================= */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-sky-50 via-teal-50/50 to-white border border-sky-100 shadow-sm p-6 sm:p-7">
        
        {/* Background photo of mother and newborn on right side */}
        <div className="absolute right-0 top-0 bottom-0 w-1/3 sm:w-2/5 overflow-hidden pointer-events-none hidden md:block">
          <img
            src="/mother-baby.jpg"
            alt="Maternal and Infant Care"
            className="w-full h-full object-cover object-center opacity-85 mask-radial"
            style={{
              maskImage: 'linear-gradient(to right, transparent 0%, black 40%)',
              WebkitMaskImage: 'linear-gradient(to right, transparent 0%, black 40%)'
            }}
          />
        </div>

        <div className="relative z-10 max-w-2xl space-y-4">
          
          {/* Blue Grand Demo Pill */}
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-500 text-white text-[11px] font-bold tracking-wide shadow-2xs">
            Grand Demo
          </div>

          <div>
            <h3 className="text-xl sm:text-2xl font-extrabold text-[#0e2a47] tracking-tight">
              Experience the complete NadiGuard journey
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
              A guided demonstration of how NadiGuard connects observations, trajectories, response workflow and continuity.
            </p>
          </div>

          {/* 6 Process Stage Icons Matching Image 5 */}
          <div className="flex flex-wrap items-center gap-3 sm:gap-4 pt-2">
            <div className="flex flex-col items-center gap-1">
              <div className="w-9 h-9 rounded-full bg-white border border-slate-200 shadow-2xs flex items-center justify-center text-teal-700">
                <Eye className="w-4 h-4" />
              </div>
              <span className="text-[10px] font-bold text-slate-700 font-mono">Observe</span>
            </div>
            <span className="text-slate-300 font-bold text-xs pb-3">→</span>

            <div className="flex flex-col items-center gap-1">
              <div className="w-9 h-9 rounded-full bg-white border border-slate-200 shadow-2xs flex items-center justify-center text-teal-700">
                <Activity className="w-4 h-4" />
              </div>
              <span className="text-[10px] font-bold text-slate-700 font-mono">Understand</span>
            </div>
            <span className="text-slate-300 font-bold text-xs pb-3">→</span>

            <div className="flex flex-col items-center gap-1">
              <div className="w-9 h-9 rounded-full bg-white border border-slate-200 shadow-2xs flex items-center justify-center text-amber-600">
                <Sparkles className="w-4 h-4" />
              </div>
              <span className="text-[10px] font-bold text-slate-700 font-mono">Explain</span>
            </div>
            <span className="text-slate-300 font-bold text-xs pb-3">→</span>

            <div className="flex flex-col items-center gap-1">
              <div className="w-9 h-9 rounded-full bg-white border border-slate-200 shadow-2xs flex items-center justify-center text-rose-600">
                <Clock className="w-4 h-4" />
              </div>
              <span className="text-[10px] font-bold text-slate-700 font-mono">Respond</span>
            </div>
            <span className="text-slate-300 font-bold text-xs pb-3">→</span>

            <div className="flex flex-col items-center gap-1">
              <div className="w-9 h-9 rounded-full bg-white border border-slate-200 shadow-2xs flex items-center justify-center text-blue-600">
                <Share2 className="w-4 h-4" />
              </div>
              <span className="text-[10px] font-bold text-slate-700 font-mono">Connect</span>
            </div>
            <span className="text-slate-300 font-bold text-xs pb-3">→</span>

            <div className="flex flex-col items-center gap-1">
              <div className="w-9 h-9 rounded-full bg-white border border-slate-200 shadow-2xs flex items-center justify-center text-emerald-600">
                <TrendingUp className="w-4 h-4" />
              </div>
              <span className="text-[10px] font-bold text-slate-700 font-mono">Learn</span>
            </div>
          </div>

          {/* Action button */}
          <div className="pt-2 flex items-center gap-3">
            <button
              onClick={() => navigate('/')}
              className="bg-[#0f766e] hover:bg-[#0d655e] text-white px-5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm transition-all"
            >
              <span>Start Grand Demo</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Bottom Watermark matching Image 5 */}
          <div className="pt-2 text-[10px] font-mono text-slate-400">
            NadiGuard AI &nbsp;|&nbsp; Maternal Safety Intelligence
          </div>

        </div>
      </div>

    </div>
  );
};

export default SettingsSafetyPage;
