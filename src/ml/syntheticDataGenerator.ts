// NadiGuard AI — Synthetic Patient Longitudinal Data Generator
// Implements Specification Sections 47, 48, 49
// Realistic multi-phenotype generator with physiological noise and non-leaking adjudication labels

import { RawObservationInput, SyntheticPatientTrajectory } from './types';

export class SyntheticPatientGenerator {
  /**
   * Generates a realistic cohort of postpartum patient trajectories.
   * Preserves chronological order, distinct clinical phenotypes, and realistic hemodynamic variability.
   */
  public static generateCohort(
    patientCount = 100,
    seed = 42,
    predictionHorizonMin = 60
  ): SyntheticPatientTrajectory[] {
    const cohort: SyntheticPatientTrajectory[] = [];
    let pseudoRand = seed;

    const random = () => {
      pseudoRand = (pseudoRand * 16807) % 2147483647;
      return (pseudoRand - 1) / 2147483646;
    };

    for (let i = 1; i <= patientCount; i++) {
      const patientId = `NG-SIM-${String(i).padStart(3, '0')}`;
      const roll = random();

      let phenotype: SyntheticPatientTrajectory['phenotype'];
      if (roll < 0.50) {
        phenotype = 'STABLE_RECOVERY';
      } else if (roll < 0.72) {
        phenotype = 'RAPID_HEMORRHAGE';
      } else if (roll < 0.86) {
        phenotype = 'DELAYED_DECOMPENSATION';
      } else if (roll < 0.94) {
        phenotype = 'DATA_GAP_STALE';
      } else {
        phenotype = 'COMPENSATORY_SEPSIS';
      }

      const trajectory = this.generateSinglePatient(patientId, phenotype, random, predictionHorizonMin);
      cohort.push(trajectory);
    }

    return cohort;
  }

  private static generateSinglePatient(
    patientId: string,
    phenotype: SyntheticPatientTrajectory['phenotype'],
    random: () => number,
    horizonMin: number
  ): SyntheticPatientTrajectory {
    const observations: RawObservationInput[] = [];
    const baseHour = 9;
    
    // Interval progression: 0, 15, 30, 45, 60, 75, 90, 105, 120 min
    const intervals = phenotype === 'DATA_GAP_STALE'
      ? [0, 15, 60, 105, 120] // Simulates gaps
      : [0, 15, 30, 45, 60, 75, 90, 105, 120];

    let cumBloodLoss = 80 + Math.floor(random() * 40);
    let hr = 74 + Math.floor(random() * 8);
    let sbp = 118 + Math.floor(random() * 6);
    let dbp = 74 + Math.floor(random() * 6);

    let eventOccurred = false;
    let eventMinute: number | undefined;

    // Deterioration trigger times
    const triggerMin = phenotype === 'RAPID_HEMORRHAGE' ? 30 : phenotype === 'DELAYED_DECOMPENSATION' ? 60 : 999;
    if (phenotype === 'RAPID_HEMORRHAGE' || phenotype === 'DELAYED_DECOMPENSATION') {
      eventOccurred = true;
      eventMinute = triggerMin + 30; // Overt shock at T+60 or T+90
    }

    for (let idx = 0; idx < intervals.length; idx++) {
      const min = intervals[idx];
      const hours = Math.floor(min / 60);
      const remainingMin = min % 60;
      const hh = String(baseHour + hours).padStart(2, '0');
      const mm = String(remainingMin).padStart(2, '0');
      const timestamp = `2026-10-08T${hh}:${mm}:00Z`;

      // Noise
      const noiseHR = Math.floor((random() - 0.5) * 4);
      const noiseBP = Math.floor((random() - 0.5) * 4);

      const symptomsObj: Record<string, boolean> = {};

      if (phenotype === 'STABLE_RECOVERY') {
        // Normal slowing of blood loss
        const inc = Math.max(0, 30 - Math.floor(min * 0.25) + Math.floor(random() * 10));
        cumBloodLoss += inc;
        hr = Math.max(68, Math.min(84, hr + noiseHR));
        sbp = Math.max(112, Math.min(124, sbp + noiseBP));
        dbp = Math.max(68, Math.min(80, dbp + noiseBP));
      } else if (phenotype === 'RAPID_HEMORRHAGE') {
        if (min < triggerMin) {
          cumBloodLoss += 35 + Math.floor(random() * 15);
        } else {
          // Surge: accelerating atony
          const timeSinceSurge = (min - triggerMin) / 15;
          const inc = 100 + Math.floor(timeSinceSurge * 60) + Math.floor(random() * 25);
          cumBloodLoss += inc;
          hr += 7 + Math.floor(random() * 4);
          sbp -= 5 + Math.floor(random() * 3);
          dbp -= 3 + Math.floor(random() * 2);

          symptomsObj.weakness = true;
          if (timeSinceSurge >= 1) symptomsObj.dizziness = true;
          if (timeSinceSurge >= 2) symptomsObj.pallor = true;
          if (timeSinceSurge >= 3) symptomsObj.fainting = true;
        }
      } else if (phenotype === 'DELAYED_DECOMPENSATION') {
        // Steady trickle
        const inc = 55 + Math.floor(random() * 20);
        cumBloodLoss += inc;
        if (min >= triggerMin) {
          hr += 5 + Math.floor(random() * 3);
          sbp -= 4 + Math.floor(random() * 2);
          symptomsObj.weakness = true;
          symptomsObj.dizziness = true;
        }
      } else if (phenotype === 'COMPENSATORY_SEPSIS') {
        cumBloodLoss += 15 + Math.floor(random() * 10);
        hr += 4 + Math.floor(random() * 2); // Tachycardia without loss
        sbp = Math.max(105, sbp + noiseBP);
      } else if (phenotype === 'DATA_GAP_STALE') {
        cumBloodLoss += 30 + Math.floor(random() * 20);
        hr += noiseHR;
        sbp += noiseBP;
      }

      observations.push({
        patientId,
        timestamp,
        minutesPostpartum: min,
        bloodLossMl: cumBloodLoss,
        bloodLossType: 'cumulative',
        heartRate: Math.max(45, hr + noiseHR),
        systolicBP: Math.max(60, sbp + noiseBP),
        diastolicBP: Math.max(40, dbp + Math.floor(noiseBP * 0.7)),
        spo2: phenotype === 'RAPID_HEMORRHAGE' && min >= 60 ? 94 : 98,
        temperature: phenotype === 'COMPENSATORY_SEPSIS' ? 38.6 : 36.8,
        symptoms: Object.keys(symptomsObj)
      });
    }

    return {
      patientId,
      phenotype,
      observations,
      adjudicatedEventOccurred: eventOccurred,
      adjudicatedEventMinute: eventMinute
    };
  }
}
