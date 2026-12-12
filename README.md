# NadiGuard AI — Maternal Postpartum Haemorrhage (PPH) Early-Warning & Clinical Intelligence

An offline-first **clinical decision-support prototype** for postpartum haemorrhage (PPH) risk surveillance, escalation-debt tracking, protocol fidelity monitoring, and trajectory modeling.

> **Clinical Safety Notice:** NadiGuard AI is a guideline-configured **prototype decision-support tool**, not a clinically validated or autonomous diagnostic medical device.

---

## Problem Statement

Delayed recognition and escalation of postpartum haemorrhage (PPH) remain leading drivers of preventable maternal morbidity and mortality, particularly in resource-constrained maternity wards where intermittent manual charting, fragmented handoffs, and connectivity blackouts delay timely clinical intervention.

## Solution

**NadiGuard AI** combines deterministic, transparent clinical threshold checks with real-time escalation-debt visualization, offline-capable PWA storage, and an interactive ML research & trajectory sandbox:
- **Deterministic PPH Criteria Engine (`src/lib/pphCriteria.ts`):** Evaluates cumulative blood loss (`>= 500 mL` major threshold, or `>= 300 mL` with abnormal vital signs), Shock Index (`>= 0.9`), tachycardia (`>= 100 bpm`), hypotension (`SBP <= 90 mmHg`), and narrow pulse pressure (`<= 30 mmHg`) with explicit data-completeness tracking.
- **Clinical Command Center & Ward Surveillance (`/command-center`, `/patient/:id`):** Multi-patient ward overview, bedside observation entry, alert acknowledgment modals, SBAR referral generator, and Continuity Passport (`/continuity`).
- **Escalation Debt & Safety Replay (`/escalation-response`, `/replay`):** Visualizes time-to-action gaps ("escalation debt") and chronological decision replay.
- **ML Research & Trajectory Pipeline (`src/ml/`, `MLResearchDashboard.tsx`):** In-browser temporal feature engineering, gradient-boosting trajectory modeling, zero-leakage auditing, and model comparison dashboard.
- **Offline-First PWA (`public/sw.js`, `/offline`):** Service worker registration and offline sync queue management for low-connectivity ward environments.

---

## Technology Stack

- **Frontend:** React 19, TypeScript, React Router (`HashRouter`), Zustand
- **Styling & UI:** Tailwind CSS v4, Lucide Icons, `canvas-confetti`
- **3D & Data Visualization:** Three.js (`HemodynamicHeroCanvas`, `TrajectoryVortex3D`), Recharts
- **Build & Tooling:** Vite 8, Oxlint

---

## Project Structure

```text
nadiguard/
├── public/                 # PWA service worker (sw.js) & visual assets
├── src/
│   ├── app/                # App router & initialization flow
│   ├── calculations/       # Clinical & hemodynamic index calculations
│   ├── components/         # 3D canvases, clinical cards, ML dashboard, modals
│   ├── data/               # Simulated maternity ward & patient trajectories
│   ├── lib/                # Configurable PPH criteria engine & helpers
│   ├── ml/                 # Feature extraction, GBDT, pipeline & validation tests
│   ├── pages/              # Intake, observation, command center, escalation, replay, lab
│   ├── pwa/                # Service worker registration
│   └── stores/             # Zustand state stores (patient, auth, UI)
├── index.html
└── package.json
```

---

## Installation & Execution

1. **Clone the repository:**
   ```bash
   git clone https://github.com/mukeshnaga2008/nadiguard.git
   cd nadiguard
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Run the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:5173](http://localhost:5173) in your browser.

4. **Build and preview production bundle:**
   ```bash
   npm run build
   npm run preview
   ```

---

## Limitations & Clinical Safety Notice

- **Prototype Status:** NadiGuard AI is a guideline-configured **prototype decision-support tool**, not a clinically validated, regulatory-cleared, or autonomous diagnostic medical device.
- **Simulated Patient Data:** Bundled ward trajectories (`src/data/`) are simulated scenarios for testing escalation-debt logic and UI workflows—not real clinical EHR records.
- **In-Browser ML Sandbox:** The GBDT trajectory model is designed for methodological demonstration and leakage auditing; clinical thresholds remain deterministic.

## Development Roadmap

- [x] Deterministic PPH criteria engine, escalation-debt tracker, SBAR generator, offline PWA queue, and zero-leakage ML sandbox.
- [ ] Add automated Vitest unit tests covering `pphCriteria.ts` edge cases and escalation-debt state transitions.
- [ ] Implement encrypted IndexedDB persistence with conflict-resolution audit logs for multi-device ward sync.

## Scientific & Clinical References

- **WHO / FIGO Postpartum Haemorrhage (PPH) Guidelines:** Standard clinical threshold definitions ($\ge 500\ \text{mL}$ blood loss, Shock Index $\ge 0.9$, hemodynamic instability cues).

## License

Licensed under the [MIT License](./LICENSE).

