import { parseCountryEntries, type CountryEntry } from '@/lib/country-display';

interface CountryListProps {
  countryName?: string;
  countryCode?: string;
  entries?: CountryEntry[];
  variant?: 'card' | 'footer' | 'preview';
}

export function CountryList({
  countryName = '',
  countryCode = '',
  entries,
  variant = 'card'
}: CountryListProps) {
  const resolvedEntries = entries ?? parseCountryEntries(countryName, countryCode);

  if (resolvedEntries.length === 0) return null;

  return (
    <span className={`country-list country-list--${variant}`}>
      {resolvedEntries.map((entry, index) => (
        <span key={`${entry.code}-${entry.name}-${index}`} className="country-entry">
          {entry.name && <span className="country-entry__name">{entry.name}</span>}
          {entry.name && entry.code && (
            <span className="country-entry__sep" aria-hidden="true">—</span>
          )}
          {entry.code && (
            <span className="country-entry__code" dir="ltr">
              {entry.code}
            </span>
          )}
        </span>
      ))}
    </span>
  );
}
