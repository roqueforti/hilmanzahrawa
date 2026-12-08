import type {
  EmploymentType,
  FreshnessStatus,
  LocationRestrictionStatus,
  WorkArrangement,
} from './types';

export interface EligibilityEvaluation {
  status: LocationRestrictionStatus;
  reasons: string[];
  workAuthorizationRequired: boolean;
  timezoneRequirements: string | null;
}

const EXPLICIT_WORLDWIDE_PATTERNS = [
  /\bworldwide\b/i,
  /\banywhere in the world\b/i,
  /\bwork from anywhere\b/i,
  /\bglobal\s*(remote|hiring|team)?\b/i,
  /\bremote\s*[-–—]\s*anywhere\b/i,
  /\ball countries\b/i,
  /\binternational\s+applicants\s+welcome\b/i,
];

const INDONESIA_EXPLICIT_PATTERNS = [
  /\bindonesia\b/i,
  /\bsea\s*\/\s*apac\b/i,
  /\bsoutheast asia\b/i,
];

const EXPLICIT_EXCLUSION_PATTERNS: Array<{ regex: RegExp; reason: string }> = [
  { regex: /\bus[\s-]*only\b/i, reason: 'Explicitly restricted to US applicants' },
  { regex: /\bunited states only\b/i, reason: 'Explicitly restricted to United States' },
  { regex: /\busa only\b/i, reason: 'Explicitly restricted to USA' },
  { regex: /\bmust (be )?(located|based|reside) in (the )?(us|usa|united states|uk|canada|eu|europe|australia)\b/i, reason: 'Requires residency in another country/region' },
  { regex: /\bonly (open to|accepting) .*(us|uk|eu|europe|canada|latam|americas)\b/i, reason: 'Restricted to specific foreign region' },
  { regex: /\b(uk|united kingdom|canada|australia|germany|europe|eu) only\b/i, reason: 'Restricted to specific country/region outside Indonesia' },
  { regex: /\bnorth america only\b/i, reason: 'Restricted to North America' },
  { regex: /\blatam only\b/i, reason: 'Restricted to Latin America' },
  { regex: /\bemea only\b/i, reason: 'Restricted to EMEA' },
  { regex: /\beu residency\b/i, reason: 'Requires EU residency' },
  { regex: /\bw2 only\b/i, reason: 'US W2 employment requirement' },
  { regex: /\b(us|uk|eu|canadian) work authorization (required|needed)\b/i, reason: 'Requires foreign work authorization' },
  { regex: /\bmust be authorized to work in (the )?(us|united states|uk|canada|eu)\b/i, reason: 'Requires foreign work authorization' },
  { regex: /\bexclud(e|ing)\s+indonesia\b/i, reason: 'Indonesia explicitly excluded' },
  { regex: /\bno\s+indonesia\b/i, reason: 'Indonesia explicitly excluded' },
  { regex: /\brelocation required\b/i, reason: 'Requires relocation' },
];

const TIMEZONE_PATTERNS = [
  /\b(EST|EDT|PST|PDT|CST|MST|UTC[+-]\d+|GMT[+-]\d+|CET|CEST)\b/i,
  /\boverlap\s+with\s+(US|EU|European|EST|PST)\s+hours?\b/i,
];

export function evaluateLocationEligibility(params: {
  work_arrangement: WorkArrangement;
  location_text: string;
  description: string;
  eligible_countries?: string[];
  excluded_countries?: string[];
  target_country?: string;
}): EligibilityEvaluation {
  const target = (params.target_country || 'Indonesia').toLowerCase();
  const locText = (params.location_text || '').trim();
  const combined = `${locText}\n${params.description || ''}`;
  const reasons: string[] = [];

  const workAuthorizationRequired = /\bwork authorization\b|\bvisa sponsorship not available\b|\bno sponsorship\b/i.test(
    combined
  );

  let timezoneRequirements: string | null = null;
  for (const tzPat of TIMEZONE_PATTERNS) {
    const m = combined.match(tzPat);
    if (m) {
      timezoneRequirements = m[0];
      break;
    }
  }

  // 1. On-site outside target country is immediately INELIGIBLE
  if (params.work_arrangement === 'onsite' && !locText.toLowerCase().includes(target)) {
    return {
      status: 'INELIGIBLE',
      reasons: ['On-site position outside Indonesia'],
      workAuthorizationRequired,
      timezoneRequirements,
    };
  }

  // 2. Check structured excluded_countries
  if (
    (params.excluded_countries || []).some(
      (c) => c.trim().toLowerCase() === target || c.trim().toLowerCase() === 'id'
    )
  ) {
    return {
      status: 'INELIGIBLE',
      reasons: [`${params.target_country || 'Indonesia'} is listed in excluded countries`],
      workAuthorizationRequired,
      timezoneRequirements,
    };
  }

  // 3. Check explicit exclusion text patterns (check location_text + description)
  for (const rule of EXPLICIT_EXCLUSION_PATTERNS) {
    if (rule.regex.test(combined)) {
      return {
        status: 'INELIGIBLE',
        reasons: [rule.reason],
        workAuthorizationRequired,
        timezoneRequirements,
      };
    }
  }

  // 4. Check structured eligible_countries
  const eligibleLower = (params.eligible_countries || []).map((c) => c.trim().toLowerCase());
  if (eligibleLower.includes(target) || eligibleLower.includes('id')) {
    reasons.push(`Explicitly accepts applicants from ${params.target_country || 'Indonesia'}`);
    return { status: 'ELIGIBLE', reasons, workAuthorizationRequired, timezoneRequirements };
  }
  if (eligibleLower.includes('worldwide') || eligibleLower.includes('anywhere') || eligibleLower.includes('global')) {
    reasons.push('Explicitly marked as worldwide hiring');
    return { status: 'ELIGIBLE', reasons, workAuthorizationRequired, timezoneRequirements };
  }

  // 5. Check explicit Indonesia or Worldwide patterns in location_text (or clear statement in description)
  if (INDONESIA_EXPLICIT_PATTERNS.some((p) => p.test(locText))) {
    reasons.push('Location explicitly includes Indonesia / Southeast Asia');
    return { status: 'ELIGIBLE', reasons, workAuthorizationRequired, timezoneRequirements };
  }

  if (EXPLICIT_WORLDWIDE_PATTERNS.some((p) => p.test(locText))) {
    reasons.push('Location explicitly states worldwide / work from anywhere');
    return { status: 'ELIGIBLE', reasons, workAuthorizationRequired, timezoneRequirements };
  }

  // Check description for explicit worldwide hiring (not merely "remote"!)
  if (
    /\b(hire|hiring|open to applicants|available)\s+(worldwide|globally|from anywhere|in indonesia)\b/i.test(
      params.description
    )
  ) {
    reasons.push('Job description explicitly confirms worldwide or Indonesia eligibility');
    return { status: 'ELIGIBLE', reasons, workAuthorizationRequired, timezoneRequirements };
  }

  // 6. Remote without clear country eligibility MUST be UNCLEAR (never assume worldwide)
  if (params.work_arrangement === 'remote' || /\bremote\b/i.test(locText)) {
    reasons.push(
      locText
        ? `Remote listed ("${locText}") without explicit confirmation for Indonesia`
        : 'Remote position with unspecified country eligibility'
    );
    return { status: 'UNCLEAR', reasons, workAuthorizationRequired, timezoneRequirements };
  }

  reasons.push('Country and remote eligibility could not be confirmed from listing');
  return { status: 'UNCLEAR', reasons, workAuthorizationRequired, timezoneRequirements };
}

export function evaluateEmploymentTypeMatch(
  employmentType: EmploymentType,
  allowedTypes: EmploymentType[] = ['freelance', 'contract', 'part_time']
): { isPrimaryRecommended: boolean; score: number; reason: string } {
  if (allowedTypes.includes(employmentType)) {
    return {
      isPrimaryRecommended: true,
      score: 100,
      reason: `Matches preferred employment type (${employmentType})`,
    };
  }
  if (employmentType === 'unknown') {
    return {
      isPrimaryRecommended: true,
      score: 60,
      reason: 'Employment type not explicitly specified; verify in listing',
    };
  }
  if (employmentType === 'full_time') {
    return {
      isPrimaryRecommended: false,
      score: 15,
      reason: 'Full-time permanent role (excluded from primary freelance/contract recommendations)',
    };
  }
  return {
    isPrimaryRecommended: false,
    score: 25,
    reason: `Employment type (${employmentType}) outside primary preferences`,
  };
}

export function computeFreshnessStatus(
  publishedAt?: string | null,
  isClosed?: boolean
): FreshnessStatus {
  if (isClosed) return 'CLOSED';
  if (!publishedAt) return 'ACTIVE';
  const pubMs = new Date(publishedAt).getTime();
  if (Number.isNaN(pubMs)) return 'ACTIVE';

  const ageHours = (Date.now() - pubMs) / (1000 * 60 * 60);
  if (ageHours <= 24) return 'NEW';
  if (ageHours <= 72) return 'RECENTLY_POSTED';
  if (ageHours <= 24 * 14) return 'ACTIVE';
  if (ageHours <= 24 * 30) return 'POSSIBLY_STALE';
  return 'EXPIRED';
}

const APPROX_USD_RATES: Record<string, number> = {
  USD: 1,
  EUR: 1.08,
  GBP: 1.26,
  CAD: 0.72,
  AUD: 0.65,
  SGD: 0.74,
  IDR: 0.000063,
};

export function estimateUsdCompensation(
  min?: number | null,
  max?: number | null,
  currency?: string | null
): { usdMin: number | null; usdMax: number | null } {
  if (!currency) return { usdMin: null, usdMax: null };
  const rate = APPROX_USD_RATES[currency.toUpperCase()];
  if (!rate) return { usdMin: null, usdMax: null };

  return {
    usdMin: typeof min === 'number' && !Number.isNaN(min) ? Math.round(min * rate) : null,
    usdMax: typeof max === 'number' && !Number.isNaN(max) ? Math.round(max * rate) : null,
  };
}
