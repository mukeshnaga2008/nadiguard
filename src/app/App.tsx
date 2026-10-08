import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ClinicalShell } from '../layouts/ClinicalShell';
import { LandingPage } from '../pages/LandingPage';
import { LoginPage } from '../pages/LoginPage';
import { CommandCenterPage } from '../pages/CommandCenterPage';
import { PatientMonitoringPage } from '../pages/PatientMonitoringPage';
import { SimulationLabPage } from '../pages/SimulationLabPage';
import { ProtocolFidelityPage } from '../pages/ProtocolFidelityPage';
import { ContinuityPassportPage } from '../pages/ContinuityPassportPage';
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

      <BrowserRouter>
        <Routes>
          <Route path="/" element={<ClinicalShell />}>
            {/* Landing & Authentication */}
            <Route index element={<LandingPage />} />
            <Route path="login" element={<LoginPage />} />

            {/* Core Clinical Intelligence Infrastructure */}
            <Route path="command-center" element={<CommandCenterPage />} />
            <Route path="patient/:id" element={<PatientMonitoringPage />} />
            <Route path="simulation" element={<SimulationLabPage />} />
            <Route path="protocol" element={<ProtocolFidelityPage />} />
            <Route path="continuity/:id" element={<ContinuityPassportPage />} />
            <Route path="replay" element={<SafetyReplayPage />} />
            <Route path="offline" element={<OfflineSyncPage />} />
            <Route path="insights" element={<QualityInsightsPage />} />
            <Route path="settings" element={<SettingsSafetyPage />} />

            {/* Catch-all fallback */}
            <Route path="*" element={<Navigate to="/command-center" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </>
  );
};

export default App;
