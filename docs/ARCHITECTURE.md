# NADIGUARD AI — System Architecture

> Branch: `sovereign-v2` • Repository: `mukeshnaga2008/nadiguard` • Status: Decision-Support Prototype (Not a Certified Medical Device)

## Overview

NADIGUARD AI is an offline-first Progressive Web App (PWA) prototype designed for maternal postpartum haemorrhage (PPH) early-warning awareness and low-connectivity triage workflows.

## Component Architecture

```mermaid
flowchart TB
  subgraph PWA["Offline Layer"]
    SW["public/sw.js"]
    REG["src/pwa/serviceWorkerRegistration.ts"]
  end

  subgraph State["Client State Layer"]
    STORES["src/stores/* (auth, patient, alert,<br/>protocol, response, simulation, network, ui)"]
    LEGACY["src/store/clinicalStore.ts"]
  end

  subgraph Logic["Clinical Math & ML Prototypes"]
    CALC["src/calculations/<br/>(vitals, risk, confidence, trajectory, escalationDebt)"]
    ML["src/ml/models/<br/>(LogisticRegression, GBT, TemporalSequence, ModelEvaluator)"]
    SIM["src/simulation/"]
  end

  subgraph UI["React 19 Interface"]
    PAGES["Landing / CommandCenter / PatientMonitoring /<br/>ObservationEntry / EscalationResponse / OfflineSync /<br/>SafetyReplay / SimulationLab / ContinuityPassport"]
    BANNER["src/components/GlobalSafetyBanner.tsx"]
  end

  SW --> REG
  CALC --> STORES
  ML --> STORES
  SIM --> STORES
  STORES --> PAGES
  BANNER --> PAGES
```

## Audit Findings (`sovereign-v2`)

1. **TypeScript Build Gate:** `package.json` `"build"` currently runs `vite build` without `tsc --noEmit`.
2. **Duplicate Entry / View Files:** Repository contains parallel `.jsx` and `.tsx` migration artifacts (`src/main.jsx` + `src/main.tsx`, `src/components/CommandCenterView.jsx` + `.tsx`, `src/store/clinicalStore.ts` + `src/stores/*`). Preserved intact for review; recommend consolidating to TypeScript-only after regression checks.
3. **Safety Boundary:** All risk scores, escalation-debt calculations, and ML classes in `src/ml/models/` are **prototype software**. They are **not** clinically validated and must never be used to replace qualified obstetric judgment.
