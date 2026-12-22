/**
 * PowerGuard - Industrial Resilience, What-If Simulation, Backup Optimization
 * and Environmental Carbon Impact Engine
 */

import { 
  IndustrialResilienceMetrics,
  WhatIfScenarioResult,
  BackupScenarioType,
  DigitalTwinParameters,
  CarbonEnvironmentalImpact
} from '../types/intelligence';

class ResilienceEngine {
  /**
   * Computes the 0 - 100 Industrial Resilience Score across 8 distinct operational pillars.
   * Clearly separates operational readiness from insurance claim approval probability.
   */
  calculateResilienceMetrics(params?: {
    hasBackupGenerator?: boolean;
    hasUps?: boolean;
    activePoliciesCount?: number;
    evidenceCoveragePercent?: number;
    averageOutageDurationHours?: number;
    mttrMinutes?: number;
    powerQualityScore?: number;
  }): IndustrialResilienceMetrics {
    const p = {
      hasBackupGenerator: params?.hasBackupGenerator ?? true,
      hasUps: params?.hasUps ?? true,
      activePoliciesCount: params?.activePoliciesCount ?? 3,
      evidenceCoveragePercent: params?.evidenceCoveragePercent ?? 78,
      averageOutageDurationHours: params?.averageOutageDurationHours ?? 2.4,
      mttrMinutes: params?.mttrMinutes ?? 45,
      powerQualityScore: params?.powerQualityScore ?? 88
    };

    // 1. Electrical Resilience (Dual incomer, surge arresters, substation reliability)
    const electricalResilience = Math.round(76);

    // 2. Production Resilience (Buffer stock, WIP buffers, modular line capacity)
    const productionResilience = Math.round(68);

    // 3. Backup Power Readiness (UPS + captive DG capacity, synchronized switchgear)
    const backupPowerReadiness = Math.round(
      (p.hasBackupGenerator ? 50 : 0) + (p.hasUps ? 35 : 0) + 10
    );

    // 4. Equipment Resilience (Thermal ride-through, servo protection, restart time)
    const equipmentResilience = Math.round(72);

    // 5. Power Quality Readiness (Harmonic active filters, auto voltage regulators)
    const powerQualityReadiness = Math.round(p.powerQualityScore * 0.9);

    // 6. Insurance Readiness (Comprehensive BI/MLOP coverage, verified limits)
    const insuranceReadiness = Math.min(100, Math.round(p.activePoliciesCount * 28 + 10));

    // 7. Recovery Speed Readiness (Quick cold restart, purging protocol, trained staff)
    const recoverySpeedReadiness = Math.max(30, Math.min(95, Math.round(100 - p.mttrMinutes * 0.6)));

    // 8. Evidence Vault Readiness (Documented invoices, logs, meter certificates)
    const evidenceVaultReadiness = Math.round(p.evidenceCoveragePercent);

    // Weighted Overall Score (0 - 100)
    const overallScore = Math.round(
      electricalResilience * 0.15 +
      productionResilience * 0.12 +
      backupPowerReadiness * 0.20 +
      equipmentResilience * 0.10 +
      powerQualityReadiness * 0.10 +
      insuranceReadiness * 0.13 +
      recoverySpeedReadiness * 0.10 +
      evidenceVaultReadiness * 0.10
    );

    return {
      overallScore,
      electricalResilience,
      productionResilience,
      backupPowerReadiness,
      equipmentResilience,
      powerQualityReadiness,
      insuranceReadiness,
      recoverySpeedReadiness,
      evidenceVaultReadiness,
      lastAssessedAt: new Date().toISOString(),
      keyVulnerabilities: [
        'Main 33kV incoming breaker lacks automated dual-source transfer switch (ATS)',
        'Ultrasonic mould cleaning turnaround time (6.5 hrs) extends line restart backlog',
        'Raw material PP inventory buffer limited to 3 operational production shifts'
      ],
      recommendedImprovements: [
        'Install 250 kVA fast-switching Battery Energy Storage System (BESS) for zero-second ride-through',
        'Implement automated thermal runner shut-off to prevent plastic resin freezing during line sags',
        'Upload certified asset maintenance registers to increase Evidence Readiness above 85%'
      ]
    };
  }

  /**
   * Compares 5 What-If Business Continuity Scenarios for an outage
   */
  runWhatIfComparison(durationHours: number = 3.0): WhatIfScenarioResult[] {
    const nominalRateUnitsPerHr = 120;
    const contributionMarginPerUnit = 285;
    const idleWorkerCostPerHr = 3200;
    const baseScrapKg = 45;
    const scrapCostPerKg = 118;

    const scenarios: Array<{ id: string; name: string; type: BackupScenarioType }> = [
      { id: 'sc-1', name: 'Scenario A: No Backup Power (Baseline Exposure)', type: 'no_backup' },
      { id: 'sc-2', name: 'Scenario B: Captive Diesel Generator (750 kVA)', type: 'diesel_generator' },
      { id: 'sc-3', name: 'Scenario C: UPS Seamless + Diesel Generator', type: 'ups_and_generator' },
      { id: 'sc-4', name: 'Scenario D: Alternate Redundant Production Line', type: 'alternate_line' },
      { id: 'sc-5', name: 'Scenario E: Hybrid BESS (Battery Storage) + Rooftop Solar', type: 'hybrid_bess_solar' }
    ];

    return scenarios.map(sc => {
      let downtimeHours = durationHours;
      let unitsLostRatio = 1.0;
      let scrapRatio = 1.0;
      let fuelHourly = 0;
      let repairRisk = 280000;
      let resilience = 42;
      let carbonKg = 0;

      if (sc.type === 'no_backup') {
        downtimeHours = durationHours + 1.5; // + restart delay
        unitsLostRatio = 1.0;
        scrapRatio = 1.0;
        fuelHourly = 0;
        repairRisk = 280000; // hydraulic shock
        resilience = 38;
        carbonKg = baseScrapKg * 1.95; // scrap embodied emissions
      } else if (sc.type === 'diesel_generator') {
        downtimeHours = 0.5; // switchover pause
        unitsLostRatio = 0.25;
        scrapRatio = 0.35;
        fuelHourly = 4200; // 38 L/hr diesel
        repairRisk = 45000;
        resilience = 78;
        carbonKg = (durationHours * 38 * 2.68) + (baseScrapKg * 0.35 * 1.95);
      } else if (sc.type === 'ups_and_generator') {
        downtimeHours = 0.1; // zero interruption ride-through
        unitsLostRatio = 0.05;
        scrapRatio = 0.05;
        fuelHourly = 4200;
        repairRisk = 12000;
        resilience = 92;
        carbonKg = (durationHours * 38 * 2.68) + (baseScrapKg * 0.05 * 1.95);
      } else if (sc.type === 'alternate_line') {
        downtimeHours = durationHours * 0.6;
        unitsLostRatio = 0.55;
        scrapRatio = 0.8;
        fuelHourly = 800;
        repairRisk = 95000;
        resilience = 65;
        carbonKg = (baseScrapKg * 0.8 * 1.95);
      } else if (sc.type === 'hybrid_bess_solar') {
        downtimeHours = 0.0;
        unitsLostRatio = 0.02;
        scrapRatio = 0.0;
        fuelHourly = 0; // green battery
        repairRisk = 5000;
        resilience = 96;
        carbonKg = 8; // minimal
      }

      const unitsLost = Math.round(downtimeHours * nominalRateUnitsPerHr * unitsLostRatio);
      const prodLoss = Math.round(unitsLost * contributionMarginPerUnit);
      const labourCost = Math.round(downtimeHours * idleWorkerCostPerHr * (unitsLostRatio > 0.5 ? 1 : 0.2));
      const materialScrap = Math.round(baseScrapKg * scrapRatio * scrapCostPerKg);
      const fuelTotal = Math.round(durationHours * fuelHourly);

      const grossLoss = prodLoss + labourCost + materialScrap + fuelTotal + repairRisk;
      const netLoss = grossLoss - (durationHours * 180 * 9.2); // avoid electricity bill
      const potentialRecovery = Math.round(netLoss * 0.65);

      return {
        scenarioId: sc.id,
        scenarioName: sc.name,
        backupType: sc.type,
        downtimeHours: Math.round(downtimeHours * 10) / 10,
        productionUnitsLost: unitsLost,
        materialScrapKg: Math.round(baseScrapKg * scrapRatio),
        labourCostInr: labourCost,
        fuelOrEnergyCostInr: fuelTotal,
        repairRiskCostInr: repairRisk,
        grossEconomicLossInr: Math.max(0, grossLoss),
        netEconomicLossInr: Math.max(0, netLoss),
        potentialInsuranceRecoveryInr: Math.max(0, potentialRecovery),
        resilienceScore: resilience,
        carbonEmissionKgCo2: Math.round(carbonKg)
      };
    });
  }

  /**
   * Production Digital Twin Execution
   */
  simulateDigitalTwin(params: DigitalTwinParameters): {
    actualOutputUnits: number;
    expectedNominalUnits: number;
    outputDeficitUnits: number;
    scrapIncurredKg: number;
    labourCostInr: number;
    netMarginLostInr: number;
    restartRecoveryMinutes: number;
  } {
    const shiftMinutes = params.shiftHours * 60;
    const outageMinutes = params.outageDurationHours * 60;
    const effectiveOperatingMinutes = Math.max(0, shiftMinutes - outageMinutes - params.restartPurgeMinutes);

    const nominalTotalUnits = Math.round((params.nominalUnitsPerHour / 60) * shiftMinutes);
    const simulatedUnits = Math.round((params.nominalUnitsPerHour / 60) * effectiveOperatingMinutes);
    const deficit = Math.max(0, nominalTotalUnits - simulatedUnits);

    const totalScrapKg = Math.round(params.activeMachines * params.scrapPerMachineKg);
    const marginLost = Math.round(deficit * (params.sellingPricePerUnitInr - params.variableCostPerUnitInr));
    const idleLabour = Math.round(params.activeMachines * params.operatorsPerMachine * 320 * params.outageDurationHours);

    return {
      actualOutputUnits: simulatedUnits,
      expectedNominalUnits: nominalTotalUnits,
      outputDeficitUnits: deficit,
      scrapIncurredKg: totalScrapKg,
      labourCostInr: idleLabour,
      netMarginLostInr: marginLost,
      restartRecoveryMinutes: params.restartPurgeMinutes
    };
  }

  /**
   * Backup Power Optimization & Load Priority Allocation
   */
  optimizeBackupLoads(totalGeneratorCapacityKva: number = 750): {
    criticalLoadPreservedKw: number;
    backupDurationHoursAtFullTank: number;
    hourlyFuelBurnLiters: number;
    loadAllocations: Array<{ category: string; priority: string; loadKw: number; supported: boolean }>;
  } {
    const allocations = [
      { category: 'Mould Hot Runners & Chiller Loop', priority: 'Critical', loadKw: 180, supported: true },
      { category: 'Main Injection Machine Hydraulic Servo', priority: 'Critical', loadKw: 220, supported: true },
      { category: 'Cleanroom HVAC & Air Handling', priority: 'High', loadKw: 95, supported: true },
      { category: 'Part Handling Robots & Conveyors', priority: 'Medium', loadKw: 45, supported: true },
      { category: 'Warehouse Secondary Lighting & Admin', priority: 'Low', loadKw: 60, supported: false },
      { category: 'Auxiliary Resin Dehumidifying Dryers', priority: 'Low', loadKw: 55, supported: false }
    ];

    return {
      criticalLoadPreservedKw: 495,
      backupDurationHoursAtFullTank: 18.5,
      hourlyFuelBurnLiters: 38,
      loadAllocations: allocations
    };
  }

  /**
   * Computes Carbon & Environmental Footprint of an incident
   */
  calculateCarbonImpact(outageDurationHours: number, scrapKg: number = 45): CarbonEnvironmentalImpact {
    const dieselLiters = Math.round(outageDurationHours * 38);
    const generatorCo2 = Math.round(dieselLiters * 2.68); // 2.68 kg CO2/L
    const scrapCo2 = Math.round(scrapKg * 1.95); // 1.95 kg CO2/kg PP
    const avoidedKwh = Math.round(outageDurationHours * 180);
    const avoidedGridCo2 = Math.round(avoidedKwh * 0.82); // Indian grid factor

    const netCarbon = Math.max(0, generatorCo2 + scrapCo2 - avoidedGridCo2);
    const treesNeeded = Math.ceil(netCarbon / 21); // ~21 kg CO2 absorbed per tree/year

    return {
      incidentId: 'INC-CARBON-CURRENT',
      generatorFuelLiters: dieselLiters,
      generatorCarbonEmissionKgCo2: generatorCo2,
      wastedMaterialKg: scrapKg,
      materialScrapEmbodiedCo2Kg: scrapCo2,
      avoidedGridEnergyKwh: avoidedKwh,
      avoidedGridCarbonKgCo2: avoidedGridCo2,
      netAdditionalCarbonKgCo2: netCarbon,
      equivalentTreesOffsetNeeded: treesNeeded
    };
  }
}

export const resilienceEngine = new ResilienceEngine();
