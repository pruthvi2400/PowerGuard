/**
 * PowerGuard - Predictive Maintenance, Equipment Health & Vendor Intelligence Service
 * Computes asset risk scores, failure probabilities, spare parts status, and vendor risk matrix.
 */

import { 
  EquipmentHealthProfile, 
  SparePartItem, 
  VendorRiskScorecard 
} from '../types/intelligence';

export const SEED_EQUIPMENT_HEALTH: EquipmentHealthProfile[] = [
  {
    assetId: 'eq-imm-250t',
    assetTag: 'IMM-250T-01',
    name: 'L&T 250-Ton Servo Injection Moulding Machine',
    category: 'Moulding Press',
    installationDate: '2021-03-15',
    ageYears: 5.5,
    totalOutagesExposed: 18,
    totalThermalShocks: 12,
    healthScore: 74,
    failureRiskPercent: 28,
    mtbfHours: 420,
    mttrHours: 4.5,
    recommendedInspectionDate: '2026-10-20',
    recommendedAction: 'Inspect proportional hydraulic servo valve seals and calibrate motor encoder feedback after repeated sags.',
    anomaliesDetected: [
      'Hydraulic oil operating temperature running 4.2°C above baseline',
      'Phase-2 current draw ripple variance during high-pressure injection clamp'
    ],
    lifecycleStage: 'optimal'
  },
  {
    assetId: 'eq-chiller-40tr',
    assetTag: 'CHILL-40TR-02',
    name: 'Blue Star 40 TR Process Water Chiller',
    category: 'Process Cooling',
    installationDate: '2019-08-10',
    ageYears: 7.1,
    totalOutagesExposed: 26,
    totalThermalShocks: 19,
    healthScore: 61,
    failureRiskPercent: 44,
    mtbfHours: 290,
    mttrHours: 6.0,
    recommendedInspectionDate: '2026-10-14',
    recommendedAction: 'Service hermetic scroll compressor contactor terminals; test crankcase heater resistance.',
    anomaliesDetected: [
      'Compressor start-up inrush current sustained for 850ms (nominal < 400ms)',
      'Refrigerant suction pressure cycling under-voltage alarm recorded'
    ],
    lifecycleStage: 'aging'
  },
  {
    assetId: 'eq-comp-50hp',
    assetTag: 'COMP-50HP-03',
    name: 'Atlas Copco 50 HP Rotary Screw Compressor',
    category: 'Pneumatics',
    installationDate: '2022-11-04',
    ageYears: 3.9,
    totalOutagesExposed: 14,
    totalThermalShocks: 7,
    healthScore: 89,
    failureRiskPercent: 11,
    mtbfHours: 780,
    mttrHours: 2.2,
    recommendedInspectionDate: '2026-11-30',
    recommendedAction: 'Standard routine air/oil separator filter element replacement at 4,000 running hours.',
    anomaliesDetected: [],
    lifecycleStage: 'optimal'
  }
];

export const SEED_SPARE_PARTS: SparePartItem[] = [
  {
    id: 'sp-01',
    partNumber: 'VLV-HYD-PROP-250',
    name: 'Proportional Servo Directional Valve 24V DC',
    criticality: 'critical',
    currentStock: 1,
    minimumStock: 2,
    leadTimeDays: 14,
    unitCostInr: 85000,
    supplierName: 'Apex Industrial Hydraulics',
    associatedAssetTags: ['IMM-250T-01'],
    stockStatus: 'low_stock'
  },
  {
    id: 'sp-02',
    partNumber: 'SEAL-KIT-CLAMP-CYL',
    name: 'Mould Clamping Cylinder Viton Seal Overhaul Kit',
    criticality: 'high',
    currentStock: 3,
    minimumStock: 2,
    leadTimeDays: 5,
    unitCostInr: 16500,
    supplierName: 'Parker Hannifin India',
    associatedAssetTags: ['IMM-250T-01'],
    stockStatus: 'optimal'
  },
  {
    id: 'sp-03',
    partNumber: 'HEATER-BAND-CERAM-50',
    name: 'Ceramic Insulated Barrel Heating Band 2.5 kW',
    criticality: 'medium',
    currentStock: 0,
    minimumStock: 4,
    leadTimeDays: 3,
    unitCostInr: 4200,
    supplierName: 'Precision Thermal Elements',
    associatedAssetTags: ['IMM-250T-01'],
    stockStatus: 'stockout'
  },
  {
    id: 'sp-04',
    partNumber: 'CHILL-CONTACTOR-80A',
    name: 'Heavy Duty 3-Pole AC3 Compressor Contactor 80A',
    criticality: 'critical',
    currentStock: 1,
    minimumStock: 2,
    leadTimeDays: 7,
    unitCostInr: 12800,
    supplierName: 'Schneider Electric Industrial',
    associatedAssetTags: ['CHILL-40TR-02'],
    stockStatus: 'low_stock'
  }
];

export const SEED_VENDOR_SCORECARDS: VendorRiskScorecard[] = [
  {
    vendorId: 'ven-01',
    vendorName: 'Apex Industrial Hydraulics Works',
    category: 'Hydraulic Maintenance & Servicing',
    reliabilityScore: 92,
    leadTimeVarianceDays: 1.2,
    emergencyProcurementAvailable: true,
    emergencySurchargePercent: 25,
    historicalOutagesCaused: 0,
    riskRating: 'low'
  },
  {
    vendorId: 'ven-02',
    vendorName: 'XYZ Precision Tooling Pvt Ltd',
    category: 'Mould & Tooling Manufacturing',
    reliabilityScore: 88,
    leadTimeVarianceDays: 3.5,
    emergencyProcurementAvailable: true,
    emergencySurchargePercent: 40,
    historicalOutagesCaused: 1,
    riskRating: 'low'
  },
  {
    vendorId: 'ven-03',
    vendorName: 'ABC Polymers & Petrochemicals Distribution',
    category: 'Raw Polymer Resin Procurement',
    reliabilityScore: 74,
    leadTimeVarianceDays: 6.8,
    emergencyProcurementAvailable: false,
    emergencySurchargePercent: 0,
    historicalOutagesCaused: 0,
    riskRating: 'moderate'
  }
];

class PredictiveMaintenanceService {
  getEquipmentHealthProfiles(): EquipmentHealthProfile[] {
    return SEED_EQUIPMENT_HEALTH;
  }

  getSpareParts(): SparePartItem[] {
    return SEED_SPARE_PARTS;
  }

  getVendorScorecards(): VendorRiskScorecard[] {
    return SEED_VENDOR_SCORECARDS;
  }
}

export const predictiveMaintenanceService = new PredictiveMaintenanceService();
