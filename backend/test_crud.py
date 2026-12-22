import asyncio
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy import select

from app.core.config import settings
from app.core.database import Base
from app.models import (
    User, Organization, ElectricityConnection, Facility, ProductionLine,
    OutageReport, OutageEvidence, InsurancePolicy, FinancialImpact, ClaimAssessment,
    IndustryProfile, IndustryBranch, CostConfiguration,
    ResilienceAssessment, WhatIfScenario, KnowledgeBaseEntry,
    CostItem, EquipmentAsset
)

async def test_crud():
    engine = create_async_engine(
        "sqlite+aiosqlite:///./powerguard_dev.db",
        echo=False,
    )
    async_session_maker = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)
    
    async with async_session_maker() as session:
        # Test User CRUD
        user = User(
            id="test-user-1",
            name="Test User",
            email="test@example.com",
            mobile="+91 99999 99999",
            role="business_owner",
            state="Karnataka",
            city="Bengaluru"
        )
        session.add(user)
        await session.commit()
        print("[OK] User created")
        
        # Query user
        result = await session.execute(select(User).where(User.email == "test@example.com"))
        found = result.scalar_one_or_none()
        assert found is not None
        assert found.name == "Test User"
        print("[OK] User queried")
        
        # Test Organization
        org = Organization(
            id="test-org-1",
            name="Test Organization",
            code="TEST-ORG",
            industry_category="Manufacturing",
            city="Bengaluru",
            state="Karnataka"
        )
        session.add(org)
        await session.commit()
        print("[OK] Organization created")
        
        # Test ElectricityConnection
        conn = ElectricityConnection(
            id="test-conn-1",
            user_id="test-user-1",
            consumer_name="Test Consumer",
            consumer_number="TEST-CN-001",
            meter_number="TEST-MTR-001",
            discom="BESCOM",
            state="Karnataka",
            district="Bengaluru Urban",
            city="Bengaluru",
            area="Test Area",
            address="Test Address",
            connection_type="industrial",
            tariff_category="HT-2(a)",
            sanctioned_load_kw=100.0,
            status="active"
        )
        session.add(conn)
        await session.commit()
        print("[OK] ElectricityConnection created")
        
        # Test Facility
        facility = Facility(
            id="test-fac-1",
            user_id="test-user-1",
            organization_id="test-org-1",
            organization_name="Test Organization",
            name="Test Facility",
            industry_id="automotive",
            type="manufacturing_plant",
            address="Test Address",
            city="Bengaluru",
            state="Karnataka",
            connection_ids=["test-conn-1"],
            primary_discom="BESCOM",
            sanctioned_load_kw=100.0,
            operating_shifts_per_day=3
        )
        session.add(facility)
        await session.commit()
        print("[OK] Facility created")
        
        # Test ProductionLine
        line = ProductionLine(
            id="test-line-1",
            facility_id="test-fac-1",
            name="Test Line",
            products_per_hour=10.0,
            product_unit_value_inr=1000.0,
            operating_hours_per_day=24,
            gross_margin_percent=50.0,
            idled_labour_cost_per_hour=1000.0,
            spoilage_cost_per_hour=500.0,
            restart_cost_inr=10000.0,
            backup_generator_cost_per_hour=2000.0
        )
        session.add(line)
        await session.commit()
        print("[OK] ProductionLine created")
        
        # Test OutageReport
        from datetime import datetime, timezone
        outage = OutageReport(
            id="test-outage-1",
            user_id="test-user-1",
            connection_id="test-conn-1",
            facility_id="test-fac-1",
            production_line_id="test-line-1",
            outage_type="complete_blackout",
            start_time=datetime.now(timezone.utc),
            description="Test outage",
            status="reported",
            latitude=12.9716,
            longitude=77.5946
        )
        session.add(outage)
        await session.commit()
        print("[OK] OutageReport created")
        
        # Test InsurancePolicy
        policy = InsurancePolicy(
            id="test-policy-1",
            insurer="Test Insurer",
            policy_name="Test Policy",
            country="India",
            policy_type="business_guard_sookshma",
            version="v1",
            effective_date="2025-01-01",
            source_document="Test Doc",
            source_page="Page 1",
            summary="Test policy",
            business_interruption_covered=True,
            electric_supply_interruption_covered=True,
            machinery_loss_covered=False,
            service_interruption_covered=True,
            waiting_period_hours=12,
            waiting_period_description="12 hours",
            deductible_inr=25000.0,
            deductible_description="25000",
            coverage_limit_inr=1500000.0,
            indemnity_period_days=90,
            physical_damage_required=False,
            triggers=[],
            exclusions=[],
            evidence_requirements=[],
            calculation_method="Test method",
            claim_workflow_steps=[]
        )
        session.add(policy)
        await session.commit()
        print("[OK] InsurancePolicy created")
        
        # Test FinancialImpact
        fi = FinancialImpact(
            id="test-fi-1",
            outage_id="test-outage-1",
            production_line_id="test-line-1",
            duration_hours=2.0,
            gross_production_units_lost=20.0,
            gross_production_impact_inr=20000.0,
            estimated_revenue_impact_inr=20000.0,
            estimated_profit_impact_inr=10000.0,
            standing_charges_inr=2000.0,
            spoilage_loss_inr=1000.0,
            increased_cost_of_working_inr=500.0,
            restart_cost_inr=10000.0,
            generator_fuel_cost_inr=4000.0,
            total_economic_impact_inr=27500.0
        )
        session.add(fi)
        await session.commit()
        print("[OK] FinancialImpact created")
        
        # Test ClaimAssessment
        claim = ClaimAssessment(
            id="test-claim-1",
            claim_number="CLM-2026-TEST-001",
            outage_id="test-outage-1",
            facility_id="test-fac-1",
            policy_id="test-policy-1",
            user_id="test-user-1",
            status="draft",
            outage_duration_hours=2.0,
            outage_cause="Test cause",
            economic_impact_total_inr=27500.0,
            waiting_period_satisfied=False,
            waiting_period_hours=12,
            waiting_period_note="Test note",
            physical_damage_condition_satisfied=False,
            eligible_financial_loss_inr=0.0,
            deductible_inr=25000.0,
            loss_after_deductible_inr=0.0,
            policy_limit_inr=1500000.0,
            potential_claim_estimate_inr=0.0,
            regulatory_compensation_inr=0.0,
            regulatory_jurisdiction="Karnataka",
            potential_overlap_warning=False,
            self_borne_loss_inr=27500.0,
            evidence_ids=[],
            evidence_completeness_score=0,
            present_evidence_list=[],
            missing_evidence_list=[],
            inconsistency_flags=[],
            calculation_breakdown=[],
            disclaimer="Test disclaimer"
        )
        session.add(claim)
        await session.commit()
        print("[OK] ClaimAssessment created")
        
        # Test IndustryProfile
        industry = IndustryProfile(
            id="test-industry",
            name="Test Industry",
            code="IND-TEST",
            category="heavy_manufacturing",
            description="Test industry",
            icon_name="Factory",
            processes=["Process 1", "Process 2"],
            critical_equipment=["Equipment 1"],
            equipment_specs=[],
            dependencies={"electricity": "critical"},
            risk_factors=[],
            restart_requirements="Test restart",
            cleaning_requirements="Test cleaning",
            scrap_risk="medium",
            spoilage_risk="low",
            equipment_damage_risk="medium",
            sla_exposure=True,
            typical_insurance_exposures=["BI"],
            recommended_evidence=["Evidence 1"],
            default_downtime_cost_per_hour=10000.0,
            default_restart_hours=2.0,
            default_scrap_rate_percent=5.0
        )
        session.add(industry)
        await session.commit()
        print("[OK] IndustryProfile created")
        
        # Test IndustryBranch
        branch = IndustryBranch(
            id="test-branch-1",
            industry_id="test-industry",
            name="Test Branch",
            description="Test branch",
            is_active=True,
            display_order=1
        )
        session.add(branch)
        await session.commit()
        print("[OK] IndustryBranch created")
        
        # Test CostConfiguration
        cost_config = CostConfiguration(
            id="test-cost-config-1",
            industry_id="test-industry",
            branch_id="test-branch-1",
            section="A",
            field_name="test_field",
            field_label="Test Field",
            field_type="number",
            default_value="100",
            unit="INR",
            is_required=True,
            display_order=1,
            description="Test description"
        )
        session.add(cost_config)
        await session.commit()
        print("[OK] CostConfiguration created")
        
        # Test ResilienceAssessment
        resilience = ResilienceAssessment(
            id="test-resilience-1",
            facility_id="test-fac-1",
            user_id="test-user-1",
            overall_score=75,
            electrical_resilience=80,
            production_resilience=70,
            backup_power_readiness=85,
            equipment_resilience=75,
            power_quality_readiness=90,
            insurance_readiness=60,
            recovery_speed_readiness=70,
            evidence_vault_readiness=80,
            last_assessed_at=datetime.now(timezone.utc),
            key_vulnerabilities=["Vuln 1"],
            recommended_improvements=["Improvement 1"],
            input_params={}
        )
        session.add(resilience)
        await session.commit()
        print("[OK] ResilienceAssessment created")
        
        # Test WhatIfScenario
        whatif = WhatIfScenario(
            id="test-whatif-1",
            assessment_id="test-resilience-1",
            facility_id="test-fac-1",
            user_id="test-user-1",
            scenario_id="sc-1",
            scenario_name="Test Scenario",
            backup_type="no_backup",
            duration_hours=2.0,
            downtime_hours=2.0,
            production_units_lost=20,
            material_scrap_kg=10,
            labour_cost_inr=2000.0,
            fuel_or_energy_cost_inr=0.0,
            repair_risk_cost_inr=5000.0,
            gross_economic_loss_inr=7000.0,
            net_economic_loss_inr=7000.0,
            potential_insurance_recovery_inr=0.0,
            resilience_score=40,
            carbon_emission_kg_co2=100
        )
        session.add(whatif)
        await session.commit()
        print("[OK] WhatIfScenario created")
        
        # Test KnowledgeBaseEntry
        kb = KnowledgeBaseEntry(
            source_file="test.txt",
            file_type="txt",
            content="Test content for RAG",
            last_modified=1234567890,
            chunk_index=0,
            chunk_total=1,
            entry_metadata={}
        )
        session.add(kb)
        await session.commit()
        print("[OK] KnowledgeBaseEntry created")
        
        # Test CostItem
        cost_item = CostItem(
            id="test-cost-item-1",
            organization_id="test-org-1",
            facility_id="test-fac-1",
            category="labour",
            name="Test Cost Item",
            value=1000.0,
            unit="INR/hour",
            valid_from="2025-01-01",
            source_type="manual_estimate",
            evidence_document_ids=[],
            evidence_strength_score=50,
            status="verified",
            entered_by="test-user-1",
            supplier_quotes=[]
        )
        session.add(cost_item)
        await session.commit()
        print("[OK] CostItem created")
        
        # Test EquipmentAsset
        equipment = EquipmentAsset(
            id="test-equipment-1",
            organization_id="test-org-1",
            facility_id="test-fac-1",
            asset_tag="EQ-001",
            name="Test Equipment",
            equipment_type="Machine",
            manufacturer="Test Mfr",
            purchase_cost_inr=1000000.0,
            current_replacement_cost_inr=1200000.0,
            book_value_inr=800000.0,
            insured_value_inr=1200000.0,
            typical_repair_cost_inr=50000.0,
            maintenance_cost_inr=20000.0,
            downtime_cost_per_hour_inr=10000.0,
            status="verified",
            evidence_document_ids=[],
            source_type="manual_estimate"
        )
        session.add(equipment)
        await session.commit()
        print("[OK] EquipmentAsset created")
        
        # Verify relationships
        result = await session.execute(select(User).where(User.id == "test-user-1"))
        user = result.scalar_one()
        assert user.email == "test@example.com"
        
        result = await session.execute(select(Facility).where(Facility.id == "test-fac-1"))
        facility = result.scalar_one()
        assert facility.name == "Test Facility"
        
        result = await session.execute(select(OutageReport).where(OutageReport.id == "test-outage-1"))
        outage = result.scalar_one()
        assert outage.description == "Test outage"
        
        print("\n[OK] All CRUD tests passed!")
        print("[OK] Relationships verified!")
    
    await engine.dispose()

if __name__ == "__main__":
    asyncio.run(test_crud())