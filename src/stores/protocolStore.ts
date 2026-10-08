/**
 * NADIGUARD AI — Protocol Fidelity Store
 */

import { create } from 'zustand';
import { ProtocolTask } from '../types';
import { PROTOCOL_PPH_STAGE1 } from '../data/protocols';

export interface ProtocolStoreState {
  patientProtocols: Record<string, ProtocolTask[]>;

  // Actions
  toggleTask: (patientId: string, taskId: string, completedBy: string) => void;
  getTasksForPatient: (patientId: string) => ProtocolTask[];
  getProtocolFidelity: (patientId: string) => {
    completedCount: number;
    totalCount: number;
    fidelityPercentage: number;
    overdueCount: number;
  };
}

export const useProtocolStore = create<ProtocolStoreState>((set, get) => ({
  patientProtocols: {
    'NG-024': PROTOCOL_PPH_STAGE1
  },

  toggleTask: (patientId, taskId, completedBy) => {
    const timeNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    set((state) => {
      const currentList = state.patientProtocols[patientId] || PROTOCOL_PPH_STAGE1;
      const updated = currentList.map((task) => {
        if (task.id !== taskId) return task;
        const willComplete = !task.completed;
        return {
          ...task,
          completed: willComplete,
          completedAt: willComplete ? timeNow : undefined,
          completedBy: willComplete ? completedBy : undefined,
          overdue: willComplete ? false : task.overdue
        };
      });

      return {
        patientProtocols: {
          ...state.patientProtocols,
          [patientId]: updated
        }
      };
    });
  },

  getTasksForPatient: (patientId) => {
    return get().patientProtocols[patientId] || PROTOCOL_PPH_STAGE1;
  },

  getProtocolFidelity: (patientId) => {
    const tasks = get().getTasksForPatient(patientId);
    const completedCount = tasks.filter((t) => t.completed).length;
    const totalCount = tasks.length;
    const overdueCount = tasks.filter((t) => !t.completed && t.overdue).length;
    const fidelityPercentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 100;

    return {
      completedCount,
      totalCount,
      fidelityPercentage,
      overdueCount
    };
  }
}));
