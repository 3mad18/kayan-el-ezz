'use client';

import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import type { ContactSettings } from '@/data/site-content';
import type { ContactSettingsAdminRepository } from './admin-repository';
import type { SettingsForm } from './types';
import { normalizeSettingsForm, validateSettingsForm } from './validation';

function toSettingsForm(settings: ContactSettings): SettingsForm {
  return {
    countryName: settings.countryAr,
    countryCode: settings.countryCode,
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
  const [settingsSaving, setSettingsSaving] = useState(false);
  const [settingsMessage, setSettingsMessage] = useState('');
  const [settingsSaveError, setSettingsSaveError] = useState('');

  useEffect(() => {
    setSettingsForm(toSettingsForm(settings));
  }, [settings]);

  function updateSettingsField(field: keyof SettingsForm, value: string) {
    setSettingsForm((current) => ({ ...current, [field]: value }));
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
      setSettingsSaveError('تعذر حفظ الإعدادات. تحقق من صلاحيات المدير وحاول مرة أخرى.');
    } finally {
      setSettingsSaving(false);
    }
  }

  return {
    settingsForm,
    settingsSaving,
    settingsMessage,
    settingsSaveError,
    updateSettingsField,
    updateSettingsSocialLink,
    saveSettings
  };
}
