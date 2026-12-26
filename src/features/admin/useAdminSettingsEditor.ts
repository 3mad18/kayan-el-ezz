'use client';

import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import type { ContactSettings } from '@/data/site-content';
import { parseCountryEntries } from '@/lib/country-display';
import type { ContactSettingsAdminRepository } from './admin-repository';
import type { SettingsForm } from './types';
import { normalizeSettingsForm, validateSettingsForm } from './validation';

function toSettingsForm(settings: ContactSettings): SettingsForm {
  const entries = parseCountryEntries(settings.countryAr, settings.countryCode);
  const first = entries[0] ?? { name: settings.countryAr, code: settings.countryCode };
  const second = entries[1] ?? { name: '', code: '' };

  return {
    primaryCountryName: first.name,
    primaryCountryCode: first.code,
    secondaryCountryName: second.name,
    secondaryCountryCode: second.code,
    phoneDisplay: settings.phoneDisplay,
    phoneNumber: settings.phoneHref.replace(/^tel:/, ''),
    whatsappNumber: settings.whatsappNumber,
    whatsappDefaultMessage: settings.whatsappDefaultMsg,
    socialLinks: { ...settings.socialLinks }
  };
}

export function useAdminSettingsEditor(
  settings: ContactSettings,
  repository: ContactSettingsAdminRepository | null,
  refreshSettings: () => Promise<boolean>
) {
  const [settingsForm, setSettingsForm] = useState<SettingsForm>(() => toSettingsForm(settings));
  const [showSecondCountry, setShowSecondCountry] = useState<boolean>(() => {
    const initial = toSettingsForm(settings);
    return Boolean(initial.secondaryCountryName || initial.secondaryCountryCode);
  });
  const [settingsSaving, setSettingsSaving] = useState(false);
  const [settingsMessage, setSettingsMessage] = useState('');
  const [settingsSaveError, setSettingsSaveError] = useState('');

  useEffect(() => {
    const next = toSettingsForm(settings);
    setSettingsForm(next);
    setShowSecondCountry(Boolean(next.secondaryCountryName || next.secondaryCountryCode));
  }, [settings]);

  function updateSettingsField(field: keyof SettingsForm, value: string) {
    setSettingsForm((current) => ({ ...current, [field]: value }));
    setSettingsMessage('');
    setSettingsSaveError('');
  }

  function addSecondCountry() {
    setShowSecondCountry(true);
    setSettingsMessage('');
    setSettingsSaveError('');
  }

  function removeSecondCountry() {
    setShowSecondCountry(false);
    setSettingsForm((current) => ({
      ...current,
      secondaryCountryName: '',
      secondaryCountryCode: ''
    }));
    setSettingsMessage('');
    setSettingsSaveError('');
  }

  function updateSettingsSocialLink(field: keyof SettingsForm['socialLinks'], value: string) {
    setSettingsForm((current) => ({
      ...current,
      socialLinks: { ...current.socialLinks, [field]: value }
    }));
    setSettingsMessage('');
    setSettingsSaveError('');
  }

  async function saveSettings(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!repository) return;

    const validationError = validateSettingsForm(settingsForm);
    if (validationError) {
      setSettingsSaveError(validationError);
      return;
    }

    setSettingsSaving(true);
    setSettingsMessage('');
    setSettingsSaveError('');
    try {
      await repository.saveContactSettings(normalizeSettingsForm(settingsForm));
      if (!(await refreshSettings())) {
        setSettingsSaveError('تم الحفظ في قاعدة البيانات، لكن تعذر تحديث القيم المعروضة. أعد تحميل الصفحة.');
        return;
      }
      setSettingsMessage('تم تحديث بيانات التواصل في الموقع.');
    } catch (error) {
      console.error('Failed to save contact settings.', error);
      const pgCode =
        error && typeof error === 'object' && 'code' in error
          ? String((error as { code?: unknown }).code)
          : '';
      if (pgCode === '23514') {
        setSettingsSaveError(
          'قاعدة البيانات لا تسمح بطول اسم الدولة أو الرمز الحالي. طبّق التحديث 20261226140000_allow_multiple_countries_in_settings.sql على Supabase، أو اختصر رمز الدولة إلى 10 أحرف (مثل USA-EG).'
        );
      } else {
        setSettingsSaveError('تعذر حفظ الإعدادات. تحقق من صلاحيات المدير وحاول مرة أخرى.');
      }
    } finally {
      setSettingsSaving(false);
    }
  }

  return {
    settingsForm,
    showSecondCountry,
    settingsSaving,
    settingsMessage,
    settingsSaveError,
    updateSettingsField,
    addSecondCountry,
    removeSecondCountry,
    updateSettingsSocialLink,
    saveSettings
  };
}
