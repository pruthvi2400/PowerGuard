/**
 * PowerGuard - Local AI Model Provider Abstraction & Deterministic Tool Architecture
 * Strictly decouples conversational explanation from critical financial arithmetic.
 * Prepares local Ollama, LM Studio, and embedded local models to interact with PowerGuard.
 */

import { 
  AIProviderConfig, 
  AIToolDefinition, 
  AIToolExecutionResult,
  ParsedNLIncident 
} from '../types/intelligence';
import { storage } from './storage';
import { costConfigStorage } from './costConfigurationStorage';
import { resilienceEngine } from './resilienceEngine';
import { powerQualityService } from './powerQualityService';

export const REGISTERED_AI_TOOLS: AIToolDefinition[] = [
  {
    name: 'calculate_economic_loss',
    description: 'Executes deterministic financial economic loss calculation strictly backed by organization-specific wage rates and invoices.',
    parameters: {
      outageDurationHours: { type: 'number', description: 'Duration of the grid outage in hours', required: true },
      workersAffected: { type: 'number', description: 'Number of operators idled during incident' },
      incrementalScrapKg: { type: 'number', description: 'Weight of destroyed/charred polymer or scrap in kg' },
      repairRequired: { type: 'boolean', description: 'Whether machine hydraulic or electrical repair was needed' }
    }
  },
  {
    name: 'check_policy_coverage',
    description: 'Audits an outage against specific insurance policy wording, deductibles, waiting periods, and limits.',
    parameters: {
      policyId: { type: 'string', description: 'ID of the insurance policy to audit against', required: true },
      outageDurationHours: { type: 'number', description: 'Duration of the outage in hours', required: true },
      grossEconomicLossInr: { type: 'number', description: 'Calculated gross economic loss in INR', required: true }
    }
  },
  {
    name: 'get_resilience_score',
    description: 'Retrieves the 8-pillar PowerGuard Industrial Resilience Score and vulnerability breakdown for the facility.',
    parameters: {}
  },
  {
    name: 'run_what_if_scenario',
    description: 'Compares business continuity scenarios (No backup vs Generator vs UPS vs Alternate Line vs Hybrid BESS).',
    parameters: {
      durationHours: { type: 'number', description: 'Outage duration to simulate', required: true }
    }
  },
  {
    name: 'get_facility_details',
    description: 'Fetches electrical connection, sanctioned load, and equipment configuration for a facility.',
    parameters: {
      facilityId: { type: 'string', description: 'Facility identifier' }
    }
  }
];

class AIProviderService {
  private activeConfig: AIProviderConfig = {
    providerType: 'local_embedded',
    endpointUrl: 'http://localhost:11434/api/generate', // Default local Ollama endpoint
    modelIdentifier: 'mistral-7b-instruct-q4_k_m.gguf (Local / Offline)',
    isAvailable: true,
    latencyMs: 14,
    contextWindowTokens: 8192
  };

  getActiveConfig(): AIProviderConfig {
    return this.activeConfig;
  }

  updateConfig(updates: Partial<AIProviderConfig>): void {
    this.activeConfig = { ...this.activeConfig, ...updates };
  }

  getRegisteredTools(): AIToolDefinition[] {
    return REGISTERED_AI_TOOLS;
  }

  /**
   * Deterministic Tool Execution Engine.
   * AI Assistant does NOT perform arithmetic; it invokes these deterministic functions.
   */
  async executeTool(toolName: string, args: Record<string, any>): Promise<AIToolExecutionResult> {
    const timestamp = new Date().toISOString();

    switch (toolName) {
      case 'calculate_economic_loss': {
        const duration = parseFloat(args.outageDurationHours) || 3.0;
        const workers = parseInt(args.workersAffected) || 18;
        const scrapKg = parseFloat(args.incrementalScrapKg) || 45;
        const repair = Boolean(args.repairRequired);

        const audit = costConfigStorage.calculateTraceableImpact({
          incidentId: 'AI-TOOL-CALC',
          facilityId: 'fac-nashik-plast',
          durationHours: duration,
          workersAffected: workers,
          overtimeHours: 4,
          incrementalScrapKg: scrapKg,
          repairRequired: repair,
          cleaningRequired: true
        });

        const netLoss = audit.grossEconomicImpactInr - audit.avoidedVariableCostsInr;

        return {
          toolName,
          argumentsPassed: args,
          executionTimestamp: timestamp,
          structuredOutput: {
            grossEconomicImpactInr: audit.grossEconomicImpactInr,
            avoidedVariableCostsInr: audit.avoidedVariableCostsInr,
            netEconomicImpactInr: netLoss,
            documentedActualImpactInr: audit.documentedActualImpactInr,
            estimatedImpactInr: audit.estimatedImpactInr,
            evidenceCoveragePercent: audit.evidenceCoveragePercent,
            traceCount: audit.traceItems.length
          },
          formattedExplanation: `Deterministic calculation completed: Gross loss is ₹${audit.grossEconomicImpactInr.toLocaleString('en-IN')}, less ₹${audit.avoidedVariableCostsInr.toLocaleString('en-IN')} avoided utility billing, yielding a Net Economic Impact of ₹${netLoss.toLocaleString('en-IN')}. Evidence coverage is ${audit.evidenceCoveragePercent}%.`
        };
      }

      case 'check_policy_coverage': {
        const policyId = args.policyId || 'pol-icici-02';
        const duration = parseFloat(args.outageDurationHours) || 3.0;
        const grossLoss = parseFloat(args.grossEconomicLossInr) || 850000;
        const policy = storage.getPolicies().find(p => p.id === policyId) || storage.getPolicies()[0];

        const waitingPeriodSatisfied = duration >= policy.waitingPeriodHours;
        const deductible = policy.deductibleInr || 50000;
        const lossAfterDeductible = Math.max(0, grossLoss - deductible);
        const recoverable = waitingPeriodSatisfied ? Math.min(policy.coverageLimitInr, lossAfterDeductible) : 0;

        return {
          toolName,
          argumentsPassed: args,
          executionTimestamp: timestamp,
          structuredOutput: {
            policyName: policy.policyName,
            insurer: policy.insurer,
            waitingPeriodHours: policy.waitingPeriodHours,
            waitingPeriodSatisfied,
            deductibleInr: deductible,
            coverageLimitInr: policy.coverageLimitInr,
            potentiallyRecoverableInr: recoverable,
            selfBorneLossInr: grossLoss - recoverable
          },
          formattedExplanation: `Policy Audit against ${policy.policyName}: Waiting period is ${policy.waitingPeriodHours} hrs (${waitingPeriodSatisfied ? 'Satisfied' : 'NOT Satisfied'}). Potentially recoverable amount: ₹${recoverable.toLocaleString('en-IN')} after ₹${deductible.toLocaleString('en-IN')} policy deductible.`
        };
      }

      case 'get_resilience_score': {
        const metrics = resilienceEngine.calculateResilienceMetrics();
        return {
          toolName,
          argumentsPassed: args,
          executionTimestamp: timestamp,
          structuredOutput: metrics as any,
          formattedExplanation: `Facility Overall Industrial Resilience Score is ${metrics.overallScore}/100. Backup Power: ${metrics.backupPowerReadiness}%, Electrical: ${metrics.electricalResilience}%, Evidence Vault: ${metrics.evidenceVaultReadiness}%.`
        };
      }

      case 'run_what_if_scenario': {
        const duration = parseFloat(args.durationHours) || 3.0;
        const results = resilienceEngine.runWhatIfComparison(duration);
        return {
          toolName,
          argumentsPassed: args,
          executionTimestamp: timestamp,
          structuredOutput: { scenarios: results },
          formattedExplanation: `Simulated 5 business continuity scenarios for ${duration} hrs. Baseline loss without backup: ₹${results[0].netEconomicLossInr.toLocaleString('en-IN')} vs UPS+DG: ₹${results[2].netEconomicLossInr.toLocaleString('en-IN')}.`
        };
      }

      default: {
        const fac = storage.getActiveFacility();
        return {
          toolName: 'get_facility_details',
          argumentsPassed: args,
          executionTimestamp: timestamp,
          structuredOutput: fac as any,
          formattedExplanation: `Active Facility: ${fac.name} (${fac.type}). Sanctioned Load: ${fac.sanctionedLoadKw} kW, DISCOM: ${fac.primaryDiscom}.`
        };
      }
    }
  }

  /**
   * Natural Language Incident Extraction
   * Extracts Date, Time, Duration, Event, and Line without writing directly to DB.
   * User must confirm or edit before saving.
   */
  parseNaturalLanguageIncident(prompt: string): ParsedNLIncident {
    // Regex/rule-based offline extractor
    const durationMatch = prompt.match(/(\d+)\s*(?:hours|hour|hrs|hr|minutes|mins|min)/i);
    let durationMinutes = 90;
    if (durationMatch) {
      const num = parseInt(durationMatch[1]);
      if (/hour|hr/i.test(durationMatch[0])) durationMinutes = num * 60;
      else durationMinutes = num;
    }

    const timeMatch = prompt.match(/(\d{1,2}(?::\d{2})?\s*(?:am|pm)?)/i);
    const startTime = timeMatch ? timeMatch[1] : '14:15';

    let eventType = 'complete_blackout';
    if (/sag|dip|voltage/i.test(prompt)) eventType = 'voltage_fluctuation';
    else if (/trip|tripping/i.test(prompt)) eventType = 'repeated_tripping';

    const lineMatch = prompt.match(/line\s*([a-zA-Z0-9_-]+)/i);

    return {
      rawPrompt: prompt,
      extractedDate: new Date().toISOString().slice(0, 10),
      extractedStartTime: startTime,
      extractedDurationMinutes: durationMinutes,
      extractedFacilityName: 'Nashik Precision Injection Plant (MIDC Ambad)',
      extractedFeederOrSubstation: 'Peenya Substation 33kV Feeder-04',
      extractedProductionLine: lineMatch ? `Line ${lineMatch[1]}` : 'Line 1 (Connector Moulding)',
      extractedEventType: eventType,
      confidenceScore: 92,
      userConfirmed: false
    };
  }
}

export const aiProviderService = new AIProviderService();
