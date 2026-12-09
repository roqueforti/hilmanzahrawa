export type OrgCategory =
  | 'BUMN'
  | 'BUMD'
  | 'PEMERINTAHAN'
  | 'SOFTWARE_HOUSE'
  | 'STARTUP'
  | 'SWASTA';

export const ORG_CATEGORY_LABELS: Record<OrgCategory, string> = {
  BUMN: 'BUMN',
  BUMD: 'BUMD / BUMC / BUMJ',
  PEMERINTAHAN: 'Pemerintahan / ASN',
  SOFTWARE_HOUSE: 'Software House / Agency',
  STARTUP: 'Startup / SaaS',
  SWASTA: 'Swasta / Corporate',
};

const BUMN_REGEX =
  /\b(bumn|fhci|persero|pt\s+pal|telkom\s+indonesia|telkomsel|bank\s+mandiri|bank\s+rakyat|bri|bni|btn|pertamina|pln|kereta\s+api|kai|garuda\s+indonesia|angkasa\s+pura|pelindo|pegadaian|pos\s+indonesia|pupuk\s+indonesia|bio\s+farma|wijaya\s+karya|wika|adhi\s+karya|hutama\s+karya|injourney|danantara|krakatau\s+steel|pindad|jasindo|taspen|asabri|bpjs)\b/i;

const BUMD_REGEX =
  /\b(bumd|bumc|bumj|perumda|pdam|bank\s+jatim|bank\s+dki|bank\s+bjb|bank\s+jateng|bank\s+sumut|transjakarta|jakpro|mrt\s+jakarta|lrt\s+jakarta|pasar\s+jaya|dharma\s+jaya|jamkrida)\b/i;

const GOV_REGEX =
  /\b(kementerian|ministry|pemprov|pemkot|pemkab|pemerintah|pemerintahan|government|govtech|komdigi|kominfo|bssn|lkpp|bkn|sscasn|cpns|pppk|asn|dinas\s+|ojk|bank\s+indonesia)\b|\.go\.id\b/i;

const SOFTWARE_HOUSE_REGEX =
  /\b(software\s*house|dev\s*shop|digital\s+agency|web\s+agency|software\s+agency|it\s+consulting|software\s+consultancy|engineering\s+consultancy|outsourcing|upwork|toptal|bairesdev|andela|turing)\b/i;

const STARTUP_REGEX =
  /\b(startup|start-up|seed\s+stage|series\s+[abc]|y\s*combinator|venture[- ]backed|saas|fintech|edtech|healthtech|founding\s+engineer|web3)\b/i;

export function classifyOrganizationCategory(input: {
  companyName?: string | null;
  title?: string | null;
  description?: string | null;
  sourceUrl?: string | null;
}): OrgCategory {
  const haystack = [
    input.companyName || '',
    input.title || '',
    (input.description || '').slice(0, 1500),
    input.sourceUrl || '',
  ].join(' ');

  if (BUMN_REGEX.test(haystack)) return 'BUMN';
  if (BUMD_REGEX.test(haystack)) return 'BUMD';
  if (GOV_REGEX.test(haystack)) return 'PEMERINTAHAN';
  if (SOFTWARE_HOUSE_REGEX.test(haystack)) return 'SOFTWARE_HOUSE';
  if (STARTUP_REGEX.test(haystack)) return 'STARTUP';
  return 'SWASTA';
}

export function parseOrgCategoryFilter(raw?: string | null): OrgCategory | null {
  const token = (raw || '').trim().toLowerCase().replace(/[\s-]+/g, '_');
  if (!token || token === 'all') return null;
  if (token === 'bumn') return 'BUMN';
  if (token === 'bumd' || token === 'bumc' || token === 'bumj' || token === 'bumd_bumc_bumj') {
    return 'BUMD';
  }
  if (token === 'pemerintahan' || token === 'pemerintah' || token === 'gov' || token === 'asn') {
    return 'PEMERINTAHAN';
  }
  if (token === 'software_house' || token === 'softwarehouse' || token === 'agency') {
    return 'SOFTWARE_HOUSE';
  }
  if (token === 'startup' || token === 'saas') return 'STARTUP';
  if (token === 'swasta' || token === 'corporate' || token === 'enterprise') return 'SWASTA';
  return null;
}
