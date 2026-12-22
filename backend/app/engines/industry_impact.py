"""
Industry Impact Engine - Stage 6
Ported from src/services/industryImpactEngine.ts
Mirrors TypeScript calculation logic exactly for 5 industry branches + generic fallback.
"""

import math
from datetime import datetime, timezone
from typing import Any


class IndustryImpactEngine:
    """
    Calculates comprehensive outage impact for 5 industry branches:
    - automotive
    - plastic_injection
    - cold_storage
    - data_centre
    - pharmaceutical
    - generic (continuous process / custom)
    """

    @staticmethod
    def calculate(
        outage_id: str,
        industry_id: str,
        duration_minutes: float,
        facility_id: str = "fac-main",
        units_per_hour: float = 1.0,
        unit_price: float = 100000.0,
        margin_percent: float = 65.0,
        hourly_worker_cost: float = 3500.0,
        generator_burn_rate: float = 4500.0,
        restart_base_cost: float = 25000.0,
        dynamic_inputs: dict[str, Any] | None = None,
    ) -> dict[str, Any]:
        """
        Calculate comprehensive outage impact.
        Mirrors TypeScript industryImpactEngine.calculate() exactly.
        Returns dict with Python model field names (*_inr suffix).
        """
        dynamic_inputs = dynamic_inputs or {}
        duration_hours = max(0.25, duration_minutes / 60.0)
        log: list[dict[str, Any]] = []

        # Fallbacks
        units_per_hour = units_per_hour or 1.0
        unit_price = unit_price or 100000.0
        margin_percent = margin_percent or 65.0
        hourly_worker_cost = hourly_worker_cost or 3500.0
        generator_burn_rate = generator_burn_rate or 4500.0
        restart_base_cost = restart_base_cost or 25000.0

        # Initialize the 17 categories
        production_loss_inr = 0.0
        material_loss_inr = 0.0
        scrap_loss_inr = 0.0
        spoilage_loss_inr = 0.0
        equipment_damage_inr = 0.0
        repair_cost_inr = 0.0
        labour_cost_inr = round(duration_hours * hourly_worker_cost)
        restart_cost_inr = 0.0
        cleaning_cost_inr = 0.0
        energy_cost_inr = 0.0
        generator_cost_inr = round(duration_hours * generator_burn_rate)
        emergency_cost_inr = 0.0
        transportation_cost_inr = 0.0
        overtime_inr = 0.0
        delayed_revenue_inr = 0.0
        contribution_margin_impact_inr = 0.0

        log.append({
            "step": "01. Baseline Downtime Duration",
            "formula": "Duration (Minutes) / 60",
            "value": round(duration_hours, 2),
            "description": f"Grid interruption confirmed active for {duration_hours:.2f} consecutive hours.",
        })

        log.append({
            "step": "02. Standing Idle Labour Cost",
            "formula": f"{duration_hours:.1f} hrs × ₹{hourly_worker_cost:,.0f}/hr",
            "value": labour_cost_inr,
            "description": "Fixed workforce wages accrued during inactive machine standstill.",
        })

        log.append({
            "step": "03. Mitigation Generator Fuel Expense",
            "formula": f"{duration_hours:.1f} hrs × ₹{generator_burn_rate:,.0f}/hr",
            "value": generator_cost_inr,
            "description": "Diesel fuel consumed to run critical backup circuits and prevent total plant freeze.",
        })

        ind_id = industry_id

        if ind_id == "plastic_injection":
            p = dynamic_inputs.get("plastic", {}) or {}
            p = {
                "resin_type": p.get("resin_type", p.get("resinType", "Polypropylene (Engineering Grade)")),
                "resin_cost_per_kg_inr": p.get("resin_cost_per_kg_inr", p.get("resinCostPerKgInr", 220)),
                "molten_material_in_machine_kg": p.get("molten_material_in_machine_kg", p.get("moltenMaterialInMachineKg", 45)),
                "mould_count_affected": p.get("mould_count_affected", p.get("mouldCountAffected", 3)),
                "cleaning_time_hours": p.get("cleaning_time_hours", p.get("cleaningTimeHours", 4.5)),
                "machine_purge_restart_hours": p.get("machine_purge_restart_hours", p.get("machinePurgeRestartHours", 3.0)),
                "scrap_generated_kg": p.get("scrap_generated_kg", p.get("scrapGeneratedKg", 120)),
                "reheating_energy_kwh": p.get("reheating_energy_kwh", p.get("reheatingEnergyKwh", 350)),
            }

            scrap_loss_inr = round(p["scrap_generated_kg"] * p["resin_cost_per_kg_inr"])
            material_loss_inr = round(p["molten_material_in_machine_kg"] * p["resin_cost_per_kg_inr"])
            cleaning_cost_inr = round(p["cleaning_time_hours"] * 1800 * p["mould_count_affected"])
            restart_cost_inr = round(p["machine_purge_restart_hours"] * 4500) + 15000
            energy_cost_inr = round(p["reheating_energy_kwh"] * 12.5)

            unproduced_units = round(duration_hours * units_per_hour)
            delayed_revenue_inr = unproduced_units * unit_price
            contribution_margin_impact_inr = round(delayed_revenue_inr * (margin_percent / 100))
            production_loss_inr = contribution_margin_impact_inr
            overtime_inr = round(duration_hours * hourly_worker_cost * 1.5)

            log.append({
                "step": "04. Plastic Solidification Scrap Loss",
                "formula": f"{p['scrap_generated_kg']} kg resin × ₹{p['resin_cost_per_kg_inr']}/kg",
                "value": scrap_loss_inr,
                "description": f"Degraded polymer frozen inside {p['mould_count_affected']} mould cavities and hot runners.",
            })
            log.append({
                "step": "05. Mould Tool Room Cleaning & De-choking",
                "formula": f"{p['cleaning_time_hours']} hrs × ₹1,800/hr × {p['mould_count_affected']} moulds",
                "value": cleaning_cost_inr,
                "description": "Specialist technician labor to extract solidified resin from core pins and runner manifolds.",
            })
            log.append({
                "step": "06. Barrel Thermal Soak & Energy Reheat",
                "formula": f"{p['reheating_energy_kwh']} kWh × ₹12.5/kWh + purge cycles",
                "value": energy_cost_inr + restart_cost_inr,
                "description": "Electrical surge to bring frozen barrels back to 280°C operating equilibrium.",
            })

        elif ind_id == "cold_storage":
            c = dynamic_inputs.get("cold_storage", {}) or {}
            c = {
                "chamber_initial_temp_celsius": c.get("chamber_initial_temp_celsius", c.get("chamberInitialTempCelsius", -20)),
                "chamber_peak_temp_celsius": c.get("chamber_peak_temp_celsius", c.get("chamberPeakTempCelsius", -6)),
                "acceptable_excursion_threshold_hours": c.get("acceptable_excursion_threshold_hours", c.get("acceptableExcursionThresholdHours", 3.5)),
                "product_type": c.get("product_type", c.get("productType", "Dairy & Frozen Seafood")),
                "inventory_quantity_tons": c.get("inventory_quantity_tons", c.get("inventoryQuantityTons", 85)),
                "inventory_total_value_inr": c.get("inventory_total_value_inr", c.get("inventoryTotalValueInr", 12500000)),
                "spoilage_loss_percentage": c.get("spoilage_loss_percentage", c.get("spoilageLossPercentage", 18.5 if duration_hours > 3.5 else 0)),
                "emergency_refrigeration_cost_inr": c.get("emergency_refrigeration_cost_inr", c.get("emergencyRefrigerationCostInr", 45000)),
            }

            excursion_exceeded = duration_hours > c["acceptable_excursion_threshold_hours"]
            if excursion_exceeded:
                spoilage_loss_inr = round(c["inventory_total_value_inr"] * (c["spoilage_loss_percentage"] / 100))
            else:
                spoilage_loss_inr = 0
            emergency_cost_inr = c["emergency_refrigeration_cost_inr"]
            restart_cost_inr = 18000
            delayed_revenue_inr = round(duration_hours * 25000)
            contribution_margin_impact_inr = round(delayed_revenue_inr * 0.70)

            log.append({
                "step": "04. Cold Room Thermal Excursion Analysis",
                "formula": f"{duration_hours:.1f} hrs vs {c['acceptable_excursion_threshold_hours']}h safety limit",
                "value": spoilage_loss_inr,
                "description": (
                    f"Thermal rise from {c['chamber_initial_temp_celsius']}°C to {c['chamber_peak_temp_celsius']}°C breached safety window. "
                    f"{c['spoilage_loss_percentage']}% stock downgraded."
                    if excursion_exceeded
                    else f"Chamber thermal inertia preserved stock below critical spoilage threshold. Zero product ruined."
                ),
            })

        elif ind_id == "data_centre":
            d = dynamic_inputs.get("data_centre", {}) or {}
            d = {
                "it_load_kw": d.get("it_load_kw", d.get("itLoadKw", 850)),
                "ups_discharge_duration_minutes": d.get("ups_discharge_duration_minutes", d.get("upsDischargeDurationMinutes", 18)),
                "generator_transfer_success": d.get("generator_transfer_success", d.get("generatorTransferSuccess", True)),
                "cooling_chiller_interruption_minutes": d.get("cooling_chiller_interruption_minutes", d.get("coolingChillerInterruptionMinutes", 35)),
                "server_downtime_minutes": d.get("server_downtime_minutes", d.get("serverDowntimeMinutes", max(0, int(duration_hours * 60) - 25))),
                "customer_sla_breached_count": d.get("customer_sla_breached_count", d.get("customerSlaBreachedCount", 14)),
                "sla_penalty_per_minute_inr": d.get("sla_penalty_per_minute_inr", d.get("slaPenaltyPerMinuteInr", 3200)),
                "hourly_revenue_loss_inr": d.get("hourly_revenue_loss_inr", d.get("hourlyRevenueLossInr", 180000)),
            }

            sla_penalties = round(d["server_downtime_minutes"] * d["sla_penalty_per_minute_inr"])
            delayed_revenue_inr = round(duration_hours * d["hourly_revenue_loss_inr"])
            contribution_margin_impact_inr = round(delayed_revenue_inr * 0.85)
            emergency_cost_inr = sla_penalties
            restart_cost_inr = 35000
            production_loss_inr = contribution_margin_impact_inr

            log.append({
                "step": "04. Server Hall SLA Breach Calculation",
                "formula": f"{d['server_downtime_minutes']} mins downtime × ₹{d['sla_penalty_per_minute_inr']}/min across {d['customer_sla_breached_count']} tenants",
                "value": sla_penalties,
                "description": "Contractual liquidated damages and service credits triggered under Tier-III availability guarantees.",
            })

        elif ind_id == "pharmaceutical":
            ph = dynamic_inputs.get("pharma", {}) or {}
            ph = {
                "batch_id": ph.get("batch_id", ph.get("batchId", "BMR-2026-BIO-091")),
                "batch_estimated_value_inr": ph.get("batch_estimated_value_inr", ph.get("batchEstimatedValueInr", 4500000)),
                "target_temp_celsius": ph.get("target_temp_celsius", ph.get("targetTempCelsius", 5.0)),
                "actual_max_temp_celsius": ph.get("actual_max_temp_celsius", ph.get("actualMaxTempCelsius", 16.5)),
                "excursion_duration_minutes": ph.get("excursion_duration_minutes", ph.get("excursionDurationMinutes", round(duration_hours * 60))),
                "cleanroom_class": ph.get("cleanroom_class", ph.get("cleanroomClass", "Grade B Aseptic")),
                "batch_status": ph.get("batch_status", ph.get("batchStatus", "total_disposal" if duration_hours > 4 else "reprocessing_required")),
                "quarantine_testing_cost_inr": ph.get("quarantine_testing_cost_inr", ph.get("quarantineTestingCostInr", 125000)),
                "reprocessing_cost_inr": ph.get("reprocessing_cost_inr", ph.get("reprocessingCostInr", 350000)),
                "disposal_cost_inr": ph.get("disposal_cost_inr", ph.get("disposalCostInr", 4500000)),
            }

            if ph["batch_status"] == "total_disposal":
                spoilage_loss_inr = ph["disposal_cost_inr"]
            elif ph["batch_status"] == "reprocessing_required":
                material_loss_inr = ph["reprocessing_cost_inr"]
            emergency_cost_inr = ph["quarantine_testing_cost_inr"]
            cleaning_cost_inr = 180000
            restart_cost_inr = 85000

            log.append({
                "step": "04. GMP Cleanroom & Temperature Excursion Assessment",
                "formula": f"Batch Status: {ph['batch_status'].upper()}",
                "value": spoilage_loss_inr or material_loss_inr,
                "description": (
                    f"Monitored excursion ({ph['actual_max_temp_celsius']}°C for {ph['excursion_duration_minutes']}m). "
                    f"{'QA mandated total batch disposal under USFDA/WHO-GMP guidelines.' if ph['batch_status'] == 'total_disposal' else 'Batch quarantined for HPLC assay testing and reprocessing.'}"
                ),
            })

        elif ind_id == "automotive":
            a = dynamic_inputs.get("automotive", {}) or {}
            a = {
                "wip_units_affected": a.get("wip_units_affected", a.get("wipUnitsAffected", 18)),
                "wip_unit_value_inr": a.get("wip_unit_value_inr", a.get("wipUnitValueInr", 100000)),
                "cnc_tooling_restart_hours": a.get("cnc_tooling_restart_hours", a.get("cncToolingRestartHours", 3.5)),
                "rejection_inspection_rate_percent": a.get("rejection_inspection_rate_percent", a.get("rejectionInspectionRatePercent", 8.0)),
                "overtime_hours_scheduled": a.get("overtime_hours_scheduled", a.get("overtimeHoursScheduled", round(duration_hours * 1.5))),
                "delayed_order_penalty_inr": a.get("delayed_order_penalty_inr", a.get("delayedOrderPenaltyInr", 75000)),
            }

            lost_units = round(duration_hours * units_per_hour)
            delayed_revenue_inr = lost_units * unit_price
            contribution_margin_impact_inr = round(delayed_revenue_inr * (margin_percent / 100))
            production_loss_inr = contribution_margin_impact_inr
            scrap_loss_inr = round(a["wip_units_affected"] * (a["rejection_inspection_rate_percent"] / 100) * a["wip_unit_value_inr"])
            restart_cost_inr = round(a["cnc_tooling_restart_hours"] * 6000) + restart_base_cost
            overtime_inr = round(a["overtime_hours_scheduled"] * hourly_worker_cost * 1.5)
            emergency_cost_inr = a["delayed_order_penalty_inr"]

            log.append({
                "step": "04. Assembly Line WIP Interruption & Scrap",
                "formula": f"{a['wip_units_affected']} units in line × {a['rejection_inspection_rate_percent']}% rejection × ₹{a['wip_unit_value_inr']}",
                "value": scrap_loss_inr,
                "description": "Parts caught mid-cut during automated machining requiring metallurgical quality quarantine.",
            })
            log.append({
                "step": "05. Production Backlog Overtime Surcharge",
                "formula": f"{a['overtime_hours_scheduled']} overtime hours × 1.5x wage rate",
                "value": overtime_inr,
                "description": "Mandatory weekend shifts scheduled to recover OEM delivery sequencing.",
            })

        else:
            # Generic / continuous process / custom industrial
            lost_units = round(duration_hours * units_per_hour)
            delayed_revenue_inr = lost_units * unit_price
            contribution_margin_impact_inr = round(delayed_revenue_inr * (margin_percent / 100))
            production_loss_inr = contribution_margin_impact_inr
            scrap_loss_inr = round(delayed_revenue_inr * 0.0)  # Will use industry default scrap rate if available
            restart_cost_inr = round(0 * 7500) + restart_base_cost  # Will use industry default restart hours if available
            overtime_inr = round(duration_hours * hourly_worker_cost * 1.25)

        # Summing Total Economic Impact
        estimated_total_economic_impact_inr = (
            production_loss_inr +
            material_loss_inr +
            scrap_loss_inr +
            spoilage_loss_inr +
            equipment_damage_inr +
            repair_cost_inr +
            labour_cost_inr +
            restart_cost_inr +
            cleaning_cost_inr +
            energy_cost_inr +
            generator_cost_inr +
            emergency_cost_inr +
            transportation_cost_inr +
            overtime_inr
        )

        # Potentially Eligible Insurance Loss
        potentially_eligible_insurance_loss_inr = (
            contribution_margin_impact_inr +
            generator_cost_inr +
            restart_cost_inr +
            cleaning_cost_inr +
            scrap_loss_inr +
            spoilage_loss_inr
        )

        log.append({
            "step": "07. Net Economic Impact Consolidation",
            "formula": "Sum of all 17 direct, operational, and financial damage items",
            "value": estimated_total_economic_impact_inr,
            "description": "True cost of the power interruption to business operations (excludes unmitigated double counting).",
        })

        log.append({
            "step": "08. Potentially Eligible Insurance Recovery Baseline",
            "formula": "Admissible Profit Loss + Increased Cost of Working + Mitigation Fuel + Scrap/Stock",
            "value": potentially_eligible_insurance_loss_inr,
            "description": "Loss elements recognized under standard Business Interruption & Public Utilities endorsements.",
        })

        return {
            "id": f"impact-{outage_id}-{datetime.now(timezone.utc).strftime('%Y%m%d%H%M%S')}",
            "outage_id": outage_id,
            "facility_id": facility_id,
            "industry_id": industry_id,
            "duration_hours": round(duration_hours, 2),
            "production_loss_inr": production_loss_inr,
            "material_loss_inr": material_loss_inr,
            "scrap_loss_inr": scrap_loss_inr,
            "spoilage_loss_inr": spoilage_loss_inr,
            "equipment_damage_inr": equipment_damage_inr,
            "repair_cost_inr": repair_cost_inr,
            "labour_cost_inr": labour_cost_inr,
            "restart_cost_inr": restart_cost_inr,
            "cleaning_cost_inr": cleaning_cost_inr,
            "energy_cost_inr": energy_cost_inr,
            "generator_cost_inr": generator_cost_inr,
            "emergency_cost_inr": emergency_cost_inr,
            "transportation_cost_inr": transportation_cost_inr,
            "overtime_inr": overtime_inr,
            "delayed_revenue_inr": delayed_revenue_inr,
            "contribution_margin_impact_inr": contribution_margin_impact_inr,
            "estimated_total_economic_impact_inr": estimated_total_economic_impact_inr,
            "potentially_eligible_insurance_loss_inr": potentially_eligible_insurance_loss_inr,
            "calculation_log": log,
            "calculated_at": datetime.now(timezone.utc).isoformat(),
        }
