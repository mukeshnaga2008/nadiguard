/**
 * NADIGUARD AI — Simulation Lab Store
 */

import { create } from 'zustand';
import { SIMULATION_SCENARIOS } from '../data/scenarios';
import { SimulationScenario } from '../types';

export interface SimulationStoreState {
  scenarios: SimulationScenario[];
  activeScenarioId: string;
  isPlaying: boolean;
  speedMultiplier: number; // 1x, 2x, 5x
  currentStepIndex: number;
  counterfactualMode: boolean; // What-if comparison mode

  // Actions
  setActiveScenarioId: (id: string) => void;
  togglePlay: () => void;
  setSpeedMultiplier: (speed: number) => void;
  stepForward: () => void;
  stepBackward: () => void;
  jumpToStep: (stepIndex: number) => void;
  toggleCounterfactual: () => void;
  resetSimulation: () => void;
  
  // Selectors
  getActiveScenario: () => SimulationScenario;
}

export const useSimulationStore = create<SimulationStoreState>((set, get) => ({
  scenarios: SIMULATION_SCENARIOS,
  activeScenarioId: 'scn-01',
  isPlaying: false,
  speedMultiplier: 1,
  currentStepIndex: 2, // Start at step 2 (30 min / initial divergence)
  counterfactualMode: false,

  setActiveScenarioId: (id: string) => set({
    activeScenarioId: id,
    currentStepIndex: 0,
    isPlaying: false
  }),

  togglePlay: () => set((state) => ({ isPlaying: !state.isPlaying })),

  setSpeedMultiplier: (speed: number) => set({ speedMultiplier: speed }),

  stepForward: () => {
    const { currentStepIndex, getActiveScenario } = get();
    const scenario = getActiveScenario();
    if (currentStepIndex < scenario.steps.length - 1) {
      set({ currentStepIndex: currentStepIndex + 1 });
    } else {
      set({ isPlaying: false });
    }
  },

  stepBackward: () => {
    const { currentStepIndex } = get();
    if (currentStepIndex > 0) {
      set({ currentStepIndex: currentStepIndex - 1 });
    }
  },

  jumpToStep: (stepIndex: number) => {
    const scenario = get().getActiveScenario();
    const clamped = Math.max(0, Math.min(scenario.steps.length - 1, stepIndex));
    set({ currentStepIndex: clamped });
  },

  toggleCounterfactual: () => set((state) => ({ counterfactualMode: !state.counterfactualMode })),

  resetSimulation: () => set({
    currentStepIndex: 0,
    isPlaying: false
  }),

  getActiveScenario: () => {
    const { scenarios, activeScenarioId } = get();
    return scenarios.find((s) => s.id === activeScenarioId) || scenarios[0];
  }
}));
