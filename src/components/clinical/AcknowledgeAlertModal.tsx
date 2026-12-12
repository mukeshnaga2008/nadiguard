import React, { useState } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { useAlertStore } from '../../stores/alertStore';
import { useResponseStore } from '../../stores/responseStore';
import { useUIStore } from '../../stores/uiStore';
import { Alert, AlertTier } from '../../types';
import { AlertTriangle, ShieldCheck, UserCheck } from 'lucide-react';

export interface AcknowledgeAlertModalProps {
  isOpen: boolean;
  onClose: () => void;
  alert: Alert | null;
}

export const AcknowledgeAlertModal: React.FC<AcknowledgeAlertModalProps> = ({
  isOpen,
  onClose,
  alert
}) => {
  const { acknowledgeAlert, escalateAlert } = useAlertStore();
  const { recordEvent } = useResponseStore();
  const { clinicianName, activeRole } = useUIStore();

  const [plannedAction, setPlannedAction] = useState('BEDSIDE_REASSESSMENT');
  const [escalateToSenior, setEscalateToSenior] = useState(false);
  const [responseNotes, setResponseNotes] = useState('');

  if (!alert) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    acknowledgeAlert(alert.id, clinicianName);

    if (escalateToSenior) {
      escalateAlert(alert.id);
    }

    recordEvent({
      patientId: alert.patientId,
      alertId: alert.id,
      eventType: plannedAction as any,
      actor: clinicianName,
      actorRole: activeRole,
      minutesPostpartum: alert.minutesPostpartum,
      minutesElapsedFromTrigger: 3,
      clinicalNote: responseNotes || `Alert acknowledged by ${clinicianName}. Escalation protocol initiated.`
    });

    onClose();
  };

  const tierColors: Record<AlertTier, string> = {
    RED: 'border-rose-300 bg-rose-50 text-rose-900',
    AMBER: 'border-amber-300 bg-amber-50 text-amber-900',
    INFO: 'border-sky-300 bg-sky-50 text-sky-900'
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Acknowledge Clinical Alert & Mobilize Team"
      subtitle={`Alert ID: ${alert.id} · Patient: ${alert.patientId}`}
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        
        {/* Alert Summary Box */}
        <div className={`p-3.5 rounded-xl border ${tierColors[alert.tier]} shadow-2xs`}>
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5 text-rose-700" />
            <div>
              <div className="font-bold text-xs">{alert.title}</div>
              <p className="text-[11px] text-slate-700 mt-1 leading-relaxed">{alert.summary}</p>
              <div className="mt-2 text-[10px] font-mono text-slate-500">
                Rule: {alert.clinicalRule} · Response Window: {alert.responseDeadlineMinutes} min
              </div>
            </div>
          </div>
        </div>

        {/* Responding Clinician */}
        <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <UserCheck className="w-4 h-4 text-teal-700" />
            <div>
              <div className="text-[10px] text-slate-500 uppercase font-mono font-semibold">Responding Clinician</div>
              <div className="text-xs font-bold text-slate-900">{clinicianName}</div>
            </div>
          </div>
          <span className="text-[10px] bg-white border border-slate-200 text-teal-800 px-2 py-0.5 rounded font-mono font-bold shadow-2xs">
            {activeRole}
          </span>
        </div>

        {/* Planned Action Bundle Selection */}
        <div className="space-y-1">
          <label className="block text-xs font-semibold text-slate-700">Immediate Protocol Action</label>
          <select
            value={plannedAction}
            onChange={(e) => setPlannedAction(e.target.value)}
            className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-2 text-xs text-slate-900 focus:border-teal-600 focus:outline-none"
          >
            <option value="BEDSIDE_REASSESSMENT">Physical Bedside Reassessment & Fundal Massage</option>
            <option value="UTEROTONIC_ADMINISTERED">Administer 2nd-Line Uterotonics (Miso / Carboprost)</option>
            <option value="IV_ACCESS_ESTABLISHED">Establish Dual Large-Bore IV & Start Rapid Infusion</option>
            <option value="TRANEXAMIC_ACID_ORDERED">Administer Tranexamic Acid (TXA 1g IV)</option>
            <option value="SENIOR_OBSTETRICIAN_CALLED">Activate Rapid Response / Obstetric Lead Call</option>
          </select>
        </div>

        {/* Senior Escalation Checkbox */}
        <label className="flex items-center gap-2 text-xs text-slate-700 bg-slate-50 p-2.5 rounded-xl border border-slate-200 cursor-pointer">
          <input
            type="checkbox"
            checked={escalateToSenior}
            onChange={(e) => setEscalateToSenior(e.target.checked)}
            className="accent-teal-700 w-4 h-4 rounded"
          />
          <span className="font-medium">Simultaneously notify On-Call Consultant Obstetrician & Anesthesia</span>
        </label>

        {/* Notes */}
        <div className="space-y-1">
          <label className="block text-xs font-semibold text-slate-700">Response Action Notes</label>
          <input
            type="text"
            value={responseNotes}
            onChange={(e) => setResponseNotes(e.target.value)}
            placeholder="e.g. Bedside review commenced; second IV cannula placed in left antecubital..."
            className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-2 text-xs text-slate-900 focus:border-teal-600 focus:outline-none"
          />
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" size="sm" className="font-bold">
            <ShieldCheck className="w-3.5 h-3.5 mr-1.5" />
            <span>Confirm Acknowledgment & Start Clock</span>
          </Button>
        </div>

      </form>
    </Modal>
  );
};
