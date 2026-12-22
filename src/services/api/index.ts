/**
 * PowerGuard India - REST API Contracts & Client Implementation
 * 
 * Provides portable, asynchronous API contracts for industrial power interruption
 * intelligence, financial impact quantification, insurance assessment, and claim management.
 */

import { storage, computeDurationMinutes } from '../storage';
import {
  User,
  UserRole,
  ElectricityConnection,
  Facility,
  ProductionLine,
  OutageReport,
  OutageEvidence,
  InsurancePolicy,
  FinancialImpact,
  ClaimAssessment,
  ClaimStatus,
  EvidenceCategory,
  NotificationItem,
  OutageType,
  OutageStatus
} from '../../types';

// Standard API Response envelope
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  timestamp: string;
}

// Simulated network latency helper for realistic asynchronous UI feedback
const delay = (ms: number = 160) => new Promise(resolve => setTimeout(resolve, ms));

// ==========================================
// 1. AUTHENTICATION & USER CONTRACTS
// ==========================================
export interface RegisterPayload {
  name: string;
  email: string;
  mobile: string;
  password?: string;
  role?: UserRole;
  state: string;
  city: string;
  preferredLanguage?: string;
  organizationName?: string;
}

export interface LoginPayload {
  identifier: string; // Email or Mobile
  password?: string;
  rememberMe?: boolean;
}

export const authApi = {
  async register(payload: RegisterPayload): Promise<ApiResponse<User>> {
    await delay();
    if (!payload.name || !payload.email || !payload.mobile) {
      return { success: false, error: 'Full name, email, and mobile number are required.', timestamp: new Date().toISOString() };
    }
    const existing = storage.getUsers().find(u => u.email.toLowerCase() === payload.email.toLowerCase());
    if (existing) {
      return { success: false, error: 'An account with this email address already exists.', timestamp: new Date().toISOString() };
    }

    const newUser: User = {
      id: `usr-${Date.now().toString(36)}`,
      name: payload.name.trim(),
      email: payload.email.trim().toLowerCase(),
      mobile: payload.mobile.trim(),
      role: payload.role || 'business_owner',
      state: payload.state || 'Karnataka',
      city: payload.city || 'Bengaluru',
      preferredLanguage: payload.preferredLanguage || 'English',
      organizationName: payload.organizationName || 'Industrial Enterprise',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    storage.addUser(newUser);
    storage.setCurrentUser(newUser);

    return { success: true, data: newUser, timestamp: new Date().toISOString() };
  },

  async login(payload: LoginPayload): Promise<ApiResponse<User>> {
    await delay();
    const id = payload.identifier.trim().toLowerCase();
    const users = storage.getUsers();
    
    // Check email or mobile match
    const user = users.find(u => 
      u.email.toLowerCase() === id || 
      u.mobile.replace(/\s+/g, '') === id.replace(/\s+/g, '')
    );

    if (!user) {
      return { success: false, error: 'Invalid credentials or user not found.', timestamp: new Date().toISOString() };
    }

    storage.setCurrentUser(user);
    storage.addAuditLog({
      userId: user.id,
      action: 'USER_LOGIN',
      entityType: 'user',
      entityId: user.id
    });

    return { success: true, data: user, timestamp: new Date().toISOString() };
  },

  async logout(): Promise<ApiResponse<void>> {
    await delay(100);
    const u = storage.getCurrentUser();
    if (u) {
      storage.addAuditLog({
        userId: u.id,
        action: 'USER_LOGOUT',
        entityType: 'user',
        entityId: u.id
      });
    }
    storage.setCurrentUser(null);
    return { success: true, timestamp: new Date().toISOString() };
  },

  async getCurrentUser(): Promise<ApiResponse<User | null>> {
    return { success: true, data: storage.getCurrentUser(), timestamp: new Date().toISOString() };
  }
};

// ==========================================
// 2. FACILITIES & PRODUCTION LINES
// ==========================================
export const facilitiesApi = {
  async getFacilities(): Promise<ApiResponse<Facility[]>> {
    await delay(100);
    return { success: true, data: storage.getFacilities(), timestamp: new Date().toISOString() };
  },

  async getProductionLines(facilityId?: string): Promise<ApiResponse<ProductionLine[]>> {
    await delay(100);
    const lines = storage.getProductionLines();
    const filtered = facilityId ? lines.filter(l => l.facilityId === facilityId) : lines;
    return { success: true, data: filtered, timestamp: new Date().toISOString() };
  }
};

// ==========================================
// 3. CONNECTIONS CONTRACTS
// ==========================================
export interface CreateConnectionPayload {
  consumerName: string;
  consumerNumber: string;
  meterNumber: string;
  discom: string;
  state: string;
  district: string;
  city: string;
  area: string;
  address: string;
  connectionType?: ElectricityConnection['connectionType'];
  tariffCategory?: string;
  sanctionedLoadKw?: number;
  substationId?: string;
  feederId?: string;
}

export const connectionsApi = {
  async list(userId?: string): Promise<ApiResponse<ElectricityConnection[]>> {
    await delay(120);
    const list = storage.getConnections(userId);
    return { success: true, data: list, timestamp: new Date().toISOString() };
  },

  async get(id: string): Promise<ApiResponse<ElectricityConnection | null>> {
    await delay(80);
    const item = storage.getConnections().find(c => c.id === id) || null;
    return { success: true, data: item, timestamp: new Date().toISOString() };
  },

  async create(payload: CreateConnectionPayload, userId: string): Promise<ApiResponse<ElectricityConnection>> {
    await delay();
    if (!payload.consumerName || !payload.consumerNumber || !payload.meterNumber || !payload.discom) {
      return { success: false, error: 'Consumer name, consumer number, meter number, and DISCOM are mandatory.', timestamp: new Date().toISOString() };
    }

    const conn: ElectricityConnection = {
      id: `conn-${Date.now().toString(36)}`,
      userId,
      consumerName: payload.consumerName.trim(),
      consumerNumber: payload.consumerNumber.trim().toUpperCase(),
      meterNumber: payload.meterNumber.trim().toUpperCase(),
      discom: payload.discom,
      state: payload.state || 'Karnataka',
      district: payload.district || 'Bengaluru Urban',
      city: payload.city || 'Bengaluru',
      area: payload.area || '',
      address: payload.address || '',
      connectionType: payload.connectionType || 'industrial',
      tariffCategory: payload.tariffCategory || 'HT-2(a) Industrial',
      sanctionedLoadKw: payload.sanctionedLoadKw || 150.0,
      status: 'active',
      substationId: payload.substationId || 'SS-AUTO-66KV',
      feederId: payload.feederId || 'FDR-IND-11KV-01',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    storage.addConnection(conn);
    storage.addAuditLog({
      userId,
      action: 'CONNECTION_CREATED',
      entityType: 'connection',
      entityId: conn.id,
      metadata: { consumerNumber: conn.consumerNumber, meterNumber: conn.meterNumber }
    });

    return { success: true, data: conn, timestamp: new Date().toISOString() };
  },

  async update(id: string, updates: Partial<ElectricityConnection>): Promise<ApiResponse<ElectricityConnection>> {
    await delay(120);
    const existing = storage.getConnections().find(c => c.id === id);
    if (!existing) {
      return { success: false, error: 'Connection not found.', timestamp: new Date().toISOString() };
    }
    const updated = { ...existing, ...updates, updatedAt: new Date().toISOString() };
    storage.updateConnection(updated);
    return { success: true, data: updated, timestamp: new Date().toISOString() };
  },

  async delete(id: string): Promise<ApiResponse<void>> {
    await delay(150);
    storage.deleteConnection(id);
    return { success: true, timestamp: new Date().toISOString() };
  }
};

// ==========================================
// 4. OUTAGES CONTRACTS
// ==========================================
export interface ReportOutagePayload {
  connectionId: string;
  facilityId?: string;
  productionLineId?: string;
  outageType: OutageType;
  startTime: string;
  approximateTimeDesc?: string;
  description: string;
  latitude?: number;
  longitude?: number;
  estimatedRestorationTime?: string;
}

export interface MarkRestoredPayload {
  restorationTime: string;
  notes?: string;
  verifiedBy?: string;
}

export const outagesApi = {
  async list(filters?: { userId?: string; status?: OutageStatus }): Promise<ApiResponse<OutageReport[]>> {
    await delay(120);
    let list = storage.getOutages(filters?.userId);
    if (filters?.status) {
      list = list.filter(o => o.status === filters.status);
    }
    return { success: true, data: list, timestamp: new Date().toISOString() };
  },

  async get(id: string): Promise<ApiResponse<OutageReport | null>> {
    await delay(80);
    const item = storage.getOutage(id);
    return { success: true, data: item, timestamp: new Date().toISOString() };
  },

  async create(payload: ReportOutagePayload, userId: string): Promise<ApiResponse<OutageReport>> {
    await delay(200);
    if (!payload.connectionId) {
      return { success: false, error: 'Connection selection is required.', timestamp: new Date().toISOString() };
    }

    const report: OutageReport = {
      id: `out-${Date.now().toString(36)}`,
      userId,
      connectionId: payload.connectionId,
      facilityId: payload.facilityId || 'fac-blr-01',
      productionLineId: payload.productionLineId || 'line-auto-01',
      outageType: payload.outageType,
      startTime: payload.startTime,
      approximateTimeDesc: payload.approximateTimeDesc || 'Reported via PowerGuard India',
      restorationTime: null,
      durationMinutes: null,
      description: payload.description || '',
      status: 'reported',
      latitude: payload.latitude || 12.9716,
      longitude: payload.longitude || 77.5946,
      estimatedRestorationTime: payload.estimatedRestorationTime || null,
      corroboratedReportsCount: 1,
      incidentId: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    storage.addOutage(report);
    storage.addAuditLog({
      userId,
      action: 'OUTAGE_REPORTED',
      entityType: 'outage',
      entityId: report.id,
      metadata: { type: report.outageType, startTime: report.startTime }
    });

    return { success: true, data: report, timestamp: new Date().toISOString() };
  },

  async restore(id: string, payload: MarkRestoredPayload): Promise<ApiResponse<OutageReport>> {
    await delay(200);
    const restored = storage.markOutageRestored(
      id,
      payload.restorationTime,
      payload.notes,
      payload.verifiedBy
    );
    if (!restored) return { success: false, error: 'Outage report not found or already closed.', timestamp: new Date().toISOString() };
    
    // Automatically calculate financial impact if not yet calculated
    const productionLine = storage.getProductionLines()[0];
    const durationHours = (restored.durationMinutes || 0) / 60;
    financialImpactApi.calculateAndSave(id, productionLine.id, durationHours);

    return { success: true, data: restored, timestamp: new Date().toISOString() };
  }
};

// ==========================================
// 5. FINANCIAL IMPACT ENGINE
// ==========================================
export const financialImpactApi = {
  calculate(
    durationHours: number,
    productionLine: ProductionLine
  ): Omit<FinancialImpact, 'id' | 'outageId' | 'calculatedAt'> {
    const grossUnits = Math.round(durationHours * productionLine.productsPerHour * 10) / 10;
    const grossImpact = Math.round(grossUnits * productionLine.productUnitValueInr);
    const profitImpact = Math.round(grossImpact * (productionLine.grossMarginPercent / 100));
    const standingCharges = Math.round(durationHours * productionLine.idledLabourCostPerHour);
    const spoilage = Math.round(durationHours * productionLine.spoilageCostPerHour);
    const restartCost = productionLine.restartCostInr;
    const generatorCost = Math.round(durationHours * productionLine.backupGeneratorCostPerHour);
    const increasedCost = Math.round(durationHours * 2500); // Shift catchup overtime

    // Net Estimated Economic Loss = Profit lost + standing costs + spoilage + restart + generator
    const totalEconomicImpact = profitImpact + standingCharges + spoilage + restartCost + generatorCost + increasedCost;

    return {
      productionLineId: productionLine.id,
      durationHours,
      grossProductionUnitsLost: grossUnits,
      grossProductionImpactInr: grossImpact,
      estimatedRevenueImpactInr: grossImpact,
      estimatedProfitImpactInr: profitImpact,
      standingChargesInr: standingCharges,
      spoilageLossInr: spoilage,
      increasedCostOfWorkingInr: increasedCost,
      restartCostInr: restartCost,
      generatorFuelCostInr: generatorCost,
      totalEconomicImpactInr: totalEconomicImpact
    };
  },

  calculateAndSave(
    outageId: string,
    productionLineId: string,
    durationHours: number
  ): FinancialImpact {
    const lines = storage.getProductionLines();
    const line = lines.find(l => l.id === productionLineId) || lines[0];
    const calc = this.calculate(durationHours, line);

    const fi: FinancialImpact = {
      ...calc,
      id: `fi-${Date.now().toString(36)}`,
      outageId,
      calculatedAt: new Date().toISOString()
    };

    storage.saveFinancialImpact(fi);
    return fi;
  },

  getByOutage(outageId: string): FinancialImpact | null {
    const list = storage.getFinancialImpacts(outageId);
    return list.length > 0 ? list[0] : null;
  }
};

// ==========================================
// 6. INSURANCE POLICIES
// ==========================================
export const policiesApi = {
  async list(): Promise<ApiResponse<InsurancePolicy[]>> {
    await delay(100);
    return { success: true, data: storage.getPolicies(), timestamp: new Date().toISOString() };
  },

  async get(id: string): Promise<ApiResponse<InsurancePolicy | null>> {
    await delay(80);
    return { success: true, data: storage.getPolicy(id), timestamp: new Date().toISOString() };
  },

  async verifyClause(policyId: string, verifierName: string): Promise<ApiResponse<InsurancePolicy>> {
    await delay(150);
    const pol = storage.getPolicy(policyId);
    if (!pol) return { success: false, error: 'Policy not found', timestamp: new Date().toISOString() };

    const updated: InsurancePolicy = {
      ...pol,
      verificationStatus: 'user_verified',
      verifiedBy: verifierName,
      verifiedAt: new Date().toISOString().slice(0, 10)
    };
    storage.updatePolicy(updated);
    return { success: true, data: updated, timestamp: new Date().toISOString() };
  }
};

// ==========================================
// 7. CLAIMS & ASSESSMENT ENGINE
// ==========================================
export const claimsApi = {
  async list(userId?: string): Promise<ApiResponse<ClaimAssessment[]>> {
    await delay(100);
    return { success: true, data: storage.getClaims(userId), timestamp: new Date().toISOString() };
  },

  async get(id: string): Promise<ApiResponse<ClaimAssessment | null>> {
    await delay(80);
    return { success: true, data: storage.getClaim(id), timestamp: new Date().toISOString() };
  },

  assessClaim(
    outage: OutageReport,
    policy: InsurancePolicy,
    financialImpact: FinancialImpact,
    evidenceList: OutageEvidence[]
  ): ClaimAssessment {
    const durationHours = financialImpact.durationHours;
    
    // 1. Waiting period evaluation
    const waitingPeriodSatisfied = durationHours > policy.waitingPeriodHours;
    let waitingPeriodNote = '';
    if (waitingPeriodSatisfied) {
      waitingPeriodNote = `Satisfied: Interruption duration (${durationHours.toFixed(1)} hrs) exceeds the policy mandatory waiting period (${policy.waitingPeriodHours} hrs).`;
    } else {
      waitingPeriodNote = `Trigger NOT Satisfied: Outage duration of ${durationHours.toFixed(1)} hrs is below the policy's mandatory ${policy.waitingPeriodHours}-hour waiting period threshold.`;
    }

    // 2. Physical damage / Covered Peril check
    let physicalDamageSatisfied = true;
    let physicalDamageNote = 'Utility substation physical damage condition satisfied.';
    if (policy.physicalDamageRequired && !outage.description.toLowerCase().includes('explosion') && !outage.description.toLowerCase().includes('burnt')) {
      physicalDamageSatisfied = false;
      physicalDamageNote = 'Conditional Peril Check: Policy requires material damage to plant or substation. A pure utility power drop without physical burnout is excluded under Clause 4.';
    }

    // 3. Loss computation
    let eligibleLoss = 0;
    if (waitingPeriodSatisfied && physicalDamageSatisfied) {
      // Eligible loss covers profit impact and increased cost of working
      eligibleLoss = financialImpact.estimatedProfitImpactInr + financialImpact.increasedCostOfWorkingInr + financialImpact.generatorFuelCostInr;
    }

    // 4. Deductible application
    const lossAfterDeductible = Math.max(0, eligibleLoss - policy.deductibleInr);

    // 5. Policy limit capping
    const potentialClaimEstimate = Math.min(lossAfterDeductible, policy.coverageLimitInr);

    // 6. Regulatory compensation calculation (KERC Clause 8: >4h = ₹50/hr, max ₹250/day)
    let regulatoryComp = 0;
    if (durationHours > 4) {
      regulatoryComp = Math.min(250, Math.round((durationHours - 4) * 50));
    }

    // 7. Self-borne loss
    const selfBorne = Math.max(0, financialImpact.totalEconomicImpactInr - potentialClaimEstimate);

    // 8. Evidence completeness
    const requiredEvidenceTypes = ['meter_photo', 'utility_complaint', 'production_log', 'policy_schedule'];
    const presentEvidence = evidenceList.map(e => e.evidenceType);
    const presentList: string[] = [];
    const missingList: string[] = [];

    if (presentEvidence.includes('meter_photo')) presentList.push('Electricity meter photograph showing dark display');
    else missingList.push('Electricity meter photo showing zero voltage display');

    if (presentEvidence.includes('utility_complaint')) presentList.push('DISCOM 1912 failure docket acknowledgement');
    else missingList.push('Official DISCOM outage docket acknowledgement number');

    if (presentEvidence.includes('production_log')) presentList.push('SCADA / ERP shift production loss CSV log');
    else missingList.push('Shift hourly production log with machine stoppage timestamps');

    if (presentEvidence.includes('policy_schedule')) presentList.push('Insurer policy schedule & endorsement copy');
    else missingList.push('Signed corporate insurance policy schedule');

    const completeness = Math.round((presentList.length / (presentList.length + missingList.length)) * 100);

    const calculationBreakdown = [
      { step: 'Gross Production Lost', amount: financialImpact.grossProductionImpactInr, description: `${financialImpact.grossProductionUnitsLost} units @ standard plant value` },
      { step: 'Eligible Gross Margin Impact', amount: financialImpact.estimatedProfitImpactInr, description: `Assessed profit loss (${financialImpact.grossProductionUnitsLost} units)` },
      { step: 'Necessary Generator Fuel Extra Expense', amount: financialImpact.generatorFuelCostInr, description: 'Mitigation diesel generator expense' },
      { step: 'Total Assessed Covered Loss', amount: eligibleLoss, description: waitingPeriodSatisfied ? 'Admissible under policy terms' : 'Zero (Waiting period not reached)' },
      { step: 'Applicable Policy Deductible', amount: policy.deductibleInr, description: policy.deductibleDescription, isSubtraction: true },
      { step: 'Net Potential Insurance Claim Estimate', amount: potentialClaimEstimate, description: 'Subject to insurer surveyor assessment' }
    ];

    const assessment: ClaimAssessment = {
      id: `clm-${Date.now().toString(36)}`,
      claimNumber: `CLM-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
      outageId: outage.id,
      facilityId: outage.facilityId || 'fac-blr-01',
      policyId: policy.id,
      userId: outage.userId,
      status: completeness >= 80 && waitingPeriodSatisfied ? 'ready_for_review' : 'evidence_required',
      outageDurationHours: durationHours,
      outageCause: outage.description,
      economicImpactTotalInr: financialImpact.totalEconomicImpactInr,
      waitingPeriodSatisfied,
      waitingPeriodHours: policy.waitingPeriodHours,
      waitingPeriodNote,
      physicalDamageConditionSatisfied: physicalDamageSatisfied,
      physicalDamageNote,
      eligibleFinancialLossInr: eligibleLoss,
      deductibleInr: policy.deductibleInr,
      lossAfterDeductibleInr: lossAfterDeductible,
      policyLimitInr: policy.coverageLimitInr,
      potentialClaimEstimateInr: potentialClaimEstimate,
      regulatoryCompensationInr: regulatoryComp,
      regulatoryJurisdiction: 'Karnataka (KERC Clause 8)',
      potentialOverlapWarning: true,
      overlapDescription: 'Recovery Overlap Awareness: Regulatory compensation (₹' + regulatoryComp + ') represents a statutory performance penalty under KERC, whereas the insurance claim (₹' + potentialClaimEstimate.toLocaleString('en-IN') + ') indemnifies business interruption loss under ' + policy.insurer + '. Do not treat these amounts as additive without surveyor disclosure.',
      selfBorneLossInr: selfBorne,
      actualSettlementInr: null,
      evidenceIds: evidenceList.map(e => e.id),
      evidenceCompletenessScore: completeness,
      presentEvidenceList: presentList,
      missingEvidenceList: missingList,
      inconsistencyFlags: [],
      calculationBreakdown,
      disclaimer: 'This is an analytical estimate based on the supplied policy information, SCADA evidence, and financial inputs. Final coverage, admissible costs, and settlement amount are determined solely by ' + policy.insurer + ' and appointed IRDAI surveyors.',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    return assessment;
  },

  async createClaimFromOutage(outageId: string, policyId: string): Promise<ApiResponse<ClaimAssessment>> {
    await delay(200);
    const outage = storage.getOutage(outageId);
    const policy = storage.getPolicy(policyId);
    if (!outage || !policy) {
      return { success: false, error: 'Outage or Policy not found', timestamp: new Date().toISOString() };
    }

    let fi = financialImpactApi.getByOutage(outageId);
    if (!fi) {
      const line = storage.getProductionLines()[0];
      const durationHours = (outage.durationMinutes || 120) / 60;
      fi = financialImpactApi.calculateAndSave(outageId, line.id, durationHours);
    }

    const evidence = storage.getEvidence(outageId);
    const assessment = this.assessClaim(outage, policy, fi, evidence);

    storage.saveClaim(assessment);
    storage.addAuditLog({
      userId: outage.userId,
      action: 'CLAIM_GENERATED',
      entityType: 'claim',
      entityId: assessment.id,
      metadata: { claimNumber: assessment.claimNumber, potentialEstimate: assessment.potentialClaimEstimateInr }
    });

    return { success: true, data: assessment, timestamp: new Date().toISOString() };
  },

  async updateStatus(claimId: string, status: ClaimStatus, settlementAmount?: number | null): Promise<ApiResponse<void>> {
    await delay(150);
    storage.updateClaimStatus(claimId, status, settlementAmount);
    return { success: true, timestamp: new Date().toISOString() };
  }
};

// ==========================================
// 8. REAL EVIDENCE MANAGEMENT
// ==========================================
export interface UploadEvidenceData {
  userId: string;
  outageId?: string;
  claimId?: string;
  policyId?: string;
  category: EvidenceCategory;
  evidenceType: string;
  fileName: string;
  fileSize: number;
  fileType: string;
  fileUrl: string;
  contentPreview?: string;
  description: string;
  timestamp?: string;
  source?: string;
}

export const evidenceApi = {
  async list(filters?: { outageId?: string; category?: EvidenceCategory }): Promise<ApiResponse<OutageEvidence[]>> {
    await delay(80);
    let list = storage.getEvidence(filters?.outageId);
    if (filters?.category) {
      list = list.filter(e => e.category === filters.category);
    }
    return { success: true, data: list, timestamp: new Date().toISOString() };
  },

  async upload(payload: UploadEvidenceData): Promise<ApiResponse<OutageEvidence>> {
    await delay(200);
    const item: OutageEvidence = {
      ...payload,
      id: `ev-${Date.now().toString(36)}`,
      uploadedAt: new Date().toISOString(),
      verificationStatus: 'verified'
    };
    storage.addEvidence(item);
    storage.addAuditLog({
      userId: payload.userId,
      action: 'EVIDENCE_UPLOADED',
      entityType: 'evidence',
      entityId: item.id,
      metadata: { fileName: item.fileName, category: item.category }
    });

    return { success: true, data: item, timestamp: new Date().toISOString() };
  },

  async delete(id: string): Promise<ApiResponse<void>> {
    await delay(120);
    storage.deleteEvidence(id);
    return { success: true, timestamp: new Date().toISOString() };
  }
};

// ==========================================
// 9. NOTIFICATIONS CONTRACTS
// ==========================================
export const notificationsApi = {
  async list(userId?: string): Promise<ApiResponse<NotificationItem[]>> {
    await delay(80);
    const list = storage.getNotifications(userId);
    return { success: true, data: list, timestamp: new Date().toISOString() };
  },

  async markRead(id: string): Promise<ApiResponse<void>> {
    storage.markNotificationRead(id);
    return { success: true, timestamp: new Date().toISOString() };
  },

  async markAllRead(userId?: string): Promise<ApiResponse<void>> {
    storage.markAllNotificationsRead(userId);
    return { success: true, timestamp: new Date().toISOString() };
  }
};

// ==========================================
// 10. DASHBOARD SUMMARY CONTRACTS
// ==========================================
export interface DashboardSummary {
  user: User;
  connectionsCount: number;
  activeOutage: OutageReport | null;
  activeOutageDurationMinutes: number | null;
  totalHistoricalOutages: number;
  totalOutageDurationMinutes: number;
  averageOutageDurationMinutes: number;
  outagesThisMonth: number;
  totalEconomicImpactInr: number;
  potentialInsuranceRecoveryInr: number;
  potentialRegulatoryCompensationInr: number;
  selfBorneLossInr: number;
  activePoliciesCount: number;
  openClaimsCount: number;
  evidenceCompletenessAverage: number;
  recentOutages: OutageReport[];
  notifications: NotificationItem[];
}

export const dashboardApi = {
  async getSummary(userId: string): Promise<ApiResponse<DashboardSummary>> {
    await delay(120);
    const user = storage.getCurrentUser() || storage.getUsers().find(u => u.id === userId) || storage.getUsers()[0];
    const connections = storage.getConnections(userId);
    const outages = storage.getOutages(userId);
    const notifications = storage.getNotifications(userId);
    const claims = storage.getClaims(userId);
    const policies = storage.getPolicies();
    const financialImpacts = storage.getFinancialImpacts();

    const activeOutage = outages.find(o => o.status !== 'restored' && o.status !== 'closed') || null;
    let activeOutageDurationMinutes: number | null = null;
    if (activeOutage) {
      activeOutageDurationMinutes = computeDurationMinutes(activeOutage.startTime, new Date().toISOString());
    }

    const restoredOutages = outages.filter(o => o.durationMinutes !== null && o.durationMinutes !== undefined);
    const totalOutageDurationMinutes = restoredOutages.reduce((sum, o) => sum + (o.durationMinutes || 0), 0);
    const averageOutageDurationMinutes = restoredOutages.length > 0 
      ? Math.round(totalOutageDurationMinutes / restoredOutages.length) 
      : 0;

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const outagesThisMonth = outages.filter(o => new Date(o.startTime) >= thirtyDaysAgo).length;

    // Sum economic impacts
    const totalEconomicImpactInr = financialImpacts.reduce((sum, fi) => sum + fi.totalEconomicImpactInr, 0);
    const potentialInsuranceRecoveryInr = claims.reduce((sum, clm) => sum + clm.potentialClaimEstimateInr, 0);
    const potentialRegulatoryCompensationInr = claims.reduce((sum, clm) => sum + clm.regulatoryCompensationInr, 0);
    const selfBorneLossInr = Math.max(0, totalEconomicImpactInr - potentialInsuranceRecoveryInr);

    const evidenceList = storage.getEvidence();
    const completenessAvg = claims.length > 0
      ? Math.round(claims.reduce((sum, c) => sum + c.evidenceCompletenessScore, 0) / claims.length)
      : 85;

    const summary: DashboardSummary = {
      user,
      connectionsCount: connections.length,
      activeOutage,
      activeOutageDurationMinutes,
      totalHistoricalOutages: outages.length,
      totalOutageDurationMinutes,
      averageOutageDurationMinutes,
      outagesThisMonth,
      totalEconomicImpactInr,
      potentialInsuranceRecoveryInr,
      potentialRegulatoryCompensationInr,
      selfBorneLossInr,
      activePoliciesCount: policies.length,
      openClaimsCount: claims.filter(c => c.status !== 'settled' && c.status !== 'closed').length,
      evidenceCompletenessAverage: completenessAvg,
      recentOutages: outages.slice(0, 5),
      notifications: notifications.slice(0, 6)
    };

    return { success: true, data: summary, timestamp: new Date().toISOString() };
  }
};
