export const ESIA_STAGES = [
  ["PROJECT_REGISTRATION", "Project registration"],
  ["SCREENING", "Screening & categorisation"],
  ["SCOPING", "Scoping & alternatives"],
  ["TOR_APPROVAL", "Terms of Reference"],
  ["BASELINE_STUDIES", "Baseline studies"],
  ["IMPACT_ASSESSMENT", "Impact assessment"],
  ["DRAFT_ESIA", "Draft ESIA / ESMP"],
  ["PUBLIC_DISCLOSURE", "Public disclosure & review"],
  ["FINAL_ESIA", "Final ESIA submission"],
  ["APPROVAL", "Decision & approval"],
  ["MONITORING", "Implementation monitoring"],
] as const;

export const ESIA_SECTIONS = [
  { key: "reportNarrative", title: "ESIA report narrative", hint: "Executive and non-technical summaries, project justification, alternatives, assessment methodology, cumulative / transboundary effects, conclusions and recommendations.", shape: "object" },
  { key: "baselineData", title: "Environmental & social baseline", hint: "Physical, biological and socio-economic conditions; methods, sampling locations, seasonal coverage and data gaps.", shape: "object" },
  { key: "stakeholderEngagement", title: "Stakeholder engagement", hint: "Affected communities, stakeholder mapping, consultation records, disclosure and grievance mechanism.", shape: "object" },
  { key: "impactRegister", title: "Impact assessment register", hint: "Project activity, receptor, impact pathway, phase, significance, mitigation and residual impact.", shape: "array" },
  { key: "esmp", title: "Environmental & social management plan", hint: "Mitigation, measurable indicators, targets, monitoring, frequency, responsibility, budget and schedule.", shape: "array" },
  { key: "regulatoryRegister", title: "Nigeria regulatory obligations", hint: "Record the applicable authority, legal instrument, obligation, evidence, owner and status. Confirm applicability for each project.", shape: "array" },
  { key: "ifcAssessment", title: "IFC Performance Standards assessment", hint: "Assess applicability, gaps, actions, evidence and responsible owner against each applicable lender standard.", shape: "array" },
  { key: "remediationPlan", title: "Contamination remediation & closure plan", hint: "Optional oil and gas / contaminated land workstream for source characterisation, delineation, remediation objectives, treatment, verification and closure.", shape: "object" },
] as const;

export type ESIASection = typeof ESIA_SECTIONS[number]["key"];

export const ESIA_DEFAULTS: Record<ESIASection, unknown> = {
  reportNarrative: { executiveSummary: "", nonTechnicalSummary: "", projectNeedAndJustification: "", legalAndInstitutionalFramework: "", alternativesAnalysis: [], assessmentMethodology: "", cumulativeAndTransboundaryEffects: "", conclusionsAndRecommendations: "" },
  baselineData: {
    physicalEnvironment: { climateAndMeteorology: "", geologyAndSoils: "", topographyAndDrainage: "", surfaceWaterAndGroundwater: "", airQuality: "", noiseAndVibration: "", landUseAndSensitiveReceptors: "" },
    biologicalEnvironment: { habitatsAndEcosystems: "", flora: "", fauna: "", protectedAreasAndCriticalHabitat: "", ecosystemServices: "" },
    socioEconomicEnvironment: { settlementsAndDemographics: "", livelihoodsAndEconomicActivities: "", publicHealth: "", communityInfrastructureAndServices: "", culturalHeritage: "", landTenureAndResourceUse: "", vulnerableGroups: "" },
    methodsAndSampling: [],
    seasonalCoverage: "",
    dataGapsAndLimitations: []
  },
  stakeholderEngagement: {
    stakeholderMap: [],
    consultationLog: [],
    informationDisclosure: [],
    grievanceMechanism: { channels: [], responsiblePerson: "", responseTime: "", escalationRoute: "" },
    vulnerableGroupsAndInclusion: "",
    ongoingEngagementPlan: ""
  },
  impactRegister: [],
  esmp: [],
  regulatoryRegister: [
    { authority: "Federal Ministry of Environment — Environmental Assessment Department", instrument: "Environmental Impact Assessment Act No. 86 of 1992 (Cap. E12)", obligation: "Confirm project registration, screening, scoping, Terms of Reference, assessment and applicable review / approval steps with the Environmental Assessment Department.", applicability: "To be confirmed", evidence: "", status: "Not started", responsible: "" },
    { authority: "Federal Ministry of Environment", instrument: "Environmental Impact Assessment Procedures and Charges Regulations, S.I. No. 109 of 2021", obligation: "Check current procedural, submission, participation, review, certification and monitoring requirements applicable to this project.", applicability: "To be confirmed", evidence: "", status: "Not started", responsible: "" },
    { authority: "NESREA", instrument: "Applicable National Environmental Regulations and permitting requirements", obligation: "Identify sector- and activity-specific obligations such as air quality, waste, effluent, noise, wetlands, energy or other relevant controls; record permits separately from EIA approval.", applicability: "To be assessed", evidence: "", status: "Not started", responsible: "" },
    { authority: "Relevant State environmental / planning authorities", instrument: "Applicable State laws, permits and development approvals", obligation: "Identify state and local requirements for the project location and proposed activities.", applicability: "To be assessed", evidence: "", status: "Not started", responsible: "" },
    { authority: "Sector regulator (where applicable)", instrument: "Applicable oil and gas, power, mining, transport or infrastructure requirements", obligation: "Identify project-specific licences, environmental plans, spill / emergency requirements and approvals. Examples may include NOSDRA or NUPRC for relevant oil and gas activities.", applicability: "Project dependent", evidence: "", status: "Not started", responsible: "" }
  ],
  remediationPlan: { incidentOrContaminationSource: "", siteHistoryAndReleaseCircumstances: "", contaminantsOfConcern: [], affectedMedia: [], delineationAndSamplingPlan: "", conceptualSiteModel: "", remediationObjectivesAndCriteria: "", remediationOptionsAssessment: [], selectedRemediationApproach: "", contaminatedMaterialsAndWasteManagement: "", healthSafetyAndCommunityControls: "", confirmatorySamplingAndVerification: "", siteReinstatement: "", closureCriteria: "", longTermMonitoring: "", notificationsAndRegulatoryInterfaces: [] },
  ifcAssessment: [
    { standard: "PS1", title: "Assessment and Management of Environmental and Social Risks and Impacts", applicability: "To be assessed", gaps: "", actionPlan: "", evidence: "", owner: "", status: "Open" },
    { standard: "PS2", title: "Labour and Working Conditions", applicability: "To be assessed", gaps: "", actionPlan: "", evidence: "", owner: "", status: "Open" },
    { standard: "PS3", title: "Resource Efficiency and Pollution Prevention", applicability: "To be assessed", gaps: "", actionPlan: "", evidence: "", owner: "", status: "Open" },
    { standard: "PS4", title: "Community Health, Safety and Security", applicability: "To be assessed", gaps: "", actionPlan: "", evidence: "", owner: "", status: "Open" },
    { standard: "PS5", title: "Land Acquisition and Involuntary Resettlement", applicability: "To be assessed", gaps: "", actionPlan: "", evidence: "", owner: "", status: "Open" },
    { standard: "PS6", title: "Biodiversity Conservation and Sustainable Management of Living Natural Resources", applicability: "To be assessed", gaps: "", actionPlan: "", evidence: "", owner: "", status: "Open" },
    { standard: "PS7", title: "Indigenous Peoples", applicability: "To be assessed", gaps: "", actionPlan: "", evidence: "", owner: "", status: "Open" },
    { standard: "PS8", title: "Cultural Heritage", applicability: "To be assessed", gaps: "", actionPlan: "", evidence: "", owner: "", status: "Open" }
  ]
};

export const ESIA_STATUS_LABEL: Record<string, string> = {
  INTAKE: "Intake",
  ACTIVE: "Active",
  TECHNICAL_REVIEW: "Technical review",
  CLIENT_REVIEW: "Client review",
  SUBMITTED: "Submitted",
  DECISION_RECORDED: "Decision recorded",
  CLOSED: "Closed"
};
