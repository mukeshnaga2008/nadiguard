
export type TrajectoryState = 'GREEN' | 'AMBER' | 'RED' | 'UNCERTAIN';

export interface Observation {
  id: string;
  timestamp: string; // e.g. "14:00"
  minutesAfterDelivery: number; // e.g. 0, 20, 40, 50
  bloodLossMl: number; // e.g. 80, 190, 310, 430
  heartRate: number; // e.g. 78, 89, 99, 109
  systolicBP: number; // e.g. 116, 111, 105, 99
  symptoms?: string[];
  notes?: string;
}

export interface DerivedMetrics {
  cumulativeBloodLoss: number;
  bloodLossVelocity: number; // mL/min over recent interval
  bloodLossAcceleration: number; // (mL/min)/min
  shockIndex: number; // HR / SBP
  heartRateDrift: number; // HR difference from baseline
  systolicBPTrend: number; // SBP drop from baseline
  trajectoryState: TrajectoryState;
  reasons: string[];
  velocityLabel: string;
}

export interface ResponseTimelineEvent {
  id: string;
  type: 
    | 'DELIVERY'
    | 'OBSERVATION_RECORDED'
    | 'TRAJECTORY_CHANGED'
    | 'ALERT_GENERATED'
    | 'ACKNOWLEDGEMENT'
    | 'REASSESSMENT'
    | 'CLINICIAN_NOTIFIED';
  title: string;
  description: string;
  timestamp: string;
  severity?: 'normal' | 'caution' | 'urgent';
  actor?: string;
  completed?: boolean;
}

export interface Patient {
  id: string;
  name: string;
  age: number;
  parity: string;
  deliveryTimeFormatted: string; // e.g., "42 minutes ago"
  deliveryTimestamp: string;
  deliveryMode: 'Vaginal delivery' | 'Cesarean section';
  observations: Observation[];
  timeline: ResponseTimelineEvent[];
  
  // Clinical response tracking state
  alertAcknowledgedAt: string | null;
  reassessmentCompletedAt: string | null;
  clinicianNotifiedAt: string | null;
  currentResponseLabel: string; // e.g., "Reassessment", "On track", "Urgent review"
  
  // Custom flag for missing data testing
  simulateIncompleteData?: boolean;
}

export type ScenarioType = 'NORMAL' | 'DETERIORATING' | 'RESPONSE_DELAY';
