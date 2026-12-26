'use client';

import { useEffect, useState } from 'react';
import { SITE_CONTENT } from '@/data/site-content';
import { buildWhatsAppUrl } from '@/lib/whatsapp';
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
import { CountryList } from './CountryList';
import { getSupabaseBrowserClient } from '@/lib/supabase';
import { COUNTRIES, PHONE_COUNTRIES } from '@/data/countries';
import {
  createContactRequestRepository,
  type ContactRequestRepository
} from '@/features/contact/contact-request-repository';
import { useContactRequestForm } from '@/features/contact/useContactRequestForm';

interface ContactSectionProps {
  selectedService: string;
  onNotify: (message: string, variant: 'success' | 'error') => void;
  repository?: ContactRequestRepository;
}

const defaultRepository = createContactRequestRepository(getSupabaseBrowserClient);

export function ContactSection({ selectedService, onNotify, repository = defaultRepository }: ContactSectionProps) {
  const [countriesReady, setCountriesReady] = useState(false);

  const { settings, siteContent } = useContactSettings();
  const waUrl = buildWhatsAppUrl(undefined, settings);
  const form = useContactRequestForm({ selectedService, settings, repository, onNotify });
  const {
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
  } = form;

  useEffect(() => {
    setCountriesReady(true);
  }, []);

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
                <div className="contact-card__value">
                  <CountryList
                    countryName={settings.countryAr}
                    countryCode={settings.countryCode}
                    variant="card"
                  />
                </div>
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

                  <div className={`form-group form-group--phone ${errors.phone || errors.phoneCountryCode ? 'has-error' : ''}`}>
                    <label className="form-label" htmlFor="phone">
                      رقم الهاتف <span>*</span>
                    </label>
                    <div className="phone-field" dir="ltr">
                      <select
                        id="phoneCountryCode"
                        name="phoneCountryCode"
                        className={`form-control phone-field__country ${errors.phoneCountryCode ? 'is-invalid' : ''}`}
                        aria-label="كود الدولة"
                        value={values.phoneCountryCode}
                        onChange={(e) => handleChange('phoneCountryCode', e.target.value)}
                        onBlur={() => handleBlur('phoneCountryCode')}
                        required
                      >
                        <option value="">كود الدولة</option>
                        {countriesReady && PHONE_COUNTRIES.map((country) => (
                          <option key={country.code} value={country.code}>
                            {country.code} {country.callingCode}
                          </option>
                        ))}
                      </select>
                      <input
                        type="tel"
                        id="phone"
                        name="phone"
                        inputMode="tel"
                        className={`form-control ${errors.phone ? 'is-invalid' : ''}`}
                        placeholder="10 1234 5678"
                        autoComplete="tel-national"
                        value={values.phone}
                        onChange={(e) => handleChange('phone', e.target.value)}
                        onBlur={() => handleBlur('phone')}
                        required
                      />
                    </div>
                    <span className="form-error">{errors.phoneCountryCode || errors.phone}</span>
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
                      الدولة <span>*</span>
                    </label>
                    <select
                      id="country"
                      name="country"
                      className={`form-control ${errors.country ? 'is-invalid' : ''}`}
                      autoComplete="country-name"
                      value={values.country}
                      onChange={(e) => handleCountryChange(e.target.value)}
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
