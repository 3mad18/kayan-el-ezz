import { parsePhoneNumberFromString, type CountryCode } from 'libphonenumber-js/max';
import { DEFAULT_PHONE_COUNTRY_CODE } from '@/data/countries';

export interface ContactFormValues {
  fullName: string;
  phone: string;
  phoneCountryCode: string;
  email: string;
  country: string;
  serviceType: string;
  message: string;
}

export type ContactFormErrors = Partial<Record<keyof ContactFormValues, string>>;

export function normalizePhoneNumber(value: string, phoneCountryCode = DEFAULT_PHONE_COUNTRY_CODE): string | undefined {
  const normalized = value.trim().replace(/[^\d+]/g, '');
  if (!normalized) return undefined;

  try {
    const phoneNumber = parsePhoneNumberFromString(normalized, phoneCountryCode as CountryCode);
    return phoneNumber?.isValid() ? phoneNumber.number : undefined;
  } catch {
    return undefined;
  }
}

export function validateContactField(
  name: keyof ContactFormValues,
  value: string,
  phoneCountryCode = DEFAULT_PHONE_COUNTRY_CODE
): string | undefined {
  const normalized = value.trim();
  if (name === 'fullName' && normalized.length < 2) {
    return 'يرجى إدخال الاسم الكامل (حرفين على الأقل).';
  }
  if (name === 'phoneCountryCode' && normalized === '') {
    return 'يرجى اختيار كود الدولة.';
  }
  if (name === 'phone') {
    if (!normalizePhoneNumber(normalized, phoneCountryCode)) {
      return 'يرجى إدخال رقم هاتف صحيح حسب الدولة المختارة.';
    }
  }
  if (name === 'email' && normalized !== '' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(normalized)) {
    return 'يرجى إدخال بريد إلكتروني صحيح.';
  }
  if (name === 'country' && normalized === '') return 'يرجى اختيار الدولة.';
  if (name === 'serviceType' && normalized === '') return 'يرجى اختيار نوع الخدمة المطلوبة.';
  if (name === 'message' && normalized.length < 10) {
    return 'يرجى كتابة تفاصيل مختصرة حول احتياجك (10 أحرف على الأقل).';
  }
  return undefined;
}
