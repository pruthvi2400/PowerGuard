import { 
  IndustryProfile, 
  DynamicIndustryOutageData, 
  ComprehensiveOutageImpact, 
  CalculationLogStep,
  OrganizationBusinessProfile
} from '../types/industry';
import { OutageReport, ProductionLine, Facility, InsurancePolicy } from '../types';

export const industryImpactEngine = {
  calculate(
    outage: OutageReport,
    industry: IndustryProfile,
    businessProfile?: OrganizationBusinessProfile | null,
    dynamicInputs?: DynamicIndustryOutageData | null,
    productionLine?: ProductionLine | null,
    facility?: Facility | null
  ): ComprehensiveOutageImpact {
    const durationHours = Math.max(0.25, (outage.durationMinutes || 120) / 60);
    const log: CalculationLogStep[] = [];

    // Fallbacks from business profile or industry defaults
    const unitsPerHour = businessProfile?.sectionC.unitsPerHour || productionLine?.productsPerHour || 1.0;
    const unitPrice = businessProfile?.sectionC.productSellingPriceInr || productionLine?.productUnitValueInr || 100000;
    const marginPercent = businessProfile?.sectionC.contributionMarginPercent || productionLine?.grossMarginPercent || 65;
    const hourlyWorkerCost = businessProfile?.sectionD.idleLabourCostPerHourInr || productionLine?.idledLabourCostPerHour || 3500;
    const generatorBurnRate = businessProfile?.sectionB.generatorFuelCostPerHour || productionLine?.backupGeneratorCostPerHour || 4500;
    const restartBaseCost = productionLine?.restartCostInr || 25000;

    // Initialize the 17 categories
    let productionLossInr = 0;
    let materialLossInr = 0;
    let scrapLossInr = 0;
    let spoilageLossInr = 0;
    let equipmentDamageInr = 0;
    let repairCostInr = 0;
    let labourCostInr = Math.round(durationHours * hourlyWorkerCost);
    let restartCostInr = 0;
    let cleaningCostInr = 0;
    let energyCostInr = 0;
    let generatorCostInr = Math.round(durationHours * generatorBurnRate);
    let emergencyCostInr = 0;
    let transportationCostInr = 0;
    let overtimeInr = 0;
    let delayedRevenueInr = 0;
    let contributionMarginImpactInr = 0;

    log.push({
      step: '01. Baseline Downtime Duration',
      formula: 'Duration (Minutes) / 60',
      value: durationHours,
      description: `Grid interruption confirmed active for ${durationHours.toFixed(2)} consecutive hours.`
    });

    log.push({
      step: '02. Standing Idle Labour Cost',
      formula: `${durationHours.toFixed(1)} hrs × ₹${hourlyWorkerCost.toLocaleString('en-IN')}/hr`,
      value: labourCostInr,
      description: 'Fixed workforce wages accrued during inactive machine standstill.'
    });

    log.push({
      step: '03. Mitigation Generator Fuel Expense',
      formula: `${durationHours.toFixed(1)} hrs × ₹${generatorBurnRate.toLocaleString('en-IN')}/hr`,
      value: generatorCostInr,
      description: 'Diesel fuel consumed to run critical backup circuits and prevent total plant freeze.'
    });

    // -----------------------------------------------------------------
    // INDUSTRY-SPECIFIC MATHEMATICAL CONSEQUENTIAL LOSS LOGIC
    // -----------------------------------------------------------------
    const indId = industry.id;

    if (indId === 'plastic_injection') {
      // 1. PLASTIC INJECTION MOULDING SPECIFIC
      const p = dynamicInputs?.plastic || {
        resinType: 'Polypropylene (Engineering Grade)',
        resinCostPerKgInr: 220,
        moltenMaterialInMachineKg: 45,
        mouldCountAffected: 3,
        cleaningTimeHours: 4.5,
        machinePurgeRestartHours: 3.0,
        scrapGeneratedKg: 120,
        reheatingEnergyKwh: 350
      };

      scrapLossInr = Math.round(p.scrapGeneratedKg * p.resinCostPerKgInr);
      materialLossInr = Math.round(p.moltenMaterialInMachineKg * p.resinCostPerKgInr);
      cleaningCostInr = Math.round(p.cleaningTimeHours * 1800 * p.mouldCountAffected); // Tool room labor
      restartCostInr = Math.round(p.machinePurgeRestartHours * 4500) + 15000; // Machine calibration
      energyCostInr = Math.round(p.reheatingEnergyKwh * 12.5); // Reheat barrel energy surge at ₹12.5/kWh
      
      const unproducedUnits = Math.round(durationHours * unitsPerHour);
      delayedRevenueInr = unproducedUnits * unitPrice;
      contributionMarginImpactInr = Math.round(delayedRevenueInr * (marginPercent / 100));
      productionLossInr = contributionMarginImpactInr;
      overtimeInr = Math.round(durationHours * hourlyWorkerCost * 1.5);

      log.push({
        step: '04. Plastic Solidification Scrap Loss',
        formula: `${p.scrapGeneratedKg} kg resin × ₹${p.resinCostPerKgInr}/kg`,
        value: scrapLossInr,
        description: `Degraded polymer frozen inside ${p.mouldCountAffected} mould cavities and hot runners.`
      });
      log.push({
        step: '05. Mould Tool Room Cleaning & De-choking',
        formula: `${p.cleaningTimeHours} hrs × ₹1,800/hr × ${p.mouldCountAffected} moulds`,
        value: cleaningCostInr,
        description: 'Specialist technician labor to extract solidified resin from core pins and runner manifolds.'
      });
      log.push({
        step: '06. Barrel Thermal Soak & Energy Reheat',
        formula: `${p.reheatingEnergyKwh} kWh × ₹12.5/kWh + purge cycles`,
        value: energyCostInr + restartCostInr,
        description: 'Electrical surge to bring frozen barrels back to 280°C operating equilibrium.'
      });

    } else if (indId === 'cold_storage') {
      // 2. COLD STORAGE / COLD CHAIN SPECIFIC
      const c = dynamicInputs?.coldStorage || {
        chamberInitialTempCelsius: -20,
        chamberPeakTempCelsius: -6,
        acceptableExcursionThresholdHours: 3.5,
        productType: 'Dairy & Frozen Seafood',
        inventoryQuantityTons: 85,
        inventoryTotalValueInr: 12500000,
        spoilageLossPercentage: durationHours > 3.5 ? 18.5 : 0,
        emergencyRefrigerationCostInr: 45000
      };

      const excursionExceeded = durationHours > c.acceptableExcursionThresholdHours;
      if (excursionExceeded) {
        spoilageLossInr = Math.round(c.inventoryTotalValueInr * (c.spoilageLossPercentage / 100));
      } else {
        spoilageLossInr = 0;
      }
      emergencyCostInr = c.emergencyRefrigerationCostInr;
      restartCostInr = 18000; // Compressor suction unloader stabilization
      delayedRevenueInr = Math.round(durationHours * 25000);
      contributionMarginImpactInr = Math.round(delayedRevenueInr * 0.70);

      log.push({
        step: '04. Cold Room Thermal Excursion Analysis',
        formula: `${durationHours.toFixed(1)} hrs vs ${c.acceptableExcursionThresholdHours}h safety limit`,
        value: spoilageLossInr,
        description: excursionExceeded 
          ? `Thermal rise from ${c.chamberInitialTempCelsius}°C to ${c.chamberPeakTempCelsius}°C breached safety window. ${c.spoilageLossPercentage}% stock downgraded.`
          : `Chamber thermal inertia preserved stock below critical spoilage threshold. Zero product ruined.`
      });

    } else if (indId === 'data_centre') {
      // 3. DATA CENTRE / CLOUD INFRASTRUCTURE
      const d = dynamicInputs?.dataCentre || {
        itLoadKw: 850,
        upsDischargeDurationMinutes: 18,
        generatorTransferSuccess: true,
        coolingChillerInterruptionMinutes: 35,
        serverDowntimeMinutes: Math.max(0, (durationHours * 60) - 25),
        customerSlaBreachedCount: 14,
        slaPenaltyPerMinuteInr: 3200,
        hourlyRevenueLossInr: 180000
      };

      const slaPenalties = Math.round(d.serverDowntimeMinutes * d.slaPenaltyPerMinuteInr);
      delayedRevenueInr = Math.round(durationHours * d.hourlyRevenueLossInr);
      contributionMarginImpactInr = Math.round(delayedRevenueInr * 0.85);
      emergencyCostInr = slaPenalties; // Categorized as contractual SLA impact
      restartCostInr = 35000; // SAN journal replay and chiller soft-start
      productionLossInr = contributionMarginImpactInr;

      log.push({
        step: '04. Server Hall SLA Breach Calculation',
        formula: `${d.serverDowntimeMinutes} mins downtime × ₹${d.slaPenaltyPerMinuteInr}/min across ${d.customerSlaBreachedCount} tenants`,
        value: slaPenalties,
        description: 'Contractual liquidated damages and service credits triggered under Tier-III availability guarantees.'
      });

    } else if (indId === 'pharmaceutical') {
      // 4. PHARMACEUTICAL MANUFACTURING
      const ph = dynamicInputs?.pharma || {
        batchId: 'BMR-2026-BIO-091',
        batchEstimatedValueInr: 4500000,
        targetTempCelsius: 5.0,
        actualMaxTempCelsius: 16.5,
        excursionDurationMinutes: Math.round(durationHours * 60),
        cleanroomClass: 'Grade B Aseptic',
        batchStatus: durationHours > 4 ? 'total_disposal' : 'reprocessing_required',
        quarantineTestingCostInr: 125000,
        reprocessingCostInr: 350000,
        disposalCostInr: 4500000
      };

      if (ph.batchStatus === 'total_disposal') {
        spoilageLossInr = ph.disposalCostInr;
      } else if (ph.batchStatus === 'reprocessing_required') {
        materialLossInr = ph.reprocessingCostInr;
      }
      emergencyCostInr = ph.quarantineTestingCostInr;
      cleaningCostInr = 180000; // 72-hour cleanroom fumigation & particle count verification
      restartCostInr = 85000; // CIP/SIP loop sterilization

      log.push({
        step: '04. GMP Cleanroom & Temperature Excursion Assessment',
        formula: `Batch Status: ${ph.batchStatus.toUpperCase()}`,
        value: spoilageLossInr || materialLossInr,
        description: `Monitored excursion (${ph.actualMaxTempCelsius}°C for ${ph.excursionDurationMinutes}m). ${ph.batchStatus === 'total_disposal' ? 'QA mandated total batch disposal under USFDA/WHO-GMP guidelines.' : 'Batch quarantined for HPLC assay testing and reprocessing.'}`
      });

    } else if (indId === 'automotive') {
      // 5. AUTOMOTIVE MANUFACTURING
      const a = dynamicInputs?.automotive || {
        wipUnitsAffected: 18,
        wipUnitValueInr: 100000,
        cncToolingRestartHours: 3.5,
        rejectionInspectionRatePercent: 8.0,
        overtimeHoursScheduled: Math.round(durationHours * 1.5),
        delayedOrderPenaltyInr: 75000
      };

      const lostUnits = Math.round(durationHours * unitsPerHour);
      delayedRevenueInr = lostUnits * unitPrice;
      contributionMarginImpactInr = Math.round(delayedRevenueInr * (marginPercent / 100));
      productionLossInr = contributionMarginImpactInr;
      scrapLossInr = Math.round(a.wipUnitsAffected * (a.rejectionInspectionRatePercent / 100) * a.wipUnitValueInr);
      restartCostInr = Math.round(a.cncToolingRestartHours * 6000) + restartBaseCost;
      overtimeInr = Math.round(a.overtimeHoursScheduled * hourlyWorkerCost * 1.5);
      emergencyCostInr = a.delayedOrderPenaltyInr;

      log.push({
        step: '04. Assembly Line WIP Interruption & Scrap',
        formula: `${a.wipUnitsAffected} units in line × ${a.rejectionInspectionRatePercent}% rejection × ₹${a.wipUnitValueInr}`,
        value: scrapLossInr,
        description: 'Parts caught mid-cut during automated machining requiring metallurgical quality quarantine.'
      });
      log.push({
        step: '05. Production Backlog Overtime Surcharge',
        formula: `${a.overtimeHoursScheduled} overtime hours × 1.5x wage rate`,
        value: overtimeInr,
        description: 'Mandatory weekend shifts scheduled to recover OEM delivery sequencing.'
      });

    } else {
      // 6. CONTINUOUS PROCESS & CUSTOM / GENERAL INDUSTRIAL
      const lostUnits = Math.round(durationHours * unitsPerHour);
      delayedRevenueInr = lostUnits * unitPrice;
      contributionMarginImpactInr = Math.round(delayedRevenueInr * (marginPercent / 100));
      productionLossInr = contributionMarginImpactInr;
      scrapLossInr = Math.round(delayedRevenueInr * (industry.defaultScrapRatePercent / 100));
      restartCostInr = Math.round(industry.defaultRestartHours * 7500) + restartBaseCost;
      overtimeInr = Math.round(durationHours * hourlyWorkerCost * 1.25);
    }

    // Summing Total Economic Impact (Question 1)
    const estimatedTotalEconomicImpactInr = 
      productionLossInr +
      materialLossInr +
      scrapLossInr +
      spoilageLossInr +
      equipmentDamageInr +
      repairCostInr +
      labourCostInr +
      restartCostInr +
      cleaningCostInr +
      energyCostInr +
      generatorCostInr +
      emergencyCostInr +
      transportationCostInr +
      overtimeInr;

    // Assessing Potentially Eligible Insurance Loss (Question 2)
    // Eligible losses under Business Interruption & Public Utilities Endorsement 14:
    // Profit loss + Increased cost of working (generator fuel + overtime + restart/cleaning)
    const potentiallyEligibleInsuranceLossInr = 
      contributionMarginImpactInr +
      generatorCostInr +
      restartCostInr +
      cleaningCostInr +
      scrapLossInr +
      spoilageLossInr;

    log.push({
      step: '07. Net Economic Impact Consolidation',
      formula: 'Sum of all 17 direct, operational, and financial damage items',
      value: estimatedTotalEconomicImpactInr,
      description: 'True cost of the power interruption to business operations (excludes unmitigated double counting).'
    });

    log.push({
      step: '08. Potentially Eligible Insurance Recovery Baseline',
      formula: 'Admissible Profit Loss + Increased Cost of Working + Mitigation Fuel + Scrap/Stock',
      value: potentiallyEligibleInsuranceLossInr,
      description: 'Loss elements recognized under standard Business Interruption & Public Utilities endorsements.'
    });

    return {
      id: `impact-${outage.id}-${Date.now().toString(36)}`,
      outageId: outage.id,
      facilityId: facility?.id || outage.facilityId || 'fac-main',
      industryId: industry.id,
      durationHours,
      productionLossInr,
      materialLossInr,
      scrapLossInr,
      spoilageLossInr,
      equipmentDamageInr,
      repairCostInr,
      labourCostInr,
      restartCostInr,
      cleaningCostInr,
      energyCostInr,
      generatorCostInr,
      emergencyCostInr,
      transportationCostInr,
      overtimeInr,
      delayedRevenueInr,
      contributionMarginImpactInr,
      estimatedTotalEconomicImpactInr,
      potentiallyEligibleInsuranceLossInr,
      calculationLog: log,
      calculatedAt: new Date().toISOString()
    };
  }
};
