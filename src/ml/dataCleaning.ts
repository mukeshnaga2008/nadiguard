// NadiGuard AI — Data Cleaning & Quality Audit Engine
// Implements Specification Sections 5, 6, 7
// Validates timestamps, audits physiological ranges, and produces Data Quality Report

import { RawObservationInput, DataQualityReport } from './types';

export class DataCleaningEngine {
  /**
   * Cleans, sorts, and audits raw observations.
   * Invariant: Never silently deletes clinically unusual values.
   */
  public static validateAndCleanDataset(
    observations: RawObservationInput[]
  ): { cleaned: RawObservationInput[]; report: DataQualityReport } {
    const report: DataQualityReport = {
      totalObservations: observations.length,
      uniquePatients: 0,
      timestampErrors: 0,
      outOfOrderCount: 0,
      missingValueCounts: {
        bloodLoss: 0,
        heartRate: 0,
        systolicBP: 0,
        diastolicBP: 0,
        spo2: 0,
        temperature: 0
      },
      impossibleValueCounts: {
        negativeBloodLoss: 0,
        invertedBloodPressure: 0,
        extremeHeartRate: 0,
        extremeBloodPressure: 0
      },
      staleCount: 0,
      qualityPassed: true,
      generatedAt: new Date().toISOString()
    };

    const patientMap = new Map<string, RawObservationInput[]>();

    // 1. Group by patient and validate values
    for (const obs of observations) {
      const pid = obs.patientId || 'UNKNOWN';
      if (!patientMap.has(pid)) {
        patientMap.set(pid, []);
      }
      patientMap.get(pid)!.push(obs);

      // Validate timestamp
      if (!obs.timestamp || isNaN(new Date(obs.timestamp).getTime()) && !obs.timestamp.includes(':')) {
        report.timestampErrors++;
      }

      // Check missingness
      if (obs.bloodLossMl === undefined || obs.bloodLossMl === null) report.missingValueCounts.bloodLoss++;
      if (!obs.heartRate) report.missingValueCounts.heartRate++;
      if (!obs.systolicBP) report.missingValueCounts.systolicBP++;
      if (!obs.diastolicBP) report.missingValueCounts.diastolicBP++;
      if (obs.spo2 === undefined) report.missingValueCounts.spo2++;
      if (obs.temperature === undefined) report.missingValueCounts.temperature++;

      // Check impossible / extreme values
      if (obs.bloodLossMl < 0) report.impossibleValueCounts.negativeBloodLoss++;
      if (obs.systolicBP && obs.diastolicBP && obs.systolicBP <= obs.diastolicBP) {
        report.impossibleValueCounts.invertedBloodPressure++;
      }
      if (obs.heartRate && (obs.heartRate < 30 || obs.heartRate > 240)) {
        report.impossibleValueCounts.extremeHeartRate++;
      }
      if (obs.systolicBP && (obs.systolicBP < 40 || obs.systolicBP > 260)) {
        report.impossibleValueCounts.extremeBloodPressure++;
      }
    }

    report.uniquePatients = patientMap.size;

    // 2. Sort chronologically per patient and resolve cumulative blood loss (Section 7)
    const cleanedResult: RawObservationInput[] = [];

    for (const [pid, obsList] of patientMap.entries()) {
      // Chronological sort
      obsList.sort((a, b) => {
        const timeA = a.minutesPostpartum !== undefined ? a.minutesPostpartum : new Date(a.timestamp).getTime();
        const timeB = b.minutesPostpartum !== undefined ? b.minutesPostpartum : new Date(b.timestamp).getTime();
        return timeA - timeB;
      });

      // Check monotonicity
      for (let i = 1; i < obsList.length; i++) {
        const prev = obsList[i - 1];
        const curr = obsList[i];
        const prevT = prev.minutesPostpartum ?? 0;
        const currT = curr.minutesPostpartum ?? 0;
        if (currT < prevT) {
          report.outOfOrderCount++;
        }
      }

      // Blood loss representation conversion (Section 7)
      let runningCumulative = 0;
      for (const item of obsList) {
        if (item.bloodLossType === 'incremental') {
          runningCumulative += Math.max(0, item.bloodLossMl);
          cleanedResult.push({
            ...item,
            bloodLossMl: runningCumulative,
            bloodLossType: 'cumulative'
          });
        } else {
          // Already cumulative: maintain monotonic invariant
          runningCumulative = Math.max(runningCumulative, item.bloodLossMl);
          cleanedResult.push({
            ...item,
            bloodLossMl: runningCumulative,
            bloodLossType: 'cumulative'
          });
        }
      }
    }

    // Determine quality flag
    report.qualityPassed = report.timestampErrors === 0 && report.impossibleValueCounts.negativeBloodLoss === 0;

    return {
      cleaned: cleanedResult,
      report
    };
  }
}
