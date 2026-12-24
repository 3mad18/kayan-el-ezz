'use client';

import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { COUNTRIES, DEFAULT_PHONE_COUNTRY_CODE } from '@/data/countries';
import { SITE_CONTENT, type ContactSettings } from '@/data/site-content';
import { buildWhatsAppUrl } from '@/lib/whatsapp';
import {
  ContactRequestRepositoryUnavailableError,
  type ContactRequestRepository
} from './contact-request-repository';
import {
  normalizePhoneNumber,
  validateContactField,
  type ContactFormErrors,
  type ContactFormValues
} from './validation';

const EMPTY_FORM: ContactFormValues = {
  fullName: '',
  phone: '',
  phoneCountryCode: DEFAULT_PHONE_COUNTRY_CODE,
  email: '',
  country: '',
  serviceType: '',
  message: ''
};

interface UseContactRequestFormOptions {
  selectedService: string;
  settings: ContactSettings;
  repository: ContactRequestRepository;
  onNotify: (message: string, variant: 'success' | 'error') => void;
}

export function useContactRequestForm({ selectedService, settings, repository, onNotify }: UseContactRequestFormOptions) {
  const [values, setValues] = useState<ContactFormValues>(EMPTY_FORM);
  const [errors, setErrors] = useState<ContactFormErrors>({});
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!selectedService) return;
    setSubmitted(false);
    setValues((previous) => ({ ...previous, serviceType: selectedService }));
    setErrors((previous) => ({ ...previous, serviceType: undefined }));
  }, [selectedService]);

  function handleChange(name: keyof ContactFormValues, value: string) {
    setValues((previous) => ({ ...previous, [name]: value }));
    if (errors[name] || (name === 'phoneCountryCode' && errors.phone)) {
      const phoneCountryCode = name === 'phoneCountryCode' ? value : values.phoneCountryCode;
      setErrors((previous) => ({
        ...previous,
        [name]: validateContactField(name, value, phoneCountryCode),
        ...(name === 'phoneCountryCode' && values.phone
          ? { phone: validateContactField('phone', values.phone, value) }
          : {})
      }));
    }
  }

  function handleBlur(name: keyof ContactFormValues) {
    setErrors((previous) => ({
      ...previous,
      [name]: validateContactField(name, values[name], values.phoneCountryCode)
    }));
  }

  function handleCountryChange(value: string) {
    const selectedCountry = COUNTRIES.find((country) => country.name === value);
    const phoneCountryCode = selectedCountry?.code ?? values.phoneCountryCode;
    setValues((previous) => ({ ...previous, country: value, phoneCountryCode }));
    setErrors((previous) => ({
      ...previous,
      country: validateContactField('country', value, phoneCountryCode),
      ...(values.phone ? { phone: validateContactField('phone', values.phone, phoneCountryCode) } : {})
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const keys: (keyof ContactFormValues)[] = [
      'fullName',
      'phoneCountryCode',
      'phone',
      'email',
      'country',
      'serviceType',
      'message'
    ];
    const nextErrors: ContactFormErrors = {};
    for (const key of keys) {
      const message = validateContactField(key, values[key], values.phoneCountryCode);
      if (message) nextErrors[key] = message;
    }
    setErrors(nextErrors);

    const firstInvalidField = keys.find((key) => nextErrors[key]);
    if (firstInvalidField) {
      onNotify('يرجى مراجعة الحقول المطلوبة قبل الإرسال.', 'error');
      document.getElementById(firstInvalidField)?.focus();
      return;
    }

    setIsSubmitting(true);
    try {
      await repository.create({
        ...values,
        phone: normalizePhoneNumber(values.phone, values.phoneCountryCode) ?? values.phone.trim()
      });
      setSubmitted(true);
      onNotify('تم استلام طلبك بنجاح. يمكنك أيضًا إرساله عبر واتساب للمتابعة.', 'success');
    } catch (error) {
      if (error instanceof ContactRequestRepositoryUnavailableError) {
        onNotify('تعذر استلام الطلب حاليًا. يرجى التواصل معنا عبر واتساب.', 'error');
      } else {
        console.error('Failed to store a contact request.', error);
        onNotify('تعذر حفظ الطلب الآن. يرجى المحاولة لاحقًا أو التواصل عبر واتساب.', 'error');
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleReset() {
    setValues(EMPTY_FORM);
    setErrors({});
    setSubmitted(false);
    window.setTimeout(() => document.getElementById('fullName')?.focus(), 40);
  }

  const submittedWaUrl = buildWhatsAppUrl(
    [
      `طلب خدمة جديد — ${SITE_CONTENT.brand.nameAr}`,
      `الاسم: ${values.fullName.trim()}`,
      `رقم الهاتف: ${normalizePhoneNumber(values.phone, values.phoneCountryCode) ?? values.phone.trim()}`,
      values.email.trim() ? `البريد الإلكتروني: ${values.email.trim()}` : null,
      `الدولة: ${values.country.trim()}`,
      `الخدمة المطلوبة: ${values.serviceType.trim()}`,
      `الرسالة: ${values.message.trim()}`
    ].filter(Boolean).join('\n'),
    settings
  );

  return {
    values,
    errors,
    submitted,
    isSubmitting,
    handleChange,
    handleBlur,
    handleCountryChange,
    handleSubmit,
    handleReset,
    submittedWaUrl
  };
}
