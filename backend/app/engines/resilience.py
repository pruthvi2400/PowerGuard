"""
Resilience Engine - Stage 7
Ported from src/services/resilienceEngine.ts
Industrial Resilience, What-If Simulation, Backup Optimization,
Digital Twin, and Carbon/Environmental Impact calculations.
"""

import math
from datetime import datetime, timezone
from typing import Any


class ResilienceEngine:
    """
    Computes the 0 - 100 Industrial Resilience Score across 8 operational pillars,
    runs what-if scenario comparisons, digital twin simulation, backup load
    optimization, and carbon/environmental impact calculations.
    """

    # ------------------------------------------------------------------
    # 1. Resilience Metrics (0 - 100 across 8 pillars)
    # ------------------------------------------------------------------
    @staticmethod
    def calculate_resilience_metrics(params: dict[str, Any] | None = None) -> dict[str, Any]:
        p = {
            "has_backup_generator": (params or {}).get("hasBackupGenerator", True),
            "has_ups": (params or {}).get("hasUps", True),
            "active_policies_count": (params or {}).get("activePoliciesCount", 3),
            "evidence_coverage_percent": (params or {}).get("evidenceCoveragePercent", 78),
            "average_outage_duration_hours": (params or {}).get("averageOutageDurationHours", 2.4),
            "mttr_minutes": (params or {}).get("mttrMinutes", 45),
            "power_quality_score": (params or {}).get("powerQualityScore", 88),
        }

        # 1. Electrical Resilience
        electrical_resilience = 76

        # 2. Production Resilience
        production_resilience = 68

        # 3. Backup Power Readiness
        backup_power_readiness = round(
            (50 if p["has_backup_generator"] else 0)
            + (35 if p["has_ups"] else 0)
            + 10
        )

        # 4. Equipment Resilience
        equipment_resilience = 72

        # 5. Power Quality Readiness
        power_quality_readiness = round(p["power_quality_score"] * 0.9)

        # 6. Insurance Readiness
        insurance_readiness = min(100, round(p["active_policies_count"] * 28 + 10))

        # 7. Recovery Speed Readiness
        recovery_speed_readiness = max(
            30, min(95, round(100 - p["mttr_minutes"] * 0.6))
        )

        # 8. Evidence Vault Readiness
        evidence_vault_readiness = round(p["evidence_coverage_percent"])

        # Weighted Overall Score
        overall_score = round(
            electrical_resilience * 0.15
            + production_resilience * 0.12
            + backup_power_readiness * 0.20
            + equipment_resilience * 0.10
            + power_quality_readiness * 0.10
            + insurance_readiness * 0.13
            + recovery_speed_readiness * 0.10
            + evidence_vault_readiness * 0.10
        )

        return {
            "overallScore": overall_score,
            "electricalResilience": electrical_resilience,
            "productionResilience": production_resilience,
            "backupPowerReadiness": backup_power_readiness,
            "equipmentResilience": equipment_resilience,
            "powerQualityReadiness": power_quality_readiness,
            "insuranceReadiness": insurance_readiness,
            "recoverySpeedReadiness": recovery_speed_readiness,
            "evidenceVaultReadiness": evidence_vault_readiness,
            "lastAssessedAt": datetime.now(timezone.utc).isoformat(),
            "keyVulnerabilities": [
                "Main 33kV incoming breaker lacks automated dual-source transfer switch (ATS)",
                "Ultrasonic mould cleaning turnaround time (6.5 hrs) extends line restart backlog",
                "Raw material PP inventory buffer limited to 3 operational production shifts",
            ],
            "recommendedImprovements": [
                "Install 250 kVA fast-switching Battery Energy Storage System (BESS) for zero-second ride-through",
                "Implement automated thermal runner shut-off to prevent plastic resin freezing during line sags",
                "Upload certified asset maintenance registers to increase Evidence Readiness above 85%",
            ],
        }

    # ------------------------------------------------------------------
    # 2. What-If Comparison (5 backup scenarios)
    # ------------------------------------------------------------------
    @staticmethod
    def run_what_if_comparison(duration_hours: float = 3.0) -> list[dict[str, Any]]:
        nominal_rate_units_per_hr = 120
        contribution_margin_per_unit = 285
        idle_worker_cost_per_hr = 3200
        base_scrap_kg = 45
        scrap_cost_per_kg = 118

        scenarios = [
            {
                "id": "sc-1",
                "name": "Scenario A: No Backup Power (Baseline Exposure)",
                "type": "no_backup",
            },
            {
                "id": "sc-2",
                "name": "Scenario B: Captive Diesel Generator (750 kVA)",
                "type": "diesel_generator",
            },
            {
                "id": "sc-3",
                "name": "Scenario C: UPS Seamless + Diesel Generator",
                "type": "ups_and_generator",
            },
            {
                "id": "sc-4",
                "name": "Scenario D: Alternate Redundant Production Line",
                "type": "alternate_line",
            },
            {
                "id": "sc-5",
                "name": "Scenario E: Hybrid BESS (Battery Storage) + Rooftop Solar",
                "type": "hybrid_bess_solar",
            },
        ]

        results = []
        for sc in scenarios:
            downtime_hours = duration_hours
            units_lost_ratio = 1.0
            scrap_ratio = 1.0
            fuel_hourly = 0
            repair_risk = 280000
            resilience = 42
            carbon_kg = 0

            if sc["type"] == "no_backup":
                downtime_hours = duration_hours + 1.5
                units_lost_ratio = 1.0
                scrap_ratio = 1.0
                fuel_hourly = 0
                repair_risk = 280000
                resilience = 38
                carbon_kg = base_scrap_kg * 1.95
            elif sc["type"] == "diesel_generator":
                downtime_hours = 0.5
                units_lost_ratio = 0.25
                scrap_ratio = 0.35
                fuel_hourly = 4200
                repair_risk = 45000
                resilience = 78
                carbon_kg = (duration_hours * 38 * 2.68) + (base_scrap_kg * 0.35 * 1.95)
            elif sc["type"] == "ups_and_generator":
                downtime_hours = 0.1
                units_lost_ratio = 0.05
                scrap_ratio = 0.05
                fuel_hourly = 4200
                repair_risk = 12000
                resilience = 92
                carbon_kg = (duration_hours * 38 * 2.68) + (base_scrap_kg * 0.05 * 1.95)
            elif sc["type"] == "alternate_line":
                downtime_hours = duration_hours * 0.6
                units_lost_ratio = 0.55
                scrap_ratio = 0.8
                fuel_hourly = 800
                repair_risk = 95000
                resilience = 65
                carbon_kg = base_scrap_kg * 0.8 * 1.95
            elif sc["type"] == "hybrid_bess_solar":
                downtime_hours = 0.0
                units_lost_ratio = 0.02
                scrap_ratio = 0.0
                fuel_hourly = 0
                repair_risk = 5000
                resilience = 96
                carbon_kg = 8

            units_lost = round(downtime_hours * nominal_rate_units_per_hr * units_lost_ratio)
            prod_loss = round(units_lost * contribution_margin_per_unit)
            labour_cost = round(
                downtime_hours * idle_worker_cost_per_hr * (1 if units_lost_ratio > 0.5 else 0.2)
            )
            material_scrap = round(base_scrap_kg * scrap_ratio * scrap_cost_per_kg)
            fuel_total = round(duration_hours * fuel_hourly)

            gross_loss = prod_loss + labour_cost + material_scrap + fuel_total + repair_risk
            net_loss = gross_loss - (duration_hours * 180 * 9.2)
            potential_recovery = round(net_loss * 0.65)

            results.append({
                "scenarioId": sc["id"],
                "scenarioName": sc["name"],
                "backupType": sc["type"],
                "downtimeHours": round(downtime_hours * 10) / 10,
                "productionUnitsLost": units_lost,
                "materialScrapKg": round(base_scrap_kg * scrap_ratio),
                "labourCostInr": labour_cost,
                "fuelOrEnergyCostInr": fuel_total,
                "repairRiskCostInr": repair_risk,
                "grossEconomicLossInr": max(0, gross_loss),
                "netEconomicLossInr": max(0, net_loss),
                "potentialInsuranceRecoveryInr": max(0, potential_recovery),
                "resilienceScore": resilience,
                "carbonEmissionKgCo2": round(carbon_kg),
            })

        return results

    # ------------------------------------------------------------------
    # 3. Digital Twin Simulation
    # ------------------------------------------------------------------
    @staticmethod
    def simulate_digital_twin(params: dict[str, Any]) -> dict[str, Any]:
        shift_minutes = params["shiftHours"] * 60
        outage_minutes = params["outageDurationHours"] * 60
        effective_operating_minutes = max(0, shift_minutes - outage_minutes - params["restartPurgeMinutes"])

        nominal_total_units = round((params["nominalUnitsPerHour"] / 60) * shift_minutes)
        simulated_units = round((params["nominalUnitsPerHour"] / 60) * effective_operating_minutes)
        deficit = max(0, nominal_total_units - simulated_units)

        total_scrap_kg = round(params["activeMachines"] * params["scrapPerMachineKg"])
        margin_lost = round(deficit * (params["sellingPricePerUnitInr"] - params["variableCostPerUnitInr"]))
        idle_labour = round(
            params["activeMachines"]
            * params["operatorsPerMachine"]
            * 320
            * params["outageDurationHours"]
        )

        return {
            "actualOutputUnits": simulated_units,
            "expectedNominalUnits": nominal_total_units,
            "outputDeficitUnits": deficit,
            "scrapIncurredKg": total_scrap_kg,
            "labourCostInr": idle_labour,
            "netMarginLostInr": margin_lost,
            "restartRecoveryMinutes": params["restartPurgeMinutes"],
        }

    # ------------------------------------------------------------------
    # 4. Backup Power Optimization & Load Priority Allocation
    # ------------------------------------------------------------------
    @staticmethod
    def optimize_backup_loads(total_generator_capacity_kva: float = 750.0) -> dict[str, Any]:
        allocations = [
            {"category": "Mould Hot Runners & Chiller Loop", "priority": "Critical", "loadKw": 180, "supported": True},
            {"category": "Main Injection Machine Hydraulic Servo", "priority": "Critical", "loadKw": 220, "supported": True},
            {"category": "Cleanroom HVAC & Air Handling", "priority": "High", "loadKw": 95, "supported": True},
            {"category": "Part Handling Robots & Conveyors", "priority": "Medium", "loadKw": 45, "supported": True},
            {"category": "Warehouse Secondary Lighting & Admin", "priority": "Low", "loadKw": 60, "supported": False},
            {"category": "Auxiliary Resin Dehumidifying Dryers", "priority": "Low", "loadKw": 55, "supported": False},
        ]

        return {
            "criticalLoadPreservedKw": 495,
            "backupDurationHoursAtFullTank": 18.5,
            "hourlyFuelBurnLiters": 38,
            "loadAllocations": allocations,
        }

    # ------------------------------------------------------------------
    # 5. Carbon & Environmental Impact
    # ------------------------------------------------------------------
    @staticmethod
    def calculate_carbon_impact(outage_duration_hours: float, scrap_kg: float = 45.0) -> dict[str, Any]:
        diesel_liters = round(outage_duration_hours * 38)
        generator_co2 = round(diesel_liters * 2.68)
        scrap_co2 = round(scrap_kg * 1.95)
        avoided_kwh = round(outage_duration_hours * 180)
        avoided_grid_co2 = round(avoided_kwh * 0.82)

        net_carbon = max(0, generator_co2 + scrap_co2 - avoided_grid_co2)
        trees_needed = math.ceil(net_carbon / 21)

        return {
            "incidentId": "INC-CARBON-CURRENT",
            "generatorFuelLiters": diesel_liters,
            "generatorCarbonEmissionKgCo2": generator_co2,
            "wastedMaterialKg": scrap_kg,
            "materialScrapEmbodiedCo2Kg": scrap_co2,
            "avoidedGridEnergyKwh": avoided_kwh,
            "avoidedGridCarbonKgCo2": avoided_grid_co2,
            "netAdditionalCarbonKgCo2": net_carbon,
            "equivalentTreesOffsetNeeded": trees_needed,
        }
