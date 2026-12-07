"use client";

import { useState } from "react";

type WorkstreamAction = (formData: FormData) => void | Promise<void>;

const LABELS: Record<string, string> = {
  executiveSummary: "Executive summary", nonTechnicalSummary: "Non-technical summary",
  projectNeedAndJustification: "Project need and justification", legalAndInstitutionalFramework: "Legal and institutional framework",
  alternativesAnalysis: "Alternatives analysis", assessmentMethodology: "Assessment methodology",
  cumulativeAndTransboundaryEffects: "Cumulative and transboundary effects", conclusionsAndRecommendations: "Conclusions and recommendations",
  physicalEnvironment: "Physical environment", biologicalEnvironment: "Biological environment",
  socioEconomicEnvironment: "Socio-economic environment", methodsAndSampling: "Methods and sampling",
  seasonalCoverage: "Seasonal coverage", dataGapsAndLimitations: "Data gaps and limitations",
  stakeholderMap: "Stakeholder map", consultationLog: "Consultation log", informationDisclosure: "Information disclosure",
  grievanceMechanism: "Grievance mechanism", vulnerableGroupsAndInclusion: "Vulnerable groups and inclusion",
  ongoingEngagementPlan: "Ongoing engagement plan", projectActivity: "Project activity", receptor: "Environmental / social receptor",
  impactPathway: "Impact pathway", phase: "Project phase", significance: "Impact significance", mitigation: "Mitigation measures",
  residualImpact: "Residual impact", indicator: "Performance indicator", target: "Target", monitoring: "Monitoring method",
  frequency: "Monitoring frequency", responsibility: "Responsible party", budget: "Budget", schedule: "Schedule",
  authority: "Authority", instrument: "Legal instrument", obligation: "Obligation / requirement",
  applicability: "Applicability", evidence: "Evidence / reference", status: "Status", responsible: "Responsible person",
  standard: "IFC standard", title: "Standard title", gaps: "Identified gaps", actionPlan: "Corrective action plan", owner: "Action owner",
  incidentOrContaminationSource: "Incident or contamination source", siteHistoryAndReleaseCircumstances: "Site history and release circumstances",
  contaminantsOfConcern: "Contaminants of concern", affectedMedia: "Affected media", delineationAndSamplingPlan: "Delineation and sampling plan",
  conceptualSiteModel: "Conceptual site model", remediationObjectivesAndCriteria: "Remediation objectives and criteria",
  remediationOptionsAssessment: "Remediation options assessment", selectedRemediationApproach: "Selected remediation approach",
  contaminatedMaterialsAndWasteManagement: "Contaminated materials and waste management", healthSafetyAndCommunityControls: "Health, safety and community controls",
  confirmatorySamplingAndVerification: "Confirmatory sampling and verification", siteReinstatement: "Site reinstatement",
  closureCriteria: "Closure criteria", longTermMonitoring: "Long-term monitoring", notificationsAndRegulatoryInterfaces: "Notifications and regulatory interfaces",
  channels: "Grievance channels", responsiblePerson: "Responsible person", responseTime: "Response time", escalationRoute: "Escalation route",
  settlementAndDemographics: "Settlements and demographics", settlementsAndDemographics: "Settlements and demographics",
  climateAndMeteorology: "Climate and meteorology", geologyAndSoils: "Geology and soils", topographyAndDrainage: "Topography and drainage",
  surfaceWaterAndGroundwater: "Surface water and groundwater", airQuality: "Air quality", noiseAndVibration: "Noise and vibration",
  landUseAndSensitiveReceptors: "Land use and sensitive receptors", habitatsAndEcosystems: "Habitats and ecosystems", flora: "Flora",
  fauna: "Fauna", protectedAreasAndCriticalHabitat: "Protected areas and critical habitat", ecosystemServices: "Ecosystem services",
  livelihoodsAndEconomicActivities: "Livelihoods and economic activities", publicHealth: "Public health",
  communityInfrastructureAndServices: "Community infrastructure and services", culturalHeritage: "Cultural heritage",
  landTenureAndResourceUse: "Land tenure and resource use", vulnerableGroups: "Vulnerable groups"
};

const ARRAY_TEMPLATES: Record<string, Record<string, unknown>> = {
  impactRegister: { projectActivity: "", receptor: "", impactPathway: "", phase: "Construction", significance: "To be assessed", mitigation: "", residualImpact: "" },
  esmp: { mitigation: "", indicator: "", target: "", monitoring: "", frequency: "", responsibility: "", budget: "", schedule: "" },
  regulatoryRegister: { authority: "", instrument: "", obligation: "", applicability: "To be confirmed", evidence: "", status: "Not started", responsible: "" },
  ifcAssessment: { standard: "", title: "", applicability: "To be assessed", gaps: "", actionPlan: "", evidence: "", owner: "", status: "Open" }
};

function label(key: string) {
  return LABELS[key] || key.replace(/([A-Z])/g, " $1").replace(/[_-]/g, " ").replace(/^./, c => c.toUpperCase());
}

function setAt(root: unknown, path: (string | number)[], value: unknown): unknown {
  if (!path.length) return value;
  const [head, ...tail] = path;
  if (Array.isArray(root)) {
    const next = [...root]; next[Number(head)] = setAt(next[Number(head)], tail, value); return next;
  }
  const next = { ...(root as Record<string, unknown>) };
  next[String(head)] = setAt(next[String(head)], tail, value);
  return next;
}

export function ESIAWorkstreamEditor({ initialValue, sectionKey, action }: {
  initialValue: unknown; sectionKey: string; action: WorkstreamAction;
}) {
  const [value, setValue] = useState<unknown>(initialValue);
  const isArray = Array.isArray(value);
  const template = ARRAY_TEMPLATES[sectionKey];
  return <form action={action} className="space-y-4">
    <input type="hidden" name="content" value={JSON.stringify(value)} />
    {isArray ? <div className="space-y-4">
      {(value as unknown[]).map((entry, index) => <div key={index} className="rounded-lg bg-stone-50 p-4">
        <div className="flex items-center justify-between gap-3 mb-3"><h4 className="font-semibold text-sm">{label(sectionKey)} {index + 1}</h4><button type="button" onClick={() => setValue((value as unknown[]).filter((_, i) => i !== index))} className="text-sm text-red-700 hover:underline">Remove</button></div>
        <Fields value={entry} path={[index]} onChange={(path, next) => setValue(current => setAt(current, path, next))}/>
      </div>)}
      {template && <button type="button" onClick={() => setValue([...(value as unknown[]), { ...template }])} className="border border-dashed border-stone-400 px-4 py-2 text-sm font-medium hover:bg-stone-50">+ Add {sectionKey === "impactRegister" ? "impact" : sectionKey === "esmp" ? "management action" : sectionKey === "regulatoryRegister" ? "obligation" : "standard assessment"}</button>}
      {!template && (value as unknown[]).length === 0 && <p className="text-sm text-stone-500">No entries yet.</p>}
    </div> : <Fields value={value} path={[]} onChange={(path, next) => setValue(current => setAt(current, path, next))}/>}
    <div className="flex justify-end pt-2"><button className="bg-stone-900 text-white px-5 py-2.5 text-sm font-semibold hover:bg-stone-700">Save workstream</button></div>
  </form>;
}

function Fields({ value, path, onChange }: {
  value: unknown; path: (string | number)[]; onChange: (path: (string | number)[], value: unknown) => void;
}) {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return <div className={path.length ? "grid md:grid-cols-2 gap-4" : "space-y-5"}>
      {Object.entries(value as Record<string, unknown>).map(([key, child]) => <div key={key} className={child && typeof child === "object" ? "md:col-span-2" : ""}>
        {child && typeof child === "object" ? <div className="rounded-md border border-stone-200 p-4"><h5 className="font-semibold text-sm mb-3">{label(key)}</h5><Fields value={child} path={[...path, key]} onChange={onChange}/></div> :
          <label className="block"><span className="block text-sm font-medium text-stone-700 mb-1.5">{label(key)}</span>
            {typeof child === "boolean" ? <input type="checkbox" checked={child} onChange={e => onChange([...path, key], e.target.checked)} className="h-4 w-4 accent-emerald-800"/> :
              typeof child === "string" && (child.length > 90 || /summary|description|method|plan|framework|mitigation|obligation|gap|evidence|impact|history|criteria|circumstances|recommendation|effects|coverage|inclusion|approach|verification|reinstatement|monitoring|disclosure|pathway/i.test(key)) ?
                <textarea value={child} onChange={e => onChange([...path, key], e.target.value)} rows={3} className="w-full rounded-md border border-stone-300 bg-white px-3 py-2.5 text-sm leading-6 focus:outline-none focus:ring-2 focus:ring-emerald-800/20"/> :
                <input value={String(child ?? "")} onChange={e => onChange([...path, key], e.target.value)} className="w-full rounded-md border border-stone-300 bg-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-800/20"/>}
          </label>}
      </div>)}
    </div>;
  }
  if (Array.isArray(value)) return <div className="space-y-2">{value.map((item, index) => <div key={index} className="flex gap-2 items-start"><div className="flex-1"><Fields value={item} path={[...path, index]} onChange={onChange}/></div><button type="button" onClick={() => onChange(path, value.filter((_, i) => i !== index))} className="text-xs text-red-700">Remove</button></div>)}<button type="button" onClick={() => onChange(path, [...value, ""])} className="text-sm font-medium text-emerald-800">+ Add item</button></div>;
  return <input value={String(value ?? "")} onChange={e => onChange(path, e.target.value)} className="w-full rounded-md border border-stone-300 px-3 py-2 text-sm"/>;
}
