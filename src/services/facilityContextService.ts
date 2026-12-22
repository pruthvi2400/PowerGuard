/**
 * PowerGuard - Global Facility, Organization & Industry Context Service
 * Manages synchronous, multi-facility and multi-industry context state
 * across Cost Master, Financial Impact, Calculators, and Navigation.
 */

import { storage } from './storage';
import { Organization, Facility } from '../types';
import { IndustryProfile } from '../types/industry';
import { INDUSTRY_PROFILES, getIndustryProfileById } from '../data/industryProfiles';

export const FACILITY_CONTEXT_CHANGED_EVENT = 'powerguard:facility_context_changed';

export interface ActiveFacilityContext {
  organization: Organization;
  facility: Facility;
  industry: IndustryProfile;
  allOrganizations: Organization[];
  facilitiesInOrganization: Facility[];
  allIndustries: IndustryProfile[];
}

class FacilityContextService {
  /**
   * Retrieves all supported industries (exactly 20 built-in + any custom industries)
   */
  getAllIndustries(): IndustryProfile[] {
    const custom = storage.getCustomIndustries();
    const map = new Map<string, IndustryProfile>();
    INDUSTRY_PROFILES.forEach(p => map.set(p.id, p));
    custom.forEach(c => map.set(c.id, c));
    return Array.from(map.values());
  }

  /**
   * Resolves an industry profile safely with fallback
   */
  getIndustryById(industryId?: string): IndustryProfile {
    if (!industryId) {
      return INDUSTRY_PROFILES.find(i => i.id === 'plastic_injection') || INDUSTRY_PROFILES[0];
    }
    const found = this.getAllIndustries().find(i => i.id === industryId);
    if (found) return found;
    return getIndustryProfileById(industryId) || INDUSTRY_PROFILES[0];
  }

  /**
   * Returns current composite active context (Organization + Facility + Industry)
   */
  getContext(): ActiveFacilityContext {
    const allOrganizations = storage.getOrganizations();
    let organization = storage.getActiveOrganization();
    if (!organization && allOrganizations.length > 0) {
      organization = allOrganizations[0];
      storage.setActiveOrganizationId(organization.id);
    }

    let facilitiesInOrganization = storage.getFacilitiesByOrganization(organization.id);
    
    // If no facility exists for this organization, auto-create a default plant
    if (facilitiesInOrganization.length === 0) {
      const defaultFacility: Facility = {
        id: `fac-${organization.id}-plant1`,
        userId: 'usr-101',
        organizationId: organization.id,
        organizationName: organization.name,
        name: `${organization.name} - Main Production Unit`,
        industryId: organization.code === 'MEDV' ? 'pharmaceutical' 
          : organization.code === 'SCCL' ? 'cold_storage'
          : organization.code === 'CNET' ? 'data_centre'
          : 'automotive',
        type: 'manufacturing_plant',
        address: `${organization.city || 'Industrial Zone'}`,
        city: organization.city || 'Industrial Hub',
        state: organization.state || 'Maharashtra',
        contractDemandKva: 1000,
        sanctionedLoadKw: 800,
        tariffCategory: 'HT-I Industrial Continuous Process',
        primaryDiscom: 'State Electricity Distribution Co.',
        consumerNumber: `HT-${organization.code}-001`,
        connectionIds: [],
        operatingShiftsPerDay: 3,
        operatingDaysPerWeek: 6,
        avgEmployeesPerShift: 20,
        typicalMonthlyBillInr: 650000,
        hasBackupDg: true,
        dgCapacityKva: 500,
        backupCutoverMinutes: 5,
        createdAt: new Date().toISOString()
      };
      storage.saveFacility(defaultFacility);
      facilitiesInOrganization = [defaultFacility];
    }

    let activeFacility = storage.getActiveFacility();
    // Verify that active facility belongs to current organization
    if (!activeFacility || activeFacility.organizationId !== organization.id) {
      activeFacility = facilitiesInOrganization[0];
      storage.setActiveFacilityId(activeFacility.id);
    }

    const industry = this.getIndustryById(activeFacility.industryId);
    const allIndustries = this.getAllIndustries();

    return {
      organization,
      facility: activeFacility,
      industry,
      allOrganizations,
      facilitiesInOrganization,
      allIndustries
    };
  }

  /**
   * Switch active organization, updating facility and industry synchronously
   */
  setOrganization(organizationId: string): ActiveFacilityContext {
    const org = storage.getOrganization(organizationId);
    if (!org) return this.getContext();

    storage.setActiveOrganizationId(organizationId);
    const facilities = storage.getFacilitiesByOrganization(organizationId);
    if (facilities.length > 0) {
      storage.setActiveFacilityId(facilities[0].id);
    }

    this.emitChange();
    return this.getContext();
  }

  /**
   * Switch active facility, auto-aligning organization if necessary
   */
  setFacility(facilityId: string): ActiveFacilityContext {
    const fac = storage.getFacility(facilityId);
    if (!fac) return this.getContext();

    storage.setActiveFacilityId(facilityId);
    if (fac.organizationId && fac.organizationId !== storage.getActiveOrganizationId()) {
      storage.setActiveOrganizationId(fac.organizationId);
    }

    this.emitChange();
    return this.getContext();
  }

  /**
   * Reassign industry profile for the designated facility
   */
  setIndustryForFacility(facilityId: string, industryId: string): ActiveFacilityContext {
    const fac = storage.getFacility(facilityId);
    if (!fac) return this.getContext();

    const updatedFac: Facility = {
      ...fac,
      industryId
    };
    storage.saveFacility(updatedFac);
    this.emitChange();
    return this.getContext();
  }

  /**
   * Create a new facility within the specified or active organization
   */
  createNewFacility(params: {
    name: string;
    industryId: string;
    organizationId?: string;
    city?: string;
    state?: string;
    sanctionedLoadKw?: number;
    contractDemandKva?: number;
    tariffCategory?: string;
    primaryDiscom?: string;
  }): Facility {
    const orgId = params.organizationId || storage.getActiveOrganizationId();
    const org = storage.getOrganization(orgId) || storage.getActiveOrganization();

    const newId = `fac-${Date.now().toString(36)}-${Math.random().toString(36).substr(2, 4)}`;
    const newFacility: Facility = {
      id: newId,
      userId: 'usr-101',
      organizationId: org.id,
      organizationName: org.name,
      name: params.name,
      industryId: params.industryId,
      type: 'manufacturing_plant',
      address: `${params.city || org.city || 'Industrial MIDC'} Industrial Corridor`,
      city: params.city || org.city || 'Nashik',
      state: params.state || org.state || 'Maharashtra',
      contractDemandKva: params.contractDemandKva || 1000,
      sanctionedLoadKw: params.sanctionedLoadKw || 800,
      tariffCategory: params.tariffCategory || 'HT-I Industrial Continuous Process',
      primaryDiscom: params.primaryDiscom || 'State Electricity Distribution Co.',
      consumerNumber: `HT-${org.code || 'IND'}-${Math.floor(100000 + Math.random() * 900000)}`,
      connectionIds: [],
      operatingShiftsPerDay: 3,
      operatingDaysPerWeek: 6,
      avgEmployeesPerShift: 16,
      typicalMonthlyBillInr: 720000,
      hasBackupDg: true,
      dgCapacityKva: 500,
      backupCutoverMinutes: 6,
      createdAt: new Date().toISOString()
    };

    storage.saveFacility(newFacility);
    storage.setActiveFacilityId(newFacility.id);
    this.emitChange();
    return newFacility;
  }

  /**
   * Create a new organization with an initial plant
   */
  createNewOrganization(params: {
    name: string;
    code: string;
    industryCategory?: string;
    initialIndustryId?: string;
    primaryContact?: string;
    email?: string;
    city?: string;
    state?: string;
  }): Organization {
    const newOrgId = `org-${params.code.toLowerCase().replace(/[^a-z0-9]/g, '')}-${Date.now().toString(36).substr(-4)}`;
    const newOrg: Organization = {
      id: newOrgId,
      name: params.name,
      code: params.code.toUpperCase(),
      industryCategory: params.industryCategory || 'Multi-Process Manufacturing',
      primaryContact: params.primaryContact || 'Plant Director',
      email: params.email || `contact@${params.code.toLowerCase()}.com`,
      city: params.city || 'Pune',
      state: params.state || 'Maharashtra',
      createdAt: new Date().toISOString()
    };

    storage.saveOrganization(newOrg);

    // Create primary facility
    const initialIndustry = params.initialIndustryId || 'automotive';
    const initialFac: Facility = {
      id: `fac-${newOrgId}-plant1`,
      userId: 'usr-101',
      organizationId: newOrg.id,
      organizationName: newOrg.name,
      name: `${params.name} - Plant 1`,
      industryId: initialIndustry,
      type: 'manufacturing_plant',
      address: `Plot 1, Industrial Area, ${newOrg.city || 'Industrial Zone'}`,
      city: newOrg.city || 'Industrial City',
      state: newOrg.state || 'Maharashtra',
      contractDemandKva: 1200,
      sanctionedLoadKw: 950,
      tariffCategory: 'HT-I Continuous Process',
      primaryDiscom: 'State Electricity Distribution Co.',
      consumerNumber: `HT-${newOrg.code}-001`,
      connectionIds: [],
      operatingShiftsPerDay: 3,
      operatingDaysPerWeek: 6,
      avgEmployeesPerShift: 18,
      typicalMonthlyBillInr: 780000,
      hasBackupDg: true,
      dgCapacityKva: 600,
      backupCutoverMinutes: 5,
      createdAt: new Date().toISOString()
    };
    storage.saveFacility(initialFac);

    storage.setActiveOrganizationId(newOrg.id);
    storage.setActiveFacilityId(initialFac.id);

    this.emitChange();
    return newOrg;
  }

  /**
   * Broadcast context changes across open views and components
   */
  emitChange(): void {
    if (typeof window !== 'undefined') {
      const ctx = this.getContext();
      window.dispatchEvent(new CustomEvent(FACILITY_CONTEXT_CHANGED_EVENT, { detail: ctx }));
    }
  }

  /**
   * Subscribe to global context changes
   */
  subscribe(callback: (context: ActiveFacilityContext) => void): () => void {
    if (typeof window === 'undefined') return () => {};

    const handler = (event: Event) => {
      const customEvent = event as CustomEvent<ActiveFacilityContext>;
      callback(customEvent.detail || this.getContext());
    };

    window.addEventListener(FACILITY_CONTEXT_CHANGED_EVENT, handler);
    return () => {
      window.removeEventListener(FACILITY_CONTEXT_CHANGED_EVENT, handler);
    };
  }
}

export const facilityContextService = new FacilityContextService();
