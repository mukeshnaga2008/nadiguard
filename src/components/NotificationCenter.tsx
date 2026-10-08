import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  X,
  TrendingUp,
  ShieldAlert,
  Clock,
  ClipboardList,
  CheckCircle2,
  ArrowRight,
  RefreshCw,
  Activity
} from 'lucide-react';
import { cn } from '../lib/utils';
import { usePatientStore } from '../stores/patientStore';

export interface NotificationItem {
  id: string;
  category: 'TRAJECTORY_CHANGE' | 'CONFIDENCE_CHANGED' | 'REASSESSMENT_OVERDUE' | 'PROTOCOL_PENDING' | 'SYNC_COMPLETED';
  title: string;
  patientId?: string;
  time: string;
  summary: string;
  unread: boolean;
  actionRoute?: string;
  actionLabel?: string;
}

export interface NotificationCenterProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NotificationCenter: React.FC<NotificationCenterProps> = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const { setSelectedPatientId } = usePatientStore();
  const [activeFilter, setActiveFilter] = useState<'ALL' | 'TRAJECTORY' | 'CONFIDENCE' | 'OVERDUE' | 'PROTOCOL' | 'SYNC'>('ALL');

  // Static deduplicated notification items covering the 5 required categories from Section 68
  const [notifications, setNotifications] = useState<NotificationItem[]>([
    {
      id: 'notif-01',
      category: 'REASSESSMENT_OVERDUE',
      title: 'Reassessment Overdue (Debt Compounding)',
      patientId: 'NG-024',
      time: '15:00',
      summary: 'Postpartum reassessment overdue by 16 minutes. Escalation Debt increased to 84 (Critical).',
      unread: true,
      actionRoute: '/patient/NG-024',
      actionLabel: 'Bedside Reassess'
    },
    {
      id: 'notif-02',
      category: 'TRAJECTORY_CHANGE',
      title: 'New Trajectory Change Detected',
      patientId: 'NG-024',
      time: '14:45',
      summary: 'Shock Index crossed 0.94 threshold with blood loss accelerating (+120 mL/15m). State: AMBER.',
      unread: true,
      actionRoute: '/patient/NG-024',
      actionLabel: 'View Trajectory'
    },
    {
      id: 'notif-03',
      category: 'CONFIDENCE_CHANGED',
      title: 'Data Confidence Changed to UNCERTAIN',
      patientId: 'NG-038',
      time: '14:40',
      summary: 'Vitals gap exceeded 45 minutes with visual loss estimate. Safe fallback: State is UNCERTAIN (No false reassurance).',
      unread: true,
      actionRoute: '/patient/NG-038',
      actionLabel: 'Resolve Gap'
    },
    {
      id: 'notif-04',
      category: 'PROTOCOL_PENDING',
      title: 'Protocol Task Pending: Second-Line Uterotonic',
      patientId: 'NG-024',
      time: '14:50',
      summary: 'WHO PPH Stage 1 Bundle task awaiting midwife sign-off: Oxytocin infusion & fundal massage.',
      unread: false,
      actionRoute: '/protocol',
      actionLabel: 'Open Checklist'
    },
    {
      id: 'notif-05',
      category: 'SYNC_COMPLETED',
      title: 'Sync Completed: Local Store Reconciled',
      time: '14:55',
      summary: '3 offline events committed to local IndexedDB and reconciled with central safety log.',
      unread: false,
      actionRoute: '/offline',
      actionLabel: 'Inspect Outbox'
    }
  ]);

  if (!isOpen) return null;

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  const filteredNotifications = notifications.filter((n) => {
    if (activeFilter === 'ALL') return true;
    if (activeFilter === 'TRAJECTORY') return n.category === 'TRAJECTORY_CHANGE';
    if (activeFilter === 'CONFIDENCE') return n.category === 'CONFIDENCE_CHANGED';
    if (activeFilter === 'OVERDUE') return n.category === 'REASSESSMENT_OVERDUE';
    if (activeFilter === 'PROTOCOL') return n.category === 'PROTOCOL_PENDING';
    if (activeFilter === 'SYNC') return n.category === 'SYNC_COMPLETED';
    return true;
  });

  const getCategoryIcon = (cat: NotificationItem['category']) => {
    switch (cat) {
      case 'TRAJECTORY_CHANGE':
        return <Activity className="w-4 h-4 text-amber-400" />;
      case 'CONFIDENCE_CHANGED':
        return <ShieldAlert className="w-4 h-4 text-purple-400" />;
      case 'REASSESSMENT_OVERDUE':
        return <Clock className="w-4 h-4 text-rose-400" />;
      case 'PROTOCOL_PENDING':
        return <ClipboardList className="w-4 h-4 text-sky-400" />;
      case 'SYNC_COMPLETED':
        return <CheckCircle2 className="w-4 h-4 text-teal-400" />;
    }
  };

  const handleAction = (item: NotificationItem) => {
    if (item.patientId) {
      setSelectedPatientId(item.patientId);
    }
    if (item.actionRoute) {
      navigate(item.actionRoute);
    }
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Notification Center"
      className="absolute right-0 mt-2 w-96 rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl p-4 z-50 animate-in fade-in space-y-3 text-slate-100"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
        <div className="flex items-center gap-2">
          <Bell className="w-4 h-4 text-teal-400" />
          <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-100">
            SAFETY NOTIFICATIONS
          </h3>
          <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-teal-500/20 text-teal-300 border border-teal-500/40">
            {notifications.filter((n) => n.unread).length} NEW
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={markAllAsRead}
            className="text-[10px] font-mono text-slate-400 hover:text-teal-300 transition-colors"
          >
            Mark all read
          </button>
          <button
            onClick={onClose}
            className="p-1 rounded text-slate-400 hover:text-slate-200"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Filter Tabs matching the 5 Section 68 Categories */}
      <div className="flex items-center gap-1 overflow-x-auto pb-1 text-[10px] font-mono scrollbar-none">
        {[
          { id: 'ALL', label: 'All' },
          { id: 'OVERDUE', label: 'Overdue' },
          { id: 'TRAJECTORY', label: 'Trajectory' },
          { id: 'CONFIDENCE', label: 'Confidence' },
          { id: 'PROTOCOL', label: 'Protocol' },
          { id: 'SYNC', label: 'Sync' }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveFilter(tab.id as any)}
            className={cn(
              'px-2 py-0.5 rounded transition-colors whitespace-nowrap',
              activeFilter === tab.id
                ? 'bg-teal-600 text-white font-bold'
                : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Notification Stream (Deduplicated, zero spam) */}
      <div className="max-h-80 overflow-y-auto space-y-2 text-xs pr-1">
        {filteredNotifications.length === 0 ? (
          <div className="text-center py-6 text-slate-500 font-mono text-xs">
            No notifications in this filter category
          </div>
        ) : (
          filteredNotifications.map((n) => (
            <div
              key={n.id}
              className={cn(
                'p-3 rounded-xl border transition-all space-y-1.5',
                n.unread
                  ? 'bg-slate-950/90 border-slate-700 shadow-sm'
                  : 'bg-slate-950/40 border-slate-800/80 opacity-80'
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-1.5 font-mono text-[11px]">
                  {getCategoryIcon(n.category)}
                  <span className="font-bold text-slate-200">{n.title}</span>
                </div>
                <span className="text-[10px] font-mono text-slate-500">{n.time}</span>
              </div>

              <p className="text-[11px] text-slate-400 leading-snug">
                {n.summary}
              </p>

              <div className="flex items-center justify-between pt-1 border-t border-slate-800/60 font-mono text-[10px]">
                {n.patientId ? (
                  <span className="text-teal-400 font-bold">{n.patientId}</span>
                ) : (
                  <span className="text-slate-500">System Log</span>
                )}

                {n.actionRoute && (
                  <button
                    onClick={() => handleAction(n)}
                    className="text-teal-300 hover:text-teal-200 flex items-center gap-0.5 font-bold hover:underline"
                  >
                    <span>{n.actionLabel || 'View'}</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Footer Notice */}
      <div className="pt-2 border-t border-slate-800 text-[10px] font-mono text-slate-500 text-center">
        Deduplicated stream · Prevents alert fatigue
      </div>
    </div>
  );
};
