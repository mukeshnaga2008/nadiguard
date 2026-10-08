/**
 * NADIGUARD AI — Standardized Clinical Protocol Bundle Definitions
 * 
 * Based on WHO Postpartum Hemorrhage Recommendations and 
 * Maternal Early Warning System escalation pathways.
 * Research & simulation prototype templates.
 */

import { ProtocolTask } from '../types';

export const PROTOCOL_PPH_STAGE1: ProtocolTask[] = [
  {
    id: 'pph-t1',
    protocolCode: 'WHO_PPH_STAGE1',
    name: 'Uterine Fundal Massage & Assessment',
    phase: 'STAGE_1_RECOGNITION',
    targetWindowMinutes: 5,
    mandatory: true,
    completed: true,
    completedAt: '14:32',
    completedBy: 'Staff Midwife S. Rao',
    overdue: false,
    rationale: 'Stimulate endogenous myometrial contractions and expel retained retroplacental clots.'
  },
  {
    id: 'pph-t2',
    protocolCode: 'WHO_PPH_STAGE1',
    name: 'Calibrated Drape Volume Quantification (QBL)',
    phase: 'STAGE_1_RECOGNITION',
    targetWindowMinutes: 5,
    mandatory: true,
    completed: true,
    completedAt: '14:34',
    completedBy: 'Staff Midwife S. Rao',
    overdue: false,
    rationale: 'Replaces visual estimation with objective gravimetric or calibrated volume measurement.'
  },
  {
    id: 'pph-t3',
    protocolCode: 'WHO_PPH_STAGE1',
    name: 'Oxytocin 10 IU IM/IV Bolus / Infusion check',
    phase: 'STAGE_1_RECOGNITION',
    targetWindowMinutes: 10,
    mandatory: true,
    completed: true,
    completedAt: '14:38',
    completedBy: 'Staff Midwife S. Rao',
    overdue: false,
    rationale: 'First-line uterotonic agent to reverse postpartum atony.'
  },
  {
    id: 'pph-t4',
    protocolCode: 'WHO_PPH_STAGE1',
    name: 'Dual Large-Bore IV Access (16G/18G) & Crystalloid Bolus',
    phase: 'STAGE_2_RESUSCITATION',
    targetWindowMinutes: 15,
    mandatory: true,
    completed: false,
    overdue: true,
    rationale: 'Ensures vascular access for fluid resuscitation, blood products, and parenteral medications.'
  },
  {
    id: 'pph-t5',
    protocolCode: 'WHO_PPH_STAGE1',
    name: 'Tranexamic Acid (TXA) 1g IV within 3 Hours',
    phase: 'STAGE_2_RESUSCITATION',
    targetWindowMinutes: 15,
    mandatory: true,
    completed: false,
    overdue: true,
    rationale: 'Antifibrinolytic therapy reduces maternal bleeding death when given within 3h of birth.'
  },
  {
    id: 'pph-t6',
    protocolCode: 'WHO_PPH_STAGE1',
    name: 'Second-Line Uterotonic (Misoprostol 800mcg / Carboprost)',
    phase: 'STAGE_2_RESUSCITATION',
    targetWindowMinutes: 20,
    mandatory: true,
    completed: false,
    overdue: false,
    rationale: 'Second-line uterotonic escalation for refractory atony.'
  },
  {
    id: 'pph-t7',
    protocolCode: 'WHO_PPH_STAGE1',
    name: 'Urgent Senior Obstetrician & Anesthesia Call',
    phase: 'STAGE_2_RESUSCITATION',
    targetWindowMinutes: 20,
    mandatory: true,
    completed: false,
    overdue: false,
    rationale: 'Early multi-disciplinary team mobilization before refractory coagulopathy develops.'
  }
];

export const PROTOCOL_PREECLAMPSIA: ProtocolTask[] = [
  {
    id: 'pre-t1',
    protocolCode: 'PREECLAMP_CRISIS',
    name: 'Repeat BP Confirmation in 15 Minutes',
    phase: 'STAGE_1_RECOGNITION',
    targetWindowMinutes: 15,
    mandatory: true,
    completed: true,
    completedAt: '14:15',
    completedBy: 'Triage Nurse K. Patel',
    overdue: false,
    rationale: 'Confirm sustained severe-range hypertension (SBP ≥160 or DBP ≥110).'
  },
  {
    id: 'pre-t2',
    protocolCode: 'PREECLAMP_CRISIS',
    name: 'Labetalol 20mg IV / Nifedipine 10mg PO Antihypertensive',
    phase: 'STAGE_2_RESUSCITATION',
    targetWindowMinutes: 20,
    mandatory: true,
    completed: true,
    completedAt: '14:28',
    completedBy: 'Triage Nurse K. Patel',
    overdue: false,
    rationale: 'Rapid reduction of severe hypertension to prevent hemorrhagic stroke.'
  },
  {
    id: 'pre-t3',
    protocolCode: 'PREECLAMP_CRISIS',
    name: 'Magnesium Sulfate Loading Dose (4g IV over 15-20 min)',
    phase: 'STAGE_2_RESUSCITATION',
    targetWindowMinutes: 30,
    mandatory: true,
    completed: false,
    overdue: true,
    rationale: 'Gold standard seizure prophylaxis for eclampsia prevention.'
  },
  {
    id: 'pre-t4',
    protocolCode: 'PREECLAMP_CRISIS',
    name: 'Foley Catheter Placement & Hourly Urine Output Tracking',
    phase: 'STAGE_2_RESUSCITATION',
    targetWindowMinutes: 35,
    mandatory: true,
    completed: false,
    overdue: true,
    rationale: 'Monitor for oliguria and acute renal impairment prior to magnesium redosing.'
  }
];
