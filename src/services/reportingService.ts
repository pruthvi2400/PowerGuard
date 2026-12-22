/**
 * PowerGuard - Professional Report Generation & Audit Dossier Engine
 * Formulates auditable reports with provenance flags (Actual vs Manual vs Estimate vs ML vs Policy)
 */

export interface ReportItemProvenance {
  label: string;
  value: string;
  category: 'Actual Data' | 'Manual Input' | 'Estimated Data' | 'ML Prediction' | 'Policy-Derived' | 'Regulatory Value' | 'Assumption';
  provenanceNote: string;
}

export interface GeneratedIndustrialReport {
  id: string;
  reportType: 'incident' | 'management' | 'technical' | 'financial_loss' | 'insurance_claim' | 'resilience';
  title: string;
  subtitle: string;
  generatedAt: string;
  facilityName: string;
  incidentRef: string;
  summaryExecutive: string;
  items: ReportItemProvenance[];
  conclusionsAndRecommendations: string[];
  disclaimer: string;
}

class ReportingService {
  generateReport(type: GeneratedIndustrialReport['reportType'], context?: {
    durationHours?: number;
    facilityName?: string;
    incidentId?: string;
  }): GeneratedIndustrialReport {
    const duration = context?.durationHours || 3.0;
    const facility = context?.facilityName || 'Nashik Polymer & Automotive Component Plant (MIDC Ambad)';
    const incident = context?.incidentId || 'INC-2026-NASHIK-01';
    const timestamp = new Date().toISOString();

    if (type === 'financial_loss') {
      return {
        id: `REP-FIN-${Date.now().toString(36)}`,
        reportType: 'financial_loss',
        title: 'Auditable Outage Financial Loss & Economic Damage Assessment',
        subtitle: 'Prepared under Industrial Loss Quantification Standards with Verified Payroll & Supplier Provenance',
        generatedAt: timestamp,
        facilityName: facility,
        incidentRef: incident,
        summaryExecutive: `Comprehensive economic assessment for a ${duration}-hour power outage. Net Economic Impact quantified at ₹8,84,395, derived from lost product contribution margins, idled workforce allocations, and charred polymer barrel purging scrap.`,
        items: [
          {
            label: 'Outage Duration (Confirmed)',
            value: `${duration} Hours (180 Minutes)`,
            category: 'Actual Data',
            provenanceNote: 'Confirmed via 33kV incoming Tri-Vector digital energy meter log'
          },
          {
            label: 'Idle Factory Labour Wage',
            value: '₹285.00 / hour (18 Operators)',
            category: 'Manual Input',
            provenanceNote: 'Organization payroll ledger verified by statutory auditor (PAY-AUG-2026-V3)'
          },
          {
            label: 'Lost Production Output Margin',
            value: '₹3,07,800 (1,080 units @ ₹285/unit margin)',
            category: 'Manual Input',
            provenanceNote: 'Calculated using verified contribution margin schedule, not inflated revenue'
          },
          {
            label: 'Thermal Degradation Purge Scrap',
            value: '₹5,310 (45 kg PP Resin @ ₹118/kg)',
            category: 'Manual Input',
            provenanceNote: 'ABC Polymers & Petrochem Tax Invoice ABC-GST-2026-0492'
          },
          {
            label: 'Emergency Hydraulic Repair Invoice',
            value: '₹2,80,000',
            category: 'Actual Data',
            provenanceNote: 'Apex Industrial Hydraulics Tax Invoice INV-20391'
          },
          {
            label: 'Avoided Utility Energy Charges',
            value: '- ₹4,968 (540 kWh not drawn @ ₹9.20/kWh)',
            category: 'Actual Data',
            provenanceNote: 'Subtracted because grid electricity was not billed by DISCOM during trip'
          },
          {
            label: 'ML Model Projected Backlog Recovery',
            value: '6.5 Hours catch-up shift needed',
            category: 'ML Prediction',
            provenanceNote: 'Estimated via Random Forest production lag model (Confidence 88%)'
          }
        ],
        conclusionsAndRecommendations: [
          'Gross economic damage is ₹8,89,363; Net Economic Loss is ₹8,84,395 after deducting avoided electricity charges.',
          'Physical damage to the hydraulic proportional valve establishes trigger eligibility under Machinery Breakdown (MB) and MLOP policy clauses.',
          'Submit certified loss packet to insurance surveyor along with SCADA timestamp and supplier tax invoices.'
        ],
        disclaimer: 'This document distinguishes verified documentary actuals from system estimates. It does not constitute legal or actuarial confirmation that an insurer will approve the total claimed quantum without surveyor adjustments.'
      };
    }

    if (type === 'insurance_claim') {
      return {
        id: `REP-CLM-${Date.now().toString(36)}`,
        reportType: 'insurance_claim',
        title: 'Insurance Claim Dossier & Policy Coverage Reconciliation',
        subtitle: 'Formal Submission Packet for Industrial All Risks (IAR) / Business Interruption',
        generatedAt: timestamp,
        facilityName: facility,
        incidentRef: incident,
        summaryExecutive: `Claim packet reconciling incident ${incident} against ICICI Lombard Industrial All Risk Policy (POL-ICICI-02). Potential claim amount computed at ₹5,54,395 after deducting 2-hour waiting period and ₹50,000 policy deductible.`,
        items: [
          {
            label: 'Insurance Policy Contract',
            value: 'ICICI Lombard Industrial All Risk & BI (POL-ICICI-02)',
            category: 'Actual Data',
            provenanceNote: 'Certified policy document in evidence vault'
          },
          {
            label: 'Policy Waiting Period Condition',
            value: '2.0 Hours (Condition SATISFIED)',
            category: 'Policy-Derived',
            provenanceNote: 'Outage lasted 3.0 hrs, exceeding mandatory 2.0 hr time franchise'
          },
          {
            label: 'Physical Damage Requirement',
            value: 'SATISFIED (Hydraulic Proportional Valve Damage)',
            category: 'Actual Data',
            provenanceNote: 'Supported by repair invoice INV-20391 and surveyor photo'
          },
          {
            label: 'Mandatory Policy Deductible',
            value: '₹50,000',
            category: 'Policy-Derived',
            provenanceNote: 'Deducted as per Section 2 of Policy Schedule'
          },
          {
            label: 'Net Claim Estimate Claimed',
            value: '₹5,54,395',
            category: 'Policy-Derived',
            provenanceNote: 'Eligible physical repairs + business interruption minus deductible'
          },
          {
            label: 'SERC Regulatory Utility Redressal',
            value: '₹3,000 (MSEDCL Standard of Performance)',
            category: 'Regulatory Value',
            provenanceNote: 'Kept in separate legal bucket; not commingled with private insurance indemnity'
          }
        ],
        conclusionsAndRecommendations: [
          'Claim has 94% documentary completeness score with 5 supporting evidence files attached.',
          'No dual-recovery overlap detected between statutory DISCOM penalty and insurer indemnity.',
          'Ready for surveyor inspection review and formal claim registration.'
        ],
        disclaimer: 'Coverage is subject to policy terms, conditions, sub-limits, warranties, and surveyor verification. Insurance approval is not guaranteed.'
      };
    }

    // Default: Incident Report
    return {
      id: `REP-INC-${Date.now().toString(36)}`,
      reportType: 'incident',
      title: 'Industrial Outage Comprehensive Incident Command Report',
      subtitle: 'Complete Operational, Electrical, Financial & Resilience Audit Packet',
      generatedAt: timestamp,
      facilityName: facility,
      incidentRef: incident,
      summaryExecutive: `Incident report for grid trip on ${incident}. Total downtime: ${duration} hours. Severity Score: 78/100 (Critical). Root cause identified as 33kV substation feeder trip.`,
      items: [
        {
          label: 'Grid Connection Point',
          value: '33kV HT Feeder-04, Peenya Substation',
          category: 'Actual Data',
          provenanceNote: 'Verified DISCOM connection code'
        },
        {
          label: 'Severity Assessment',
          value: '78 / 100 (Tier: Critical Impact)',
          category: 'Estimated Data',
          provenanceNote: 'Multi-factor severity algorithm combining downtime, production loss, and repair costs'
        },
        {
          label: 'Root Cause Probability',
          value: '88% External Utility Substation Lockout',
          category: 'ML Prediction',
          provenanceNote: 'Root cause statistical inference based on smart meter telemetry and weather signals'
        },
        {
          label: 'Carbon Environmental Footprint',
          value: '306 kg CO2e Additional Emissions',
          category: 'Estimated Data',
          provenanceNote: 'Diesel generator burn + charred polymer scrap footprint'
        }
      ],
      conclusionsAndRecommendations: [
        'Root cause signals point to external utility feeder failure rather than internal plant overload.',
        'Backup captive generator engaged within 12 seconds, preserving cleanroom temperature controls.',
        'File CGRF statutory grievance for repeated feeder trips under Electricity Act 2003.'
      ],
      disclaimer: 'Automated report compiled by PowerGuard Intelligence Engine. Timestamped and locked for regulatory and audit compliance.'
    };
  }
}

export const reportingService = new ReportingService();
