# NADIGUARD AI — Scientific Methodology & Clinical Safety Disclaimer

> **CRITICAL DISCLAIMER:** NADIGUARD AI is an academic/hackathon **software prototype**. It is **not** a certified medical device, has **not** undergone clinical trials or regulatory clearance (CDSCO / FDA / CE), and must **never** be used for real patient diagnosis or treatment decisions.

## Scope

- **Domain:** Postpartum haemorrhage (PPH) early-warning awareness in resource-constrained or intermittent-connectivity settings.
- **Deterministic Calculations (`src/calculations/`):** Structured vital-sign checks, confidence scoring, trajectory helpers, and escalation-debt logic.
- **Prototype ML Modules (`src/ml/models/`):** Software scaffolding for logistic regression, gradient-boosted trees, temporal sequence handling, and evaluator metrics — separate from validated clinical deployment models.
- **Offline Architecture (`public/sw.js`):** Service worker caching designed to preserve UI availability when connectivity drops.

## Limitations

1. Synthetic / demonstration patient scenarios are used in the interface.
2. Risk thresholds and ML prototypes have **not** been validated against prospective clinical cohorts.
3. All real obstetric emergencies require immediate qualified human clinician oversight and local hospital protocols.
