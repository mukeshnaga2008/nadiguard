// NadiGuard AI — What Changed Explainability Engine
// Implements Specification Section 35 & 36
// Real feature attribution and trajectory delta decomposition

import { TemporalFeatureVector, RawObservationInput } from './types';

export interface TrajectoryDeltaItem {
  feature: string;
  previousValue: string;
  currentValue: string;
  deltaText: string;
  direction: 'UPWARD' | 'DOWNWARD' | 'STABLE';
  isConcerning: boolean;
}

export interface WhatChangedResult {
  primaryDriver: string;
  secondaryDrivers: string[];
  deltaItems: TrajectoryDeltaItem[];
  riskTransitionText: string;
}

export class WhatChangedEngine {
  public static compare(
    currentFeatures: TemporalFeatureVector,
    previousObservations: RawObservationInput[]
  ): WhatChangedResult {
    if (!previousObservations || previousObservations.length < 2) {
      return {
        primaryDriver: 'Baseline observation established',
        secondaryDrivers: ['Awaiting sequential temporal observations'],
        deltaItems: [],
        riskTransitionText: 'Initial observation recorded'
      };
    }

    const currentObs = previousObservations[previousObservations.length - 1];
    const prevObs = previousObservations[previousObservations.length - 2];

    const prevSI = Number((prevObs.heartRate / Math.max(prevObs.systolicBP, 40)).toFixed(2));
    const currSI = Number((currentObs.heartRate / Math.max(currentObs.systolicBP, 40)).toFixed(2));

    const deltaItems: TrajectoryDeltaItem[] = [
      {
        feature: 'Blood Loss',
        previousValue: `${prevObs.bloodLossMl} mL`,
        currentValue: `${currentObs.bloodLossMl} mL`,
        deltaText: `rate increased (${prevObs.bloodLossMl} → ${currentObs.bloodLossMl} mL)`,
        direction: currentObs.bloodLossMl > prevObs.bloodLossMl ? 'UPWARD' : 'STABLE',
        isConcerning: currentObs.bloodLossMl - prevObs.bloodLossMl >= 100
      },
      {
        feature: 'Heart Rate',
        previousValue: `${prevObs.heartRate} bpm`,
        currentValue: `${currentObs.heartRate} bpm`,
        deltaText: `heart rate trending upward (${prevObs.heartRate} → ${currentObs.heartRate} bpm)`,
        direction: currentObs.heartRate > prevObs.heartRate ? 'UPWARD' : 'STABLE',
        isConcerning: currentObs.heartRate >= 95
      },
      {
        feature: 'Systolic BP',
        previousValue: `${prevObs.systolicBP} mmHg`,
        currentValue: `${currentObs.systolicBP} mmHg`,
        deltaText: `SBP trending downward (${prevObs.systolicBP} → ${currentObs.systolicBP} mmHg)`,
        direction: currentObs.systolicBP < prevObs.systolicBP ? 'DOWNWARD' : 'STABLE',
        isConcerning: currentObs.systolicBP <= 105
      },
      {
        feature: 'Shock Index',
        previousValue: `${prevSI}`,
        currentValue: `${currSI}`,
        deltaText: `Shock Index increased (${prevSI} → ${currSI})`,
        direction: currSI > prevSI ? 'UPWARD' : 'STABLE',
        isConcerning: currSI >= 0.90
      }
    ];

    // Identify primary and secondary drivers
    let primaryDriver = 'Physiologic stability maintained';
    const secondaryDrivers: string[] = [];

    if (currentFeatures.velocityMlHr > 250) {
      primaryDriver = `Blood-loss velocity increased (+${currentFeatures.velocityMlHr} mL/hr)`;
    } else if (currentFeatures.shockIndex >= 0.90) {
      primaryDriver = `Shock Index elevation (${currentFeatures.shockIndex} >= 0.90 threshold)`;
    } else if (currentFeatures.hrDrift > 0.15) {
      primaryDriver = `Compensatory heart rate drift (+${currentFeatures.hrChange} bpm)`;
    }

    if (currentFeatures.shockIndex >= 0.85 && !primaryDriver.includes('Shock Index')) {
      secondaryDrivers.push(`Shock Index approaching critical limit (${currentFeatures.shockIndex})`);
    }
    if (currentFeatures.sbpSlope < -5) {
      secondaryDrivers.push(`Progressive narrowing of systolic pressure (${currentFeatures.sbpSlope} mmHg/hr)`);
    }
    if (currentFeatures.symptomScore > 2) {
      secondaryDrivers.push(`Symptom manifestation present (Score: ${currentFeatures.symptomScore} pts)`);
    }

    const riskTransitionText =
      currentFeatures.shockIndex >= 0.90 || currentFeatures.velocityMlHr > 300
        ? 'Trajectory moved from AMBER → RED'
        : currentFeatures.shockIndex >= 0.80
        ? 'Trajectory moved from GREEN → AMBER'
        : 'Physiologic normal range';

    return {
      primaryDriver,
      secondaryDrivers: secondaryDrivers.length > 0 ? secondaryDrivers : ['Hemodynamic compensatory reserve holding'],
      deltaItems,
      riskTransitionText
    };
  }
}
