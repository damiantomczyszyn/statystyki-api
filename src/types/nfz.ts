export type RouteView =
  | 'home'
  | 'benefits'
  | 'pharmacy'
  | 'programs'
  | 'chemotherapy'
  | 'api-hub'
  | 'accessibility';

export type BenefitCatalogId = '1a' | '1b' | '1c' | '1d' | '1w';

export type ContrastMode = 'ultra-dark' | 'crystal-light' | 'hc-white-black' | 'hc-yellow-black' | 'hc-black-yellow';
export type FontScale = 'normal' | 'large' | 'xlarge';
export type ApiMode = 'auto' | 'demo';

export interface ApiRequestLog {
  id: string;
  service: 'jgp' | 'ra' | 'pl' | 'ch';
  endpoint: string;
  publicUrl: string;
  status: 'live' | 'fallback' | 'error';
  latencyMs: number;
  timestamp: string;
  recordCount?: number;
}

export interface DataResult<T> {
  data: T;
  source: 'live' | 'fallback';
  latencyMs: number;
  apiUrl: string;
}

// ===== 1. STATYSTYKA ŚWIADCZENIA (JGP & KATALOGI) =====
export interface BenefitCatalogMeta {
  id: BenefitCatalogId;
  shortName: string;
  fullName: string;
  description: string;
  accent: string;
  yearsRange: string;
}

export interface BenefitListItem {
  code: string;
  name: string;
  section?: string;
  catalog: BenefitCatalogId;
  isSurgical?: boolean;
}

export interface JgpGeneralMetrics {
  year: number;
  code: string;
  name: string;
  numberOfPatients: number;
  numberOfHospitalizations: number;
  rehospitalizationRatio: number;
  percentageOfTotal: number;
  percentageOfSection: number;
  medianStayDays: number;
  modeStayDays: number;
  avgHospitalizationValue: number;
  avgGroupValue: number;
  avgHospitalizationUnits: number;
  avgGroupUnits: number;
}

export interface JgpBreakdownRow {
  label: string;
  code?: string | number;
  hospitalizations: number;
  percentage: number;
  medianStayDays: number;
  value?: number;
  valuePercentage?: number;
  branch?: string | null;
  hospitalType?: string | null;
}

export interface JgpHistogramPoint {
  day: number;
  count: number;
}

export interface JgpIcdRow {
  code: string;
  name: string;
  hospitalizations: number;
  percentage: number;
  medianStayDays: number;
}

export interface JgpBranchSummary {
  branchCode: string;
  branchName: string;
  patients: number;
  hospitalizations: number;
  percentage: number;
  medianStayDays: number;
  avgValue: number;
}

export interface JgpHospitalTypeSummary {
  typeName: string;
  hospitalizations: number;
  percentage: number;
  medianStayDays: number;
  avgValue: number;
}

export interface JgpYearSeriesPoint {
  year: number;
  numberOfHospitalizations: number;
  numberOfPatients: number;
  percentageOfTotal: number;
  percentageOfSection: number;
  medianStayDays: number;
  modeStayDays: number;
  avgGroupValue: number;
  avgHospitalizationValue: number;
  avgGroupUnits: number;
  avgHospitalizationUnits: number;
  byGender: {
    kobieta: number;
    mezczyzna: number;
  };
  byAge: {
    'poniżej 40': number;
    '41 - 60': number;
    '61 - 80': number;
    '81 i więcej': number;
  };
}

export interface JgpBenefitDetail {
  code: string;
  name: string;
  catalog: BenefitCatalogId;
  section?: string;
  availableYears: number[];
  selectedYear: number;
  general: JgpGeneralMetrics;
  byGender: JgpBreakdownRow[];
  byAdmissionDetailed: JgpBreakdownRow[];
  byAdmissionNfz: JgpBreakdownRow[];
  byDischarge: JgpBreakdownRow[];
  byAge: JgpBreakdownRow[];
  histogram: JgpHistogramPoint[];
  byServiceScope: JgpBreakdownRow[];
  byProductCategory: JgpBreakdownRow[];
  icd9Directional: JgpIcdRow[];
  icd9All: JgpIcdRow[];
  icd10Diseases: JgpIcdRow[];
  byBranch: JgpBranchSummary[];
  byHospitalType: JgpHospitalTypeSummary[];
  crossSectional: JgpYearSeriesPoint[];
}

// ===== 2. REFUNDACJA APTECZNA =====
export interface PharmacyFilters {
  province: string;
  dateFrom: string;
  dateTo: string;
  medicineProduct: string;
  aggregationType: '14' | '13' | '0';
  activeSubstance: string;
  atc: string;
  ageGroup: string;
  announcement: string;
  gender: string;
  privileges: string;
}

export interface PharmacyProvisionRow {
  medicineProduct: string;
  internationalName: string;
  code: string;
  dose: string;
  pack: string;
  atcCode?: string;
  quantity: number;
  refund: number;
  donation: number;
  patientContribution: number;
  value: number;
}

export interface PharmacyAtcRow {
  code: string;
  name: string;
  quantity: number;
  refund: number;
  donation: number;
  patientContribution: number;
  value: number;
}

export interface PharmacyTimePoint {
  label: string;
  year: number;
  month?: number;
  quantity: number;
  refund: number;
  donation: number;
  patientContribution: number;
  value: number;
}

export interface PharmacyDashboardData {
  sums: {
    quantity: number;
    refund: number;
    donation: number;
    patientContribution: number;
    value: number;
  };
  totalCount: number;
  provisions: PharmacyProvisionRow[];
  atcBreakdown: PharmacyAtcRow[];
  topByQuantity: PharmacyProvisionRow[];
  topByValue: PharmacyProvisionRow[];
  monthly: PharmacyTimePoint[];
  yearly: PharmacyTimePoint[];
}

// ===== 3. PROGRAMY LEKOWE =====
export interface DrugProgramFilters {
  province: string;
  dateFrom: string;
  dateTo: string;
  drugProgram: string;
  activeSubstance: string;
  ageGroup: string;
  gender: string;
}

export interface DrugProgramRow {
  programCode: string;
  mzCode: string;
  programName: string;
  patients: number;
  refund: number;
}

export interface DrugSubstanceRow {
  substanceCode: string;
  substanceName: string;
  patients: number;
  refund: number;
}

export interface DrugTimePoint {
  label: string;
  year: number;
  month?: number;
  patients: number;
  refund: number;
}

export interface DemographicCostRow {
  label: string;
  patients: number;
  refund: number;
}

export interface DrugProgramsDashboardData {
  totalRefund: number;
  totalPrograms: number;
  programs: DrugProgramRow[];
  substances: DrugSubstanceRow[];
  monthly: DrugTimePoint[];
  yearly: DrugTimePoint[];
}

export interface DrugProgramDetailData {
  program: DrugProgramRow;
  substances: DrugSubstanceRow[];
  byGender: DemographicCostRow[];
  byAge: DemographicCostRow[];
}

// ===== 4. CHEMIOTERAPIA =====
export interface ChemotherapyFilters {
  province: string;
  dateFrom: string;
  dateTo: string;
  activeSubstance: string;
  ageGroup: string;
  gender: string;
}

export interface ChemotherapyDashboardData {
  totalRefund: number;
  totalSubstances: number;
  substances: DrugSubstanceRow[];
  monthly: DrugTimePoint[];
  yearly: DrugTimePoint[];
}

export interface ChemotherapyDetailData {
  substance: DrugSubstanceRow;
  byGender: DemographicCostRow[];
  byAge: DemographicCostRow[];
}
