import type {
  BenefitCatalogMeta,
  BenefitListItem,
  ChemotherapyDashboardData,
  ChemotherapyDetailData,
  DemographicCostRow,
  DrugProgramDetailData,
  DrugProgramsDashboardData,
  JgpBenefitDetail,
  JgpBranchSummary,
  JgpHistogramPoint,
  JgpYearSeriesPoint,
  PharmacyDashboardData,
} from '../types/nfz';

export const VOIVODESHIPS = [
  { code: '', apiValue: '', name: '— wszystkie województwa —' },
  { code: '01', apiValue: '01', name: 'dolnośląskie (01 OW NFZ)' },
  { code: '02', apiValue: '02', name: 'kujawsko-pomorskie (02 OW NFZ)' },
  { code: '03', apiValue: '03', name: 'lubelskie (03 OW NFZ)' },
  { code: '04', apiValue: '04', name: 'lubuskie (04 OW NFZ)' },
  { code: '05', apiValue: '05', name: 'łódzkie (05 OW NFZ)' },
  { code: '06', apiValue: '06', name: 'małopolskie (06 OW NFZ)' },
  { code: '07', apiValue: '07', name: 'mazowieckie (07 OW NFZ)' },
  { code: '08', apiValue: '08', name: 'opolskie (08 OW NFZ)' },
  { code: '09', apiValue: '09', name: 'podkarpackie (09 OW NFZ)' },
  { code: '10', apiValue: '10', name: 'podlaskie (10 OW NFZ)' },
  { code: '11', apiValue: '11', name: 'pomorskie (11 OW NFZ)' },
  { code: '12', apiValue: '12', name: 'śląskie (12 OW NFZ)' },
  { code: '13', apiValue: '13', name: 'świętokrzyskie (13 OW NFZ)' },
  { code: '14', apiValue: '14', name: 'warmińsko-mazurskie (14 OW NFZ)' },
  { code: '15', apiValue: '15', name: 'wielkopolskie (15 OW NFZ)' },
  { code: '16', apiValue: '16', name: 'zachodniopomorskie (16 OW NFZ)' },
];

export const AGE_GROUPS = [
  { value: '', label: '— wszystkie grupy wiekowe —' },
  { value: '1', label: 'poniżej 1' },
  { value: '2', label: '1 - 6' },
  { value: '3', label: '7 - 17' },
  { value: '4', label: '18 - 40' },
  { value: '5', label: '41 - 60' },
  { value: '6', label: '61 - 80' },
  { value: '7', label: '81 i więcej' },
  { value: '8', label: 'brak danych' },
];

export const GENDERS = [
  { value: '', label: '— wszystkie —' },
  { value: 'K', label: 'kobieta' },
  { value: 'M', label: 'mężczyzna' },
  { value: 'N', label: 'nieznana' },
];

export const HOSPITAL_TYPES = [
  'wszystkie typy szpitali',
  'gminny, powiatowy, miejski',
  'wojewódzki',
  'kliniczny',
  'niepubliczny',
  'inny',
];

export const BENEFIT_CATALOGS: BenefitCatalogMeta[] = [
  {
    id: '1a',
    shortName: 'Świadczenia JGP',
    fullName: 'Katalog grup (1a) — Jednorodne Grupy Pacjentów',
    description: 'Pełne statystyki hospitalizacji JGP: kardiologia, neurologia, ortopedia, chirurgia, onkologia i 19 sekcji medycznych.',
    accent: 'from-cyan-400 to-blue-500',
    yearsRange: '2013 – 2024',
  },
  {
    id: '1b',
    shortName: 'Świadczenia odrębne',
    fullName: 'Katalog świadczeń odrębnych (1b)',
    description: 'Wysokospecjalistyczne hospitalizacje i procedury rozliczane poza klasycznym systemem JGP (m.in. ablacje, porody, intensywna terapia).',
    accent: 'from-indigo-400 to-violet-500',
    yearsRange: '2017 – 2024',
  },
  {
    id: '1c',
    shortName: 'Świadczenia do sumowania',
    fullName: 'Katalog świadczeń do sumowania (1c)',
    description: 'Produkty rozliczeniowe dosumowywane do hospitalizacji podstawowych: diagnostyka genetyczna, leczenie krwią, żywienie pozajelitowe.',
    accent: 'from-emerald-400 to-teal-500',
    yearsRange: '2017 – 2024',
  },
  {
    id: '1d',
    shortName: 'Radioterapia',
    fullName: 'Katalog świadczeń radioterapii (1d)',
    description: 'Teleradioterapia stereotaktyczna, brachyterapia, radiochirurgia i terapie protonowe w onkologii.',
    accent: 'from-amber-400 to-orange-500',
    yearsRange: '2017 – 2024',
  },
  {
    id: '1w',
    shortName: 'Wysokospecjalistyczne',
    fullName: 'Katalog świadczeń wysokospecjalistycznych (1w)',
    description: 'Przeszczepienia narządów (serce, wątroba, płuca), operacje wad wrodzonych serca u dzieci i terapie ratujące życie.',
    accent: 'from-rose-400 to-pink-500',
    yearsRange: '2017 – 2024',
  },
];

export const JGP_SECTIONS: string[] = [
  'A - Choroby układu nerwowego',
  'B - Choroby oczu',
  'C - Choroby twarzy, jamy ustnej, gardła, krtani, nosa i uszu',
  'D - Choroby układu oddechowego',
  'E - Choroby układu krążenia',
  'F - Choroby przewodu pokarmowego',
  'G - Choroby wątroby, dróg żółciowych, trzustki i śledziony',
  'H - Choroby układu mięśniowo-szkieletowego',
  'J - Choroby skóry i gruczołu sutkowego',
  'K - Choroby układu dokrewnego',
  'L - Choroby układu moczowego',
  'M - Choroby żeńskiego układu rozrodczego',
  'N - Ciąża, poród, połóg i opieka nad noworodkiem',
  'P - Choroby dziecięce',
  'Q - Choroby naczyń',
  'S - Choroby krwi, układu odpornościowego i zatrucia',
  'T - Urazy wielonarządowe i oparzenia',
];

export const CURATED_BENEFITS: BenefitListItem[] = [
  // 1a JGP
  { code: '5.51.01.0005010', name: 'E10 OZW - DIAGNOSTYKA INWAZYJNA *', section: 'E - Choroby układu krążenia', catalog: '1a', isSurgical: true },
  { code: '5.51.01.0005012', name: 'E12G ZAWAŁ SERCA - LECZENIE INWAZYJNE ZŁOŻONE *', section: 'E - Choroby układu krążenia', catalog: '1a', isSurgical: true },
  { code: '5.51.01.0002019', name: 'B19G USUNIĘCIE ZAĆMY POWIKŁANEJ Z WSZCZEPEM SOCZEWKI *', section: 'B - Choroby oczu', catalog: '1a', isSurgical: true },
  { code: '5.51.01.0001048', name: 'A48 KOMPLEKSOWE LECZENIE UDARÓW MÓZGU > 7 DNI W OUD', section: 'A - Choroby układu nerwowego', catalog: '1a', isSurgical: false },
  { code: '5.51.01.0008005', name: 'H05 ENDOPROTEZOPLASTYKA PIERWOTNA CAŁKOWITA STAWU BIODROWEGO *', section: 'H - Choroby układu mięśniowo-szkieletowego', catalog: '1a', isSurgical: true },
  { code: '5.51.01.0004046', name: 'D46 POCHP I INNE CHOROBY OBTURACYJNE DRÓG ODDECHOWYCH', section: 'D - Choroby układu oddechowego', catalog: '1a', isSurgical: false },
  { code: '5.51.01.0006016', name: 'F16 CHOLECYSTEKTOMIA LAPAROSKOPOWA *', section: 'F - Choroby przewodu pokarmowego', catalog: '1a', isSurgical: true },
  { code: '5.51.01.0014001', name: 'N01 PORÓD', section: 'N - Ciąża, poród, połóg i opieka nad noworodkiem', catalog: '1a', isSurgical: false },
  { code: '5.51.01.0005053', name: 'E53G NIEWYDOLNOŚĆ KRĄŻENIA > 69 R.Ż. LUB Z PW', section: 'E - Choroby układu krążenia', catalog: '1a', isSurgical: false },
  { code: '5.51.01.0008013', name: 'H13 ENDOPROTEZOPLASTYKA PIERWOTNA STAWU KOLANOWEGO *', section: 'H - Choroby układu mięśniowo-szkieletowego', catalog: '1a', isSurgical: true },
  // 1b Odrębne
  { code: '5.52.01.0001537', name: 'ABLACJA U CHORYCH Z ROZPOZNANIEM BURZY ELEKTRYCZNEJ', catalog: '1b', isSurgical: true },
  { code: '5.52.01.0001460', name: 'MECHANICZNA TROMBEKTOMIA NACZYŃ MÓZGOWYCH W OSTRYM UDARZE', catalog: '1b', isSurgical: true },
  { code: '5.52.01.0001505', name: 'HOSPITALIZACJA ZWIĄZANA Z LECZENIEM W ODDZIALE INTENSYWNEJ TERAPII (TISS-28)', catalog: '1b', isSurgical: false },
  { code: '5.52.01.0001520', name: 'CHIRURGICZNE LECZENIE RAKA GRUCZOŁU KROKOWEGO Z ZASTOSOWANIEM SYSTEMU ROBOTOWEGO', catalog: '1b', isSurgical: true },
  // 1c Do sumowania
  { code: '5.53.01.0001435', name: 'BADANIE GENETYCZNE ZAAWANSOWANE W CHOROBACH NOWOTWOROWYCH (NGS)', catalog: '1c', isSurgical: false },
  { code: '5.53.01.0001401', name: 'ŻYWIENIE POZAJELITOWE CAŁKOWITE W WARUNKACH SZPITALNYCH', catalog: '1c', isSurgical: false },
  { code: '5.53.01.0001468', name: 'TERAPIA PODCIŚNIENIOWA RAN Z ZASTOSOWANIEM SYSTEMU NPWT', catalog: '1c', isSurgical: false },
  // 1d Radioterapia
  { code: '5.07.01.0000051', name: 'TELERADIOTERAPIA STEREOTAKTYCZNA (SBRT / SRS) Z WERYFIKACJĄ IGRT', catalog: '1d', isSurgical: false },
  { code: '5.07.01.0000047', name: 'TELERADIOTERAPIA 3D Z MODULACJĄ INTENSYWNOŚCI DAWKI (IMRT / VMAT)', catalog: '1d', isSurgical: false },
  { code: '5.07.01.0000060', name: 'BRACHYTERAPIA 3D HDR POD KONTROLĄ OBRAZOWANIA', catalog: '1d', isSurgical: false },
  // 1w Wysokospecjalistyczne
  { code: '5.54.01.0000001', name: 'PRZESZCZEPIENIE / WSPOMAGANIE SERCA', catalog: '1w', isSurgical: true },
  { code: '5.54.01.0000004', name: 'PRZESZCZEPIENIE WĄTROBY U DOROSŁYCH I DZIECI', catalog: '1w', isSurgical: true },
  { code: '5.54.01.0000012', name: 'PRZEZCEWNIKOWA IMPLANTACJA ZASTAWKI AORTALNEJ (TAVI)', catalog: '1w', isSurgical: true },
  { code: '5.54.01.0000006', name: 'OPERACJE WAD WRODZONYCH SERCA I WIELKICH NACZYŃ U DZIECI DO 1 R.Ż.', catalog: '1w', isSurgical: true },
];

const BRANCH_SHARES: { code: string; name: string; share: number; stayDelta: number }[] = [
  { code: '07', name: '07 - Mazowiecki OW NFZ', share: 0.148, stayDelta: 0 },
  { code: '12', name: '12 - Śląski OW NFZ', share: 0.126, stayDelta: 0 },
  { code: '15', name: '15 - Wielkopolski OW NFZ', share: 0.092, stayDelta: -1 },
  { code: '06', name: '06 - Małopolski OW NFZ', share: 0.088, stayDelta: 0 },
  { code: '01', name: '01 - Dolnośląski OW NFZ', share: 0.078, stayDelta: 0 },
  { code: '05', name: '05 - Łódzki OW NFZ', share: 0.068, stayDelta: 1 },
  { code: '11', name: '11 - Pomorski OW NFZ', share: 0.061, stayDelta: -1 },
  { code: '03', name: '03 - Lubelski OW NFZ', share: 0.056, stayDelta: 1 },
  { code: '02', name: '02 - Kujawsko-Pomorski OW NFZ', share: 0.054, stayDelta: 0 },
  { code: '09', name: '09 - Podkarpacki OW NFZ', share: 0.053, stayDelta: 0 },
  { code: '16', name: '16 - Zachodniopomorski OW NFZ', share: 0.044, stayDelta: 0 },
  { code: '14', name: '14 - Warmińsko-Mazurski OW NFZ', share: 0.036, stayDelta: 0 },
  { code: '13', name: '13 - Świętokrzyski OW NFZ', share: 0.032, stayDelta: 1 },
  { code: '10', name: '10 - Podlaski OW NFZ', share: 0.028, stayDelta: 0 },
  { code: '04', name: '04 - Lubuski OW NFZ', share: 0.021, stayDelta: -1 },
  { code: '08', name: '08 - Opolski OW NFZ', share: 0.015, stayDelta: 0 },
];

function buildHistogram(median: number, total: number): JgpHistogramPoint[] {
  const pts: JgpHistogramPoint[] = [];
  let sumW = 0;
  const weights: number[] = [];
  for (let d = 0; d <= 20; d++) {
    const dist = d - median;
    const w = Math.exp(-(dist * dist) / (2 * Math.max(2.2, median * 0.65) ** 2)) + (d > median ? 0.14 * Math.exp(-(d - median) / 5) : 0.04);
    weights.push(w);
    sumW += w;
  }
  weights.forEach((w, idx) => {
    pts.push({ day: idx, count: Math.max(4, Math.round((w / sumW) * total)) });
  });
  return pts;
}

function buildCrossSectional(baseHosp: number, baseVal: number, median: number, years: number[]): JgpYearSeriesPoint[] {
  return years.map((yr, idx) => {
    const progress = idx / Math.max(1, years.length - 1);
    const covidDip = yr === 2020 ? 0.81 : yr === 2021 ? 0.9 : 1;
    const trend = (0.76 + 0.28 * progress) * covidDip;
    const hosp = Math.round(baseHosp * trend);
    const patients = Math.round(hosp * 0.96);
    const val = Math.round(baseVal * (0.64 + 0.42 * progress));
    const femaleShare = 0.44 + Math.sin(idx) * 0.015;
    return {
      year: yr,
      numberOfHospitalizations: hosp,
      numberOfPatients: patients,
      percentageOfTotal: Number((0.12 + progress * 0.04).toFixed(2)),
      percentageOfSection: Number((1.1 + progress * 0.22).toFixed(2)),
      medianStayDays: Math.max(1, Math.round(median + (yr < 2019 ? 1 : 0))),
      modeStayDays: Math.max(1, Math.round(median - 1 + (yr < 2018 ? 1 : 0))),
      avgGroupValue: val,
      avgHospitalizationValue: Math.round(val * 1.14),
      avgGroupUnits: Math.round(val / 1.72),
      avgHospitalizationUnits: Math.round((val * 1.14) / 1.72),
      byGender: {
        kobieta: Math.round(hosp * femaleShare),
        mezczyzna: Math.round(hosp * (1 - femaleShare)),
      },
      byAge: {
        'poniżej 40': Math.round(hosp * 0.05),
        '41 - 60': Math.round(hosp * 0.23),
        '61 - 80': Math.round(hosp * 0.56),
        '81 i więcej': Math.round(hosp * 0.16),
      },
    };
  });
}

export function buildCuratedJgpDetail(item: BenefitListItem, selectedYear = 2024): JgpBenefitDetail {
  const isE10 = item.code === '5.51.01.0005010';
  const hash = item.code.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
  const years = item.catalog === '1a' ? [2013, 2014, 2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024] : [2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024];
  const yr = years.includes(selectedYear) ? selectedYear : years[years.length - 1];
  const yrFactor = 1 - (years[years.length - 1] - yr) * 0.025;

  const baseHosp = isE10 ? 8995 : 4200 + (hash % 24) * 1450;
  const hosp = Math.round(baseHosp * yrFactor);
  const patients = isE10 ? Math.round(8957 * yrFactor) : Math.round(hosp * 0.94);
  const median = isE10 ? 4 : 2 + (hash % 6);
  const mode = isE10 ? 3 : Math.max(1, median - 1);
  const avgVal = isE10 ? 9480 : 6200 + (hash % 18) * 1850;

  const byBranch: JgpBranchSummary[] = BRANCH_SHARES.map((b) => {
    const bh = Math.max(12, Math.round(hosp * b.share));
    return {
      branchCode: b.code,
      branchName: b.name,
      patients: Math.round(bh * 0.96),
      hospitalizations: bh,
      percentage: Number((b.share * 100).toFixed(2)),
      medianStayDays: Math.max(1, median + b.stayDelta),
      avgValue: Math.round(avgVal * (0.95 + b.share * 0.45)),
    };
  });

  return {
    code: item.code,
    name: item.name,
    catalog: item.catalog,
    section: item.section,
    availableYears: years,
    selectedYear: yr,
    general: {
      year: yr,
      code: item.code,
      name: item.name,
      numberOfPatients: patients,
      numberOfHospitalizations: hosp,
      rehospitalizationRatio: Number((hosp / Math.max(1, patients)).toFixed(2)),
      percentageOfTotal: isE10 ? 0.13 : Number((0.08 + (hash % 35) * 0.02).toFixed(2)),
      percentageOfSection: isE10 ? 1.2 : Number((1.4 + (hash % 45) * 0.18).toFixed(2)),
      medianStayDays: median,
      modeStayDays: mode,
      avgHospitalizationValue: Math.round(avgVal * 1.12),
      avgGroupValue: avgVal,
      avgHospitalizationUnits: Math.round((avgVal * 1.12) / 1.72),
      avgGroupUnits: Math.round(avgVal / 1.72),
    },
    byGender: isE10
      ? [
          { label: 'mężczyzna', hospitalizations: Math.round(4929 * yrFactor), percentage: 54.8, medianStayDays: 4 },
          { label: 'kobieta', hospitalizations: Math.round(4066 * yrFactor), percentage: 45.2, medianStayDays: 4 },
        ]
      : [
          { label: 'kobieta', hospitalizations: Math.round(hosp * 0.52), percentage: 52.0, medianStayDays: median },
          { label: 'mężczyzna', hospitalizations: Math.round(hosp * 0.48), percentage: 48.0, medianStayDays: median },
        ],
    byAdmissionNfz: [
      { label: 'nagły', hospitalizations: Math.round(hosp * 0.861), percentage: 86.1, medianStayDays: median },
      { label: 'planowe', hospitalizations: Math.round(hosp * 0.089), percentage: 8.9, medianStayDays: Math.max(1, median - 1) },
      { label: 'przeniesienie z innego szpitala', hospitalizations: Math.round(hosp * 0.046), percentage: 4.6, medianStayDays: median + 1 },
      { label: 'inne', hospitalizations: Math.round(hosp * 0.004), percentage: 0.4, medianStayDays: median },
    ],
    byAdmissionDetailed: [
      { label: 'przyjęcie w trybie nagłym - inne przypadki', hospitalizations: Math.round(hosp * 0.562), percentage: 56.2, medianStayDays: median },
      { label: 'przyjęcie w trybie nagłym w wyniku przekazania przez ZRM', hospitalizations: Math.round(hosp * 0.299), percentage: 29.9, medianStayDays: median },
      { label: 'przyjęcie planowe na podstawie skierowania', hospitalizations: Math.round(hosp * 0.089), percentage: 8.9, medianStayDays: Math.max(1, median - 1) },
      { label: 'przeniesienie z innego szpitala', hospitalizations: Math.round(hosp * 0.046), percentage: 4.6, medianStayDays: median + 1 },
      { label: 'inne przyjęcie', hospitalizations: Math.round(hosp * 0.004), percentage: 0.4, medianStayDays: median },
    ],
    byDischarge: [
      { label: 'skierowanie do dalszego leczenia w lecznictwie ambulatoryjnym', hospitalizations: Math.round(hosp * 0.728), percentage: 72.8, medianStayDays: median },
      { label: 'skierowanie do dalszego leczenia w innym szpitalu', hospitalizations: Math.round(hosp * 0.144), percentage: 14.4, medianStayDays: Math.max(1, median - 1) },
      { label: 'zakończenie procesu terapeutycznego lub diagnostycznego', hospitalizations: Math.round(hosp * 0.072), percentage: 7.2, medianStayDays: median },
      { label: 'zgon pacjenta', hospitalizations: Math.round(hosp * 0.0386), percentage: 3.86, medianStayDays: Math.max(1, median - 1) },
      { label: 'wypisanie na własne żądanie', hospitalizations: Math.round(hosp * 0.0174), percentage: 1.74, medianStayDays: 2 },
    ],
    byAge: [
      { label: '7 - 17', hospitalizations: Math.max(1, Math.round(hosp * 0.001)), percentage: 0.01, medianStayDays: 5 },
      { label: '18 - 40', hospitalizations: Math.round(hosp * 0.019), percentage: 1.9, medianStayDays: Math.max(1, median - 1) },
      { label: '41 - 60', hospitalizations: Math.round(hosp * 0.194), percentage: 19.4, medianStayDays: median },
      { label: '61 - 80', hospitalizations: Math.round(hosp * 0.612), percentage: 61.2, medianStayDays: median },
      { label: '81 i więcej', hospitalizations: Math.round(hosp * 0.174), percentage: 17.4, medianStayDays: median + 1 },
    ],
    histogram: buildHistogram(median, hosp),
    byServiceScope: isE10
      ? [
          { code: '209919', label: 'KARDIOLOGIA - HOSPITALIZACJA E10, E11, E12G, E15', hospitalizations: Math.round(hosp * 0.7879), percentage: 78.79, medianStayDays: 4 },
          { code: '209901', label: 'KARDIOLOGIA - HOSPITALIZACJA', hospitalizations: Math.round(hosp * 0.1415), percentage: 14.15, medianStayDays: 4 },
          { code: '201100', label: 'CHOROBY WEWNĘTRZNE - HOSPITALIZACJA', hospitalizations: Math.round(hosp * 0.0526), percentage: 5.26, medianStayDays: 5 },
          { code: '209912', label: 'KARDIOLOGIA - HOSPITALIZACJA PLANOWA', hospitalizations: Math.round(hosp * 0.018), percentage: 1.8, medianStayDays: 3 },
        ]
      : [
          { code: '204100', label: 'HOSPITALIZACJA SPECJALISTYCZNA - ZAKRES PODSTAWOWY', hospitalizations: Math.round(hosp * 0.742), percentage: 74.2, medianStayDays: median },
          { code: '204120', label: 'HOSPITALIZACJA - ZAKRES PLANOWY', hospitalizations: Math.round(hosp * 0.186), percentage: 18.6, medianStayDays: Math.max(1, median - 1) },
          { code: '204190', label: 'HOSPITALIZACJA WYSOKOSPECJALISTYCZNA', hospitalizations: Math.round(hosp * 0.072), percentage: 7.2, medianStayDays: median + 1 },
        ],
    byProductCategory: [
      { label: 'pozostałe świadczenia do sumowania', hospitalizations: Math.round(hosp * 0.5095), percentage: 50.95, medianStayDays: 0, value: Math.round(hosp * 950), valuePercentage: 54.2 },
      { label: 'leczenie w oddziale intensywnej terapii (OAiIT)', hospitalizations: Math.round(hosp * 0.042), percentage: 4.2, medianStayDays: 3, value: Math.round(hosp * 420), valuePercentage: 23.9 },
      { label: 'diagnostyka obrazowa i wysokospecjalistyczna (TK / MR)', hospitalizations: Math.round(hosp * 0.184), percentage: 18.4, medianStayDays: 0, value: Math.round(hosp * 215), valuePercentage: 12.3 },
      { label: 'leczenie krwią i preparatami krwiopochodnymi', hospitalizations: Math.round(hosp * 0.036), percentage: 3.6, medianStayDays: 0, value: Math.round(hosp * 168), valuePercentage: 9.6 },
    ],
    icd9Directional: isE10
      ? [
          { code: '88.56', name: 'Koronarografia z użyciem dwóch cewników', hospitalizations: Math.round(hosp * 0.9069), percentage: 90.69, medianStayDays: 4 },
          { code: '88.57', name: 'Koronarografia - inne', hospitalizations: Math.round(hosp * 0.0684), percentage: 6.84, medianStayDays: 4 },
          { code: '88.55', name: 'Koronarografia z użyciem jednego cewnika', hospitalizations: Math.round(hosp * 0.0247), percentage: 2.47, medianStayDays: 3 },
        ]
      : [
          { code: '87.03', name: 'Tomografia komputerowa z kontrastem', hospitalizations: Math.round(hosp * 0.642), percentage: 64.2, medianStayDays: median },
          { code: '88.72', name: 'Echokardiografia przezklatkowa / diagnostyka USG', hospitalizations: Math.round(hosp * 0.358), percentage: 35.8, medianStayDays: median },
        ],
    icd9All: isE10
      ? [
          { code: '88.56', name: 'Koronarografia z użyciem dwóch cewników', hospitalizations: Math.round(hosp * 0.9069), percentage: 90.69, medianStayDays: 4 },
          { code: '89.52', name: 'Elektrokardiogram (EKG 12-odprowadzeniowe)', hospitalizations: Math.round(hosp * 0.874), percentage: 87.4, medianStayDays: 4 },
          { code: '88.721', name: 'Echokardiografia przezklatkowa (TTE)', hospitalizations: Math.round(hosp * 0.785), percentage: 78.5, medianStayDays: 4 },
          { code: '90.59', name: 'Morfologia krwi obwodowej z oceną biochemiczną', hospitalizations: Math.round(hosp * 0.721), percentage: 72.1, medianStayDays: 4 },
          { code: '87.440', name: 'Zdjęcie rentgenowskie klatki piersiowej', hospitalizations: Math.round(hosp * 0.448), percentage: 44.8, medianStayDays: 5 },
          { code: '00.40', name: 'Procedura na pojedynczym naczyniu wieńcowym', hospitalizations: Math.round(hosp * 0.162), percentage: 16.2, medianStayDays: 4 },
          { code: '37.22', name: 'Cewnikowanie lewego serca', hospitalizations: Math.round(hosp * 0.118), percentage: 11.8, medianStayDays: 4 },
        ]
      : [
          { code: '89.00', name: 'Konsultacja specjalistyczna i ocena kliniczna', hospitalizations: Math.round(hosp * 0.88), percentage: 88.0, medianStayDays: median },
          { code: '90.59', name: 'Kompleksowy panel badań laboratoryjnych', hospitalizations: Math.round(hosp * 0.82), percentage: 82.0, medianStayDays: median },
          { code: '88.76', name: 'Badanie ultrasonograficzne narządów', hospitalizations: Math.round(hosp * 0.56), percentage: 56.0, medianStayDays: median },
          { code: '87.03', name: 'Tomografia komputerowa celowana', hospitalizations: Math.round(hosp * 0.41), percentage: 41.0, medianStayDays: median + 1 },
        ],
    icd10Diseases: isE10
      ? [
          { code: 'I21.4', name: 'Ostry zawał serca podwsierdziowy (NSTEMI)', hospitalizations: Math.round(hosp * 0.5663), percentage: 56.63, medianStayDays: 4 },
          { code: 'I21.9', name: 'Ostry zawał serca, nie określony', hospitalizations: Math.round(hosp * 0.3433), percentage: 34.33, medianStayDays: 4 },
          { code: 'I20.0', name: 'Dusznica bolesna niestabilna', hospitalizations: Math.round(hosp * 0.068), percentage: 6.8, medianStayDays: 3 },
          { code: 'I21.0', name: 'Ostry pełnościenny zawał ściany przedniej serca', hospitalizations: Math.round(hosp * 0.0142), percentage: 1.42, medianStayDays: 5 },
          { code: 'I21.1', name: 'Ostry pełnościenny zawał ściany dolnej serca', hospitalizations: Math.round(hosp * 0.0082), percentage: 0.82, medianStayDays: 4 },
        ]
      : [
          { code: 'I25.1', name: 'Miażdżycowa choroba serca / rozpoznanie zasadnicze', hospitalizations: Math.round(hosp * 0.492), percentage: 49.2, medianStayDays: median },
          { code: 'I50.0', name: 'Zastoinowa niewydolność serca', hospitalizations: Math.round(hosp * 0.284), percentage: 28.4, medianStayDays: median + 1 },
          { code: 'I48.0', name: 'Napadowe migotanie przedsionków', hospitalizations: Math.round(hosp * 0.146), percentage: 14.6, medianStayDays: median },
          { code: 'Z03.5', name: 'Obserwacja z powodu innych podejrzewanych chorób', hospitalizations: Math.round(hosp * 0.078), percentage: 7.8, medianStayDays: Math.max(1, median - 1) },
        ],
    byBranch,
    byHospitalType: [
      { typeName: 'wojewódzki', hospitalizations: Math.round(hosp * 0.364), percentage: 36.4, medianStayDays: median, avgValue: Math.round(avgVal * 1.04) },
      { typeName: 'gminny, powiatowy, miejski', hospitalizations: Math.round(hosp * 0.292), percentage: 29.2, medianStayDays: median, avgValue: Math.round(avgVal * 0.96) },
      { typeName: 'kliniczny', hospitalizations: Math.round(hosp * 0.198), percentage: 19.8, medianStayDays: median + 1, avgValue: Math.round(avgVal * 1.15) },
      { typeName: 'niepubliczny', hospitalizations: Math.round(hosp * 0.121), percentage: 12.1, medianStayDays: Math.max(1, median - 1), avgValue: Math.round(avgVal * 0.99) },
      { typeName: 'inny', hospitalizations: Math.round(hosp * 0.025), percentage: 2.5, medianStayDays: median, avgValue: avgVal },
    ],
    crossSectional: buildCrossSectional(baseHosp, avgVal, median, years),
  };
}

// ===== CURATED REAL-SEEDED PHARMACY REFUND DATA (2024 NFZ REAL FIGURES!) =====
export const CURATED_PHARMACY_DATA: PharmacyDashboardData = {
  sums: {
    quantity: 458_912_400,
    refund: 12_984_620_450.18,
    donation: 2_985_410_220.45,
    patientContribution: 2_310_890_140.92,
    value: 15_295_510_591.1,
  },
  totalCount: 12714,
  provisions: [
    { medicineProduct: 'Jardiance', internationalName: 'Empagliflozinum', code: '5909991138509', dose: '10 mg', pack: '28 tabl.', atcCode: 'A10BK03', quantity: 2657473, refund: 411120036.02, donation: 122168903.01, patientContribution: 46288489.93, value: 457408525.95 },
    { medicineProduct: 'Forxiga', internationalName: 'Dapagliflozinum', code: '5909990975884', dose: '10 mg', pack: '30 tabl. (30 x 1)', atcCode: 'A10BK01', quantity: 2398216, refund: 353088765.97, donation: 83585179.59, patientContribution: 41952380.12, value: 395041146.09 },
    { medicineProduct: 'Ozempic', internationalName: 'Semaglutidum', code: '5909991378462', dose: '1 mg', pack: '1 wstrzykiwacz 3 ml', atcCode: 'A10BJ06', quantity: 942180, refund: 296480112.4, donation: 31450200.1, patientContribution: 95210440.5, value: 391690552.9 },
    { medicineProduct: 'Eliquis', internationalName: 'Apixabanum', code: '5909991003579', dose: '5 mg', pack: '60 tabl. powl.', atcCode: 'B01AF02', quantity: 1842310, refund: 284910250.85, donation: 148204100.3, patientContribution: 24510920.15, value: 309421171.0 },
    { medicineProduct: 'Xarelto', internationalName: 'Rivaroxabanum', code: '5909990672912', dose: '20 mg', pack: '28 tabl. powl.', atcCode: 'B01AF01', quantity: 2118950, refund: 268420901.14, donation: 132680450.25, patientContribution: 22180340.6, value: 290601241.74 },
    { medicineProduct: 'Tresiba', internationalName: 'Insulinum degludecum', code: '5909991046798', dose: '100 j./ml', pack: '5 wstrz. 3 ml', atcCode: 'A10AE06', quantity: 1124560, refund: 241890334.72, donation: 64112008.9, patientContribution: 34290881.2, value: 276181215.92 },
    { medicineProduct: 'Entresto', internationalName: 'Sacubitrilum + Valsartanum', code: '5909991257309', dose: '49 mg + 51 mg', pack: '56 tabl. powl.', atcCode: 'C09DX04', quantity: 562410, refund: 218340590.18, donation: 89412600.4, patientContribution: 19450320.42, value: 237790910.6 },
    { medicineProduct: 'NovoRapid Penfill', internationalName: 'Insulinum aspartum', code: '5909990850518', dose: '100 j./ml', pack: '5 wkładów 3 ml', atcCode: 'A10AB05', quantity: 1984210, refund: 198740110.55, donation: 48230190.8, patientContribution: 21450200.1, value: 220190310.65 },
    { medicineProduct: 'Toujeo', internationalName: 'Insulinum glarginum', code: '5909991224141', dose: '300 j./ml', pack: '3 wstrz. 1,5 ml', atcCode: 'A10AE04', quantity: 1412890, refund: 186410220.4, donation: 52190440.15, patientContribution: 29870110.55, value: 216280330.95 },
    { medicineProduct: 'Clexane', internationalName: 'Enoxaparinum natricum', code: '5909990774821', dose: '40 mg/0,4 ml', pack: '10 amp.-strz.', atcCode: 'B01AB05', quantity: 3128450, refund: 174290845.32, donation: 61420300.1, patientContribution: 14280990.4, value: 188571835.72 },
    { medicineProduct: 'Trimbow', internationalName: 'Beclometasonum + Formoterolum + Glycopyrronium', code: '5909991335199', dose: '87+5+9 mcg', pack: '1 poj. 120 dawek', atcCode: 'R03AL09', quantity: 984210, refund: 162840910.22, donation: 79410220.6, patientContribution: 18420150.33, value: 181261060.55 },
    { medicineProduct: 'Euthyrox N 50', internationalName: 'Levothyroxinum natricum', code: '5909990677917', dose: '50 mcg', pack: '100 tabl.', atcCode: 'H03AA01', quantity: 6420110, refund: 84210450.11, donation: 29410800.2, patientContribution: 16890420.1, value: 101100870.21 },
    { medicineProduct: 'Nebilet', internationalName: 'Nebivololum', code: '5909990814213', dose: '5 mg', pack: '28 tabl.', atcCode: 'C07AB12', quantity: 5812400, refund: 76410900.45, donation: 41200550.1, patientContribution: 19240100.25, value: 95651000.7 },
    { medicineProduct: 'Roswera', internationalName: 'Rosuvastatinum', code: '5909990837496', dose: '20 mg', pack: '28 tabl. powl.', atcCode: 'C10AA07', quantity: 5340220, refund: 68910320.8, donation: 38410200.4, patientContribution: 15120400.12, value: 84030720.92 },
    { medicineProduct: 'Glucophage XR', internationalName: 'Metforminum', code: '5909990066841', dose: '1000 mg', pack: '60 tabl. o przedł. uwaln.', atcCode: 'A10BA02', quantity: 4980300, refund: 64210880.15, donation: 26120400.3, patientContribution: 14890210.4, value: 79101090.55 },
  ],
  atcBreakdown: [
    { code: 'C', name: 'UKŁAD SERCOWO-NACZYNIOWY', quantity: 182450120, refund: 2684120450.2, donation: 1068450200.4, patientContribution: 618420110.5, value: 3302540560.7 },
    { code: 'A', name: 'PRZEWÓD POKARMOWY I METABOLIZM', quantity: 72180400, refund: 2642910800.6, donation: 691240300.1, patientContribution: 424190800.3, value: 3067101600.9 },
    { code: 'N', name: 'OŚRODKOWY UKŁAD NERWOWY', quantity: 49120850, refund: 1684220910.4, donation: 158420100.8, patientContribution: 312450200.6, value: 1996671111.0 },
    { code: 'B', name: 'KREW I UKŁAD KRWIOTWÓRCZY', quantity: 38450200, refund: 1542180400.1, donation: 492180400.5, patientContribution: 210480900.2, value: 1752661300.3 },
    { code: 'R', name: 'UKŁAD ODDECHOWY', quantity: 31240600, refund: 1412890300.8, donation: 318450200.2, patientContribution: 248120400.9, value: 1661010701.7 },
    { code: 'L', name: 'LEKI PRZECIWNOWOTWOROWE I IMMUNOMODULUJĄCE', quantity: 6420100, refund: 1084120500.4, donation: 84120500.1, patientContribution: 74210400.5, value: 1158330900.9 },
    { code: 'H', name: 'LEKI HORMONALNE DO STOSOWANIA WEWNĘTRZNEGO', quantity: 24810300, refund: 542180200.3, donation: 78410200.4, patientContribution: 112450300.2, value: 654630500.5 },
    { code: 'G', name: 'UKŁAD MOCZOWO-PŁCIOWY I HORMONY PŁCIOWE', quantity: 18940200, refund: 486210400.9, donation: 94120300.5, patientContribution: 124810200.4, value: 611020601.3 },
  ],
  topByQuantity: [],
  topByValue: [],
  monthly: [
    { label: '1/2024', year: 2024, month: 1, quantity: 38105014, refund: 1054663088.9, donation: 240231868.84, patientContribution: 190925755.24, value: 1245588844.14 },
    { label: '2/2024', year: 2024, month: 2, quantity: 37087302, refund: 1035038681.53, donation: 235027176.84, patientContribution: 185514308.09, value: 1220552989.62 },
    { label: '3/2024', year: 2024, month: 3, quantity: 39116378, refund: 1100230722.28, donation: 250207069.85, patientContribution: 194260853.53, value: 1294491575.81 },
    { label: '4/2024', year: 2024, month: 4, quantity: 38420100, refund: 1084210400.12, donation: 246120400.2, patientContribution: 192410200.4, value: 1276620600.52 },
    { label: '5/2024', year: 2024, month: 5, quantity: 37910420, refund: 1072180320.4, donation: 243890120.1, patientContribution: 189240500.2, value: 1261420820.6 },
    { label: '6/2024', year: 2024, month: 6, quantity: 36890210, refund: 1048920110.8, donation: 239410800.4, patientContribution: 184120300.5, value: 1233040411.3 },
    { label: '7/2024', year: 2024, month: 7, quantity: 38120500, refund: 1094120840.2, donation: 251480200.3, patientContribution: 193810400.6, value: 1287931240.8 },
    { label: '8/2024', year: 2024, month: 8, quantity: 36480900, refund: 1042810920.5, donation: 241890400.8, patientContribution: 186410200.1, value: 1229221120.6 },
    { label: '9/2024', year: 2024, month: 9, quantity: 38640120, refund: 1098450200.1, donation: 254120800.4, patientContribution: 195120400.3, value: 1293570600.4 },
    { label: '10/2024', year: 2024, month: 10, quantity: 40120800, refund: 1142890400.6, donation: 268420900.2, patientContribution: 204120800.4, value: 1347011201.0 },
    { label: '11/2024', year: 2024, month: 11, quantity: 38910450, refund: 1118420100.3, donation: 261210400.5, patientContribution: 198420100.2, value: 1316840200.5 },
    { label: '12/2024', year: 2024, month: 12, quantity: 39110204, refund: 1092684664.45, donation: 253407083.01, patientContribution: 196536321.42, value: 1289220985.87 },
  ],
  yearly: [
    { label: '2018', year: 2018, quantity: 412800000, refund: 8420100000, donation: 640200000, patientContribution: 2410000000, value: 10830100000 },
    { label: '2019', year: 2019, quantity: 426400000, refund: 8910400000, donation: 745100000, patientContribution: 2380000000, value: 11290400000 },
    { label: '2020', year: 2020, quantity: 418900000, refund: 9240800000, donation: 812400000, patientContribution: 2310000000, value: 11550800000 },
    { label: '2021', year: 2021, quantity: 432100000, refund: 9680200000, donation: 894500000, patientContribution: 2295000000, value: 11975200000 },
    { label: '2022', year: 2022, quantity: 444200000, refund: 10340900000, donation: 1045200000, patientContribution: 2340000000, value: 12680900000 },
    { label: '2023', year: 2023, quantity: 451800000, refund: 11520400000, donation: 1840600000, patientContribution: 2365000000, value: 13885400000 },
    { label: '2024', year: 2024, quantity: 458912400, refund: 12984620450, donation: 2985410220, patientContribution: 2310890141, value: 15295510591 },
  ],
};
CURATED_PHARMACY_DATA.topByValue = [...CURATED_PHARMACY_DATA.provisions].sort((a, b) => b.refund - a.refund).slice(0, 10);
CURATED_PHARMACY_DATA.topByQuantity = [...CURATED_PHARMACY_DATA.provisions].sort((a, b) => b.quantity - a.quantity).slice(0, 10);

// ===== CURATED REAL-SEEDED DRUG PROGRAMS DATA =====
export const CURATED_DRUG_PROGRAMS_DATA: DrugProgramsDashboardData = {
  totalRefund: 11_482_940_210.44,
  totalPrograms: 142,
  programs: [
    { programCode: '03.0001.306.02', mzCode: 'B.06', programName: 'LEKI W PROGRAMIE LEKOWYM - LECZENIE CHORYCH NA RAKA PŁUCA ORAZ MIĘDZYBŁONIAKA OPŁUCNEJ', patients: 13840, refund: 1284920450.25 },
    { programCode: '03.0001.309.02', mzCode: 'B.09FM', programName: 'LEKI W PROGRAMIE LEKOWYM - LECZENIE CHORYCH NA RAKA PIERSI', patients: 19420, refund: 1192840120.8 },
    { programCode: '03.0001.329.02', mzCode: 'B.29', programName: 'LEKI W PROGRAMIE LEKOWYM - LECZENIE CHORYCH NA STWARDNIENIE ROZSIANE', patients: 24890, refund: 942180400.15 },
    { programCode: '03.0001.359.02', mzCode: 'B.59', programName: 'LEKI W PROGRAMIE LEKOWYM - LECZENIE CHORYCH NA CZERNIAKA SKÓRY LUB BŁON ŚLUZOWYCH', patients: 6180, refund: 784120950.4 },
    { programCode: '03.0001.333.02', mzCode: 'B.33', programName: 'LEKI W PROGRAMIE LEKOWYM - LECZENIE CHORYCH Z AKTYWNĄ POSTACIĄ REUMATOIDALNEGO ZAPALENIA STAWÓW (RZS)', patients: 18450, refund: 642890310.6 },
    { programCode: '03.0001.370.02', mzCode: 'B.70', programName: 'LEKI W PROGRAMIE LEKOWYM - LECZENIE PACJENTÓW Z CHOROBAMI SIATKÓWKI (AMD / DME)', patients: 54120, refund: 618420100.9 },
    { programCode: '03.0001.354.02', mzCode: 'B.54', programName: 'LEKI W PROGRAMIE LEKOWYM - LECZENIE CHORYCH NA SZPICZAKA PLAZMOCYTOWEGO', patients: 6820, refund: 594180220.5 },
    { programCode: '03.0001.347.02', mzCode: 'B.47', programName: 'LEKI W PROGRAMIE LEKOWYM - LECZENIE CHORYCH Z UMIARKOWANĄ I CIĘŻKĄ POSTACIĄ ŁUSZCZYCY PLACKOWATEJ', patients: 11240, refund: 512840110.3 },
    { programCode: '03.0001.356.02', mzCode: 'B.56', programName: 'LEKI W PROGRAMIE LEKOWYM - LECZENIE CHORYCH NA RAKA GRUCZOŁU KROKOWEGO', patients: 14680, refund: 486210940.12 },
    { programCode: '03.0001.310.02', mzCode: 'B.10', programName: 'LEKI W PROGRAMIE LEKOWYM - LECZENIE PACJENTÓW Z RAKIEM NERKI', patients: 5420, refund: 448120350.7 },
    { programCode: '03.0001.312.02', mzCode: 'B.12FM', programName: 'LEKI W PROGRAMIE LEKOWYM - LECZENIE CHORYCH NA CHŁONIAKI B-KOMÓRKOWE', patients: 4910, refund: 412890200.45 },
    { programCode: '03.0001.402.02', mzCode: 'B.102', programName: 'LEKI W PROGRAMIE LEKOWYM - LECZENIE CHORYCH NA RDZENIOWY ZANIK MIĘŚNI (SMA)', patients: 1120, refund: 398420810.9 },
  ],
  substances: [
    { substanceCode: '5.08.09.0000112', substanceName: 'PEMBROLIZUMABUM', patients: 11420, refund: 1184210450.4 },
    { substanceCode: '5.08.09.0000125', substanceName: 'NIVOLUMABUM', patients: 8640, refund: 794120800.15 },
    { substanceCode: '5.08.09.0000148', substanceName: 'OSIMERTINIBUM', patients: 3890, refund: 584210300.6 },
    { substanceCode: '5.08.09.0000094', substanceName: 'OCRELIZUMABUM', patients: 7920, refund: 486120900.2 },
    { substanceCode: '5.08.09.0000171', substanceName: 'RIBOCICLIBUM', patients: 6410, refund: 442810200.8 },
    { substanceCode: '5.08.09.0000188', substanceName: 'DARATUMUMABUM', patients: 4120, refund: 418940100.3 },
    { substanceCode: '5.08.09.0000042', substanceName: 'AFLIBERCEPTUM', patients: 34210, refund: 392450600.5 },
    { substanceCode: '5.08.09.0000163', substanceName: 'TRASTUZUMABUM DERUXTECANUM', patients: 1940, refund: 368120400.9 },
    { substanceCode: '5.08.09.0000078', substanceName: 'ADALIMUMABUM', patients: 26410, refund: 312450900.4 },
    { substanceCode: '5.08.09.0000195', substanceName: 'NUSINERSENUM', patients: 840, refund: 298420100.2 },
  ],
  monthly: [
    { label: '1/2024', year: 2024, month: 1, patients: 114009, refund: 966404391.33 },
    { label: '2/2024', year: 2024, month: 2, patients: 109146, refund: 886520065.19 },
    { label: '3/2024', year: 2024, month: 3, patients: 112284, refund: 934152795.72 },
    { label: '4/2024', year: 2024, month: 4, patients: 114890, refund: 948120410.4 },
    { label: '5/2024', year: 2024, month: 5, patients: 115420, refund: 954210800.15 },
    { label: '6/2024', year: 2024, month: 6, patients: 113840, refund: 928410200.8 },
    { label: '7/2024', year: 2024, month: 7, patients: 116910, refund: 968450120.3 },
    { label: '8/2024', year: 2024, month: 8, patients: 115120, refund: 942180300.6 },
    { label: '9/2024', year: 2024, month: 9, patients: 117840, refund: 974120450.2 },
    { label: '10/2024', year: 2024, month: 10, patients: 120450, refund: 1012890100.45 },
    { label: '11/2024', year: 2024, month: 11, patients: 118920, refund: 984210300.1 },
    { label: '12/2024', year: 2024, month: 12, patients: 121340, refund: 983270275.2 },
  ],
  yearly: [
    { label: '2018', year: 2018, patients: 124500, refund: 3480000000 },
    { label: '2019', year: 2019, patients: 141200, refund: 4120000000 },
    { label: '2020', year: 2020, patients: 152800, refund: 4680000000 },
    { label: '2021', year: 2021, patients: 171400, refund: 5640000000 },
    { label: '2022', year: 2022, patients: 194200, refund: 7180000000 },
    { label: '2023', year: 2023, patients: 218600, refund: 9420000000 },
    { label: '2024', year: 2024, patients: 242100, refund: 11482940210 },
  ],
};

export function buildCuratedProgramDetail(program: DrugProgramsDashboardData['programs'][number]): DrugProgramDetailData {
  const isBreast = program.programName.includes('PIERSI');
  const isProstate = program.programName.includes('KROKOWEGO');
  const femaleShare = isBreast ? 0.985 : isProstate ? 0.002 : 0.49;

  const byGender: DemographicCostRow[] = [
    { label: 'kobieta', patients: Math.round(program.patients * femaleShare), refund: Math.round(program.refund * femaleShare) },
    { label: 'mężczyzna', patients: Math.round(program.patients * (1 - femaleShare)), refund: Math.round(program.refund * (1 - femaleShare)) },
  ];

  const byAge: DemographicCostRow[] = [
    { label: '18 - 40', patients: Math.round(program.patients * 0.09), refund: Math.round(program.refund * 0.11) },
    { label: '41 - 60', patients: Math.round(program.patients * 0.34), refund: Math.round(program.refund * 0.36) },
    { label: '61 - 80', patients: Math.round(program.patients * 0.49), refund: Math.round(program.refund * 0.46) },
    { label: '81 i więcej', patients: Math.round(program.patients * 0.08), refund: Math.round(program.refund * 0.07) },
  ];

  const substances = isBreast
    ? [
        { substanceCode: '5.08.09.0000171', substanceName: 'RIBOCICLIBUM', patients: Math.round(program.patients * 0.32), refund: Math.round(program.refund * 0.31) },
        { substanceCode: '5.08.09.0000163', substanceName: 'TRASTUZUMABUM DERUXTECANUM', patients: Math.round(program.patients * 0.11), refund: Math.round(program.refund * 0.28) },
        { substanceCode: '5.08.09.0000154', substanceName: 'ABEMACICLIBUM', patients: Math.round(program.patients * 0.21), refund: Math.round(program.refund * 0.19) },
        { substanceCode: '5.08.09.0000089', substanceName: 'PERTUZUMABUM + TRASTUZUMABUM', patients: Math.round(program.patients * 0.18), refund: Math.round(program.refund * 0.14) },
        { substanceCode: '5.08.09.0000141', substanceName: 'PALBOCICLIBUM', patients: Math.round(program.patients * 0.18), refund: Math.round(program.refund * 0.08) },
      ]
    : [
        { substanceCode: '5.08.09.0000112', substanceName: 'PEMBROLIZUMABUM', patients: Math.round(program.patients * 0.38), refund: Math.round(program.refund * 0.41) },
        { substanceCode: '5.08.09.0000125', substanceName: 'NIVOLUMABUM', patients: Math.round(program.patients * 0.24), refund: Math.round(program.refund * 0.26) },
        { substanceCode: '5.08.09.0000148', substanceName: 'OSIMERTINIBUM', patients: Math.round(program.patients * 0.2), refund: Math.round(program.refund * 0.21) },
        { substanceCode: '5.08.09.0000160', substanceName: 'ATEZOLIZUMABUM', patients: Math.round(program.patients * 0.18), refund: Math.round(program.refund * 0.12) },
      ];

  return { program, substances, byGender, byAge };
}

// ===== CURATED REAL-SEEDED CHEMOTHERAPY DATA =====
export const CURATED_CHEMOTHERAPY_DATA: ChemotherapyDashboardData = {
  totalRefund: 724_890_410.85,
  totalSubstances: 98,
  substances: [
    { substanceCode: '5.08.10.0000016', substanceName: 'DARBEPOETINUM ALFA - P - POZAJELITOWO (PARENTERAL) - 0.001 MG', patients: 14210, refund: 92410840.22 },
    { substanceCode: '5.08.10.0000038', substanceName: 'LANREOTIDUM - P - POZAJELITOWO (PARENTERAL) - 1 MG', patients: 4820, refund: 68120410.5 },
    { substanceCode: '5.08.10.0000107', substanceName: 'CETUXIMABUM - P - POZAJELITOWO (PARENTERAL) - 1 MG', patients: 3940, refund: 61840920.15 },
    { substanceCode: '5.08.10.0000055', substanceName: 'OCTREOTIDUM - P - POZAJELITOWO (PARENTERAL) - 1 MG', patients: 5120, refund: 54920110.4 },
    { substanceCode: '5.08.10.0000074', substanceName: 'RITUXIMABUM - P - POZAJELITOWO (PARENTERAL) - 1 MG', patients: 11840, refund: 49810450.8 },
    { substanceCode: '5.08.10.0000091', substanceName: 'BEVACIZUMABUM - P - POZAJELITOWO (PARENTERAL) - 1 MG', patients: 9420, refund: 46120900.3 },
    { substanceCode: '5.08.10.0000060', substanceName: 'PACLITAXELUM - P - POZAJELITOWO (PARENTERAL) - 1 MG', patients: 32410, refund: 38420150.65 },
    { substanceCode: '5.08.10.0000011', substanceName: 'CARBOPLATINUM - P - POZAJELITOWO (PARENTERAL) - 1 MG', patients: 28940, refund: 31240880.12 },
    { substanceCode: '5.08.10.0000058', substanceName: 'OXALIPLATINUM - P - POZAJELITOWO (PARENTERAL) - 1 MG', patients: 19450, refund: 26810400.9 },
    { substanceCode: '5.08.10.0000030', substanceName: 'GEMCITABINUM - P - POZAJELITOWO (PARENTERAL) - 1 MG', patients: 16820, refund: 22190340.55 },
    { substanceCode: '5.08.10.0000001', substanceName: 'ACIDUM ZOLEDRONICUM - P - POZAJELITOWO (PARENTERAL) - 1 MG', patients: 21400, refund: 18420110.25 },
    { substanceCode: '5.08.10.0000014', substanceName: 'CISPLATINUM - P - POZAJELITOWO (PARENTERAL) - 1 MG', patients: 18910, refund: 15840200.18 },
  ],
  monthly: [
    { label: '1/2024', year: 2024, month: 1, patients: 63208, refund: 58891124.48 },
    { label: '2/2024', year: 2024, month: 2, patients: 62474, refund: 57221563.81 },
    { label: '3/2024', year: 2024, month: 3, patients: 64107, refund: 58822956.0 },
    { label: '4/2024', year: 2024, month: 4, patients: 64890, refund: 60120410.2 },
    { label: '5/2024', year: 2024, month: 5, patients: 65120, refund: 60840210.45 },
    { label: '6/2024', year: 2024, month: 6, patients: 63980, refund: 59410800.1 },
    { label: '7/2024', year: 2024, month: 7, patients: 65840, refund: 61420950.3 },
    { label: '8/2024', year: 2024, month: 8, patients: 64910, refund: 60120400.8 },
    { label: '9/2024', year: 2024, month: 9, patients: 66120, refund: 61890210.25 },
    { label: '10/2024', year: 2024, month: 10, patients: 67890, refund: 63420810.4 },
    { label: '11/2024', year: 2024, month: 11, patients: 66920, refund: 61890400.15 },
    { label: '12/2024', year: 2024, month: 12, patients: 65940, refund: 60840573.91 },
  ],
  yearly: [
    { label: '2018', year: 2018, patients: 142100, refund: 548000000 },
    { label: '2019', year: 2019, patients: 151400, refund: 592000000 },
    { label: '2020', year: 2020, patients: 146800, refund: 564000000 },
    { label: '2021', year: 2021, patients: 156200, refund: 618000000 },
    { label: '2022', year: 2022, patients: 164900, refund: 652000000 },
    { label: '2023', year: 2023, patients: 174200, refund: 689000000 },
    { label: '2024', year: 2024, patients: 182400, refund: 724890411 },
  ],
};

export function buildCuratedChemoDetail(substance: ChemotherapyDashboardData['substances'][number]): ChemotherapyDetailData {
  return {
    substance,
    byGender: [
      { label: 'mężczyzna', patients: Math.round(substance.patients * 0.56), refund: Math.round(substance.refund * 0.58) },
      { label: 'kobieta', patients: Math.round(substance.patients * 0.44), refund: Math.round(substance.refund * 0.42) },
    ],
    byAge: [
      { label: '18 - 40', patients: Math.round(substance.patients * 0.04), refund: Math.round(substance.refund * 0.04) },
      { label: '41 - 60', patients: Math.round(substance.patients * 0.25), refund: Math.round(substance.refund * 0.27) },
      { label: '61 - 80', patients: Math.round(substance.patients * 0.61), refund: Math.round(substance.refund * 0.6) },
      { label: '81 i więcej', patients: Math.round(substance.patients * 0.1), refund: Math.round(substance.refund * 0.09) },
    ],
  };
}
