import {
  buildCuratedChemoDetail,
  buildCuratedJgpDetail,
  buildCuratedProgramDetail,
  CURATED_BENEFITS,
  CURATED_CHEMOTHERAPY_DATA,
  CURATED_DRUG_PROGRAMS_DATA,
  CURATED_PHARMACY_DATA,
  JGP_SECTIONS,
} from '../data/mockDatasets';
import { sortAgeRows, sortChronological } from '../components/TableControls';
import type {
  ApiMode,
  ApiRequestLog,
  BenefitCatalogId,
  BenefitListItem,
  ChemotherapyDashboardData,
  ChemotherapyDetailData,
  ChemotherapyFilters,
  DataResult,
  DemographicCostRow,
  DrugProgramDetailData,
  DrugProgramFilters,
  DrugProgramRow,
  DrugProgramsDashboardData,
  DrugSubstanceRow,
  JgpBenefitDetail,
  JgpBreakdownRow,
  JgpHistogramPoint,
  JgpIcdRow,
  PharmacyDashboardData,
  PharmacyFilters,
} from '../types/nfz';

const PUBLIC_API_BASES: Record<'jgp' | 'ra' | 'pl' | 'ch', string> = {
  jgp: 'https://api.nfz.gov.pl/app-stat-api-jgp',
  ra: 'https://api.nfz.gov.pl/app-stat-api-ra',
  pl: 'https://api.nfz.gov.pl/app-stat-api-pl',
  ch: 'https://api.nfz.gov.pl/app-stat-api-ch',
};

const PROXY_API_BASES: Record<'jgp' | 'ra' | 'pl' | 'ch', string> = import.meta.env.PROD
  ? PUBLIC_API_BASES
  : {
      jgp: '/api/jgp',
      ra: '/api/ra',
      pl: '/api/pl',
      ch: '/api/ch',
    };

const responseCache = new Map<string, { ts: number; data: unknown }>();
const inFlightRequests = new Map<string, Promise<{ json: any; latencyMs: number; publicUrl: string } | null>>();
const CACHE_TTL_MS = 5 * 60 * 1000;

// Rate pacer to respect api.nfz.gov.pl limit (max 10 req/sec -> pace at ~145ms)
let nextAvailableSlot = 0;
async function waitRateSlot() {
  const now = Date.now();
  const scheduled = Math.max(now, nextAvailableSlot);
  nextAvailableSlot = scheduled + 145;
  const delay = scheduled - now;
  if (delay > 0) {
    await new Promise((r) => setTimeout(r, delay));
  }
}

let currentApiMode: ApiMode = 'auto';
let requestLogs: ApiRequestLog[] = [];
const logListeners = new Set<(logs: ApiRequestLog[]) => void>();

export function setGlobalApiMode(mode: ApiMode) {
  currentApiMode = mode;
}

export function getGlobalApiMode(): ApiMode {
  return currentApiMode;
}

export function subscribeApiLogs(listener: (logs: ApiRequestLog[]) => void) {
  logListeners.add(listener);
  listener(requestLogs);
  return () => {
    logListeners.delete(listener);
  };
}

function pushLog(entry: ApiRequestLog) {
  requestLogs = [entry, ...requestLogs].slice(0, 40);
  logListeners.forEach((fn) => fn(requestLogs));
}

function buildQuery(params: Record<string, string | number | undefined | null>): string {
  const sp = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && String(v).trim() !== '') {
      sp.set(k, String(v));
    }
  });
  sp.set('format', 'json');
  return sp.toString();
}

async function fetchNfzJson<T>(
  service: 'jgp' | 'ra' | 'pl' | 'ch',
  path: string,
  params: Record<string, string | number | undefined | null> = {},
  timeoutMs = 8000,
): Promise<{ json: T; latencyMs: number; publicUrl: string } | null> {
  const qs = buildQuery(params);
  const proxyUrl = `${PROXY_API_BASES[service]}${path}?${qs}`;
  const publicUrl = `${PUBLIC_API_BASES[service]}${path}?${qs}`;

  if (currentApiMode === 'demo') {
    return null;
  }

  const cached = responseCache.get(proxyUrl);
  if (cached && Date.now() - cached.ts < CACHE_TTL_MS) {
    return { json: cached.data as T, latencyMs: 1, publicUrl };
  }

  const existing = inFlightRequests.get(proxyUrl);
  if (existing) {
    return existing as Promise<{ json: T; latencyMs: number; publicUrl: string } | null>;
  }

  const reqPromise = (async () => {
    await waitRateSlot();
    const start = performance.now();
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const res = await fetch(proxyUrl, {
        signal: controller.signal,
        headers: { Accept: 'application/json' },
      });
      clearTimeout(timer);
      const latencyMs = Math.round(performance.now() - start);
      if (!res.ok) {
        pushLog({
          id: `${Date.now()}-${Math.random()}`,
          service,
          endpoint: path,
          publicUrl,
          status: 'fallback',
          latencyMs,
          timestamp: new Date().toLocaleTimeString('pl-PL'),
        });
        return null;
      }
      const json = (await res.json()) as T;
      responseCache.set(proxyUrl, { ts: Date.now(), data: json });
      const count = Array.isArray((json as any)?.data) ? (json as any).data.length : undefined;
      pushLog({
        id: `${Date.now()}-${Math.random()}`,
        service,
        endpoint: path,
        publicUrl,
        status: 'live',
        latencyMs,
        timestamp: new Date().toLocaleTimeString('pl-PL'),
        recordCount: count,
      });
      return { json, latencyMs, publicUrl };
    } catch {
      clearTimeout(timer);
      const latencyMs = Math.round(performance.now() - start);
      pushLog({
        id: `${Date.now()}-${Math.random()}`,
        service,
        endpoint: path,
        publicUrl,
        status: 'fallback',
        latencyMs,
        timestamp: new Date().toLocaleTimeString('pl-PL'),
      });
      return null;
    } finally {
      inFlightRequests.delete(proxyUrl);
    }
  })();

  inFlightRequests.set(proxyUrl, reqPromise);
  return reqPromise;
}

// ======================================================
// 1. STATYSTYKA ŚWIADCZENIA (JGP & KATALOGI 1a-1w)
// ======================================================
export async function fetchJgpSections(catalog: BenefitCatalogId = '1a'): Promise<DataResult<string[]>> {
  const publicUrl = `${PUBLIC_API_BASES.jgp}/sections?catalog=${catalog}&limit=25&format=json`;
  const res = await fetchNfzJson<{ data?: string[] }>('jgp', '/sections', { catalog, limit: 25 }, 6000);
  if (res?.json?.data && Array.isArray(res.json.data) && res.json.data.length > 0) {
    return { data: res.json.data, source: 'live', latencyMs: res.latencyMs, apiUrl: res.publicUrl };
  }
  return { data: JGP_SECTIONS, source: 'fallback', latencyMs: 1, apiUrl: publicUrl };
}

export async function searchBenefits(
  catalog: BenefitCatalogId,
  query: string,
  section?: string,
): Promise<DataResult<BenefitListItem[]>> {
  const publicUrl = `${PUBLIC_API_BASES.jgp}/benefits?catalog=${catalog}&benefit=${encodeURIComponent(query || '')}&format=json`;
  if (query.trim().length >= 2) {
    const res = await fetchNfzJson<{ data?: { code: string; name: string }[] }>(
      'jgp',
      '/benefits',
      { catalog, benefit: query.trim(), section: section || undefined, limit: 25 },
      7000,
    );
    if (res?.json?.data && Array.isArray(res.json.data) && res.json.data.length > 0) {
      return {
        data: res.json.data.map((d) => ({
          code: d.code,
          name: d.name,
          section,
          catalog,
          isSurgical: d.name.includes('*'),
        })),
        source: 'live',
        latencyMs: res.latencyMs,
        apiUrl: res.publicUrl,
      };
    }
  }
  const q = query.trim().toLowerCase();
  const filtered = CURATED_BENEFITS.filter(
    (b) =>
      b.catalog === catalog &&
      (!section || !b.section || b.section.toLowerCase().includes(section.toLowerCase().slice(0, 6))) &&
      (!q || b.name.toLowerCase().includes(q) || b.code.toLowerCase().includes(q)),
  );
  return {
    data: filtered.length > 0 ? filtered : CURATED_BENEFITS.filter((b) => b.catalog === catalog),
    source: 'fallback',
    latencyMs: 1,
    apiUrl: publicUrl,
  };
}

export async function fetchBenefitDetail(
  item: BenefitListItem,
  requestedYear?: number,
): Promise<DataResult<JgpBenefitDetail>> {
  const fallback = buildCuratedJgpDetail(item, requestedYear || 2024);
  const publicUrl = `${PUBLIC_API_BASES.jgp}/index-of-tables?catalog=${item.catalog}&name=${encodeURIComponent(item.code)}&format=json`;

  const idxRes = await fetchNfzJson<any>(
    'jgp',
    '/index-of-tables',
    { catalog: item.catalog, name: item.code },
    7500,
  );
  const attrs = idxRes?.json?.data?.attributes;
  if (!idxRes || !attrs?.years || !Array.isArray(attrs.years) || attrs.years.length === 0) {
    return { data: fallback, source: 'fallback', latencyMs: 1, apiUrl: publicUrl };
  }

  const availableYears: number[] = attrs.years
    .map((y: any) => Number(y.year))
    .filter(Boolean)
    .sort((a: number, b: number) => a - b);
  const targetYear = requestedYear && availableYears.includes(requestedYear)
    ? requestedYear
    : availableYears[availableYears.length - 1];

  const yearEntry = attrs.years.find((y: any) => Number(y.year) === targetYear) || attrs.years[attrs.years.length - 1];
  const tables: { id: string; type: string }[] = yearEntry.tables || yearEntry.periods?.[yearEntry.periods.length - 1]?.tables || [];

  const findTableId = (type: string, index = 0) => tables.filter((t) => t.type === type)[index]?.id;

  const basicId = findTableId('general-data');
  const genderId = findTableId('hospitalization-by-gender');
  const ageId = findTableId('hospitalization-by-age');
  const admNfzId = findTableId('hospitalization-by-admission-nfz');
  const admDetId = findTableId('hospitalization-by-admission');
  const disId = findTableId('hospitalization-by-discharge');
  const histId = findTableId('histograms');
  const srvId = findTableId('hospitalization-by-service');
  const catId = findTableId('product-categories');
  const icd9DirId = findTableId('icd-9-procedures', 0);
  const icd9AllId = findTableId('icd-9-procedures', 1) || icd9DirId;
  const icd10Id = findTableId('icd-10-diseases');

  const [basicR, genderR, ageR, admNfzR, admDetR, disR, histR, srvR, catR, icd9DirR, icd9AllR, icd10R] = await Promise.all([
    basicId ? fetchNfzJson<any>('jgp', `/basic-data/${basicId}`, { limit: 25 }, 7500) : Promise.resolve(null),
    genderId ? fetchNfzJson<any>('jgp', `/hospitalizations-by-patient-gender/${genderId}`, { limit: 15 }, 7500) : Promise.resolve(null),
    ageId ? fetchNfzJson<any>('jgp', `/hospitalizations-by-patient-age/${ageId}`, { limit: 15 }, 7500) : Promise.resolve(null),
    admNfzId ? fetchNfzJson<any>('jgp', `/hospitalizations-by-admission-type-nfz-categorized/${admNfzId}`, { limit: 15 }, 7500) : Promise.resolve(null),
    admDetId ? fetchNfzJson<any>('jgp', `/hospitalizations-by-admission-type/${admDetId}`, { limit: 15 }, 7500) : Promise.resolve(null),
    disId ? fetchNfzJson<any>('jgp', `/hospitalizations-by-discharge-type/${disId}`, { limit: 15 }, 7500) : Promise.resolve(null),
    histId ? fetchNfzJson<any>('jgp', `/histogram-data/${histId}`, { limit: 5 }, 7500) : Promise.resolve(null),
    srvId ? fetchNfzJson<any>('jgp', `/hospitalizations-by-healthcare-service/${srvId}`, { limit: 15 }, 7500) : Promise.resolve(null),
    catId ? fetchNfzJson<any>('jgp', `/hospitalizations-by-product-category/${catId}`, { limit: 15 }, 7500) : Promise.resolve(null),
    icd9DirId ? fetchNfzJson<any>('jgp', `/icd9-procedures/${icd9DirId}`, { limit: 15 }, 7500) : Promise.resolve(null),
    icd9AllId ? fetchNfzJson<any>('jgp', `/icd9-procedures/${icd9AllId}`, { limit: 20 }, 7500) : Promise.resolve(null),
    icd10Id ? fetchNfzJson<any>('jgp', `/icd10-diseases/${icd10Id}`, { limit: 20 }, 7500) : Promise.resolve(null),
  ]);

  const basicRow = basicR?.json?.data?.attributes?.data?.find((r: any) => !r.branch && !r['hospital-types']) || basicR?.json?.data?.attributes?.data?.[0];
  if (!basicRow) {
    return { data: fallback, source: 'fallback', latencyMs: idxRes.latencyMs, apiUrl: idxRes.publicUrl };
  }

  const mapRows = (res: any, labelKey: string, codeKey?: string): JgpBreakdownRow[] => {
    const arr = res?.json?.data?.attributes?.data;
    if (!Array.isArray(arr) || arr.length === 0) return [];
    const national = arr.filter((x: any) => !x.branch && !x['hospital-types']);
    const src = national.length > 0 ? national : arr;
    return src.map((x: any) => ({
      label: x[labelKey] || 'brak danych',
      code: codeKey ? x[codeKey] : undefined,
      hospitalizations: Number(x['number-of-hospitalizations'] ?? 0),
      percentage: Number(x.percentage ?? 0),
      medianStayDays: Number(x['duration-of-hospitalization-mediana'] ?? 0),
      value: x.value !== undefined ? Number(x.value) : undefined,
      valuePercentage: x['value-percentage'] !== undefined ? Number(x['value-percentage']) : undefined,
    }));
  };

  const histRaw = histR?.json?.data?.attributes?.data?.[0]?.points;
  const histogram: JgpHistogramPoint[] = Array.isArray(histRaw)
    ? histRaw
        .map((p: any) => ({ day: Number(p.x), count: Number(p.y) }))
        .filter((p) => p.day >= 0 && p.day <= 30)
        .sort((a, b) => a.day - b.day)
    : fallback.histogram;

  const mapIcd = (res: any, codeKey: string, nameKey: string): JgpIcdRow[] => {
    const arr = res?.json?.data?.attributes?.data;
    if (!Array.isArray(arr)) return [];
    return arr.map((x: any) => ({
      code: String(x[codeKey] ?? ''),
      name: String(x[nameKey] ?? ''),
      hospitalizations: Number(x['number-of-hospitalizations'] ?? 0),
      percentage: Number(x.percentage ?? 0),
      medianStayDays: Number(x['duration-of-hospitalization-mediana'] ?? 0),
    }));
  };

  const byGender = mapRows(genderR, 'gender-name', 'gender-code');
  const byAge = mapRows(ageR, 'age-group-name', 'age-group-code');
  const byAdmissionNfz = mapRows(admNfzR, 'type-of-admission-name', 'type-of-admission-code');
  const byAdmissionDetailed = mapRows(admDetR, 'type-of-admission-name', 'type-of-admission-code');
  const byDischarge = mapRows(disR, 'type-of-discharge-name', 'type-of-discharge-code');
  const byServiceScope = mapRows(srvR, 'contract-product-name', 'contract-product-code');
  const byProductCategory = mapRows(catR, 'product-category-name', 'product-category-code');
  const icd9Directional = mapIcd(icd9DirR, 'procedure-code', 'procedure-name');
  const icd9All = mapIcd(icd9AllR, 'procedure-code', 'procedure-name');
  const icd10Diseases = mapIcd(icd10R, 'disease-code', 'disease-name');

  const detail: JgpBenefitDetail = {
    ...fallback,
    code: attrs['product-code'] || item.code,
    name: attrs['product-name'] || item.name,
    availableYears,
    selectedYear: targetYear,
    general: {
      year: targetYear,
      code: attrs['product-code'] || item.code,
      name: attrs['product-name'] || item.name,
      numberOfPatients: Number(basicRow['number-of-patients'] ?? fallback.general.numberOfPatients),
      numberOfHospitalizations: Number(basicRow['number-of-hospitalizations'] ?? fallback.general.numberOfHospitalizations),
      rehospitalizationRatio: Number(basicRow['ratio-of-rehospitalizations'] ?? fallback.general.rehospitalizationRatio),
      percentageOfTotal: Number(basicRow.percentage ?? fallback.general.percentageOfTotal),
      percentageOfSection: Number(basicRow['percentage-of-sections'] ?? fallback.general.percentageOfSection),
      medianStayDays: Number(basicRow['duration-of-hospitalization-mediana'] ?? fallback.general.medianStayDays),
      modeStayDays: Number(basicRow['duration-of-hospitalization-mode'] ?? fallback.general.modeStayDays),
      avgHospitalizationValue: Number(basicRow['average-value-of-hospitalization'] ?? fallback.general.avgHospitalizationValue),
      avgGroupValue: Number(basicRow['average-value-of-group'] ?? fallback.general.avgGroupValue),
      avgHospitalizationUnits: Number(basicRow['average-value-of-hospitalization-units'] ?? fallback.general.avgHospitalizationUnits),
      avgGroupUnits: Number(basicRow['average-value-of-group-units'] ?? fallback.general.avgGroupUnits),
    },
    byGender: (byGender.length ? byGender : fallback.byGender).sort((a, b) => b.hospitalizations - a.hospitalizations),
    byAge: sortAgeRows(byAge.length ? byAge : fallback.byAge),
    byAdmissionNfz: (byAdmissionNfz.length ? byAdmissionNfz : fallback.byAdmissionNfz).sort((a, b) => b.hospitalizations - a.hospitalizations),
    byAdmissionDetailed: (byAdmissionDetailed.length ? byAdmissionDetailed : fallback.byAdmissionDetailed).sort((a, b) => b.hospitalizations - a.hospitalizations),
    byDischarge: (byDischarge.length ? byDischarge : fallback.byDischarge).sort((a, b) => b.hospitalizations - a.hospitalizations),
    histogram: (histogram.length ? histogram : fallback.histogram).sort((a, b) => a.day - b.day),
    byServiceScope: (byServiceScope.length ? byServiceScope : fallback.byServiceScope).sort((a, b) => b.hospitalizations - a.hospitalizations),
    byProductCategory: (byProductCategory.length ? byProductCategory : fallback.byProductCategory).sort((a, b) => (b.value ?? b.hospitalizations) - (a.value ?? a.hospitalizations)),
    icd9Directional: (icd9Directional.length ? icd9Directional : fallback.icd9Directional).sort((a, b) => b.hospitalizations - a.hospitalizations),
    icd9All: (icd9All.length ? icd9All : fallback.icd9All).sort((a, b) => b.hospitalizations - a.hospitalizations),
    icd10Diseases: (icd10Diseases.length ? icd10Diseases : fallback.icd10Diseases).sort((a, b) => b.hospitalizations - a.hospitalizations),
  };

  return {
    data: detail,
    source: 'live',
    latencyMs: idxRes.latencyMs + (basicR?.latencyMs ?? 0),
    apiUrl: idxRes.publicUrl,
  };
}

// ======================================================
// 2. REFUNDACJA APTECZNA (app-stat-api-ra)
// ======================================================
export async function fetchPharmacyDashboard(
  filters: PharmacyFilters,
  page = 1,
): Promise<DataResult<PharmacyDashboardData>> {
  const commonParams: Record<string, string | number | undefined> = {
    province: filters.province || undefined,
    dateFrom: filters.dateFrom || '2024-01',
    dateTo: filters.dateTo || '2024-12',
    medicineProduct: filters.medicineProduct || undefined,
    activeSubstance: filters.activeSubstance || undefined,
    atc: filters.atc || undefined,
    gender: filters.gender || undefined,
    ageGroup: filters.ageGroup || undefined,
    announcement: filters.announcement || undefined,
    privilegesAdditional: filters.privileges || undefined,
    aggregationType: filters.aggregationType || '14',
  };

  const publicUrl = `${PUBLIC_API_BASES.ra}/provisions?${buildQuery({ ...commonParams, page, limit: 15 })}`;

  const [provRes, atcRes, topValRes, topQtyRes, monthlyRes, yearlyRes] = await Promise.all([
    fetchNfzJson<any>('ra', '/provisions', { ...commonParams, page, limit: 15 }, 8500),
    fetchNfzJson<any>('ra', '/atc-provisions', { ...commonParams, limit: 15 }, 8500),
    fetchNfzJson<any>('ra', '/value-top-of-provisions', commonParams, 8500),
    fetchNfzJson<any>('ra', '/quantity-top-of-provisions', commonParams, 8500),
    fetchNfzJson<any>('ra', '/monthly-provisions', commonParams, 8500),
    fetchNfzJson<any>('ra', '/yearly-provisions', { ...commonParams, dateFrom: undefined, dateTo: undefined }, 8500),
  ]);

  const mapProv = (arr: any[]) =>
    arr.map((item: any) => {
      const a = item.attributes || item;
      return {
        medicineProduct: a['medicine-product'] || a.medicineProduct || 'Produkt leczniczy',
        internationalName: a['international-name'] || a.internationalName || '—',
        code: String(a.code || ''),
        dose: a.dose || '—',
        pack: a.pack || '—',
        quantity: Number(a.quantity ?? 0),
        refund: Number(a.refund ?? 0),
        donation: Number(a.donation ?? 0),
        patientContribution: Number(a['contribution-of-patient'] ?? 0),
        value: Number(a.value ?? 0),
      };
    });

  if (provRes?.json?.data?.data && Array.isArray(provRes.json.data.data)) {
    const rawProv = provRes.json.data.data;
    const rawSums = provRes.json.data.sums || {};
    const provisions = mapProv(rawProv);

    const atcArr = atcRes?.json?.data?.data;
    const atcBreakdown = Array.isArray(atcArr)
      ? atcArr.map((x: any) => ({
          code: x.code || '',
          name: x.name || '',
          quantity: Number(x.quantity ?? 0),
          refund: Number(x.refund ?? 0),
          donation: Number(x.donation ?? 0),
          patientContribution: Number(x['contribution-of-patient'] ?? 0),
          value: Number(x.value ?? 0),
        }))
      : CURATED_PHARMACY_DATA.atcBreakdown;

    const topByValue = Array.isArray(topValRes?.json?.data) ? mapProv(topValRes.json.data) : CURATED_PHARMACY_DATA.topByValue;
    const topByQuantity = Array.isArray(topQtyRes?.json?.data) ? mapProv(topQtyRes.json.data) : CURATED_PHARMACY_DATA.topByQuantity;

    const monthlyRaw = monthlyRes?.json?.data;
    const monthly = Array.isArray(monthlyRaw) && monthlyRaw.length > 0
      ? monthlyRaw.map((m: any) => ({
          label: `${m.month}/${m.year}`,
          year: Number(m.year),
          month: Number(m.month),
          quantity: Number(m.quantity ?? 0),
          refund: Number(m.refund ?? 0),
          donation: Number(m.donation ?? 0),
          patientContribution: Number(m['contribution-of-patient'] ?? 0),
          value: Number(m.value ?? 0),
        }))
      : CURATED_PHARMACY_DATA.monthly;

    const yearlyRaw = yearlyRes?.json?.data;
    const yearly = Array.isArray(yearlyRaw) && yearlyRaw.length > 0
      ? yearlyRaw.map((y: any) => ({
          label: String(y.year),
          year: Number(y.year),
          quantity: Number(y.quantity ?? 0),
          refund: Number(y.refund ?? 0),
          donation: Number(y.donation ?? 0),
          patientContribution: Number(y['contribution-of-patient'] ?? 0),
          value: Number(y.value ?? 0),
        }))
      : CURATED_PHARMACY_DATA.yearly;

    return {
      data: {
        sums: {
          quantity: Number(rawSums.quantity ?? 0),
          refund: Number(rawSums.refund ?? 0),
          donation: Number(rawSums.donation ?? 0),
          patientContribution: Number(rawSums['contribution-of-patient'] ?? 0),
          value: Number(rawSums.value ?? 0),
        },
        totalCount: Number(provRes.json.meta?.count ?? provisions.length),
        provisions: provisions.sort((a, b) => b.refund - a.refund),
        atcBreakdown: atcBreakdown.sort((a, b) => b.refund - a.refund),
        topByValue: topByValue.sort((a, b) => b.refund - a.refund),
        topByQuantity: topByQuantity.sort((a, b) => b.quantity - a.quantity),
        monthly: sortChronological(monthly),
        yearly: sortChronological(yearly),
      },
      source: 'live',
      latencyMs: provRes.latencyMs,
      apiUrl: provRes.publicUrl,
    };
  }

  // Filter curated fallback locally so every filter feels genuinely responsive!
  const qProd = filters.medicineProduct.trim().toLowerCase();
  const qSub = filters.activeSubstance.trim().toLowerCase();
  const qAtc = filters.atc.trim().toLowerCase();
  const provinceScale = filters.province ? 0.085 : 1;

  const filteredProvs = CURATED_PHARMACY_DATA.provisions
    .filter(
      (p) =>
        (!qProd || p.medicineProduct.toLowerCase().includes(qProd) || p.code.includes(qProd)) &&
        (!qSub || p.internationalName.toLowerCase().includes(qSub)) &&
        (!qAtc || (p.atcCode || '').toLowerCase().startsWith(qAtc)),
    )
    .map((p) => ({
      ...p,
      quantity: Math.round(p.quantity * provinceScale),
      refund: Number((p.refund * provinceScale).toFixed(2)),
      donation: Number((p.donation * provinceScale).toFixed(2)),
      patientContribution: Number((p.patientContribution * provinceScale).toFixed(2)),
      value: Number((p.value * provinceScale).toFixed(2)),
    }));

  const isFiltered = Boolean(qProd || qSub || qAtc || filters.province);
  const sums = isFiltered
    ? filteredProvs.reduce(
        (acc, p) => ({
          quantity: acc.quantity + p.quantity,
          refund: acc.refund + p.refund,
          donation: acc.donation + p.donation,
          patientContribution: acc.patientContribution + p.patientContribution,
          value: acc.value + p.value,
        }),
        { quantity: 0, refund: 0, donation: 0, patientContribution: 0, value: 0 },
      )
    : CURATED_PHARMACY_DATA.sums;

  return {
    data: {
      ...CURATED_PHARMACY_DATA,
      sums,
      totalCount: isFiltered ? filteredProvs.length : CURATED_PHARMACY_DATA.totalCount,
      provisions: filteredProvs,
      monthly: CURATED_PHARMACY_DATA.monthly.map((m) => ({
        ...m,
        refund: Math.round(m.refund * (isFiltered ? Math.max(0.05, sums.refund / CURATED_PHARMACY_DATA.sums.refund) : 1)),
        donation: Math.round(m.donation * (isFiltered ? Math.max(0.05, sums.refund / CURATED_PHARMACY_DATA.sums.refund) : 1)),
      })),
    },
    source: 'fallback',
    latencyMs: 1,
    apiUrl: publicUrl,
  };
}

// ======================================================
// 3. PROGRAMY LEKOWE (app-stat-api-pl)
// ======================================================
export async function fetchDrugProgramsDashboard(
  filters: DrugProgramFilters,
  page = 1,
): Promise<DataResult<DrugProgramsDashboardData>> {
  const params: Record<string, string | number | undefined> = {
    province: filters.province || undefined,
    dateFrom: filters.dateFrom || '2024-01',
    dateTo: filters.dateTo || '2024-12',
    drugProgram: filters.drugProgram || undefined,
    activeSubstance: filters.activeSubstance || undefined,
    gender: filters.gender || undefined,
    ageGroup: filters.ageGroup || undefined,
  };

  const publicUrl = `${PUBLIC_API_BASES.pl}/drug-costs-by-drug-program?${buildQuery({ ...params, page, limit: 15 })}`;

  const [progRes, subRes, monthlyRes, yearlyRes] = await Promise.all([
    fetchNfzJson<any>('pl', '/drug-costs-by-drug-program', { ...params, page, limit: 15 }, 8500),
    fetchNfzJson<any>('pl', '/drug-costs-by-active-substance', { ...params, page: 1, limit: 12 }, 8500),
    fetchNfzJson<any>('pl', '/monthly-drug-costs', params, 8500),
    fetchNfzJson<any>('pl', '/yearly-drug-costs', { ...params, dateFrom: undefined, dateTo: undefined }, 8500),
  ]);

  if (progRes?.json?.data?.data && Array.isArray(progRes.json.data.data)) {
    const programs: DrugProgramRow[] = progRes.json.data.data.map((x: any) => ({
      programCode: x['drug-program-code'] || '',
      mzCode: x['drug-program-mz-code'] || '',
      programName: x['drug-program-name'] || '',
      patients: Number(x['number-of-patients'] ?? 0),
      refund: Number(x.refund ?? 0),
    }));

    const subArr = subRes?.json?.data?.data;
    const substances: DrugSubstanceRow[] = Array.isArray(subArr)
      ? subArr.map((x: any) => ({
          substanceCode: x['active-substance-code'] || '',
          substanceName: x['active-substance-name'] || '',
          patients: Number(x['number-of-patients'] ?? 0),
          refund: Number(x.refund ?? 0),
        }))
      : CURATED_DRUG_PROGRAMS_DATA.substances;

    const monthlyRaw = monthlyRes?.json?.data;
    const monthly = Array.isArray(monthlyRaw) && monthlyRaw.length > 0
      ? monthlyRaw.map((m: any) => ({
          label: `${m.month}/${m.year}`,
          year: Number(m.year),
          month: Number(m.month),
          patients: Number(m['number-of-patients'] ?? 0),
          refund: Number(m.refund ?? 0),
        }))
      : CURATED_DRUG_PROGRAMS_DATA.monthly;

    const yearlyRaw = yearlyRes?.json?.data;
    const yearly = Array.isArray(yearlyRaw) && yearlyRaw.length > 0
      ? yearlyRaw.map((y: any) => ({
          label: String(y.year),
          year: Number(y.year),
          patients: Number(y['number-of-patients'] ?? 0),
          refund: Number(y.refund ?? 0),
        }))
      : CURATED_DRUG_PROGRAMS_DATA.yearly;

    return {
      data: {
        totalRefund: Number(progRes.json.data.sums?.refund ?? CURATED_DRUG_PROGRAMS_DATA.totalRefund),
        totalPrograms: Number(progRes.json.meta?.count ?? programs.length),
        programs: programs.sort((a, b) => b.refund - a.refund),
        substances: substances.sort((a, b) => b.refund - a.refund),
        monthly: sortChronological(monthly),
        yearly: sortChronological(yearly),
      },
      source: 'live',
      latencyMs: progRes.latencyMs,
      apiUrl: progRes.publicUrl,
    };
  }

  const qProg = filters.drugProgram.trim().toLowerCase();
  const qSub = filters.activeSubstance.trim().toLowerCase();
  const scale = filters.province ? 0.09 : 1;

  const programs = CURATED_DRUG_PROGRAMS_DATA.programs
    .filter((p) => !qProg || p.programName.toLowerCase().includes(qProg) || p.mzCode.toLowerCase().includes(qProg) || p.programCode.includes(qProg))
    .map((p) => ({ ...p, patients: Math.round(p.patients * scale), refund: Number((p.refund * scale).toFixed(2)) }));

  const substances = CURATED_DRUG_PROGRAMS_DATA.substances
    .filter((s) => !qSub || s.substanceName.toLowerCase().includes(qSub) || s.substanceCode.includes(qSub))
    .map((s) => ({ ...s, patients: Math.round(s.patients * scale), refund: Number((s.refund * scale).toFixed(2)) }));

  return {
    data: {
      ...CURATED_DRUG_PROGRAMS_DATA,
      totalRefund: qProg || filters.province ? programs.reduce((a, b) => a + b.refund, 0) : CURATED_DRUG_PROGRAMS_DATA.totalRefund,
      totalPrograms: qProg ? programs.length : CURATED_DRUG_PROGRAMS_DATA.totalPrograms,
      programs,
      substances,
    },
    source: 'fallback',
    latencyMs: 1,
    apiUrl: publicUrl,
  };
}

export async function fetchDrugProgramDetail(
  program: DrugProgramRow,
  filters: DrugProgramFilters,
): Promise<DataResult<DrugProgramDetailData>> {
  const fallback = buildCuratedProgramDetail(program);
  const params = {
    drugProgram: program.programCode,
    province: filters.province || undefined,
    dateFrom: filters.dateFrom || '2024-01',
    dateTo: filters.dateTo || '2024-12',
  };
  const publicUrl = `${PUBLIC_API_BASES.pl}/drug-costs-by-drug-program-and-active-substance?${buildQuery(params)}`;

  const [subR, genR, ageR] = await Promise.all([
    fetchNfzJson<any>('pl', '/drug-costs-by-drug-program-and-active-substance', { ...params, limit: 20 }, 7500),
    fetchNfzJson<any>('pl', '/drug-costs-by-patient-gender', params, 7500),
    fetchNfzJson<any>('pl', '/drug-costs-by-patient-age', params, 7500),
  ]);

  if (subR?.json?.data?.data && Array.isArray(subR.json.data.data) && subR.json.data.data.length > 0) {
    const substances: DrugSubstanceRow[] = subR.json.data.data.map((x: any) => ({
      substanceCode: x['active-substance-code'] || '',
      substanceName: x['active-substance-name'] || '',
      patients: Number(x['number-of-patients'] ?? 0),
      refund: Number(x.refund ?? 0),
    }));
    const genArr = genR?.json?.data?.data || genR?.json?.data;
    const byGender: DemographicCostRow[] = Array.isArray(genArr) && genArr.length
      ? genArr.map((x: any) => ({
          label: x['gender-name'] || x.gender || 'nieznana',
          patients: Number(x['number-of-patients'] ?? 0),
          refund: Number(x.refund ?? 0),
        }))
      : fallback.byGender;

    const ageArr = ageR?.json?.data?.data || ageR?.json?.data;
    const byAge: DemographicCostRow[] = Array.isArray(ageArr) && ageArr.length
      ? ageArr.map((x: any) => ({
          label: x['age-group-name'] || x['age-group'] || 'brak danych',
          patients: Number(x['number-of-patients'] ?? 0),
          refund: Number(x.refund ?? 0),
        }))
      : fallback.byAge;

    return {
      data: {
        program,
        substances: substances.sort((a, b) => b.refund - a.refund),
        byGender: byGender.sort((a, b) => b.refund - a.refund),
        byAge: sortAgeRows(byAge),
      },
      source: 'live',
      latencyMs: subR.latencyMs,
      apiUrl: subR.publicUrl,
    };
  }

  return { data: fallback, source: 'fallback', latencyMs: 1, apiUrl: publicUrl };
}

// ======================================================
// 4. CHEMIOTERAPIA (app-stat-api-ch)
// ======================================================
export async function fetchChemotherapyDashboard(
  filters: ChemotherapyFilters,
  page = 1,
): Promise<DataResult<ChemotherapyDashboardData>> {
  const params: Record<string, string | number | undefined> = {
    province: filters.province || undefined,
    dateFrom: filters.dateFrom || '2024-01',
    dateTo: filters.dateTo || '2024-12',
    activeSubstance: filters.activeSubstance || undefined,
    gender: filters.gender || undefined,
    ageGroup: filters.ageGroup || undefined,
  };

  const publicUrl = `${PUBLIC_API_BASES.ch}/active-substance-costs?${buildQuery({ ...params, page, limit: 15 })}`;

  const [subRes, monthlyRes, yearlyRes] = await Promise.all([
    fetchNfzJson<any>('ch', '/active-substance-costs', { ...params, page, limit: 15 }, 8500),
    fetchNfzJson<any>('ch', '/monthly-provisions', params, 8500),
    fetchNfzJson<any>('ch', '/yearly-provisions', { ...params, dateFrom: undefined, dateTo: undefined }, 8500),
  ]);

  if (subRes?.json?.data?.data && Array.isArray(subRes.json.data.data)) {
    const substances: DrugSubstanceRow[] = subRes.json.data.data.map((x: any) => ({
      substanceCode: x['active-substance-code'] || '',
      substanceName: x['active-substance-name'] || '',
      patients: Number(x['number-of-patients'] ?? 0),
      refund: Number(x.refund ?? 0),
    }));

    const monthlyRaw = monthlyRes?.json?.data;
    const monthly = Array.isArray(monthlyRaw) && monthlyRaw.length > 0
      ? monthlyRaw.map((m: any) => ({
          label: `${m.month}/${m.year}`,
          year: Number(m.year),
          month: Number(m.month),
          patients: Number(m['number-of-patients'] ?? 0),
          refund: Number(m.refund ?? 0),
        }))
      : CURATED_CHEMOTHERAPY_DATA.monthly;

    const yearlyRaw = yearlyRes?.json?.data;
    const yearly = Array.isArray(yearlyRaw) && yearlyRaw.length > 0
      ? yearlyRaw.map((y: any) => ({
          label: String(y.year),
          year: Number(y.year),
          patients: Number(y['number-of-patients'] ?? 0),
          refund: Number(y.refund ?? 0),
        }))
      : CURATED_CHEMOTHERAPY_DATA.yearly;

    return {
      data: {
        totalRefund: Number(subRes.json.data.sums?.refund ?? CURATED_CHEMOTHERAPY_DATA.totalRefund),
        totalSubstances: Number(subRes.json.meta?.count ?? substances.length),
        substances: substances.sort((a, b) => b.refund - a.refund),
        monthly: sortChronological(monthly),
        yearly: sortChronological(yearly),
      },
      source: 'live',
      latencyMs: subRes.latencyMs,
      apiUrl: subRes.publicUrl,
    };
  }

  const q = filters.activeSubstance.trim().toLowerCase();
  const scale = filters.province ? 0.088 : 1;
  const substances = CURATED_CHEMOTHERAPY_DATA.substances
    .filter((s) => !q || s.substanceName.toLowerCase().includes(q) || s.substanceCode.includes(q))
    .map((s) => ({ ...s, patients: Math.round(s.patients * scale), refund: Number((s.refund * scale).toFixed(2)) }));

  return {
    data: {
      ...CURATED_CHEMOTHERAPY_DATA,
      totalRefund: q || filters.province ? substances.reduce((a, b) => a + b.refund, 0) : CURATED_CHEMOTHERAPY_DATA.totalRefund,
      totalSubstances: q ? substances.length : CURATED_CHEMOTHERAPY_DATA.totalSubstances,
      substances,
    },
    source: 'fallback',
    latencyMs: 1,
    apiUrl: publicUrl,
  };
}

export async function fetchChemotherapyDetail(
  substance: DrugSubstanceRow,
  filters: ChemotherapyFilters,
): Promise<DataResult<ChemotherapyDetailData>> {
  const fallback = buildCuratedChemoDetail(substance);
  const params = {
    activeSubstance: substance.substanceCode,
    province: filters.province || undefined,
    dateFrom: filters.dateFrom || '2024-01',
    dateTo: filters.dateTo || '2024-12',
  };
  const publicUrl = `${PUBLIC_API_BASES.ch}/active-substance-costs-by-gender?${buildQuery(params)}`;

  const [genR, ageR] = await Promise.all([
    fetchNfzJson<any>('ch', '/active-substance-costs-by-gender', params, 7500),
    fetchNfzJson<any>('ch', '/active-substance-costs-by-age', params, 7500),
  ]);

  const genArr = genR?.json?.data?.data || genR?.json?.data;
  const ageArr = ageR?.json?.data?.data || ageR?.json?.data;
  if (Array.isArray(genArr) && genArr.length > 0) {
    return {
      data: {
        substance,
        byGender: genArr
          .map((x: any) => ({
            label: x['gender-name'] || x.gender || 'nieznana',
            patients: Number(x['number-of-patients'] ?? 0),
            refund: Number(x.refund ?? 0),
          }))
          .sort((a: DemographicCostRow, b: DemographicCostRow) => b.refund - a.refund),
        byAge: sortAgeRows(
          Array.isArray(ageArr) && ageArr.length > 0
            ? ageArr.map((x: any) => ({
                label: x['age-group-name'] || x['age-group'] || 'brak danych',
                patients: Number(x['number-of-patients'] ?? 0),
                refund: Number(x.refund ?? 0),
              }))
            : fallback.byAge,
        ),
      },
      source: 'live',
      latencyMs: genR?.latencyMs ?? 1,
      apiUrl: genR?.publicUrl ?? publicUrl,
    };
  }
  return { data: fallback, source: 'fallback', latencyMs: 1, apiUrl: publicUrl };
}

export async function pingAllNfzApis(): Promise<Record<'jgp' | 'ra' | 'pl' | 'ch', { ok: boolean; ms: number; version: string }>> {
  const services: ('jgp' | 'ra' | 'pl' | 'ch')[] = ['jgp', 'ra', 'pl', 'ch'];
  const results = await Promise.all(
    services.map(async (svc) => {
      const start = performance.now();
      try {
        const path = svc === 'jgp' ? '/sections?catalog=1a&limit=1&format=json' : '/available-periods?format=json';
        const controller = new AbortController();
        const t = setTimeout(() => controller.abort(), 5000);
        const r = await fetch(`${PROXY_API_BASES[svc]}${path}`, { signal: controller.signal });
        clearTimeout(t);
        const ms = Math.round(performance.now() - start);
        return [svc, { ok: r.ok, ms, version: 'v1.1' }] as const;
      } catch {
        return [svc, { ok: false, ms: Math.round(performance.now() - start), version: 'v1.1' }] as const;
      }
    }),
  );
  return Object.fromEntries(results) as Record<'jgp' | 'ra' | 'pl' | 'ch', { ok: boolean; ms: number; version: string }>;
}
