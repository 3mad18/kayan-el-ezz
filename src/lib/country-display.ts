export interface CountryEntry {
  name: string;
  code: string;
}

const NAME_EXPLICIT_SEPARATOR = /\s*\|\s*/;
const NAME_FALLBACK_SEPARATOR = /\s*(?:[–—/،,&]|-(?=\s)|\s-)\s*|\s*-\s*/;
const CODE_EXPLICIT_SEPARATOR = /\s*\|\s*/;
const CODE_FALLBACK_SEPARATOR = /[\s\-–—/,&]+/;

function splitNames(raw: string): string[] {
  const trimmed = raw.trim();
  if (!trimmed) return [];
  const separator = trimmed.includes('|') ? NAME_EXPLICIT_SEPARATOR : NAME_FALLBACK_SEPARATOR;
  return trimmed
    .split(separator)
    .map((part) => part.trim())
    .filter(Boolean);
}

function splitCodes(raw: string): string[] {
  const trimmed = raw.trim();
  if (!trimmed) return [];
  const separator = trimmed.includes('|') ? CODE_EXPLICIT_SEPARATOR : CODE_FALLBACK_SEPARATOR;
  return trimmed
    .split(separator)
    .map((part) => part.trim().toUpperCase())
    .filter(Boolean);
}

/**
 * Pairs country names with their corresponding country codes so each country
 * displays alongside its own code in RTL and LTR contexts.
 */
export function parseCountryEntries(countryName: string, countryCode: string): CountryEntry[] {
  const names = splitNames(countryName);
  const codes = splitCodes(countryCode);

  if (names.length === 0 && codes.length === 0) return [];
  if (names.length > 0 && names.length === codes.length) {
    return names.map((name, index) => ({
      name,
      code: codes[index] ?? ''
    }));
  }
  if (names.length === 1 && codes.length === 0) {
    return [{ name: names[0], code: '' }];
  }

  return [
    {
      name: countryName.trim(),
      code: codes.join('-') || countryCode.trim().toUpperCase()
    }
  ];
}

/**
 * Serializes one or two country entries into the existing single-row
 * `country_name` and `country_code` database columns.
 */
export function serializeCountryEntries(entries: CountryEntry[]): {
  countryName: string;
  countryCode: string;
} {
  const valid = entries
    .map((entry) => ({
      name: entry.name.trim(),
      code: entry.code.trim().toUpperCase()
    }))
    .filter((entry) => entry.name.length > 0 || entry.code.length > 0);

  return {
    countryName: valid.map((entry) => entry.name).join(' - '),
    countryCode: valid.map((entry) => entry.code).join('-')
  };
}
