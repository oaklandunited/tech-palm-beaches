/**
 * Business profile: NAP, awards, permissioned reviews/clients.
 * Source: committed data/business-profile.json (published from the marketing dashboard).
 * Imported at build time so values land in served HTML and JSON-LD (no client fetch).
 */
import raw from '../../data/business-profile.json';

export type StreetAddress = {
  street: string;
  city: string;
  region: string;
  postalCode: string;
  country: string;
};

export type AwardItem = {
  id: string;
  title: string;
  issuer?: string;
  url?: string;
  date?: string;
};

export type ReviewItem = {
  id: string;
  quote: string;
  author: string;
  source: string;
  permissionGranted: boolean;
};

export type ClientItem = {
  id: string;
  name: string;
  url?: string;
  permissionGranted: boolean;
};

export type BusinessProfile = {
  schemaVersion: 1;
  brandId: string;
  legalName: string;
  streetAddress: StreetAddress;
  serviceArea: string;
  phone: string;
  email: string;
  googleBusinessProfileUrl: string;
  awards: AwardItem[];
  reviews: ReviewItem[];
  clients: ClientItem[];
  version: number;
  updatedAt: string;
  publishedAt: string | null;
  lastPublish: {
    repo: string;
    branch: string;
    prUrl: string;
    prNumber: number;
  } | null;
};

export const businessProfile = raw as BusinessProfile;

/** Reviews allowed on the public site. Blank quotes stay unpublished. */
export const publishedReviews = businessProfile.reviews.filter(
  (r) => r.permissionGranted === true && Boolean(r.quote?.trim()),
);

/** Named clients allowed on the public site. Blank names stay unpublished. */
export const publishedClients = businessProfile.clients.filter(
  (c) => c.permissionGranted === true && Boolean(c.name?.trim()),
);

export const publishedAwards = businessProfile.awards.filter((a) => Boolean(a.title?.trim()));

export function hasStreetAddress(addr: StreetAddress = businessProfile.streetAddress): boolean {
  return Boolean(addr.street?.trim() || addr.city?.trim());
}

/** One-line postal address, or null when nothing useful to show. */
export function formatAddressLine(addr: StreetAddress = businessProfile.streetAddress): string | null {
  const street = addr.street?.trim() ?? '';
  const city = addr.city?.trim() ?? '';
  const region = addr.region?.trim() ?? '';
  const postal = addr.postalCode?.trim() ?? '';
  const cityRegion = [city, region].filter(Boolean).join(', ');
  const tail = [cityRegion, postal].filter(Boolean).join(' ');
  const line = [street, tail].filter(Boolean).join(', ');
  return line || null;
}

/** tel: href from a display phone, or empty string when unusable. Extensions are dropped, not dialed. */
export function phoneTelHref(phone: string = businessProfile.phone): string {
  const trimmed = phone?.trim() ?? '';
  if (!trimmed) return '';
  const withoutExt = trimmed.replace(/\s*(?:ext(?:ension)?\.?|x)\s*\d+\s*$/i, '').trim();
  const digits = withoutExt.replace(/[^\d+]/g, '');
  if (digits.startsWith('+') && digits.length >= 11) return digits;
  const national = digits.replace(/\D/g, '');
  if (national.length === 10) return `+1${national}`;
  if (national.length === 11 && national.startsWith('1')) return `+${national}`;
  return national ? `+${national}` : '';
}

export function hasPhone(phone: string = businessProfile.phone): boolean {
  return Boolean(phone?.trim() && phoneTelHref(phone));
}

export function hasEmail(email: string = businessProfile.email): boolean {
  return Boolean(email?.trim());
}

export function hasGbpUrl(url: string = businessProfile.googleBusinessProfileUrl): boolean {
  return /^https?:\/\//i.test(url?.trim() ?? '');
}

export function hasServiceArea(text: string = businessProfile.serviceArea): boolean {
  return Boolean(text?.trim());
}

/** schema.org PostalAddress, or undefined when address fields are empty. */
export function postalAddressSchema(addr: StreetAddress = businessProfile.streetAddress): Record<string, string> | undefined {
  if (!hasStreetAddress(addr)) return undefined;
  const out: Record<string, string> = { '@type': 'PostalAddress' };
  if (addr.street?.trim()) out.streetAddress = addr.street.trim();
  if (addr.city?.trim()) out.addressLocality = addr.city.trim();
  if (addr.region?.trim()) out.addressRegion = addr.region.trim();
  if (addr.postalCode?.trim()) out.postalCode = addr.postalCode.trim();
  if (addr.country?.trim()) out.addressCountry = addr.country.trim();
  return out;
}
