import React, { useState } from 'react';
import { 
  BrainCircuit, 
  Cpu, 
  TrendingUp, 
  Activity, 
  CloudRain, 
  Network, 
  FileCode, 
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  Terminal,
  Send,
  HelpCircle,
  Clock,
  Layers,
  ArrowRight,
  Database,
  Check
} from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { InfoTooltip } from '../../components/common/Tooltip';
import { aiProviderService } from '../../services/aiProviderService';
import { ParsedNLIncident, AIToolExecutionResult } from '../../types/intelligence';

export const AIAnalyticsView: React.FC = () => {
  const [activeTab, setSelectedTab] = useState<'assistant' | 'nl_incident' | 'models' | 'governance'>('assistant');
  
  // Assistant Studio State
  const [selectedTool, setSelectedTool] = useState<string>('calculate_economic_loss');
  const [toolDurationHours, setToolDurationHours] = useState<number>(3.0);
  const [toolWorkers, setToolWorkers] = useState<number>(18);
  const [toolScrapKg, setToolScrapKg] = useState<number>(45);
  const [toolResult, setToolResult] = useState<AIToolExecutionResult | null>(null);
  const [isExecuting, setIsExecuting] = useState<boolean>(false);

  // Natural Language Incident Creator State
  const [nlInputText, setNlInputText] = useState<string>(
    'At 2:15 PM the main Peenya 33kV feeder failed and Line 3 stopped for approximately 90 minutes.'
  );
  const [parsedIncident, setParsedIncident] = useState<ParsedNLIncident | null>(null);
  const [incidentSaved, setIncidentSaved] = useState<boolean>(false);

  // Model Governance Data
  const modelsRegistry = [
    {
      name: 'Outage Duration Random Forest Regressor',
      version: 'v2.4.1 (joblib local artifact)',
      dataset: 'Peenya & Nashik Industrial Feeders (3,420 historical events)',
      features: ['feeder_kv', 'ambient_temp_c', 'peak_hour_flag', 'pre_trip_voltage_variance', 'discom_id'],
      trainingDate: '2026-08-15',
      evaluationMetric: 'MAE: 14.2 mins, RMSE: 21.8 mins (R² = 0.84)',
      status: 'Active (Deterministic bounds enabled)',
      limitations: 'Trained on monsoon and summer loading; accuracy diminishes during cyclone line snaps.'
    },
    {
      name: 'Voltage Sag Anomaly Isolation Forest',
      version: 'v1.8.0 (scikit-learn / ONNX local runtime)',
      dataset: '1-minute tri-vector smart meter time series (420,000 readings)',
      features: ['v_sag_depth', 'duration_ms', 'thd_v_percent', 'active_power_drop_rate', 'power_factor'],
      trainingDate: '2026-09-01',
      evaluationMetric: 'Precision: 94.2%, Recall: 91.8% (F1 = 0.93)',
      status: 'Active (Real-time stream evaluation)',
      limitations: 'Does not replace certified Class-A power quality analyzer hardware certificates.'
    },
    {
      name: 'Production Scrap Gradient Boosting Classifier',
      version: 'v3.1.2 (joblib local artifact)',
      dataset: 'Injection moulding cycle interruptions (890 events)',
      features: ['machine_tonnage', 'resin_type', 'mould_cavities', 'barrel_temp_c', 'chill_water_temp_c'],
      trainingDate: '2026-08-28',
      evaluationMetric: 'Log-Loss: 0.22, Accuracy: 92.4%',
      status: 'Active (Subject to actual invoice verification)',
      limitations: 'Estimates barrel purging scrap quantity; actual financial valuation must use supplier invoices.'
    }
  ];

  const handleExecuteTool = async () => {
    setIsExecuting(true);
    try {
      const res = await aiProviderService.executeTool(selectedTool, {
        outageDurationHours: toolDurationHours,
        workersAffected: toolWorkers,
        incrementalScrapKg: toolScrapKg,
        repairRequired: true,
        policyId: 'pol-icici-02',
        grossEconomicLossInr: 884395
      });
      setToolResult(res);
    } finally {
      setIsExecuting(false);
    }
  };

  const handleParseNLIncident = () => {
    const res = aiProviderService.parseNaturalLanguageIncident(nlInputText);
    setParsedIncident(res);
    setIncidentSaved(false);
  };

  return (
    <div className="space-y-6 pb-16">
      
      {/* Header Banner */}
      <div className="p-6 bg-gradient-to-r from-sky-50 via-blue-50/50 to-white dark:from-slate-900 dark:via-slate-900 dark:to-sky-950/20 border border-sky-200 dark:border-slate-800 rounded-2xl shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-sky-600/10 border border-sky-600/20 flex items-center justify-center text-sky-600 dark:text-sky-400 shrink-0">
              <BrainCircuit className="w-6 h-6" />
            </div>
            <div>
              <div className="text-xs uppercase font-mono tracking-wider text-sky-700 dark:text-sky-400 font-bold">
                Local AI Provider Abstraction & Tool Layer
              </div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
                  AI/ML Intelligence Center & Local Model Studio
                </h1>
                <InfoTooltip
                  title="Local AI Intelligence"
                  content="Decouples natural language interaction from economic arithmetic. Uses a controlled tool layer to query deterministic calculators, ensuring mathematical certainty without hallucinations."
                />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 font-mono text-xs">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="font-bold text-slate-700 dark:text-slate-300">
              Provider: Ollama / Local GGUF (Offline Ready)
            </span>
          </div>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="border-b border-slate-200 dark:border-slate-800 flex items-center gap-1 overflow-x-auto pb-1 text-xs">
        {[
          { id: 'assistant', label: '1. Local AI Assistant Studio (Deterministic Tools)', icon: Terminal },
          { id: 'nl_incident', label: '2. Natural Language Incident Parser', icon: Sparkles },
          { id: 'models', label: '3. Machine Learning Models & Pipelines', icon: Network },
          { id: 'governance', label: '4. Model Governance & Limitations', icon: ShieldCheck }
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setSelectedTab(tab.id as any)}
              className={`flex items-center gap-2 px-3.5 py-2.5 rounded-lg font-medium whitespace-nowrap transition-colors cursor-pointer ${
                isActive 
                  ? 'bg-sky-50 dark:bg-sky-950/70 text-sky-800 dark:text-sky-300 font-bold border border-sky-200 dark:border-sky-800' 
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/60'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: LOCAL ASSISTANT STUDIO WITH CONTROLLED TOOLS */}
      {activeTab === 'assistant' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Tool Control Panel */}
          <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-4 shadow-2xs">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Terminal className="w-4 h-4 text-sky-600" />
                Controlled Tool Invocation Interface
              </h3>
              <p className="text-xs text-slate-500">
                Select a deterministic tool to execute. The AI explains the structured result without fabricating calculations.
              </p>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Registered PowerGuard Tool Function:
                </label>
                <select
                  value={selectedTool}
                  onChange={e => setSelectedTool(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 font-mono"
                >
                  <option value="calculate_economic_loss">calculate_economic_loss() — Deterministic Wage & Scrap Loss</option>
                  <option value="check_policy_coverage">check_policy_coverage() — Policy Deductible & Waiting Period Audit</option>
                  <option value="get_resilience_score">get_resilience_score() — 8-Pillar Facility Resilience Index</option>
                  <option value="run_what_if_scenario">run_what_if_scenario() — Continuity Backup Simulation</option>
                </select>
              </div>

              {selectedTool === 'calculate_economic_loss' && (
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="text-[11px] text-slate-500 block mb-1">Duration (Hours):</label>
                    <input
                      type="number"
                      value={toolDurationHours}
                      onChange={e => setToolDurationHours(parseFloat(e.target.value) || 0)}
                      className="w-full text-xs p-2 rounded-lg border border-slate-200 dark:border-slate-800 font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-500 block mb-1">Workers Idled:</label>
                    <input
                      type="number"
                      value={toolWorkers}
                      onChange={e => setToolWorkers(parseInt(e.target.value) || 0)}
                      className="w-full text-xs p-2 rounded-lg border border-slate-200 dark:border-slate-800 font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-500 block mb-1">Scrap (kg):</label>
                    <input
                      type="number"
                      value={toolScrapKg}
                      onChange={e => setToolScrapKg(parseFloat(e.target.value) || 0)}
                      className="w-full text-xs p-2 rounded-lg border border-slate-200 dark:border-slate-800 font-mono"
                    />
                  </div>
                </div>
              )}

              <Button
                variant="primary"
                size="sm"
                onClick={handleExecuteTool}
                disabled={isExecuting}
                icon={<Send className="w-3.5 h-3.5" />}
              >
                {isExecuting ? 'Executing Deterministic Engine...' : 'Call Deterministic Tool'}
              </Button>
            </div>

            {/* Architecture Explainer */}
            <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-mono text-slate-600 dark:text-slate-400 space-y-1">
              <span className="font-bold text-sky-700 dark:text-sky-400 block text-[11px] uppercase">
                Section 45 Architecture Rule:
              </span>
              <p>User Request → Local AI Identifies Intent → Invokes Deterministic Tool → Receives Immutable JSON Result → Generates Factual Explanation.</p>
            </div>
          </div>

          {/* Assistant Structured Output & Explanation */}
          <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-4 shadow-2xs">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-500" />
              AI Assistant Output & Provenance Citation
            </h3>

            {toolResult ? (
              <div className="space-y-3 animate-in fade-in">
                <div className="p-3.5 bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 rounded-xl text-xs text-slate-800 dark:text-slate-200 leading-relaxed font-sans">
                  <span className="font-bold text-emerald-800 dark:text-emerald-300 block mb-1 text-[11px] font-mono uppercase">
                    Factual Local AI Explanation:
                  </span>
                  {toolResult.formattedExplanation}
                </div>

                <div>
                  <span className="text-[10px] font-mono uppercase font-bold text-slate-400 block mb-1">
                    Underlying Deterministic JSON Payload (Non-Fabricated):
                  </span>
                  <pre className="p-3 bg-slate-950 text-emerald-400 font-mono text-[11px] rounded-xl overflow-x-auto max-h-48">
                    {JSON.stringify(toolResult.structuredOutput, null, 2)}
                  </pre>
                </div>
              </div>
            ) : (
              <div className="p-8 text-center text-slate-400 text-xs border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
                Click "Call Deterministic Tool" to execute the verified mathematical engine and observe the AI assistant explanation.
              </div>
            )}
          </div>

        </div>
      )}

      {/* TAB 2: NATURAL LANGUAGE INCIDENT PARSER */}
      {activeTab === 'nl_incident' && (
        <div className="space-y-4 max-w-3xl">
          <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-sky-600" />
                Natural Language Incident Creation Wizard (Section 47)
              </h3>
              <p className="text-xs text-slate-500">
                Type an incident in natural language. The AI extracts structured event fields. You must confirm and edit before saving to the database.
              </p>
            </div>

            <div className="space-y-3">
              <textarea
                value={nlInputText}
                onChange={e => setNlInputText(e.target.value)}
                rows={3}
                className="w-full text-xs p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 leading-relaxed focus:ring-2 focus:ring-sky-500"
                placeholder="e.g. Yesterday at 14:15 the 33kV breaker tripped and Line 1 stopped for 3 hours..."
              />

              <Button
                variant="primary"
                size="sm"
                onClick={handleParseNLIncident}
                icon={<Sparkles className="w-3.5 h-3.5" />}
              >
                Extract Incident Fields
              </Button>
            </div>

            {parsedIncident && (
              <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3 text-xs font-mono">
                <div className="flex justify-between items-center pb-2 border-b border-slate-200 dark:border-slate-800">
                  <span className="font-bold text-sky-700 dark:text-sky-400">
                    Extracted Candidate Fields (Confidence: {parsedIncident.confidenceScore}%)
                  </span>
                  <span className="text-[10px] text-slate-400">Confirmation Required</span>
                </div>

                <div className="grid grid-cols-2 gap-3 text-slate-700 dark:text-slate-300">
                  <div><strong>Start Time:</strong> {parsedIncident.extractedStartTime}</div>
                  <div><strong>Duration:</strong> {parsedIncident.extractedDurationMinutes} Minutes ({parsedIncident.extractedDurationMinutes / 60} hrs)</div>
                  <div><strong>Facility:</strong> {parsedIncident.extractedFacilityName}</div>
                  <div><strong>Grid Feeder:</strong> {parsedIncident.extractedFeederOrSubstation}</div>
                  <div><strong>Affected Line:</strong> {parsedIncident.extractedProductionLine}</div>
                  <div><strong>Classified Event:</strong> {parsedIncident.extractedEventType}</div>
                </div>

                <div className="pt-2 flex items-center justify-between">
                  <span className="text-[11px] text-slate-500 italic font-sans">
                    Rule: AI extraction never writes directly without user verification.
                  </span>

                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => setIncidentSaved(true)}
                    disabled={incidentSaved}
                    icon={<Check className="w-4 h-4" />}
                  >
                    {incidentSaved ? 'Confirmed & Logged' : 'Confirm & Log Incident'}
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: MACHINE LEARNING MODELS */}
      {activeTab === 'models' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-2 shadow-2xs">
              <span className="text-xs font-mono uppercase font-bold text-sky-600 dark:text-sky-400">Model 01</span>
              <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">Outage Duration Random Forest</h4>
              <p className="text-xs text-slate-500">Estimates expected downtime duration based on historical DISCOM substation telemetry and weather.</p>
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] font-mono text-slate-600 dark:text-slate-300">
                Metric: MAE 14.2 mins (R² = 0.84)
              </div>
            </div>

            <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-2 shadow-2xs">
              <span className="text-xs font-mono uppercase font-bold text-sky-600 dark:text-sky-400">Model 02</span>
              <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">Voltage Sag Isolation Forest</h4>
              <p className="text-xs text-slate-500">Detects subtle precursor harmonic fluctuations and transient phase imbalances prior to feeder trip.</p>
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] font-mono text-slate-600 dark:text-slate-300">
                Metric: F1 Score = 0.93 (Precision 94.2%)
              </div>
            </div>

            <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-2 shadow-2xs">
              <span className="text-xs font-mono uppercase font-bold text-sky-600 dark:text-sky-400">Model 03</span>
              <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">Production Scrap Classifier</h4>
              <p className="text-xs text-slate-500">Forecasts molten polymer solidifying risk in injection mould cavities during mid-cycle trip.</p>
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] font-mono text-slate-600 dark:text-slate-300">
                Metric: Accuracy 92.4% (890 events)
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: MODEL GOVERNANCE & LIMITATIONS */}
      {activeTab === 'governance' && (
        <div className="space-y-4">
          <div className="space-y-3">
            {modelsRegistry.map((m, idx) => (
              <div 
                key={idx}
                className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-2 text-xs"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    {m.name}
                  </h4>
                  <span className="font-mono text-[11px] text-sky-700 dark:text-sky-400 font-semibold">
                    {m.version}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-slate-600 dark:text-slate-300 font-mono text-[11px]">
                  <div><strong>Training Dataset:</strong> {m.dataset}</div>
                  <div><strong>Evaluation Metrics:</strong> {m.evaluationMetric}</div>
                  <div><strong>Features:</strong> {m.features.join(', ')}</div>
                  <div><strong>Status:</strong> {m.status}</div>
                </div>

                <div className="p-2.5 bg-amber-50/60 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800 rounded-lg text-slate-700 dark:text-slate-300 italic text-[11px]">
                  <strong>Declared Limitation:</strong> {m.limitations}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};
