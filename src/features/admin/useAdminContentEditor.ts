'use client';

import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import type { EditableSiteContent } from '@/data/contact-settings-repository';
import type { HeroContent } from '@/data/site-content';
import type { SiteContentAdminRepository } from './admin-repository';
import type { ContentForm, EditableServiceField, NewServiceForm } from './types';
import { normalizeHeroContent, validateContentForm } from './validation';

const EMPTY_NEW_SERVICE: NewServiceForm = {
  title: '',
  shortDesc: '',
  fullOverview: '',
  impact: ''
};

function toContentForm(siteContent: EditableSiteContent): ContentForm {
  return {
    hero: { ...siteContent.hero },
    services: siteContent.services.map((service) => ({ ...service }))
  };
}

export function useAdminContentEditor(
  siteContent: EditableSiteContent,
  repository: SiteContentAdminRepository | null,
  refreshSettings: () => Promise<boolean>
) {
  const [contentForm, setContentForm] = useState<ContentForm>(() => toContentForm(siteContent));
  const [contentSaving, setContentSaving] = useState(false);
  const [contentMessage, setContentMessage] = useState('');
  const [contentSaveError, setContentSaveError] = useState('');
  const [newServiceForm, setNewServiceForm] = useState<NewServiceForm>(EMPTY_NEW_SERVICE);
  const [selectedServiceId, setSelectedServiceId] = useState(() => siteContent.services[0]?.id ?? '');
  const [serviceDetailsOpen, setServiceDetailsOpen] = useState(false);
  const [newServiceFormOpen, setNewServiceFormOpen] = useState(false);

  useEffect(() => {
    setContentForm(toContentForm(siteContent));
    setSelectedServiceId((current) =>
      siteContent.services.some((service) => service.id === current)
        ? current
        : siteContent.services[0]?.id ?? ''
    );
  }, [siteContent]);

  const selectedService = contentForm.services.find((service) => service.id === selectedServiceId)
    ?? contentForm.services[0]
    ?? null;

  function clearContentMessages() {
    setContentMessage('');
    setContentSaveError('');
  }

  function updateHeroField(field: keyof HeroContent, value: string) {
    setContentForm((current) => ({ ...current, hero: { ...current.hero, [field]: value } }));
    clearContentMessages();
  }

  function updateServiceField(id: string, field: EditableServiceField, value: string) {
    setContentForm((current) => ({
      ...current,
      services: current.services.map((service) => service.id === id ? { ...service, [field]: value } : service)
    }));
    clearContentMessages();
  }

  function updateServiceVisibility(id: string, visible: boolean) {
    setContentForm((current) => ({
      ...current,
      services: current.services.map((service) => service.id === id ? { ...service, visible } : service)
    }));
    clearContentMessages();
  }

  function updateNewServiceField(field: keyof NewServiceForm, value: string) {
    setNewServiceForm((current) => ({ ...current, [field]: value }));
    setContentSaveError('');
  }

  function addService() {
    const service = {
      title: newServiceForm.title.trim(),
      shortDesc: newServiceForm.shortDesc.trim(),
      fullOverview: newServiceForm.fullOverview.trim(),
      impact: newServiceForm.impact.trim()
    };
    if (!service.title || !service.shortDesc || !service.fullOverview || !service.impact) {
      setContentSaveError('أكمل بيانات الخدمة الجديدة قبل إضافتها.');
      return;
    }

    let id = `custom-${Date.now().toString(36)}`;
    while (contentForm.services.some((item) => item.id === id)) id = `${id}-new`;
    const nextNumber = Math.max(
      0,
      ...contentForm.services.map((item) => Number.parseInt(item.number, 10) || 0)
    ) + 1;
    setContentForm((current) => ({
      ...current,
      services: [...current.services, {
        id,
        number: String(nextNumber).padStart(2, '0'),
        icon: 'layers' as const,
        title: service.title,
        shortDesc: service.shortDesc,
        subServices: [],
        fullOverview: service.fullOverview,
        impact: service.impact,
        visible: true
      }]
    }));
    setSelectedServiceId(id);
    setServiceDetailsOpen(true);
    setNewServiceFormOpen(false);
    setNewServiceForm(EMPTY_NEW_SERVICE);
    clearContentMessages();
  }

  function removeService(id: string) {
    const service = contentForm.services.find((item) => item.id === id);
    if (!service) return;
    if (contentForm.services.length === 1) {
      setContentSaveError('أضف خدمة أخرى قبل إزالة الخدمة الوحيدة.');
      return;
    }
    if (!window.confirm(`هل تريد إزالة خدمة «${service.title}»؟`)) return;
    const nextSelectedService = contentForm.services.find((item) => item.id !== id);
    setContentForm((current) => ({
      ...current,
      services: current.services.filter((item) => item.id !== id)
    }));
    if (selectedServiceId === id) {
      setSelectedServiceId(nextSelectedService?.id ?? '');
      setServiceDetailsOpen(false);
    }
    clearContentMessages();
  }

  async function saveContent(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!repository) return;

    const validationError = validateContentForm(contentForm);
    if (validationError) {
      setContentSaveError(validationError);
      return;
    }

    setContentSaving(true);
    setContentMessage('');
    setContentSaveError('');
    try {
      await repository.saveSiteContent({
        hero: normalizeHeroContent(contentForm.hero),
        services: contentForm.services
      });
      if (!(await refreshSettings())) {
        setContentSaveError('تم الحفظ، لكن تعذر تحديث القيم المعروضة. أعد تحميل الصفحة.');
        return;
      }
      setContentMessage('تم حفظ محتوى الموقع وإظهاره للزوار.');
    } catch (error) {
      console.error('Failed to save editable site content.', error);
      setContentSaveError('تعذر حفظ المحتوى. تأكد من تطبيق تحديث قاعدة البيانات ثم حاول مرة أخرى.');
    } finally {
      setContentSaving(false);
    }
  }

  return {
    contentForm,
    contentSaving,
    contentMessage,
    contentSaveError,
    newServiceForm,
    selectedServiceId,
    serviceDetailsOpen,
    newServiceFormOpen,
    selectedService,
    setSelectedServiceId,
    setServiceDetailsOpen,
    setNewServiceFormOpen,
    updateHeroField,
    updateServiceField,
    updateServiceVisibility,
    updateNewServiceField,
    addService,
    removeService,
    saveContent
  };
}
