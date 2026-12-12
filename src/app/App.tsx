import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ClinicalShell } from '../layouts/ClinicalShell';
import { LandingPage } from '../pages/LandingPage';
import { LoginPage } from '../pages/LoginPage';
import { RoleSelectionPage } from '../pages/RoleSelectionPage';
import { PatientDetailsEntryPage } from '../pages/PatientDetailsEntryPage';
import { ObservationEntryPage } from '../pages/ObservationEntryPage';
import { CommandCenterPage } from '../pages/CommandCenterPage';
import { PatientMonitoringPage } from '../pages/PatientMonitoringPage';
import { EscalationResponsePage } from '../pages/EscalationResponsePage';
import { ProtocolFidelityPage } from '../pages/ProtocolFidelityPage';
import { ContinuityPassportPage } from '../pages/ContinuityPassportPage';
import { SimulationLabPage } from '../pages/SimulationLabPage';
import { SafetyReplayPage } from '../pages/SafetyReplayPage';
import { OfflineSyncPage } from '../pages/OfflineSyncPage';
import { QualityInsightsPage } from '../pages/QualityInsightsPage';
import { SettingsSafetyPage } from '../pages/SettingsSafetyPage';
import { InitializationScreen } from '../components/InitializationScreen';
import { registerServiceWorker } from '../pwa/serviceWorkerRegistration';

export const App: React.FC = () => {
  const [isInitializing, setIsInitializing] = useState(() => {
    // Check if initialization was already shown in this tab session
    const hasInitialized = sessionStorage.getItem('nadiguard_initialized');
    return !hasInitialized;
  });

  useEffect(() => {
    registerServiceWorker();
  }, []);

  const handleInitializationComplete = () => {
    sessionStorage.setItem('nadiguard_initialized', 'true');
    setIsInitializing(false);
  };

  return (
    <>
      {isInitializing && (
        <InitializationScreen onComplete={handleInitializationComplete} />
      )}

      <HashRouter>
        <Routes>
          <Route path="/" element={<ClinicalShell />}>
            {/* Step 1: Sign In / Landing Page (Exact Image 1) */}
            <Route index element={<LandingPage />} />
            <Route path="login" element={<LoginPage />} />

            {/* Step 2: Role / Access Selection (Exact Image 2) */}
            <Route path="role-selection" element={<RoleSelectionPage />} />

            {/* Step 3: Patient Details Entry (Exact Image 3) */}
            <Route path="patient-intake" element={<PatientDetailsEntryPage />} />
            <Route path="patients/new" element={<PatientDetailsEntryPage />} />

            {/* Step 4: Observation Entry (Exact Image 4) */}
            <Route path="observation-entry" element={<ObservationEntryPage />} />

            {/* Step 5: Command Center (Exact Image 5) */}
            <Route path="command-center" element={<CommandCenterPage />} />

            {/* Step 6: Patient Trajectory (Detailed View) */}
            <Route path="patient/:id" element={<PatientMonitoringPage />} />
            <Route path="patients/trajectory" element={<PatientMonitoringPage />} />

            {/* Step 7: Escalation & Response */}
            <Route path="escalation-response" element={<EscalationResponsePage />} />
            <Route path="escalation" element={<EscalationResponsePage />} />

            {/* Step 8: Protocol Fidelity */}
            <Route path="protocol" element={<ProtocolFidelityPage />} />

            {/* Step 9: Continuity Passport */}
            <Route path="continuity/:id" element={<ContinuityPassportPage />} />
            <Route path="continuity" element={<ContinuityPassportPage />} />

            {/* Step 10: Simulation Lab */}
            <Route path="simulation" element={<SimulationLabPage />} />

            {/* Quality & Safety Intelligence */}
            <Route path="replay" element={<SafetyReplayPage />} />
            <Route path="offline" element={<OfflineSyncPage />} />
            <Route path="insights" element={<QualityInsightsPage />} />
            <Route path="settings" element={<SettingsSafetyPage />} />

            {/* Catch-all fallback */}
            <Route path="*" element={<Navigate to="/command-center" replace />} />
          </Route>
        </Routes>
      </HashRouter>
    </>
  );
};

export default App;
