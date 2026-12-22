import { IndustryProfile } from '../types/industry';

export const INDUSTRY_PROFILES: IndustryProfile[] = [
  // 1. AUTOMOTIVE MANUFACTURING
  {
    id: 'automotive',
    name: 'Automotive Manufacturing',
    code: 'IND-AUTO',
    category: 'heavy_manufacturing',
    description: 'High-volume assembly lines, robotic stamping, welding cells, CNC machining, and automated paint booths.',
    iconName: 'Car',
    processes: ['Stamping', 'Machining & CNC', 'Welding', 'Automated Painting', 'Final Assembly', 'Robotic Handling'],
    criticalEquipment: ['CNC 5-Axis Milling Centers', 'Robotic Welders', 'Paint Booth Air Handling', 'Stamping Hydraulic Presses', 'Assembly Conveyors'],
    equipmentSpecs: [
      {
        id: 'eq-auto-01',
        name: '5-Axis CNC Transmission Machining Center',
        category: 'Machining',
        typicalPurchaseCostInr: 18000000,
        typicalReplacementCostInr: 22000000,
        averageRestartHours: 3.5,
        criticality: 'critical',
        damageRiskOnSuddenTrip: 'high',
        backupAvailability: false
      },
      {
        id: 'eq-auto-02',
        name: 'Automated Robotic Paint Curing Oven',
        category: 'Surface Finishing',
        typicalPurchaseCostInr: 25000000,
        typicalReplacementCostInr: 30000000,
        averageRestartHours: 4.0,
        criticality: 'critical',
        damageRiskOnSuddenTrip: 'high',
        backupAvailability: false
      }
    ],
    dependencies: {
      electricity: 'critical',
      cooling: 'high',
      heating: 'high',
      water: 'moderate',
      compressedAir: 'critical',
      hvac: 'high',
      refrigeration: 'none',
      environmentalControl: 'moderate'
    },
    riskFactors: [
      { id: 'rf-auto-1', name: 'Work-in-Progress (WIP) Part Scrappage', category: 'inventory', severity: 'high', description: 'Components midway through induction hardening or precision turning become scrap if interrupted.' },
      { id: 'rf-auto-2', name: 'Robotic Cell Misalignment & Recalibration', category: 'equipment', severity: 'high', description: 'Robotic arms lose home axis position requiring manual zero-point mastering.' },
      { id: 'rf-auto-3', name: 'Paint Booth Coagulation & Nozzle Clogging', category: 'operational', severity: 'high', description: 'Paints solidify in automated delivery lines without continuous circulation.' },
      { id: 'rf-auto-4', name: 'OEM Just-In-Time (JIT) Supply Penalties', category: 'sla', severity: 'high', description: 'Delayed dispatch triggers line stoppage liquidated damages at Tier-1 automotive customer plants.' }
    ],
    restartRequirements: 'Spindle recalibration, tooling zero-offset verification, hydraulic priming, and robot safety interlock reset.',
    cleaningRequirements: 'Purging paint lines, cleaning jammed press dies, and clearing partially stamped blanks.',
    scrapRisk: 'high',
    spoilageRisk: 'none',
    equipmentDamageRisk: 'high',
    slaExposure: true,
    typicalInsuranceExposures: ['Machinery Breakdown (MB)', 'Business Interruption (BI)', 'Machinery Loss of Profit (MLOP)', 'Service Interruption Endorsement'],
    recommendedEvidence: ['ERP Stoppage Shift Report', 'SCADA Voltage Drop Log', 'Scrapped Blank Quality Rejection Report', 'OEM Dispatch Delay Intimation'],
    defaultDowntimeCostPerHour: 95000,
    defaultRestartHours: 3.5,
    defaultScrapRatePercent: 4.5
  },

  // 2. PLASTIC INJECTION MOULDING (Strongest Demo Profile)
  {
    id: 'plastic_injection',
    name: 'Plastic Injection Moulding',
    code: 'IND-PLAST',
    category: 'continuous_process',
    description: 'Thermoplastic polymer heating barrels, high-pressure hydraulic/electric injection units, chiller moulds, and blow moulding.',
    iconName: 'Box',
    processes: ['Polymer Resin Drying', 'Barrel Heating & Plastification', 'High-Pressure Injection', 'Mould Clamping & Cooling', 'Ejection & Granulation'],
    criticalEquipment: ['Hydraulic Injection Moulding Machine (250T - 850T)', 'Hot Runner Multi-Cavity Moulds', 'Dehumidifying Resin Dryers', 'Process Water Chillers'],
    equipmentSpecs: [
      {
        id: 'eq-plast-01',
        name: '500-Ton Servo-Hydraulic Injection Moulding Machine',
        category: 'Moulding',
        typicalPurchaseCostInr: 12000000,
        typicalReplacementCostInr: 14500000,
        averageRestartHours: 2.5,
        criticality: 'critical',
        damageRiskOnSuddenTrip: 'high',
        backupAvailability: false
      },
      {
        id: 'eq-plast-02',
        name: '32-Cavity Hot Runner Precision Cap Mould',
        category: 'Tooling',
        typicalPurchaseCostInr: 4500000,
        typicalReplacementCostInr: 5200000,
        averageRestartHours: 3.0,
        criticality: 'critical',
        damageRiskOnSuddenTrip: 'high',
        backupAvailability: false
      }
    ],
    dependencies: {
      electricity: 'critical',
      cooling: 'critical',
      heating: 'critical',
      water: 'high',
      compressedAir: 'high',
      hvac: 'moderate',
      refrigeration: 'none',
      environmentalControl: 'moderate'
    },
    riskFactors: [
      { id: 'rf-plast-1', name: 'Molten Resin Solidification Inside Barrel', category: 'operational', severity: 'high', description: 'Engineering polymers (Nylon 66, PC, PBT) freeze inside the barrel and screw, risking screw fracture if restarted without prolonged soak.' },
      { id: 'rf-plast-2', name: 'Hot Runner Nozzle Blockage', category: 'equipment', severity: 'high', description: 'Heater bands drop temperature; polymer degrades and carbonizes inside hot runner channels.' },
      { id: 'rf-plast-3', name: 'Mould Cavity Jamming & Manual Extraction', category: 'operational', severity: 'high', description: 'Part chills midway through packing phase, sticking to core pins and requiring brass punch manual clearing.' },
      { id: 'rf-plast-4', name: 'Thermal Soak Recovery Energy Surge', category: 'operational', severity: 'medium', description: 'Bringing chilled barrels back to 280°C consumes 2.5x electrical peak draw over 90 minutes before first shot.' }
    ],
    restartRequirements: 'Controlled progressive barrel heating (90-120 mins), thermal equilibrium soak, purge shot testing, and hot runner manifold temperature verification.',
    cleaningRequirements: 'Disassembly and chemical purging of clogged nozzles, ultrasonic mould cavity cleaning, and removal of burnt degraded resin pellets.',
    scrapRisk: 'high',
    spoilageRisk: 'none',
    equipmentDamageRisk: 'high',
    slaExposure: true,
    typicalInsuranceExposures: ['Machinery Breakdown (Screw & Barrel)', 'Business Interruption', 'Public Utilities Electricity Interruption Endorsement 14', 'Extra Expense (Purge Materials)'],
    recommendedEvidence: ['Mould Temperature Controller (MTC) Log', 'Degraded Resin Purge Weight Slip', 'Tool Room Maintenance Stoppage Sheet', '1912 DISCOM Fault Docket'],
    defaultDowntimeCostPerHour: 68000,
    defaultRestartHours: 2.5,
    defaultScrapRatePercent: 8.0
  },

  // 3. PHARMACEUTICAL MANUFACTURING
  {
    id: 'pharmaceutical',
    name: 'Pharmaceutical Manufacturing',
    code: 'IND-PHARMA',
    category: 'continuous_process',
    description: 'API synthesis, aseptic formulation, tablet granulation, lyophilization, sterile injectable filling, and WHO-GMP cleanrooms.',
    iconName: 'Pill',
    processes: ['Sterile Formulation', 'Fluid Bed Granulation', 'Tablet Compression', 'Aseptic Filling', 'Lyophilization', 'Packaging & Serialization'],
    criticalEquipment: ['Cleanroom AHU with HEPA Filter Banks', 'Sterile Isolators & RABS', 'Lyophilizers / Freeze Dryers', 'WFI (Water For Injection) Distillation Stills'],
    equipmentSpecs: [
      {
        id: 'eq-pharma-01',
        name: 'Aseptic Vial Filling & Stoppering Line',
        category: 'Filling',
        typicalPurchaseCostInr: 35000000,
        typicalReplacementCostInr: 42000000,
        averageRestartHours: 8.0,
        criticality: 'critical',
        damageRiskOnSuddenTrip: 'high',
        backupAvailability: true
      },
      {
        id: 'eq-pharma-02',
        name: 'Industrial Freeze Dryer / Lyophilizer (15 sq.m)',
        category: 'Lyophilization',
        typicalPurchaseCostInr: 48000000,
        typicalReplacementCostInr: 58000000,
        averageRestartHours: 12.0,
        criticality: 'critical',
        damageRiskOnSuddenTrip: 'critical',
        backupAvailability: true
      }
    ],
    dependencies: {
      electricity: 'critical',
      cooling: 'critical',
      heating: 'high',
      water: 'critical',
      compressedAir: 'high',
      hvac: 'critical',
      refrigeration: 'critical',
      environmentalControl: 'critical'
    },
    riskFactors: [
      { id: 'rf-pharma-1', name: 'Cleanroom Differential Pressure Collapse', category: 'regulatory', severity: 'high', description: 'HVAC trips allow non-classified ambient air ingress into Grade A/B aseptic areas, breaching sterility assurance.' },
      { id: 'rf-pharma-2', name: 'Lyophilization Batch Thaw & Melt-Back', category: 'inventory', severity: 'high', description: 'Sub-zero vacuum shelves warm up midway through 48-hour cycle, permanently collapsing the cake structure.' },
      { id: 'rf-pharma-3', name: 'Temperature Excursion in Active Cold Store (2-8°C)', category: 'inventory', severity: 'high', description: 'Biological vaccines or monoclonal antibodies exceed validated mean kinetic temperature (MKT).' },
      { id: 'rf-pharma-4', name: 'Mandatory Environmental Re-Validation & Media Fill', category: 'operational', severity: 'high', description: 'Regulatory requirement to perform 72-hour air sampling and microbiological plating before batch clearance.' }
    ],
    restartRequirements: 'Cleanroom HVAC pressurization stabilization, 4-hour particle count clearance, CIP/SIP sterilization of product piping, and QA deviation review.',
    cleaningRequirements: 'Full SIP (Sterilization In Place) steam cycling, cleanroom chemical fogging, and surface sanitization.',
    scrapRisk: 'high',
    spoilageRisk: 'high',
    equipmentDamageRisk: 'medium',
    slaExposure: true,
    typicalInsuranceExposures: ['Deterioration of Stock (DOS)', 'Machinery Breakdown', 'Contamination Cover', 'Business Interruption', 'Consequential Regulatory Delay'],
    recommendedEvidence: ['Cleanroom SCADA BMS Temp & Pressure Trend', 'Batch Manufacturing Record (BMR) Deviation Form', 'Calibrated Data Logger Excursion CSV', 'QA Quarantine Notice'],
    defaultDowntimeCostPerHour: 140000,
    defaultRestartHours: 8.0,
    defaultScrapRatePercent: 12.0
  },

  // 4. FOOD PROCESSING
  {
    id: 'food_processing',
    name: 'Food Processing & Bakeries',
    code: 'IND-FOOD',
    category: 'continuous_process',
    description: 'Industrial baking ovens, flash pasteurizers, mixing kettles, IQF blast freezers, and automated modified atmosphere packaging.',
    iconName: 'Apple',
    processes: ['Dough Mixing & Fermentation', 'Continuous Tunnel Baking', 'Thermal Pasteurization', 'IQF Blast Freezing', 'MAP Packaging'],
    criticalEquipment: ['Continuous Tunnel Oven', 'Ammonia Blast Freezer (-35°C)', 'High-Shear Emulsifier / Mixers', 'Rotary Retort Sterilizers'],
    equipmentSpecs: [
      {
        id: 'eq-food-01',
        name: '30-Meter Gas/Electric Continuous Tunnel Oven',
        category: 'Thermal',
        typicalPurchaseCostInr: 22000000,
        typicalReplacementCostInr: 26000000,
        averageRestartHours: 3.0,
        criticality: 'critical',
        damageRiskOnSuddenTrip: 'high',
        backupAvailability: false
      }
    ],
    dependencies: {
      electricity: 'critical',
      cooling: 'critical',
      heating: 'critical',
      water: 'high',
      compressedAir: 'high',
      hvac: 'high',
      refrigeration: 'critical',
      environmentalControl: 'high'
    },
    riskFactors: [
      { id: 'rf-food-1', name: 'Tunnel Oven Conveyor Jam & Product Charring', category: 'safety', severity: 'high', description: 'Product stationary inside heated zone burns, posing fire risk and smoke contamination.' },
      { id: 'rf-food-2', name: 'Fermentation Batch Over-Proofing', category: 'inventory', severity: 'high', description: 'Living yeast batches exceed proof window and must be dumped.' },
      { id: 'rf-food-3', name: 'Pasteurization Breakdown & Bacterial Growth', category: 'regulatory', severity: 'high', description: 'Sub-temperature holding in dairy/juice requires total dump and re-sanitization.' }
    ],
    restartRequirements: 'Cool down and manual conveyor extraction of charred goods, heat-up cycle to operational recipe temperature, and microbiological swab test.',
    cleaningRequirements: 'Food-grade CIP (Clean-in-place) caustic wash, oven chamber scraping, and sanitizing belts.',
    scrapRisk: 'high',
    spoilageRisk: 'high',
    equipmentDamageRisk: 'medium',
    slaExposure: true,
    typicalInsuranceExposures: ['Deterioration of Stock', 'Business Interruption', 'Fire & Allied Perils', 'Public Utilities Endorsement'],
    recommendedEvidence: ['Oven Conveyor Thermograph Log', 'FSSAI Food Safety Deviation Log', 'Weight Slip of Dumped Dough/Product', 'Microbiology Lab Clearance Sheet'],
    defaultDowntimeCostPerHour: 75000,
    defaultRestartHours: 3.0,
    defaultScrapRatePercent: 7.5
  },

  // 5. COLD STORAGE / COLD CHAIN
  {
    id: 'cold_storage',
    name: 'Cold Storage & Warehousing',
    code: 'IND-COLD',
    category: 'temperature_controlled',
    description: 'Bulk multi-chamber cold storage (-25°C frozen to +4°C chilled), ammonia/freon chillers, blast freezers, and controlled atmosphere.',
    iconName: 'Snowflake',
    processes: ['Pre-Cooling', 'Ammonia Chilling', 'Deep Freezing (-18°C)', 'Humidity Control', 'Defrost Cycles', 'Reefer Loading'],
    criticalEquipment: ['Screw Compressor Ammonia Chiller Racks', 'Evaporative Condensers', 'High-CFM Cold Room Evaporator Blowers', 'Rapid Roll Insulated Doors'],
    equipmentSpecs: [
      {
        id: 'eq-cold-01',
        name: 'Multi-Stage Ammonia Screw Compressor (200 TR)',
        category: 'Refrigeration',
        typicalPurchaseCostInr: 16000000,
        typicalReplacementCostInr: 19500000,
        averageRestartHours: 1.5,
        criticality: 'critical',
        damageRiskOnSuddenTrip: 'high',
        backupAvailability: true
      }
    ],
    dependencies: {
      electricity: 'critical',
      cooling: 'critical',
      heating: 'none',
      water: 'high',
      compressedAir: 'moderate',
      hvac: 'none',
      refrigeration: 'critical',
      environmentalControl: 'critical'
    },
    riskFactors: [
      { id: 'rf-cold-1', name: 'Thermal Inertia Excursion & Ice Thaw', category: 'inventory', severity: 'high', description: 'Chamber temperature exceeds -15°C critical threshold; surface defrosting causes freezer burn and bacterial bloom.' },
      { id: 'rf-cold-2', name: 'Compressor High-Head Pressure Lockout', category: 'equipment', severity: 'high', description: 'Condenser pump trip creates ammonia vapor lock requiring manual technician bypass.' },
      { id: 'rf-cold-3', name: 'Stored Goods Commercial Value Destruction', category: 'inventory', severity: 'high', description: 'Exotics, dairy butter blocks, or pharmaceutical biologicals suffer irreversible quality downgrades.' }
    ],
    restartRequirements: 'Lubricant oil return cycle, suction pressure stabilization, staggered compressor staging to avoid grid surge, and cold room airflow equalization.',
    cleaningRequirements: 'Clearing iced coils, defrost pan drainage, and sanitation of condensation on pallets.',
    scrapRisk: 'none',
    spoilageRisk: 'high',
    equipmentDamageRisk: 'medium',
    slaExposure: true,
    typicalInsuranceExposures: ['Deterioration of Stocks (DOS) in Cold Storage', 'Machinery Breakdown', 'Refrigerant Loss Endorsement', 'Consequential Loss'],
    recommendedEvidence: ['Continuous IoT Temperature Sensor Log', 'Warehouse Pallet Manifest & Commodity Value', 'Surveyor Stock Inspection Report', 'Generator Diesel Consumption Register'],
    defaultDowntimeCostPerHour: 55000,
    defaultRestartHours: 1.5,
    defaultScrapRatePercent: 9.0
  },

  // 6. TEXTILE MANUFACTURING
  {
    id: 'textile',
    name: 'Textile & Garment Mills',
    code: 'IND-TEXT',
    category: 'heavy_manufacturing',
    description: 'Ring spinning frames, high-speed air-jet looms, circular knitting, jet dyeing autoclaves, and continuous stentering frames.',
    iconName: 'Layers',
    processes: ['Carding & Combing', 'Ring Spinning', 'Air-Jet Weaving', 'High-Pressure Dyeing', 'Stenter Drying & Finishing'],
    criticalEquipment: ['Air-Jet Looms (1200 RPM)', 'High-Temperature High-Pressure (HTHP) Dyeing Vessels', 'Continuous Gas-Fired Stenter', 'Centrifugal Chilled Air Humidifiers'],
    equipmentSpecs: [
      {
        id: 'eq-text-01',
        name: 'High-Speed Air-Jet Loom Line (24 Looms)',
        category: 'Weaving',
        typicalPurchaseCostInr: 28000000,
        typicalReplacementCostInr: 34000000,
        averageRestartHours: 2.0,
        criticality: 'critical',
        damageRiskOnSuddenTrip: 'medium',
        backupAvailability: false
      }
    ],
    dependencies: {
      electricity: 'critical',
      cooling: 'moderate',
      heating: 'high',
      water: 'critical',
      compressedAir: 'critical',
      hvac: 'high',
      refrigeration: 'none',
      environmentalControl: 'high'
    },
    riskFactors: [
      { id: 'rf-text-1', name: 'Warp Yarn Breakage Across Hundreds of Ends', category: 'operational', severity: 'high', description: 'Looms stopping abruptly snap delicate warp threads; weaver requires 3+ hours per loom to manually draw-in ends.' },
      { id: 'rf-text-2', name: 'Dyeing Liquor Thermal Drop & Uneven Shading', category: 'inventory', severity: 'high', description: 'Dye bath dropping below 130°C causes patchy color uptake, rendering 500 kg fabric batch into second-quality reject.' },
      { id: 'rf-text-3', name: 'Stenter Fabric Burning on Heated Pins', category: 'safety', severity: 'high', description: 'Stationary fabric on stenter frame burns from residual thermal mass.' }
    ],
    restartRequirements: 'Manual yarn knotting and drawing-in, compressed air pressure rebuild to 7 bar, and boiler steam pressure recovery.',
    cleaningRequirements: 'Clearing broken yarn clusters, dumping spoiled dye bath liquor, and scrubbing stained stenter rollers.',
    scrapRisk: 'high',
    spoilageRisk: 'medium',
    equipmentDamageRisk: 'medium',
    slaExposure: true,
    typicalInsuranceExposures: ['Fire & Special Perils', 'Boiler Explosion', 'Machinery Breakdown', 'Business Interruption'],
    recommendedEvidence: ['Weaving Shift Stoppage Log', 'Dyeing Batch Color Spectrophotometer Report', 'Damaged Grey Fabric Meterage Sheet', 'Yarn Breakage Rate Record'],
    defaultDowntimeCostPerHour: 48000,
    defaultRestartHours: 2.0,
    defaultScrapRatePercent: 5.0
  },

  // 7. CHEMICAL MANUFACTURING
  {
    id: 'chemical',
    name: 'Chemical & Specialty Resins',
    code: 'IND-CHEM',
    category: 'continuous_process',
    description: 'Continuous jacketed reactors, distillation columns, gas scrubbers, solvent recovery units, and hazardous waste treatment.',
    iconName: 'FlaskConical',
    processes: ['Exothermic Synthesis', 'Vacuum Distillation', 'Fractionation', 'Solid Separation (Centrifuge)', 'Waste Gas Scrubbing'],
    criticalEquipment: ['Glass-Lined Reactor (GLR 5000L)', 'Thermal Fluid Boiler & Circulators', 'High-Vacuum Roots Pumps', 'Emergency Effluent Neutralization Tanks'],
    equipmentSpecs: [
      {
        id: 'eq-chem-01',
        name: '5000L Glass Lined Jacketed Reactor',
        category: 'Reaction',
        typicalPurchaseCostInr: 15000000,
        typicalReplacementCostInr: 18000000,
        averageRestartHours: 6.0,
        criticality: 'critical',
        damageRiskOnSuddenTrip: 'critical',
        backupAvailability: true
      }
    ],
    dependencies: {
      electricity: 'critical',
      cooling: 'critical',
      heating: 'critical',
      water: 'critical',
      compressedAir: 'critical',
      hvac: 'high',
      refrigeration: 'high',
      environmentalControl: 'critical'
    },
    riskFactors: [
      { id: 'rf-chem-1', name: 'Exothermic Runaway Reaction from Loss of Chilling', category: 'safety', severity: 'high', description: 'Agitator and cooling water pump failure during polymerisation risks pressure blowout and emergency rupture disc burst.' },
      { id: 'rf-chem-2', name: 'Precipitation & Freezing in Piping', category: 'operational', severity: 'high', description: 'Viscous intermediates solidify inside piping without continuous steam tracing.' },
      { id: 'rf-chem-3', name: 'Environmental Scrubber Trip & Toxic Gas Emission', category: 'regulatory', severity: 'high', description: 'Halogen scrubbers stop neutralizing acid fumes, triggering State Pollution Control Board violations.' }
    ],
    restartRequirements: 'Nitrogen gas purging of vessel headspaces, agitator manual rotation check, cooling loop priming, and safety relief valve inspection.',
    cleaningRequirements: 'Solvent rinsing of caked reactor walls, flushing crystallized pipe headers, and neutralizing acidic wastewater.',
    scrapRisk: 'high',
    spoilageRisk: 'high',
    equipmentDamageRisk: 'high',
    slaExposure: true,
    typicalInsuranceExposures: ['Machinery Breakdown', 'Business Interruption', 'Public Liability (Pollution)', 'Material Damage'],
    recommendedEvidence: ['Distributed Control System (DCS) Historian Trend', 'Rupture Disc Burst Log', 'Scrubber pH & Emission Monitor Log', 'Hazardous Waste Manifest'],
    defaultDowntimeCostPerHour: 110000,
    defaultRestartHours: 6.0,
    defaultScrapRatePercent: 9.5
  },

  // 8. ELECTRONICS MANUFACTURING
  {
    id: 'electronics',
    name: 'Electronics & SMT Assembly',
    code: 'IND-ELEC',
    category: 'light_industrial',
    description: 'Surface Mount Technology (SMT) pick-and-place lines, solder paste screen printing, 10-zone reflow ovens, and 3D AOI inspection.',
    iconName: 'Cpu',
    processes: ['Solder Stencil Printing', 'High-Speed Chip Shooting', 'Odd-Form Insertion', 'Convection Reflow Soldering', 'Automated Optical Inspection (AOI)'],
    criticalEquipment: ['Dual-Gantry High-Speed SMT Mounter', '10-Zone Nitrogen Reflow Oven', 'Solder Paste Jet Printer', 'Flying Probe In-Circuit Tester'],
    equipmentSpecs: [
      {
        id: 'eq-elec-01',
        name: 'High-Speed SMT Placement Line (80,000 CPH)',
        category: 'SMT',
        typicalPurchaseCostInr: 32000000,
        typicalReplacementCostInr: 38000000,
        averageRestartHours: 2.0,
        criticality: 'critical',
        damageRiskOnSuddenTrip: 'high',
        backupAvailability: true
      }
    ],
    dependencies: {
      electricity: 'critical',
      cooling: 'high',
      heating: 'high',
      water: 'low',
      compressedAir: 'critical',
      hvac: 'critical',
      refrigeration: 'none',
      environmentalControl: 'critical'
    },
    riskFactors: [
      { id: 'rf-elec-1', name: 'PCB Thermal Shock & Solder Bridge Defect in Reflow', category: 'inventory', severity: 'high', description: 'Boards stranded inside reflow oven during temperature ramp suffer component delamination and dry solder joints.' },
      { id: 'rf-elec-2', name: 'Vacuum Nozzle Part Drop & Feeder Desynchronization', category: 'operational', severity: 'high', description: 'Micro-BGAs and 0201 passives drop onto machine bed, requiring feeder zero-position recalibration.' },
      { id: 'rf-elec-3', name: 'Solder Paste Stencil Dry-out & Aperture Clogging', category: 'operational', severity: 'medium', description: 'Solder paste exposes to ambient humidity and hardens in micro-vias.' }
    ],
    restartRequirements: 'Extracting burnt PCBs from reflow oven, reflow temperature profile thermal soak, feeder calibration verification, and test board run.',
    cleaningRequirements: 'Wiping solder paste stencils with isopropanol, cleaning optical fiducial lenses, and clearing jammed conveyor belts.',
    scrapRisk: 'high',
    spoilageRisk: 'none',
    equipmentDamageRisk: 'medium',
    slaExposure: true,
    typicalInsuranceExposures: ['Electronic Equipment Insurance (EEI)', 'Machinery Breakdown', 'Business Interruption', 'Transit & Stock'],
    recommendedEvidence: ['Reflow Oven Temperature Thermal Profile', 'SMT Line Error Log', 'AOI Defect Scrap Count CSV', 'Component Wastage Rejection Report'],
    defaultDowntimeCostPerHour: 62000,
    defaultRestartHours: 2.0,
    defaultScrapRatePercent: 6.0
  },

  // 9. SEMICONDUCTOR / PRECISION ELECTRONICS
  {
    id: 'semiconductor',
    name: 'Semiconductor & Precision Wafer Fab',
    code: 'IND-SEMI',
    category: 'critical_infrastructure',
    description: 'Class 10 / ISO 4 cleanrooms, photolithography steppers, chemical vapor deposition (CVD), ion implantation, and ultra-pure water (UPW).',
    iconName: 'CircuitBoard',
    processes: ['Photolithography', 'Dry & Wet Plasma Etching', 'Chemical Vapor Deposition', 'CMP Wafer Polishing', 'Metrology Inspection'],
    criticalEquipment: ['Deep UV Photolithography Stepper', 'Plasma Etch Chamber with Turbo Vacuum Pumps', 'Ultra-Pure Water Filtration Loop', 'Vibration-Isolated Metrology Stage'],
    equipmentSpecs: [
      {
        id: 'eq-semi-01',
        name: 'Cluster Tool Photolithography & Track System',
        category: 'Lithography',
        typicalPurchaseCostInr: 120000000,
        typicalReplacementCostInr: 150000000,
        averageRestartHours: 16.0,
        criticality: 'critical',
        damageRiskOnSuddenTrip: 'critical',
        backupAvailability: true
      }
    ],
    dependencies: {
      electricity: 'critical',
      cooling: 'critical',
      heating: 'high',
      water: 'critical',
      compressedAir: 'critical',
      hvac: 'critical',
      refrigeration: 'high',
      environmentalControl: 'critical'
    },
    riskFactors: [
      { id: 'rf-semi-1', name: 'Vacuum Pump Back-Streaming & Chamber Contamination', category: 'equipment', severity: 'high', description: 'Loss of power trips turbo-molecular pumps, venting oil vapor backwards into ultra-clean vacuum process chambers.' },
      { id: 'rf-semi-2', name: 'Wafer Lot Scrappage (₹50L+ Per 25-Wafer FOUP)', category: 'inventory', severity: 'high', description: 'Wafers subjected to incomplete etching or plasma collapse cannot be reworked.' },
      { id: 'rf-semi-3', name: 'Extended 24-Hour Recalibration & Particle Burn-In', category: 'operational', severity: 'high', description: 'Cleanroom takes 12+ hours of continuous HEPA filtering to restore ISO Class 4 background counts.' }
    ],
    restartRequirements: 'Vacuum chamber bake-out (12 hours), base pressure verification to 10^-7 torr, laser interferometer calibration, and baseline test wafer run.',
    cleaningRequirements: 'Argon plasma chamber cleaning, chemical wipe-down of transfer loadlocks, and replacing particle pre-filters.',
    scrapRisk: 'high',
    spoilageRisk: 'none',
    equipmentDamageRisk: 'high',
    slaExposure: true,
    typicalInsuranceExposures: ['Comprehensive Semiconductor Equipment Insurance', 'Business Interruption', 'Cleanroom Contamination', 'Loss of Profits'],
    recommendedEvidence: ['Cleanroom Airborne Particle Counter Log', 'Turbomolecular Pump Run Log', 'Defect Wafer Scrap Certificate', 'Facility SCADA Power Event Log'],
    defaultDowntimeCostPerHour: 220000,
    defaultRestartHours: 16.0,
    defaultScrapRatePercent: 15.0
  },

  // 10. DATA CENTRE / COLOCATION
  {
    id: 'data_centre',
    name: 'Data Centre & Cloud Infrastructure',
    code: 'IND-DC',
    category: 'critical_infrastructure',
    description: 'Tier-III/IV enterprise facilities, high-density server halls (10-30 kW/rack), N+1 modular UPS systems, CRAC/CRAH precision cooling, and SLA contracts.',
    iconName: 'Server',
    processes: ['Continuous Compute & Storage', 'Precision Rack Chilling', 'UPS Static Bypass & Inverter Operation', 'Automated Diesel Generator Transfer', 'Carrier Neutral Fiber Cross-Connects'],
    criticalEquipment: ['Modular Double-Conversion UPS (1000 kVA)', 'Centrifugal Water Chillers (500 TR)', 'Computer Room Air Handlers (CRAH)', 'Standby Diesel Generators (2000 kVA with ATS)'],
    equipmentSpecs: [
      {
        id: 'eq-dc-01',
        name: 'Modular Double-Conversion Online UPS System (1200 kVA)',
        category: 'Power Conditioning',
        typicalPurchaseCostInr: 24000000,
        typicalReplacementCostInr: 29000000,
        averageRestartHours: 0.5,
        criticality: 'critical',
        damageRiskOnSuddenTrip: 'high',
        backupAvailability: true
      },
      {
        id: 'eq-dc-02',
        name: 'Precision Water-Cooled Chiller Unit (450 TR)',
        category: 'Cooling',
        typicalPurchaseCostInr: 18000000,
        typicalReplacementCostInr: 22000000,
        averageRestartHours: 0.75,
        criticality: 'critical',
        damageRiskOnSuddenTrip: 'high',
        backupAvailability: true
      }
    ],
    dependencies: {
      electricity: 'critical',
      cooling: 'critical',
      heating: 'none',
      water: 'high',
      compressedAir: 'none',
      hvac: 'critical',
      refrigeration: 'none',
      environmentalControl: 'critical'
    },
    riskFactors: [
      { id: 'rf-dc-1', name: 'Thermal Runaway & Server Thermal Auto-Shutdown', category: 'equipment', severity: 'high', description: 'Without chillers, high-density server aisles reach 45°C within 4.5 minutes, triggering emergency CPU thermal throttling.' },
      { id: 'rf-dc-2', name: 'Customer SLA Uptime Breach Penalties (99.982%)', category: 'sla', severity: 'high', description: 'Even 15 minutes of downtime exceeds monthly Tier-III allowable downtime, triggering 100% billing service credits.' },
      { id: 'rf-dc-3', name: 'Database Crash & Transaction Corruption', category: 'operational', severity: 'high', description: 'Abrupt SAN unmounting risks storage pool corruption and lengthy filesystem journal replay.' }
    ],
    restartRequirements: 'Phased breaker reconnection, ATS switchback synchronization, cooling water loop chilled recovery, and SAN storage volume consistency checks.',
    cleaningRequirements: 'Inspecting battery room for hydrogen venting, changing generator air filters, and verifying chilled water strainer flow.',
    scrapRisk: 'none',
    spoilageRisk: 'none',
    equipmentDamageRisk: 'medium',
    slaExposure: true,
    typicalInsuranceExposures: ['Electronic Equipment Insurance', 'Business Interruption', 'Utility Service Interruption', 'Cyber / Professional Liability (SLA Breach)'],
    recommendedEvidence: ['BMS Thermal Rack Temperature Log', 'UPS Battery Discharge & ATS Switch Event Log', 'Network NOC Ticket Downtime Dashboard', 'Customer Service Credit Demand Letter'],
    defaultDowntimeCostPerHour: 180000,
    defaultRestartHours: 0.5,
    defaultScrapRatePercent: 0.0
  },

  // 11. FOOD & BEVERAGE
  {
    id: 'beverage',
    name: 'Beverage & Brewery Plants',
    code: 'IND-BEV',
    category: 'continuous_process',
    description: 'High-speed rotary bottling (600 BPM), carbonation, pasteurization, fermentation tanks, and automated cartoners.',
    iconName: 'Wine',
    processes: ['Water De-mineralization', 'Syrup Preparation', 'Carbonation', 'Rotary Filling & Crowning', 'Tunnel Warmers'],
    criticalEquipment: ['Monoblock Rotary Rinser-Filler-Crowner', 'CO2 Carbonation Skid', 'CIP Clean-in-Place Skid', 'Laser Date Coding & Labeling'],
    equipmentSpecs: [],
    dependencies: { electricity: 'critical', cooling: 'high', heating: 'high', water: 'critical', compressedAir: 'critical', hvac: 'moderate', refrigeration: 'high', environmentalControl: 'high' },
    riskFactors: [
      { id: 'rf-bev-1', name: 'Bottle Jam & Glass Shatter in Rotary Filler', category: 'operational', severity: 'high', description: 'Abrupt line stop causes conveyor push pressure, shattering glass inside sterile carousel.' }
    ],
    restartRequirements: 'Shattered glass inspection, sterile rinse, CO2 purging, and fill height recalibration.',
    cleaningRequirements: 'Complete CIP acid/caustic wash of beverage lines and cleaning broken shards.',
    scrapRisk: 'high',
    spoilageRisk: 'high',
    equipmentDamageRisk: 'medium',
    slaExposure: true,
    typicalInsuranceExposures: ['Machinery Breakdown', 'Contamination', 'Business Interruption'],
    recommendedEvidence: ['Bottling Line Rejection Log', 'Beverage Brix & CO2 Test Sheet', 'DISCOM Docket Receipt'],
    defaultDowntimeCostPerHour: 58000,
    defaultRestartHours: 2.0,
    defaultScrapRatePercent: 6.0
  },

  // 12. CEMENT
  {
    id: 'cement',
    name: 'Cement Manufacturing & Grinding',
    code: 'IND-CEM',
    category: 'heavy_manufacturing',
    description: 'Continuous rotary kilns (1450°C), clinker coolers, vertical roller mills, and high-voltage electrostatic precipitators.',
    iconName: 'Building',
    processes: ['Raw Meal Grinding', 'Pre-calcination', 'Rotary Kiln Burning', 'Clinker Cooling', 'Ball Mill Cement Grinding'],
    criticalEquipment: ['Rotary Kiln (4.5m x 65m)', 'Vertical Roller Mill (VRM 250 kW)', 'Electrostatic Precipitator (ESP)', 'Clinker Cooler Fan Bank'],
    equipmentSpecs: [],
    dependencies: { electricity: 'critical', cooling: 'moderate', heating: 'critical', water: 'moderate', compressedAir: 'high', hvac: 'low', refrigeration: 'none', environmentalControl: 'low' },
    riskFactors: [
      { id: 'rf-cem-1', name: 'Rotary Kiln Thermal Distortion & Sagging', category: 'equipment', severity: 'high', description: 'Stationary glowing kiln shell sags under extreme heat if auxiliary diesel drive fails to inch kiln.' },
      { id: 'rf-cem-2', name: 'Refractory Brick Thermal Shock & Spalling', category: 'equipment', severity: 'high', description: 'Rapid cool-down cracks refractory linings costing crores in re-bricking.' }
    ],
    restartRequirements: 'Auxiliary inching drive rotation, progressive firing ramp (6-8 hours), and clinker bed airflow restoration.',
    cleaningRequirements: 'Clearing plugged calciner cyclones and dumping choked ball mill chambers.',
    scrapRisk: 'medium',
    spoilageRisk: 'none',
    equipmentDamageRisk: 'critical',
    slaExposure: false,
    typicalInsuranceExposures: ['Machinery Breakdown (Kiln & Mill)', 'Business Interruption', 'Fire Damage'],
    recommendedEvidence: ['Kiln Shell Temperature Scanner Graph', 'Inching Drive Log', 'Refractory Inspection Report'],
    defaultDowntimeCostPerHour: 160000,
    defaultRestartHours: 8.0,
    defaultScrapRatePercent: 4.0
  },

  // 13. STEEL / METAL PROCESSING
  {
    id: 'metal_processing',
    name: 'Steel & Metallurgy Foundries',
    code: 'IND-STEEL',
    category: 'heavy_manufacturing',
    description: 'Electric arc furnaces (EAF), coreless induction melting crucibles, continuous billet casting, and hot rolling mills.',
    iconName: 'Hammer',
    processes: ['Induction Melting', 'Secondary Refining', 'Continuous Billet Casting', 'Hot Re-Heating Furnace', 'TMT Bar Rolling'],
    criticalEquipment: ['Medium Frequency Induction Furnace (15 Ton)', 'Continuous Casting Machine (CCM)', 'Water-Cooled Transformer (12 MVA)', 'Hydraulic Flying Shears'],
    equipmentSpecs: [],
    dependencies: { electricity: 'critical', cooling: 'critical', heating: 'critical', water: 'critical', compressedAir: 'high', hvac: 'low', refrigeration: 'none', environmentalControl: 'low' },
    riskFactors: [
      { id: 'rf-steel-1', name: 'Molten Metal Freezing Inside Furnace & Ladle', category: 'equipment', severity: 'high', description: '1600°C molten steel solidifies into solid block (skull) destroying refractory crucible linings.' },
      { id: 'rf-steel-2', name: 'Cooling Water Loss & Induction Coil Explosion', category: 'safety', severity: 'high', description: 'Loss of emergency cooling pump allows copper coils to melt against molten bath.' }
    ],
    restartRequirements: 'Tapping remaining liquid, re-heating solidified skull with oxy-fuel burners, and ladle preheating.',
    cleaningRequirements: 'Chipping out frozen slag and repairing damaged refractory patching.',
    scrapRisk: 'high',
    spoilageRisk: 'none',
    equipmentDamageRisk: 'critical',
    slaExposure: false,
    typicalInsuranceExposures: ['Machinery Breakdown', 'Boiler & Pressure Vessel', 'Consequential Loss', 'Material Damage'],
    recommendedEvidence: ['Furnace Pyrometer Log', 'Emergency Cooling Water Flow Record', 'Crucible Relining Invoices'],
    defaultDowntimeCostPerHour: 190000,
    defaultRestartHours: 6.0,
    defaultScrapRatePercent: 8.5
  },

  // 14. GLASS MANUFACTURING
  {
    id: 'glass_manufacturing',
    name: 'Glass Container & Float Plants',
    code: 'IND-GLASS',
    category: 'continuous_process',
    description: 'Regenerative glass melting furnaces (1550°C), tin bath float forming, annealing lehrs, and IS bottle machines.',
    iconName: 'Sparkles',
    processes: ['Batch Charging', 'Regenerative Melting', 'Float Bath Forming', 'Annealing Lehr Stress Relieving', 'Automatic Inspection'],
    criticalEquipment: ['Glass Melting Furnace (300 Tons/day)', 'IS (Individual Section) Bottle Machine', 'Annealing Lehr with Electric Elements', 'High-Pressure Molten Glass Stirrers'],
    equipmentSpecs: [],
    dependencies: { electricity: 'critical', cooling: 'high', heating: 'critical', water: 'high', compressedAir: 'critical', hvac: 'low', refrigeration: 'none', environmentalControl: 'moderate' },
    riskFactors: [
      { id: 'rf-glass-1', name: 'Molten Glass Devitrification in Feeder Forehearth', category: 'equipment', severity: 'high', description: 'Viscosity spikes as glass cools; glass crystallizes and locks up gob feeding needles.' }
    ],
    restartRequirements: 'Forehearth electric burner boosting, clearing solidified glass gobs, and thermal re-stabilization.',
    cleaningRequirements: 'Draining choked feeder channels and replacing thermal thermocouples.',
    scrapRisk: 'high',
    spoilageRisk: 'none',
    equipmentDamageRisk: 'critical',
    slaExposure: true,
    typicalInsuranceExposures: ['Furnace Collapse / Melt Loss', 'Machinery Breakdown', 'Business Interruption'],
    recommendedEvidence: ['Forehearth Temperature Profile', 'Annealing Lehr Speed Log', 'Scrapped Bottle Weight Slip'],
    defaultDowntimeCostPerHour: 145000,
    defaultRestartHours: 7.0,
    defaultScrapRatePercent: 11.0
  },

  // 15. PAPER & PULP
  {
    id: 'paper_pulp',
    name: 'Paper & Pulp Mills',
    code: 'IND-PULP',
    category: 'continuous_process',
    description: 'Chemical digesters, refiners, Fourdrinier paper forming machines, multi-cylinder steam dryers, and reel calenders.',
    iconName: 'Scroll',
    processes: ['Woodchip Digestion', 'Pulp Refining & Screening', 'Fourdrinier Wire Forming', 'Yankee Cylinder Steam Drying', 'Calendar Rolling'],
    criticalEquipment: ['Fourdrinier Paper Machine (600 m/min)', 'Steam Heated Dryer Section (40 Cylinders)', 'High-Consistency Pulp Refiner', 'Automated Sheet Re-Winder'],
    equipmentSpecs: [],
    dependencies: { electricity: 'critical', cooling: 'moderate', heating: 'critical', water: 'critical', compressedAir: 'high', hvac: 'low', refrigeration: 'none', environmentalControl: 'low' },
    riskFactors: [
      { id: 'rf-pulp-1', name: 'Paper Web Breakage & Dryer Wrap-Around', category: 'operational', severity: 'high', description: 'Wet paper sheet tears on forming wire, wrapping around 180°C steam cylinders causing paper fire risk.' }
    ],
    restartRequirements: 'Manually scraping baked paper sheets from drying cylinders, re-threading web tail, and stabilizing pulp slurry consistency.',
    cleaningRequirements: 'High-pressure water washing of forming wires and clearing jammed broke pits.',
    scrapRisk: 'high',
    spoilageRisk: 'none',
    equipmentDamageRisk: 'medium',
    slaExposure: false,
    typicalInsuranceExposures: ['Machinery Breakdown', 'Business Interruption', 'Fire Insurance'],
    recommendedEvidence: ['Paper Machine Speed DCS Log', 'Broke Ton Scrappage Report', 'Dryer Cylinder Inspection Sheet'],
    defaultDowntimeCostPerHour: 88000,
    defaultRestartHours: 3.5,
    defaultScrapRatePercent: 7.0
  },

  // 16. PRINTING & PACKAGING
  {
    id: 'printing_packaging',
    name: 'Printing & Corrugated Packaging',
    code: 'IND-PRINT',
    category: 'light_industrial',
    description: 'Multi-color web offset presses, flexographic printing, automated corrugators, die-cutters, and folder-gluers.',
    iconName: 'Printer',
    processes: ['Pre-Press CTP Imaging', 'Offset Lithographic Printing', 'UV Ink Curing', 'Flatbed Die-Cutting', 'Folding & Gluing'],
    criticalEquipment: ['6-Color Sheetfed Offset Press', 'High-Speed Corrugation Line', 'UV LED Curing Station', 'Automated Die-Cutter (7500 sph)'],
    equipmentSpecs: [],
    dependencies: { electricity: 'critical', cooling: 'high', heating: 'moderate', water: 'moderate', compressedAir: 'high', hvac: 'high', refrigeration: 'none', environmentalControl: 'high' },
    riskFactors: [
      { id: 'rf-print-1', name: 'UV / Offset Ink Drying on Blanket Cylinders', category: 'operational', severity: 'high', description: 'Inks dry on expensive rubber blankets and rollers; solvent hand-scrubbing required.' }
    ],
    restartRequirements: 'Blanket wash cycle, plate alignment registration check, and ink fountain balance stabilization.',
    cleaningRequirements: 'Washing ink rollers with solvent, unjamming feeder sheets, and replacing damaged blankets.',
    scrapRisk: 'high',
    spoilageRisk: 'none',
    equipmentDamageRisk: 'low',
    slaExposure: true,
    typicalInsuranceExposures: ['Electronic Equipment Insurance', 'Business Interruption', 'Transit & Stock'],
    recommendedEvidence: ['Press Stoppage Log', 'Misprinted Paper Ream Scrappage Sheet', 'Customer Delivery Intimation'],
    defaultDowntimeCostPerHour: 42000,
    defaultRestartHours: 1.5,
    defaultScrapRatePercent: 5.5
  },

  // 17. FMCG MANUFACTURING
  {
    id: 'fmcg',
    name: 'FMCG & Personal Care',
    code: 'IND-FMCG',
    category: 'continuous_process',
    description: 'High-speed soap extrusion, cream/lotion emulsification, tube filling, sachet form-fill-seal, and case packing.',
    iconName: 'ShoppingBag',
    processes: ['Bulk Emulsification', 'Pouch Form-Fill-Seal', 'High-Speed Cartoning', 'Check-Weighing & Shrink Wrapping'],
    criticalEquipment: ['Rotary Tube Filler (120 TPM)', 'Multi-Lane Liquid Sachet Machine', 'High-Speed Soap Stamper & Plodder'],
    equipmentSpecs: [],
    dependencies: { electricity: 'critical', cooling: 'high', heating: 'high', water: 'high', compressedAir: 'critical', hvac: 'high', refrigeration: 'none', environmentalControl: 'high' },
    riskFactors: [
      { id: 'rf-fmcg-1', name: 'Emulsion Separation in Heated Holding Tanks', category: 'inventory', severity: 'high', description: 'Lotions unmixed during cool-down split into aqueous and oil layers, ruining batch.' }
    ],
    restartRequirements: 'Re-heating jacketed vessels, high-shear re-homogenization, and fill nozzle calibration.',
    cleaningRequirements: 'Washing dosing pistons and purging seal jaw film jams.',
    scrapRisk: 'high',
    spoilageRisk: 'medium',
    equipmentDamageRisk: 'low',
    slaExposure: true,
    typicalInsuranceExposures: ['Business Interruption', 'Stock Contamination', 'Machinery Breakdown'],
    recommendedEvidence: ['Batch Production Log', 'Sachet Scrap Weight Slips', 'QC Viscosity Test Sheet'],
    defaultDowntimeCostPerHour: 52000,
    defaultRestartHours: 2.0,
    defaultScrapRatePercent: 4.0
  },

  // 18. WAREHOUSE & LOGISTICS
  {
    id: 'warehouse_logistics',
    name: 'Warehousing & E-Commerce Hubs',
    code: 'IND-LOGIS',
    category: 'commercial',
    description: 'Automated Storage & Retrieval Systems (ASRS), cross-dock sorting conveyors, RFID scanning tunnels, and electric reach trucks.',
    iconName: 'Truck',
    processes: ['Inbound Docking', 'ASRS Automated Put-Away', 'Cross-Belt Parcel Sorting', 'Pick & Pack Stations', 'Outbound Loading'],
    criticalEquipment: ['ASRS Stacker Cranes (30m height)', 'Cross-Belt Shoe Sorter (15,000 PPH)', 'Battery Charging Bank for 50 MHEs'],
    equipmentSpecs: [],
    dependencies: { electricity: 'critical', cooling: 'low', heating: 'none', water: 'low', compressedAir: 'moderate', hvac: 'moderate', refrigeration: 'none', environmentalControl: 'low' },
    riskFactors: [
      { id: 'rf-log-1', name: 'ASRS Crane Jam at High Elevation', category: 'operational', severity: 'high', description: 'Pallet suspended at 25 meters requires specialized mechanical winch retrieval.' },
      { id: 'rf-log-2', name: 'Missed E-Commerce Dispatch Cut-Offs', category: 'sla', severity: 'high', description: 'Thousands of parcels miss same-day airline cargo cut-offs, triggering seller marketplace penalties.' }
    ],
    restartRequirements: 'Sorter barcode scanner sync, crane home position reset, and checking parcel jams on chutes.',
    cleaningRequirements: 'Clearing crushed parcels from conveyor rollers and resetting photocell sensors.',
    scrapRisk: 'low',
    spoilageRisk: 'low',
    equipmentDamageRisk: 'low',
    slaExposure: true,
    typicalInsuranceExposures: ['Public Liability', 'Business Interruption', 'Transit & Inland Marine'],
    recommendedEvidence: ['WMS Outbound Delay Log', 'Carrier Missed Dispatch Manifest', 'Generator Log'],
    defaultDowntimeCostPerHour: 65000,
    defaultRestartHours: 1.0,
    defaultScrapRatePercent: 1.0
  },

  // 19. HOSPITAL & HEALTHCARE
  {
    id: 'hospital',
    name: 'Hospitals & Medical Centers',
    code: 'IND-HOSP',
    category: 'critical_infrastructure',
    description: 'Intensive Care Units (ICU), Operation Theatres (OT), central medical gas pipeline (MGPS), pathology labs, and blood banks.',
    iconName: 'Activity',
    processes: ['Life Support & Ventilators', 'Surgical OT HVAC & Lighting', 'Diagnostic MRI & CT Scanning', 'Cold Chain Blood Bank Storage'],
    criticalEquipment: ['Medical Grade Isolated Power Supply (IPS)', 'Central Medical Gas Vacuum Pumps', 'Cryogenic Liquid Oxygen Vaporizer', '3-Tesla MRI Scanner with Cryocooler'],
    equipmentSpecs: [],
    dependencies: { electricity: 'critical', cooling: 'critical', heating: 'moderate', water: 'critical', compressedAir: 'critical', hvac: 'critical', refrigeration: 'critical', environmentalControl: 'critical' },
    riskFactors: [
      { id: 'rf-hosp-1', name: 'MRI Magnet Helium Quench Risk', category: 'equipment', severity: 'high', description: 'Loss of compressor refrigeration boils off liquid helium ($30,000+ loss) requiring full magnet re-cool.' },
      { id: 'rf-hosp-2', name: 'Blood Bank Plasma & RBC Temperature Deviation', category: 'inventory', severity: 'high', description: 'Platelet incubators and plasma units exceeding temperature must be discarded.' }
    ],
    restartRequirements: 'Medical gas pipeline pressure checks, OT positive pressure certification, and generator synchronizing verification.',
    cleaningRequirements: 'OT sterile air flush (15 air changes), sanitizing medical instruments, and cold storage verification.',
    scrapRisk: 'none',
    spoilageRisk: 'high',
    equipmentDamageRisk: 'high',
    slaExposure: true,
    typicalInsuranceExposures: ['Electronic Equipment Insurance', 'Medical Malpractice / Public Liability', 'Business Interruption'],
    recommendedEvidence: ['BMS Critical Area Power Transfer Log', 'Blood Bank Temperature Tracker', 'Biomedical Engineering Equipment Log'],
    defaultDowntimeCostPerHour: 150000,
    defaultRestartHours: 0.25,
    defaultScrapRatePercent: 0.0
  },

  // 20. COMMERCIAL & OFFICE FACILITY
  {
    id: 'commercial_office',
    name: 'Commercial Tech Parks & Offices',
    code: 'IND-COMM',
    category: 'commercial',
    description: 'Grade-A IT parks, central chilled water HVAC, high-speed elevator banks, building management systems, and tenant productivity.',
    iconName: 'Building2',
    processes: ['Tenant Workspaces', 'Central HVAC Air Distribution', 'Elevator & Fire Life Safety Systems', 'Access Control & Networking'],
    criticalEquipment: ['Centrifugal Water Chillers (1000 TR)', 'High-Speed Gearless Elevators (3.5 m/s)', 'Diesel Generator Bank with Auto Synchronizing (4 x 1500 kVA)'],
    equipmentSpecs: [],
    dependencies: { electricity: 'critical', cooling: 'critical', heating: 'low', water: 'high', compressedAir: 'none', hvac: 'critical', refrigeration: 'none', environmentalControl: 'moderate' },
    riskFactors: [
      { id: 'rf-comm-1', name: 'Elevator Passenger Entrapment', category: 'safety', severity: 'high', description: 'Automatic Rescue Devices (ARD) must engage to safely land passengers at nearest floor.' },
      { id: 'rf-comm-2', name: 'Tenant Billing Abatement & Generator Fuel Surcharge', category: 'operational', severity: 'high', description: 'Extended diesel generator run time at high fuel cost must be managed without lease dispute.' }
    ],
    restartRequirements: 'Elevator sequencing, chiller pump soft-start, and HVAC air balancing.',
    cleaningRequirements: 'Inspecting diesel exhaust particulate and chiller water cooling tower basins.',
    scrapRisk: 'none',
    spoilageRisk: 'none',
    equipmentDamageRisk: 'low',
    slaExposure: true,
    typicalInsuranceExposures: ['Property All Risk', 'Business Interruption (Loss of Rent)', 'Public Liability'],
    recommendedEvidence: ['Building BMS Central Alarm Log', 'Elevator ARD Trip Report', 'Tenant Notice of Disruption'],
    defaultDowntimeCostPerHour: 45000,
    defaultRestartHours: 0.5,
    defaultScrapRatePercent: 0.0
  }
];

export const getIndustryProfileById = (id: string): IndustryProfile => {
  const found = INDUSTRY_PROFILES.find(p => p.id === id);
  if (found) return found;
  // Fallback for custom or unmatched
  return {
    id: id || 'custom',
    name: id ? id.replace(/_/g, ' ').toUpperCase() : 'Custom Industrial Facility',
    code: 'IND-CUSTOM',
    category: 'heavy_manufacturing',
    description: 'Custom user-configured industrial facility with tailored processes and dependencies.',
    iconName: 'Factory',
    processes: ['Custom Manufacturing Process', 'Assembly', 'Packaging'],
    criticalEquipment: ['Primary Production Machine', 'Support Compressor', 'Auxiliary System'],
    equipmentSpecs: [],
    dependencies: {
      electricity: 'critical',
      cooling: 'moderate',
      heating: 'moderate',
      water: 'moderate',
      compressedAir: 'moderate',
      hvac: 'moderate',
      refrigeration: 'none',
      environmentalControl: 'none'
    },
    riskFactors: [
      { id: 'rf-cust-1', name: 'Production Interruption', category: 'operational', severity: 'high', description: 'Core line stoppage causing production backlog.' }
    ],
    restartRequirements: 'Equipment reset, alignment verification, and test run.',
    cleaningRequirements: 'Standard machine purging and scrap clearing.',
    scrapRisk: 'medium',
    spoilageRisk: 'none',
    equipmentDamageRisk: 'medium',
    slaExposure: true,
    typicalInsuranceExposures: ['Machinery Breakdown', 'Business Interruption'],
    recommendedEvidence: ['Shift Stoppage Sheet', 'DISCOM Fault Receipt'],
    defaultDowntimeCostPerHour: 50000,
    defaultRestartHours: 2.0,
    defaultScrapRatePercent: 5.0,
    isCustom: true
  };
};
