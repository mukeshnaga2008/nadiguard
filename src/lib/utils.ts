import { clsx, type ClassValue } from 'clsx';
import { RiskTier, TrajectoryClass, DebtSeverity } from '../types';

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function formatBloodLoss(ml: number): string {
  return `${ml.toLocaleString()} mL`;
}

export function formatShockIndex(si: number): string {
  return si.toFixed(2);
}

export function formatBloodPressure(sbp: number, dbp: number): string {
  return `${sbp}/${dbp} mmHg`;
}

export function formatMinutesPostpartum(minutes: number): string {
  if (minutes === 0) return 'Immediate postpartum (T+0m)';
  if (minutes < 60) return `T+${minutes}m postpartum`;
  const hours = Math.floor(minutes / 60);
  const remainingMins = minutes % 60;
  return `T+${hours}h ${remainingMins > 0 ? `${remainingMins}m` : ''} postpartum`;
}

export function getRiskTierBadge(tier: RiskTier): { label: string; bg: string; text: string; border: string; explanation: string } {
  switch (tier) {
    case 'RED':
    case 'CRITICAL_RED':
      return {
        label: 'RED',
        bg: 'bg-rose-950/60',
        text: 'text-rose-300',
        border: 'border-rose-500/50',
        explanation: 'Urgent clinical review recommended'
      };
    case 'AMBER':
    case 'ESCALATE_AMBER':
      return {
        label: 'AMBER',
        bg: 'bg-amber-950/60',
        text: 'text-amber-300',
        border: 'border-amber-500/50',
        explanation: 'Reassessment recommended'
      };
    case 'UNCERTAIN':
      return {
        label: 'UNCERTAIN',
        bg: 'bg-purple-950/60',
        text: 'text-purple-300',
        border: 'border-purple-500/50',
        explanation: 'Insufficient current data for safe trend estimation'
      };
    case 'EVALUATING':
      return {
        label: 'EVALUATING',
        bg: 'bg-sky-950/60',
        text: 'text-sky-300',
        border: 'border-sky-500/50',
        explanation: 'Active bedside assessment in progress'
      };
    case 'GREEN':
    case 'NORMAL':
    default:
      return {
        label: 'GREEN',
        bg: 'bg-emerald-950/60',
        text: 'text-emerald-300',
        border: 'border-emerald-500/50',
        explanation: 'Stable pattern'
      };
  }
}

export function getTrajectoryBadge(traj: TrajectoryClass): { label: string; text: string; bg: string; border: string } {
  switch (traj) {
    case 'OVERT_SHOCK':
      return {
        label: 'Overt Shock',
        text: 'text-rose-400',
        bg: 'bg-rose-500/10',
        border: 'border-rose-500/30'
      };
    case 'OCCULT_DETERIORATION':
      return {
        label: 'Occult Deterioration',
        text: 'text-amber-400',
        bg: 'bg-amber-500/10',
        border: 'border-amber-500/30'
      };
    case 'RESPONSE_DELAYED':
      return {
        label: 'Response Delayed',
        text: 'text-purple-400',
        bg: 'bg-purple-500/10',
        border: 'border-purple-500/30'
      };
    case 'DATA_GAP_UNCERTAIN':
      return {
        label: 'Data Gap / Uncertain',
        text: 'text-slate-400',
        bg: 'bg-slate-500/10',
        border: 'border-slate-500/30'
      };
    case 'STABLE_PHYSIOLOGIC':
    default:
      return {
        label: 'Stable Physiologic',
        text: 'text-teal-400',
        bg: 'bg-teal-500/10',
        border: 'border-teal-500/30'
      };
  }
}

export function getDebtSeverityBadge(sev: DebtSeverity): { label: string; text: string; bg: string } {
  switch (sev) {
    case 'CRITICAL':
      return { label: 'CRITICAL DEBT', text: 'text-rose-300', bg: 'bg-rose-950/80' };
    case 'SEVERE':
      return { label: 'SEVERE LAG', text: 'text-orange-300', bg: 'bg-orange-950/80' };
    case 'MODERATE':
      return { label: 'MODERATE LAG', text: 'text-amber-300', bg: 'bg-amber-950/80' };
    case 'LOW':
      return { label: 'MINOR LAG', text: 'text-blue-300', bg: 'bg-blue-950/80' };
    case 'NONE':
    default:
      return { label: 'ON SCHEDULE', text: 'text-teal-300', bg: 'bg-teal-950/80' };
  }
}
