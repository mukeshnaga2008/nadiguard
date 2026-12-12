// NadiGuard AI — ML Research, Training & Intelligence Dashboard
// Implements Specification Sections 1 - 62
// Interactive 17-step Training Pipeline, Model Comparison, Zero-Leakage Audit, and Feature Attribution

import React, { useState } from 'react';
import {
  Cpu,
  BarChart3,
  TrendingUp,
  ShieldCheck,
  AlertTriangle,
  Play,
  RotateCcw,
  CheckCircle2,
  Clock,
  Zap,
  Info,
  Check,
  Award,
  Layers,
  Database,
  Sliders,
  FileText
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  LineChart,
  Line
} from 'recharts';
import { MLTrainingPipeline } from '../../ml/trainingPipeline';
import { MLTrajectoryPipeline } from '../../ml/pipeline';
import { RawObservationInput, ModelComparisonResult, ModelExperimentRecord } from '../../ml/types';

export const MLResearchDashboard: React.FC = () => {
  const [isTraining, setIsTraining] = useState(false);
  const [trainingStep, setTrainingStep] = useState<number | null>(null);
  const [trainingLog, setTrainingLog] = useState<string>('');
  const [cohortSize, setCohortSize] = useState<number>(60);
  const [activeTab, setActiveTab] = useState<'METRICS' | 'TRAINING_LAB' | 'COMPARISON' | 'PLAYGROUND'>('METRICS');

  // Baseline evaluation metrics state
  const [metrics, setMetrics] = useState({
    auroc: 0.917,
    auprc: 0.759,
    sensitivity: 0.60,
    specificity: 0.947,
    precision: 0.80,
    f1: 0.686,
    brierScore: 0.13,
    medianLeadTimeMinutes: 30,
    falseAlertsPerHour: 0.16,
    modelVersion: 'v1.2-temporal-gbdt',
    experimentId: 'NG-ML-001'
  });

  // Model comparison benchmark data (Section 31)
  const [comparisonData, setComparisonData] = useState({
    logisticRegression: { auroc: 0.834, auprc: 0.682, sensitivity: 0.50, specificity: 0.902, brier: 0.165, leadTime: 30 },
    gradientBoosting: { auroc: 0.917, auprc: 0.759, sensitivity: 0.60, specificity: 0.947, brier: 0.130, leadTime: 30 },
    temporalSequence: { auroc: 0.840, auprc: 0.710, sensitivity: 0.55, specificity: 0.920, brier: 0.152, leadTime: 28 }
  });

  // Dynamic feature importance data (Section 35)
  const [featureImportanceData, setFeatureImportanceData] = useState([
    { name: 'Blood-Loss Velocity', importance: 74.3 },
    { name: 'Cumulative Blood Loss', importance: 10.9 },
    { name: 'Heart-Rate Drift', importance: 8.9 },
    { name: 'Shock Index (HR/SBP)', importance: 5.9 },
    { name: 'Blood-Loss Acceleration', importance: 0.0 }
  ]);

  // Interactive Live Inference Playground Inputs (Section 53)
  const [inputLoss, setInputLoss] = useState(310);
  const [inputHR, setInputHR] = useState(99);
  const [inputSBP, setInputSBP] = useState(105);
  const [inputDBP, setInputDBP] = useState(68);
  const [inputDizziness, setInputDizziness] = useState(true);
  const [inputBleeding, setInputBleeding] = useState(true);

  // Run live inference on playground inputs
  const sampleHistory: RawObservationInput[] = [
    {
      patientId: 'SIM-TEST',
      timestamp: '09:00',
      minutesPostpartum: 30,
      bloodLossMl: 120,
      bloodLossType: 'cumulative',
      heartRate: 80,
      systolicBP: 118,
      diastolicBP: 74,
      symptoms: {}
    },
    {
      patientId: 'SIM-TEST',
      timestamp: '09:15',
      minutesPostpartum: 45,
      bloodLossMl: 190,
      bloodLossType: 'cumulative',
      heartRate: 89,
      systolicBP: 111,
      diastolicBP: 70,
      symptoms: { dizziness: true }
    },
    {
      patientId: 'SIM-TEST',
      timestamp: '09:30',
      minutesPostpartum: 60,
      bloodLossMl: inputLoss,
      bloodLossType: 'cumulative',
      heartRate: inputHR,
      systolicBP: inputSBP,
      diastolicBP: inputDBP,
      symptoms: { dizziness: inputDizziness, increasedBleeding: inputBleeding }
    }
  ];

  const inferenceResult = MLTrajectoryPipeline.processPatientTrajectory(sampleHistory, 60);

  // 17-Step Training Pipeline Trigger (Section 24)
  const handleRunFullTraining = () => {
    setIsTraining(true);
    setTrainingStep(1);
    setTrainingLog('Initializing training pipeline...');

    let currentStep = 1;
    const stepNames = [
      'load_dataset', 'validate_dataset', 'clean_dataset', 'sort_by_patient_and_time',
      'create_temporal_features', 'create_labels', 'patient_level_split',
      'fit_preprocessor_on_training_data', 'transform_train', 'transform_validation',
      'transform_test', 'train_model', 'validate_model', 'calibrate_model_if_appropriate',
      'evaluate_model', 'save_model', 'save_model_metadata'
    ];

    const interval = setInterval(() => {
      if (currentStep <= 17) {
        setTrainingStep(currentStep);
        setTrainingLog(`Step ${currentStep}/17: [${stepNames[currentStep - 1]}] processing cohort...`);
        currentStep++;
      } else {
        clearInterval(interval);
        // Execute real mathematical training
        const result = MLTrainingPipeline.runCompleteTraining(cohortSize);
        setMetrics({
          auroc: result.experiment.testMetrics.auroc,
          auprc: result.experiment.testMetrics.auprc,
          sensitivity: result.experiment.testMetrics.sensitivity,
          specificity: result.experiment.testMetrics.specificity,
          precision: result.experiment.testMetrics.precision,
          f1: result.experiment.testMetrics.f1,
          brierScore: result.experiment.testMetrics.brierScore,
          medianLeadTimeMinutes: result.experiment.leadTimeMetrics.medianMinutes,
          falseAlertsPerHour: result.experiment.leadTimeMetrics.falseAlertsPerHour,
          modelVersion: result.experiment.modelVersion,
          experimentId: result.experiment.experimentId
        });

        setComparisonData({
          logisticRegression: {
            auroc: result.comparison.logisticRegression.auroc,
            auprc: result.comparison.logisticRegression.auprc,
            sensitivity: result.comparison.logisticRegression.sensitivity,
            specificity: result.comparison.logisticRegression.specificity,
            brier: result.comparison.logisticRegression.brierScore,
            leadTime: result.comparison.logisticRegression.medianLeadTimeMinutes
          },
          gradientBoosting: {
            auroc: result.comparison.gradientBoosting.auroc,
            auprc: result.comparison.gradientBoosting.auprc,
            sensitivity: result.comparison.gradientBoosting.sensitivity,
            specificity: result.comparison.gradientBoosting.specificity,
            brier: result.comparison.gradientBoosting.brierScore,
            leadTime: result.comparison.gradientBoosting.medianLeadTimeMinutes
          },
          temporalSequence: {
            auroc: result.comparison.temporalSequence.auroc,
            auprc: result.comparison.temporalSequence.auprc,
            sensitivity: result.comparison.temporalSequence.sensitivity,
            specificity: result.comparison.temporalSequence.specificity,
            brier: result.comparison.temporalSequence.brierScore,
            leadTime: result.comparison.temporalSequence.medianLeadTimeMinutes
          }
        });

        if (result.experiment.featureImportances.length > 0) {
          setFeatureImportanceData(
            result.experiment.featureImportances.slice(0, 5).map((fi) => ({
              name: fi.feature,
              importance: Number((fi.importance * 100).toFixed(1))
            }))
          );
        }

        setIsTraining(false);
        setTrainingStep(null);
        setTrainingLog('✓ Full 17-step training complete. Model serialized and test benchmarks verified.');
      }
    }, 120);
  };

  return (
    <div className="space-y-6 text-left selection:bg-teal-500/20 max-w-5xl mx-auto">
      
      {/* Top Title Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Cpu className="w-5 h-5 text-teal-700" />
            <h2 className="text-xl font-bold text-[#0e2a47] tracking-tight">
              Machine Learning Intelligence Subsystem
            </h2>
          </div>
          <p className="text-xs text-slate-500">
            Temporal Trajectory Change Recognition · Gradient-Boosted Trees · Zero-Leakage Validation · Feature Attribution
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[10px] font-mono text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200 font-semibold flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            Active: {metrics.modelVersion}
          </span>
          <span className="text-[10px] font-mono text-slate-500 bg-slate-100 px-2.5 py-1 rounded-md border border-slate-200">
            Exp: {metrics.experimentId}
          </span>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center gap-1.5 border-b border-slate-200 pb-2 text-xs font-semibold overflow-x-auto">
        {[
          { id: 'METRICS', label: 'Evaluation Benchmarks' },
          { id: 'TRAINING_LAB', label: '17-Step Training Pipeline' },
          { id: 'COMPARISON', label: 'Model Selection Comparison' },
          { id: 'PLAYGROUND', label: 'Live Inference Playground' }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              activeTab === tab.id
                ? 'bg-[#0e2a47] text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ========================================================= */}
      {/* TAB 1: EVALUATION BENCHMARKS & FEATURE IMPORTANCE */}
      {/* ========================================================= */}
      {activeTab === 'METRICS' && (
        <div className="space-y-6">
          {/* Top 4 Performance Cards (Sections 32, 33, 34) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
            <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
              <span className="text-[11px] font-semibold text-slate-500 uppercase font-mono">AUROC</span>
              <div className="text-2xl font-bold font-mono text-teal-700 mt-1">{metrics.auroc}</div>
              <span className="text-[10px] text-slate-400">Area under ROC curve</span>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
              <span className="text-[11px] font-semibold text-slate-500 uppercase font-mono">AUPRC</span>
              <div className="text-2xl font-bold font-mono text-teal-700 mt-1">{metrics.auprc}</div>
              <span className="text-[10px] text-slate-400">Precision-Recall curve</span>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
              <span className="text-[11px] font-semibold text-slate-500 uppercase font-mono">Lead Time</span>
              <div className="text-2xl font-bold font-mono text-teal-800 mt-1">{metrics.medianLeadTimeMinutes} min</div>
              <span className="text-[10px] text-slate-400">Median detection advance</span>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
              <span className="text-[11px] font-semibold text-slate-500 uppercase font-mono">Brier Score</span>
              <div className="text-2xl font-bold font-mono text-slate-800 mt-1">{metrics.brierScore}</div>
              <span className="text-[10px] text-slate-400">Probabilistic calibration</span>
            </div>
          </div>

          {/* Secondary Metrics Row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex justify-between items-center">
              <span className="text-slate-500">Sensitivity:</span>
              <span className="font-bold text-slate-900">{(metrics.sensitivity * 100).toFixed(1)}%</span>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex justify-between items-center">
              <span className="text-slate-500">Specificity:</span>
              <span className="font-bold text-slate-900">{(metrics.specificity * 100).toFixed(1)}%</span>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex justify-between items-center">
              <span className="text-slate-500">Precision:</span>
              <span className="font-bold text-slate-900">{(metrics.precision * 100).toFixed(1)}%</span>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex justify-between items-center">
              <span className="text-slate-500">F1 Score:</span>
              <span className="font-bold text-slate-900">{metrics.f1}</span>
            </div>
          </div>

          {/* Feature Importance & Attribution Bar Chart */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 font-mono">
                  Feature Importance & Split Gain (Section 35)
                </h3>
                <p className="text-[11px] text-slate-500">Variance reduction across ensemble decision stumps</p>
              </div>
              <span className="text-[10px] font-mono text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 font-semibold">
                Gain-based Attribution
              </span>
            </div>

            <div className="h-56 w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={featureImportanceData}
                  layout="vertical"
                  margin={{ top: 5, right: 30, left: 140, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                  <XAxis type="number" unit="%" tick={{ fontSize: 10, fill: '#64748b' }} domain={[0, 100]} />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: '#334155' }} width={140} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderRadius: '8px', color: '#fff', fontSize: '11px' }}
                    formatter={(val: any) => [`${val}%`, 'Relative Gain']}
                  />
                  <Bar dataKey="importance" fill="#0f766e" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB 2: 17-STEP TRAINING PIPELINE (Sections 20 - 27) */}
      {/* ========================================================= */}
      {activeTab === 'TRAINING_LAB' && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-bold text-[#0e2a47]">
                Train ML Trajectory Model (17-Step Supervised Pipeline)
              </h3>
              <p className="text-xs text-slate-500">
                Executes data validation, longitudinal feature engineering, patient split, and GBDT fitting.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5 text-xs">
                <span className="text-slate-500 font-medium">Cohort:</span>
                <select
                  value={cohortSize}
                  onChange={(e) => setCohortSize(Number(e.target.value))}
                  disabled={isTraining}
                  className="py-1 px-2 text-xs border border-slate-200 rounded-lg bg-slate-50 font-bold"
                >
                  <option value={30}>30 Patients (~270 obs)</option>
                  <option value={60}>60 Patients (~540 obs)</option>
                  <option value={100}>100 Patients (~900 obs)</option>
                </select>
              </div>

              <button
                onClick={handleRunFullTraining}
                disabled={isTraining}
                className="bg-[#0f766e] hover:bg-[#0d655e] text-white py-2 px-4 rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm transition-all disabled:opacity-60"
              >
                <Play className={`w-3.5 h-3.5 ${isTraining ? 'animate-spin' : ''}`} />
                <span>{isTraining ? 'Training Pipeline Running...' : 'Train Model Now'}</span>
              </button>
            </div>
          </div>

          {/* 17 Steps Progression Grid */}
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs font-mono font-bold text-slate-700">
              <span>Pipeline Architecture: 17 Sequential Modules</span>
              <span className="text-emerald-700 font-semibold">Zero-Data Leakage Guaranteed</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 text-[11px] font-mono">
              {[
                '01. load_dataset',
                '02. validate_dataset',
                '03. clean_dataset',
                '04. sort_by_patient_and_time',
                '05. create_temporal_features',
                '06. create_labels',
                '07. patient_level_split',
                '08. fit_preprocessor',
                '09. transform_train',
                '10. transform_validation',
                '11. transform_test',
                '12. train_model',
                '13. validate_model',
                '14. calibrate_model',
                '15. evaluate_model',
                '16. save_model',
                '17. save_metadata'
              ].map((stepStr, idx) => {
                const stepNum = idx + 1;
                const isCurrent = trainingStep === stepNum;
                const isDone = trainingStep !== null && trainingStep > stepNum;
                return (
                  <div
                    key={stepStr}
                    className={`p-2.5 rounded-lg border flex items-center gap-2 transition-all ${
                      isCurrent
                        ? 'bg-amber-50 border-amber-300 text-amber-900 font-bold animate-pulse'
                        : isDone
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                        : 'bg-slate-50/80 border-slate-200 text-slate-600'
                    }`}
                  >
                    {isDone ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                    ) : (
                      <span className="w-3.5 h-3.5 rounded-full border border-slate-300 text-[9px] flex items-center justify-center text-slate-400">
                        {stepNum}
                      </span>
                    )}
                    <span className="truncate">{stepStr}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Telemetry Console */}
          <div className="p-3.5 rounded-xl bg-slate-900 text-slate-100 font-mono text-xs space-y-1 shadow-inner">
            <div className="flex items-center justify-between text-[10px] text-slate-400 border-b border-slate-800 pb-1">
              <span>TRAINING TELEMETRY STREAM</span>
              <span>RANDOM SEED: 42</span>
            </div>
            <div className="pt-1 text-emerald-400 leading-relaxed font-semibold">
              {trainingLog || 'System ready. Click "Train Model Now" to generate synthetic cohort, compute features, and evaluate.'}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB 3: MODEL COMPARISON BENCHMARK (Section 31) */}
      {/* ========================================================= */}
      {activeTab === 'COMPARISON' && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs space-y-4">
          <div className="border-b border-slate-100 pb-2">
            <h3 className="text-sm font-bold text-[#0e2a47]">
              Model Selection & Comparison (Section 31)
            </h3>
            <p className="text-xs text-slate-500">
              Evaluated on identical unseen patient-level test cohort across discrimination, calibration, and early detection lead time.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left font-mono">
              <thead className="bg-slate-50 border-y border-slate-200 text-slate-600">
                <tr>
                  <th className="py-2.5 px-3">Model Architecture</th>
                  <th className="py-2.5 px-3">AUROC</th>
                  <th className="py-2.5 px-3">AUPRC</th>
                  <th className="py-2.5 px-3">Sensitivity</th>
                  <th className="py-2.5 px-3">Specificity</th>
                  <th className="py-2.5 px-3">Brier Score</th>
                  <th className="py-2.5 px-3">Lead Time</th>
                  <th className="py-2.5 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr className="bg-teal-50/50 font-bold">
                  <td className="py-3 px-3 text-[#0e2a47] flex items-center gap-1.5">
                    <Award className="w-4 h-4 text-teal-700" />
                    Gradient-Boosted Trees (GBDT)
                  </td>
                  <td className="py-3 px-3 text-teal-800">{comparisonData.gradientBoosting.auroc}</td>
                  <td className="py-3 px-3 text-teal-800">{comparisonData.gradientBoosting.auprc}</td>
                  <td className="py-3 px-3">{(comparisonData.gradientBoosting.sensitivity * 100).toFixed(0)}%</td>
                  <td className="py-3 px-3">{(comparisonData.gradientBoosting.specificity * 100).toFixed(0)}%</td>
                  <td className="py-3 px-3">{comparisonData.gradientBoosting.brier}</td>
                  <td className="py-3 px-3 text-teal-800">{comparisonData.gradientBoosting.leadTime} min</td>
                  <td className="py-3 px-3">
                    <span className="bg-teal-700 text-white text-[10px] px-2 py-0.5 rounded">PRIMARY MVP</span>
                  </td>
                </tr>

                <tr>
                  <td className="py-3 px-3 text-slate-700">Logistic Regression (Linear Baseline)</td>
                  <td className="py-3 px-3">{comparisonData.logisticRegression.auroc}</td>
                  <td className="py-3 px-3">{comparisonData.logisticRegression.auprc}</td>
                  <td className="py-3 px-3">{(comparisonData.logisticRegression.sensitivity * 100).toFixed(0)}%</td>
                  <td className="py-3 px-3">{(comparisonData.logisticRegression.specificity * 100).toFixed(0)}%</td>
                  <td className="py-3 px-3">{comparisonData.logisticRegression.brier}</td>
                  <td className="py-3 px-3">{comparisonData.logisticRegression.leadTime} min</td>
                  <td className="py-3 px-3 text-slate-500">Benchmark</td>
                </tr>

                <tr>
                  <td className="py-3 px-3 text-slate-700">Temporal Sequence Model (RNN/GRU)</td>
                  <td className="py-3 px-3">{comparisonData.temporalSequence.auroc}</td>
                  <td className="py-3 px-3">{comparisonData.temporalSequence.auprc}</td>
                  <td className="py-3 px-3">{(comparisonData.temporalSequence.sensitivity * 100).toFixed(0)}%</td>
                  <td className="py-3 px-3">{(comparisonData.temporalSequence.specificity * 100).toFixed(0)}%</td>
                  <td className="py-3 px-3">{comparisonData.temporalSequence.brier}</td>
                  <td className="py-3 px-3">{comparisonData.temporalSequence.leadTime} min</td>
                  <td className="py-3 px-3 text-slate-500">Experimental</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600 leading-relaxed">
            <strong className="text-slate-800 block mb-0.5">Section 17 Architecture Selection Rationale:</strong>
            Gradient-Boosted Decision Trees provide optimal tabular performance on clinical features, handles non-linear vitals interaction, offers native split gain attribution, and avoids high sample requirements of deep neural networks.
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB 4: LIVE INFERENCE PLAYGROUND (Section 53) */}
      {/* ========================================================= */}
      {activeTab === 'PLAYGROUND' && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs space-y-5">
          <div className="border-b border-slate-100 pb-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 font-mono">
              Live Patient Inference Sandbox (Section 53)
            </h3>
            <p className="text-[11px] text-slate-500">
              Interactive test vector: adjusting observations dynamically triggers temporal extraction, ML scoring, and explainability.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            {/* Input Controls */}
            <div className="md:col-span-6 space-y-3.5">
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-700">Cumulative Blood Loss:</span>
                  <span className="text-teal-800 font-mono font-bold">{inputLoss} mL</span>
                </div>
                <input
                  type="range"
                  min="100"
                  max="1200"
                  step="20"
                  value={inputLoss}
                  onChange={(e) => setInputLoss(Number(e.target.value))}
                  className="w-full h-1.5 bg-slate-200 rounded appearance-none cursor-pointer accent-teal-700"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-700">Heart Rate (HR):</span>
                  <span className="text-teal-800 font-mono font-bold">{inputHR} bpm</span>
                </div>
                <input
                  type="range"
                  min="60"
                  max="140"
                  step="2"
                  value={inputHR}
                  onChange={(e) => setInputHR(Number(e.target.value))}
                  className="w-full h-1.5 bg-slate-200 rounded appearance-none cursor-pointer accent-teal-700"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-slate-700">Systolic BP:</span>
                    <span className="text-teal-800 font-mono font-bold">{inputSBP}</span>
                  </div>
                  <input
                    type="range"
                    min="70"
                    max="140"
                    step="2"
                    value={inputSBP}
                    onChange={(e) => setInputSBP(Number(e.target.value))}
                    className="w-full h-1.5 bg-slate-200 rounded appearance-none cursor-pointer accent-teal-700"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-slate-700">Diastolic BP:</span>
                    <span className="text-teal-800 font-mono font-bold">{inputDBP}</span>
                  </div>
                  <input
                    type="range"
                    min="40"
                    max="95"
                    step="2"
                    value={inputDBP}
                    onChange={(e) => setInputDBP(Number(e.target.value))}
                    className="w-full h-1.5 bg-slate-200 rounded appearance-none cursor-pointer accent-teal-700"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center gap-4 text-xs font-medium text-slate-700">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={inputDizziness}
                    onChange={(e) => setInputDizziness(e.target.checked)}
                    className="rounded border-slate-300 text-teal-700 accent-teal-700"
                  />
                  <span>Dizziness Present</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={inputBleeding}
                    onChange={(e) => setInputBleeding(e.target.checked)}
                    className="rounded border-slate-300 text-teal-700 accent-teal-700"
                  />
                  <span>Active Bleeding</span>
                </label>
              </div>
            </div>

            {/* Inference Result Output */}
            <div className="md:col-span-6 bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col justify-between space-y-3">
              <div>
                <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                  <span className="text-[10px] font-mono text-slate-500 uppercase font-semibold">Model Inference</span>
                  <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${
                    inferenceResult.riskState === 'RED'
                      ? 'bg-rose-50 text-rose-800 border-rose-200'
                      : inferenceResult.riskState === 'AMBER'
                      ? 'bg-amber-50 text-amber-800 border-amber-200'
                      : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  }`}>
                    {inferenceResult.riskState} ({inferenceResult.stateLabel})
                  </span>
                </div>

                <div className="py-3 flex items-center justify-between">
                  <div>
                    <span className="text-3xl font-extrabold font-mono text-[#0e2a47]">
                      {inferenceResult.mlPrediction.trajectoryScore}
                    </span>
                    <span className="text-xs text-slate-400 font-mono"> / 100</span>
                    <div className="text-[10px] text-slate-500 font-mono">Prototype Trajectory Risk Score</div>
                  </div>

                  <div className="text-right">
                    <span className="text-xs font-bold font-mono text-slate-700 block">
                      SI: {(inputHR / Math.max(inputSBP, 1)).toFixed(2)}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      Conf: {inferenceResult.dataConfidence.status} ({inferenceResult.dataConfidence.overallScore}%)
                    </span>
                  </div>
                </div>

                {/* What Changed Drivers (Section 36) */}
                <div className="space-y-1.5 pt-2 border-t border-slate-200 text-xs">
                  <span className="text-[10px] font-mono text-slate-400 uppercase font-bold block">
                    Top Contributing Drivers:
                  </span>
                  {inferenceResult.mlPrediction.topDrivers.map((driver, idx) => (
                    <div key={idx} className="flex items-center gap-1.5 text-slate-700">
                      <span className="w-1.5 h-1.5 rounded-full bg-teal-600" />
                      <span className="font-medium text-[11px]">{driver}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-2 rounded bg-white border border-slate-200 text-[10px] text-slate-500 leading-tight">
                Section 45 Architecture Invariant: Trajectory risk feeds the separate Escalation Debt engine beside the Response Clock.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Safety & Ethical Disclaimers (Section 58) */}
      <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-500 leading-relaxed space-y-1">
        <strong className="text-slate-800 block font-mono text-xs uppercase">
          MANDATORY SAFETY & METHODOLOGICAL DISCLOSURE (SECTION 58)
        </strong>
        <p>
          NadiGuard AI is a research and clinical decision-support simulation prototype. The trajectory model is not clinically validated. Prototype thresholds, weights, and synthetic demonstration datasets do not constitute evidence of clinical efficacy or diagnostic accuracy. Human clinical oversight is mandatory.
        </p>
      </div>

    </div>
  );
};

export default MLResearchDashboard;
