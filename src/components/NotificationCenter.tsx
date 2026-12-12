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
      actionLabel: 'Inspect What Changed'
    },
    {
      id: 'notif-03',
      category: 'CONFIDENCE_CHANGED',
      title: 'Data Confidence Alert: Stale Observations',
      patientId: 'NG-038',
      time: '14:20',
      summary: 'Systolic blood pressure measurement is 48 minutes stale. Trajectory model entered UNCERTAIN state.',
      unread: true,
      actionRoute: '/patient/NG-038',
      actionLabel: 'Record BP'
    },
    {
      id: 'notif-04',
      category: 'PROTOCOL_PENDING',
      title: 'Protocol Task Pending: Uterotonic Check',
      patientId: 'NG-031',
      time: '13:50',
      summary: '2nd-line uterotonic check due in 5 minutes for Ananya Joshi (Bed 02).',
      unread: false,
      actionRoute: '/protocol',
      actionLabel: 'Check Protocol'
    },
    {
      id: 'notif-05',
      category: 'SYNC_COMPLETED',
      title: 'IndexedDB Offline Cache Synced',
      time: '13:10',
      summary: 'All 3 queued bedside vital observations reconciled with local SQLite / hospital interface.',
      unread: false,
      actionRoute: '/offline',
      actionLabel: 'View Queue'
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
        return <Activity className="w-4 h-4 text-amber-600" />;
      case 'CONFIDENCE_CHANGED':
        return <ShieldAlert className="w-4 h-4 text-purple-600" />;
      case 'REASSESSMENT_OVERDUE':
        return <Clock className="w-4 h-4 text-rose-600" />;
      case 'PROTOCOL_PENDING':
        return <ClipboardList className="w-4 h-4 text-sky-600" />;
      case 'SYNC_COMPLETED':
        return <CheckCircle2 className="w-4 h-4 text-teal-600" />;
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
      className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-start justify-end p-4 pt-16 sm:pr-8"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-2xl bg-white border border-slate-200 shadow-2xl p-4 space-y-3 text-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
          <div className="flex items-center gap-2">
            <Bell className="w-4 h-4 text-teal-700" />
            <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-900">
              SAFETY NOTIFICATIONS
            </h3>
            <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-teal-100 text-teal-900 font-bold border border-teal-200">
              {notifications.filter((n) => n.unread).length} NEW
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={markAllAsRead}
              className="text-[10px] font-mono text-slate-500 hover:text-teal-800 transition-colors"
            >
              Mark all read
            </button>
            <button
              onClick={onClose}
              className="p-1 rounded text-slate-400 hover:text-slate-600"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-1 overflow-x-auto pb-1 text-[10px] font-mono">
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
                  ? 'bg-teal-700 text-white font-bold'
                  : 'bg-slate-100 text-slate-600 hover:text-slate-900 border border-slate-200'
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Notification Stream */}
        <div className="max-h-80 overflow-y-auto space-y-2 text-xs pr-1">
          {filteredNotifications.length === 0 ? (
            <div className="text-center py-6 text-slate-400 font-mono text-xs">
              No notifications in this filter category
            </div>
          ) : (
            filteredNotifications.map((n) => (
              <div
                key={n.id}
                className={cn(
                  'p-3 rounded-xl border transition-all space-y-1.5',
                  n.unread
                    ? 'bg-slate-50 border-slate-200 shadow-2xs'
                    : 'bg-white border-slate-100 opacity-80'
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-1.5 font-mono text-[11px]">
                    {getCategoryIcon(n.category)}
                    <span className="font-bold text-slate-900">{n.title}</span>
                  </div>
                  <span className="text-[10px] font-mono text-slate-400">{n.time}</span>
                </div>

                <p className="text-[11px] text-slate-600 leading-snug">
                  {n.summary}
                </p>

                <div className="flex items-center justify-between pt-1 border-t border-slate-100 font-mono text-[10px]">
                  {n.patientId ? (
                    <span className="text-teal-800 font-bold">{n.patientId}</span>
                  ) : (
                    <span className="text-slate-400">System Log</span>
                  )}

                  {n.actionRoute && (
                    <button
                      onClick={() => handleAction(n)}
                      className="text-teal-800 hover:text-teal-950 flex items-center gap-0.5 font-bold hover:underline"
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
      </div>
    </div>
  );
};

export default NotificationCenter;
