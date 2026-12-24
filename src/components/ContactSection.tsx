'use client';

import React, { useEffect, useState } from 'react';
import { SITE_CONTENT, buildWhatsAppUrl } from '@/data/site-content';
import {
  ArrowLeftIcon,
  CheckIcon,
  DomainIcon,
  MapPinIcon,
  PhoneIcon,
  WhatsAppIcon
} from './Icons';
import { Reveal } from './Reveal';
import { useContactSettings } from './ContactSettingsProvider';
import { getSupabaseBrowserClient } from '@/lib/supabase';
import { COUNTRIES } from '@/data/countries';

interface FormValues {
  fullName: string;
  phone: string;
  email: string;
  country: string;
  serviceType: string;
  message: string;
}

type FormErrors = Partial<Record<keyof FormValues, string>>;

interface ContactSectionProps {
  selectedService: string;
  onNotify: (message: string, variant: 'success' | 'error') => void;
}

const EMPTY_FORM: FormValues = {
  fullName: '',
  phone: '',
  email: '',
  country: '',
  serviceType: '',
  message: ''
};

export function ContactSection({ selectedService, onNotify }: ContactSectionProps) {
  const [values, setValues] = useState<FormValues>(EMPTY_FORM);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [countriesReady, setCountriesReady] = useState(false);

  const { settings, siteContent } = useContactSettings();
  const waUrl = buildWhatsAppUrl(undefined, settings);

  useEffect(() => {
    setCountriesReady(true);
  }, []);

  useEffect(() => {
    if (!selectedService) return;
    setSubmitted(false);
    setValues((prev) => ({ ...prev, serviceType: selectedService }));
    setErrors((prev) => ({ ...prev, serviceType: undefined }));
  }, [selectedService]);

  function validateField(name: keyof FormValues, value: string): string | undefined {
    const val = value.trim();
    if (name === 'fullName' && val.length < 2) {
      return 'يرجى إدخال الاسم الكامل (حرفين على الأقل).';
    }
    if (name === 'phone') {
      const cleaned = val.replace(/[\s\-()]/g, '');
      if (!/^\+?\d{7,16}$/.test(cleaned)) {
        return 'يرجى إدخال رقم هاتف صحيح مع رمز الدولة إن أمكن.';
      }
    }
    if (name === 'email' && val !== '' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val)) {
      return 'يرجى إدخال بريد إلكتروني صحيح.';
    }
    if (name === 'serviceType' && val === '') {
      return 'يرجى اختيار نوع الخدمة المطلوبة.';
    }
    if (name === 'message' && val.length < 10) {
      return 'يرجى كتابة تفاصيل مختصرة حول احتياجك (10 أحرف على الأقل).';
    }
if (name === 'country' && val === '') {
      return 'يرجى اختيار/إدخال الدولة.';
    }
    return undefined;
  }

  function handleChange(name: keyof FormValues, value: string) {
    setValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: validateField(name, value) }));
    }
  }

  function handleBlur(name: keyof FormValues) {
    setErrors((prev) => ({ ...prev, [name]: validateField(name, values[name]) }));
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const keys: (keyof FormValues)[] = ['fullName', 'phone', 'email', 'country', 'serviceType', 'message'];
    const nextErrors: FormErrors = {};
    let hasError = false;

    keys.forEach((key) => {
      const msg = validateField(key, values[key]);
      if (msg) {
        nextErrors[key] = msg;
        hasError = true;
      }
    });

    setErrors(nextErrors);

    if (hasError) {
      onNotify('يرجى مراجعة الحقول المطلوبة قبل الإرسال.', 'error');
      const firstKey = keys.find((k) => nextErrors[k]);
      if (firstKey) document.getElementById(firstKey)?.focus();
      return;
    }

    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      onNotify('تعذر استلام الطلب حاليًا. يرجى التواصل معنا عبر واتساب.', 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      const { error } = await supabase.from('contact_requests').insert({
        full_name: values.fullName.trim(),
        phone: values.phone.trim(),
        email: values.email.trim() || null,
        country: values.country.trim(),
        service_type: values.serviceType.trim(),
        message: values.message.trim()
      });

      if (error) {
        console.error('Failed to store a contact request.', error);
        onNotify('تعذر حفظ الطلب الآن. يرجى المحاولة لاحقًا أو التواصل عبر واتساب.', 'error');
        return;
      }

      setSubmitted(true);
      onNotify('تم استلام طلبك بنجاح. يمكنك أيضًا إرساله عبر واتساب للمتابعة.', 'success');
    } catch (error) {
      console.error('Failed to store a contact request.', error);
      onNotify('تعذر حفظ الطلب الآن. يرجى المحاولة لاحقًا أو التواصل عبر واتساب.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleReset() {
    setValues(EMPTY_FORM);
    setErrors({});
    setSubmitted(false);
    setTimeout(() => document.getElementById('fullName')?.focus(), 40);
  }

  const submittedWaUrl = buildWhatsAppUrl(
    [
      `طلب خدمة جديد — ${SITE_CONTENT.brand.nameAr}`,
      `الاسم: ${values.fullName.trim()}`,
      `رقم الهاتف: ${values.phone.trim()}`,
      values.email.trim() ? `البريد الإلكتروني: ${values.email.trim()}` : null,
      `الدولة: ${values.country.trim()}`,
      `الخدمة المطلوبة: ${values.serviceType.trim()}`,
      `الرسالة: ${values.message.trim()}`
    ].filter(Boolean).join('\n'),
    settings
  );

  return (
    <section className="section section--band" id="contact" aria-labelledby="contact-title">
      <div className="container">
        <Reveal className="section-header">
          <h2 className="section-title" id="contact-title">
            لنتحدث حول <span className="text-gold">متطلبات أعمالك</span>
          </h2>
          <p className="section-lead">
            تواصل معنا مباشرة أو املأ النموذج وسنتابع طلبك.
          </p>
        </Reveal>

        <div className="contact-grid">
          <Reveal className="contact-info">
            <div className="contact-card">
              <div className="icon-tile icon-tile--sm">
                <PhoneIcon />
              </div>
              <div>
                <p className="contact-card__label">رقم التواصل الدولي</p>
                <p className="contact-card__value">
                  <a href={settings.phoneHref} className="ltr-inline">
                    {settings.phoneDisplay}
                  </a>
                </p>
                <p className="contact-card__note">اتصال مباشر واستفسارات دولية</p>
              </div>
            </div>

            <div className="contact-card">
              <div className="icon-tile icon-tile--sm">
                <MapPinIcon />
              </div>
              <div>
                <p className="contact-card__label">الدولة</p>
                <p className="contact-card__value">
                  {settings.countryCode} — {settings.countryAr}
                </p>
                <p className="contact-card__note">خدمات عن بُعد للشركات والعملاء</p>
              </div>
            </div>

            <div className="contact-card">
              <div className="icon-tile icon-tile--sm">
                <DomainIcon name="clock" />
              </div>
              <div>
                <p className="contact-card__label">جاهزية الاستجابة</p>
                <p className="contact-card__value">دعم ومتابعة مستمرة</p>
                <p className="contact-card__note">تنسيق يناسب منطقتك الزمنية</p>
              </div>
            </div>

            <div className="contact-quick-actions">
              <a href={settings.phoneHref} className="btn btn--outline">
                <span className="btn__icon">
                  <PhoneIcon />
                </span>
                <span>اتصل الآن</span>
              </a>
              {waUrl && (
                <a
                  href={waUrl}
                  className="btn btn--whatsapp"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span className="btn__icon">
                    <WhatsAppIcon />
                  </span>
                  <span>واتساب مباشر</span>
                </a>
              )}
            </div>
          </Reveal>

          <Reveal className="contact-form-panel" delay={2}>
            <div className="contact-form-panel__head">
              <h3>اطلب خدمتك أو استشارتك</h3>
              <p>املأ البيانات وسنتواصل معك مباشرة.</p>
            </div>

            {!submitted ? (
              <form id="contact-form" onSubmit={handleSubmit} noValidate>
                <div className="form-grid">
                  <div className={`form-group ${errors.fullName ? 'has-error' : ''}`}>
                    <label className="form-label" htmlFor="fullName">
                      الاسم الكامل <span>*</span>
                    </label>
                    <input
                      type="text"
                      id="fullName"
                      name="fullName"
                      className={`form-control ${errors.fullName ? 'is-invalid' : ''}`}
                      placeholder="مثال: أحمد المنصور"
                      autoComplete="name"
                      value={values.fullName}
                      onChange={(e) => handleChange('fullName', e.target.value)}
                      onBlur={() => handleBlur('fullName')}
                      required
                    />
                    <span className="form-error">{errors.fullName}</span>
                  </div>

                  <div className={`form-group ${errors.phone ? 'has-error' : ''}`}>
                    <label className="form-label" htmlFor="phone">
                      رقم الهاتف <span>*</span>
                    </label>
                    <input
                      type="tel"
                      id="phone"
                      name="phone"
                      dir="ltr"
                      className={`form-control ${errors.phone ? 'is-invalid' : ''}`}
                      placeholder="+966 5X XXX XXXX"
                      autoComplete="tel"
                      value={values.phone}
                      onChange={(e) => handleChange('phone', e.target.value)}
                      onBlur={() => handleBlur('phone')}
                      required
                    />
                    <span className="form-error">{errors.phone}</span>
                  </div>

                  <div className={`form-group ${errors.email ? 'has-error' : ''}`}>
                    <label className="form-label" htmlFor="email">
                      البريد الإلكتروني (اختياري)
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      dir="ltr"
                      className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                      placeholder="name@company.com"
                      autoComplete="email"
                      value={values.email}
                      onChange={(e) => handleChange('email', e.target.value)}
                      onBlur={() => handleBlur('email')}
                    />
                    <span className="form-error">{errors.email}</span>
                  </div>

                  <div className={`form-group ${errors.country ? 'has-error' : ''}`}>
                    <label className="form-label" htmlFor="country">
                      الدولة
                    </label>
                    <select
                      id="country"
                      name="country"
                      className={`form-control ${errors.country ? 'is-invalid' : ''}`}
                      autoComplete="country-name"
                      value={values.country}
                      onChange={(e) => handleChange('country', e.target.value)}
                      onBlur={() => handleBlur('country')}
                      required
                    >
                      <option value="">اختر الدولة...</option>
                      {countriesReady && COUNTRIES.map((country) => (
                        <option key={country.code} value={country.name}>
                          {country.name}
                        </option>
                      ))}
                    </select>
                    <span className="form-error">{errors.country}</span>
                  </div>

                  <div className={`form-group form-group--service-type ${errors.serviceType ? 'has-error' : ''}`}>
                    <label className="form-label" htmlFor="serviceType">
                      نوع الخدمة <span>*</span>
                    </label>
                    <select
                      id="serviceType"
                      name="serviceType"
                      className={`form-control ${errors.serviceType ? 'is-invalid' : ''}`}
                      value={values.serviceType}
                      onChange={(e) => handleChange('serviceType', e.target.value)}
                      onBlur={() => handleBlur('serviceType')}
                      required
                    >
                      <option value="">اختر الخدمة المطلوبة...</option>
                      {siteContent.services.filter((service) => service.visible).map((service) => (
                        <option key={service.id} value={service.title}>
                          {service.title}
                        </option>
                      ))}
                      <option value="أكثر من خدمة / استشارة عامة">
                        أكثر من خدمة / استشارة عامة
                      </option>
                    </select>
                    <span className="form-error">{errors.serviceType}</span>
                  </div>

                  <div className={`form-group form-group--full ${errors.message ? 'has-error' : ''}`}>
                    <label className="form-label" htmlFor="message">
                      تفاصيل الطلب أو الرسالة <span>*</span>
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      className={`form-control ${errors.message ? 'is-invalid' : ''}`}
                      placeholder="اشرح لنا بإيجاز احتياج شركتك أو طبيعة المشروع أو الكوادر المطلوبة..."
                      value={values.message}
                      onChange={(e) => handleChange('message', e.target.value)}
                      onBlur={() => handleBlur('message')}
                      required
                    />
                    <span className="form-error">{errors.message}</span>
                  </div>

                  <div className="form-group form-group--full">
                    <button
                      type="submit"
                      className="btn btn--primary btn--lg btn--full"
                      disabled={isSubmitting}
                      aria-busy={isSubmitting}
                    >
                      <span>{isSubmitting ? 'جارٍ إرسال الطلب...' : 'إرسال الطلب'}</span>
                      <span className="btn__icon btn__arrow">
                        <ArrowLeftIcon />
                      </span>
                    </button>
                  </div>
                </div>
              </form>
            ) : (
              <div className="form-success is-visible" role="status" aria-live="polite">
                <div className="form-success__icon">
                  <CheckIcon />
                </div>
                <h3>تم استلام وتجهيز طلبك بنجاح</h3>
                <p>
                  شكراً لتواصلك مع {SITE_CONTENT.brand.nameAr}. تم إعداد تفاصيل طلبك بنجاح، ويمكنك
                  إرساله مباشرة الآن عبر واتساب لتسريع المتابعة والرد الفوري.
                </p>
                <div className="form-success__actions">
                  {submittedWaUrl && (
                    <a
                      href={submittedWaUrl}
                      className="btn btn--whatsapp"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <span className="btn__icon">
                        <WhatsAppIcon />
                      </span>
                      <span>إرسال الطلب عبر واتساب</span>
                    </a>
                  )}
                  <button type="button" className="btn btn--outline" onClick={handleReset}>
                    <span>تعديل أو إرسال طلب جديد</span>
                  </button>
                </div>
              </div>
            )}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
