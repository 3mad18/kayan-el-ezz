import type { HeroContent } from '@/data/site-content';
import { serializeCountryEntries } from '@/lib/country-display';
import type { ContentForm, SettingsForm, ContactSettingsUpdate } from './types';

export function normalizeSettingsForm(form: SettingsForm): ContactSettingsUpdate {
  const { countryName, countryCode } = serializeCountryEntries([
    { name: form.primaryCountryName, code: form.primaryCountryCode },
    { name: form.secondaryCountryName, code: form.secondaryCountryCode }
  ]);
  return {
    countryName,
    countryCode,
    phoneDisplay: form.phoneDisplay.trim(),
    phoneNumber: form.phoneNumber.trim().replace(/[\s\-()]/g, ''),
    whatsappNumber: form.whatsappNumber.trim().replace(/[\s\-()]/g, '').replace(/^\+/, ''),
    whatsappDefaultMessage: form.whatsappDefaultMessage.trim(),
    socialLinks: { ...form.socialLinks }
  };
}

export function validateSettingsForm(form: SettingsForm): string | null {
  const primaryName = form.primaryCountryName.trim();
  const primaryCode = form.primaryCountryCode.trim().toUpperCase();
  const secondaryName = form.secondaryCountryName.trim();
  const secondaryCode = form.secondaryCountryCode.trim().toUpperCase();
  const hasSecondary = secondaryName.length > 0 || secondaryCode.length > 0;

  if (primaryName.length < 2 || primaryName.length > 72) {
    return 'أدخل اسم الدولة الأولى (بين حرفين و72 حرفًا).';
  }
  if (!/^[A-Za-z0-9]{2,10}$/.test(primaryCode)) {
    return 'أدخل رمز الدولة الأولى بحروف أو أرقام إنجليزية فقط (مثل USA أو EG أو KSA).';
  }
  if (hasSecondary) {
    if (secondaryName.length < 2 || secondaryName.length > 72) {
      return 'أدخل اسم الدولة الثانية بالكامل (بين حرفين و72 حرفًا) أو احذف الدولة الثانية.';
    }
    if (!/^[A-Za-z0-9]{2,10}$/.test(secondaryCode)) {
      return 'أدخل رمز الدولة الثانية بحروف أو أرقام إنجليزية فقط (مثل EG أو KSA أو UAE).';
    }
  }

  const normalized = normalizeSettingsForm(form);
  if (normalized.countryName.length > 150 || normalized.countryCode.length > 24) {
    return 'طول أسماء الدول أو رموزها يتجاوز الحد المسموح به.';
  }
  if (!/^\+?\d{7,16}$/.test(normalized.phoneNumber) || normalized.phoneDisplay.length < 7) {
    return 'أدخل رقم هاتف دوليًا صحيحًا، ورقمًا ظاهرًا للزوار.';
  }
  if (normalized.whatsappNumber && !/^\d{7,16}$/.test(normalized.whatsappNumber)) {
    return 'رقم واتساب يجب أن يحتوي على 7 إلى 16 رقمًا مع رمز الدولة.';
  }
  if (normalized.whatsappDefaultMessage.length < 5 || normalized.whatsappDefaultMessage.length > 500) {
    return 'رسالة واتساب يجب أن تكون بين 5 و500 حرف.';
  }
  for (const [platform, link] of Object.entries(normalized.socialLinks)) {
    if (!link.trim()) continue;
    try {
      if (new URL(link.trim()).protocol !== 'https:') throw new Error('Invalid social URL');
    } catch {
      const platformName = platform === 'linkedin' ? 'لينكدإن' : platform === 'instagram' ? 'إنستغرام' : 'فيسبوك';
      return `أدخل رابط ${platformName} كاملًا ويبدأ بـ https://`;
    }
  }
  return null;
}

export function normalizeHeroContent(hero: HeroContent): HeroContent {
  return {
    eyebrow: hero.eyebrow.trim(),
    titleLine1: hero.titleLine1.trim(),
    titleLine2: hero.titleLine2.trim(),
    description: hero.description.trim(),
    servicesButtonLabel: hero.servicesButtonLabel.trim(),
    consultButtonLabel: hero.consultButtonLabel.trim()
  };
}

export function validateContentForm(form: ContentForm): string | null {
  const hero = normalizeHeroContent(form.hero);
  if (!form.services.some((service) => service.visible)) {
    return 'أظهر خدمة واحدة على الأقل قبل الحفظ.';
  }
  if (
    !hero.eyebrow || !hero.titleLine1 || !hero.titleLine2 ||
    hero.description.length < 20 || !hero.servicesButtonLabel || !hero.consultButtonLabel
  ) {
    return 'أكمل نصوص الواجهة الرئيسية، ويجب ألا يقل الوصف عن 20 حرفًا.';
  }
  if (form.services.some((service) =>
    !service.title.trim() || !service.shortDesc.trim() ||
    !service.fullOverview.trim() || !service.impact.trim()
  )) {
    return 'أكمل اسم ووصف كل خدمة ونص الأثر قبل الحفظ.';
  }
  return null;
}
