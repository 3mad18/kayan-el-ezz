'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { SITE_CONTENT } from '@/data/site-content';
import { getSupabaseBrowserClient, getSupabaseConfigurationError } from '@/lib/supabase';
import { useContactSettings } from './ContactSettingsProvider';
import { CountryList } from './CountryList';
import { createAdminRepository } from '@/features/admin/admin-repository';
import { useAdminAuth } from '@/features/admin/useAdminAuth';
import { useContactRequests } from '@/features/admin/useContactRequests';
import { useAdminSettingsEditor } from '@/features/admin/useAdminSettingsEditor';
import { useAdminContentEditor } from '@/features/admin/useAdminContentEditor';
import { downloadRequestsExcel, REQUEST_FILTER_LABELS, REQUEST_STATUS_LABELS } from '@/features/admin/request-export';
import type {
  ContactRequest,
  DashboardTab,
  RequestFilter,
  RequestStatus
} from '@/features/admin/types';

const TAB_ORDER: DashboardTab[] = ['requests', 'settings', 'content'];

export function AdminDashboard() {
  const supabase = getSupabaseBrowserClient();
  const repository = useMemo(() => supabase ? createAdminRepository(supabase) : null, [supabase]);
  const {
    settings,
    siteContent,
    siteContentReady,
    siteContentError,
    status: settingsStatus,
    error: settingsError,
    refreshSettings
  } = useContactSettings();
  const settingsEditor = useAdminSettingsEditor(settings, repository, refreshSettings);
  const {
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
  } = settingsEditor;

  const {
    session, authLoading, adminAccess, username, setUsername, password, setPassword,
    loginError, isSigningIn, handleSignIn, handleSignOut
  } = useAdminAuth(repository);

  const {
    requests, visibleRequests, requestFilter, setRequestFilter, requestSearch, setRequestSearch,
    newRequestAlert, setNewRequestAlert, requestsLoading, requestsError, requestsSuccess,
    setRequestsSuccess, deletingIds, loadRequests, newRequestsCount, updateRequestStatus, deleteRequest
  } = useContactRequests(repository, adminAccess === 'allowed');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [exportingExcel, setExportingExcel] = useState(false);
  const [exportError, setExportError] = useState('');
  const contentEditor = useAdminContentEditor(siteContent, repository, refreshSettings);
  const {
    contentForm, contentSaving, contentMessage, contentSaveError, newServiceForm,
    selectedServiceId, serviceDetailsOpen, newServiceFormOpen, selectedService,
    setSelectedServiceId, setServiceDetailsOpen, setNewServiceFormOpen,
    updateHeroField, updateServiceField, updateServiceVisibility, updateNewServiceField,
    addService, removeService, saveContent
  } = contentEditor;
  const [activeTab, setActiveTab] = useState<DashboardTab>('requests');

  function selectTab(tab: DashboardTab) {
    setActiveTab(tab);
    window.history.replaceState(null, '', `#${tab}`);
  }

  function handleTabKeyDown(event: React.KeyboardEvent<HTMLButtonElement>, tab: DashboardTab) {
    if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const index = TAB_ORDER.indexOf(tab);
    const nextTab = event.key === 'ArrowRight'
      ? TAB_ORDER[(index + 1) % TAB_ORDER.length]
      : event.key === 'ArrowLeft'
        ? TAB_ORDER[(index - 1 + TAB_ORDER.length) % TAB_ORDER.length]
        : event.key === 'Home'
          ? TAB_ORDER[0]
          : TAB_ORDER[TAB_ORDER.length - 1];
    selectTab(nextTab);
    document.getElementById(`admin-tab-${nextTab}`)?.focus();
  }

  useEffect(() => {
    const tabFromHash = window.location.hash.replace('#', '') as DashboardTab;
    if (TAB_ORDER.includes(tabFromHash)) setActiveTab(tabFromHash);

    const syncTabFromHash = () => {
      const tabFromHash = window.location.hash.replace('#', '') as DashboardTab;
      if (TAB_ORDER.includes(tabFromHash)) setActiveTab(tabFromHash);
    };
    window.addEventListener('hashchange', syncTabFromHash);
    return () => window.removeEventListener('hashchange', syncTabFromHash);
  }, []);

  if (!supabase) {
    return (
      <main className="admin-page" dir="rtl">
        <div className="admin-container admin-login">
          <section className="admin-panel">
            <p className="admin-eyebrow">إعداد مطلوب</p>
            <h1 className="admin-heading">لوحة إدارة كيان العز</h1>
            <p className="admin-muted">
              لم يتم ربط Supabase بعد. أضف متغيرات الاتصال في <code>.env.local</code> ثم أعد تشغيل الموقع.
            </p>
            <p className="admin-error" role="alert">{getSupabaseConfigurationError()}</p>
          </section>
        </div>
      </main>
    );
  }

  if (authLoading || (session && adminAccess === 'checking')) {
    return (
      <main className="admin-page" dir="rtl">
        <div className="admin-container admin-login">
          <section className="admin-panel">
            <p className="admin-muted" role="status">جارٍ التحقق من صلاحية الإدارة...</p>
          </section>
        </div>
      </main>
    );
  }

  if (!session || adminAccess !== 'allowed') {
    return (
      <main className="admin-page" dir="rtl">
        <div className="admin-container admin-login">
          <a className="admin-back-link" href="/">العودة إلى الموقع</a>
          <section className="admin-panel">
            <p className="admin-eyebrow">دخول المدير فقط</p>
            <h1 className="admin-heading">لوحة إدارة كيان العز</h1>
            <p className="admin-muted">لا يوجد تسجيل حسابات. استخدم حساب المدير الذي تم إعداده في Supabase.</p>
            <form className="admin-form" onSubmit={handleSignIn}>
              <label className="form-group">
                <span className="form-label">اسم المستخدم</span>
                <input
                  className="form-control"
                  type="text"
                  autoComplete="username"
                  required
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                />
              </label>
              <label className="form-group">
                <span className="form-label">كلمة المرور</span>
                <input
                  className="form-control"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                />
              </label>
              {loginError && <p className="admin-error" role="alert">{loginError}</p>}
              <button className="btn btn--primary btn--full" type="submit" disabled={isSigningIn}>
                {isSigningIn ? 'جارٍ التحقق...' : 'دخول لوحة الإدارة'}
              </button>
            </form>
          </section>
        </div>
      </main>
    );
  }

  return (
    <main className="admin-page" dir="rtl">
      <div className="admin-container">
        <header className="admin-header">
          <div>
            <p className="admin-eyebrow">إدارة الموقع</p>
            <h1 className="admin-heading">لوحة التحكم</h1>
            <p className="admin-muted">نظرة سريعة على الطلبات الواردة وإعدادات الموقع.</p>
          </div>
          <div className="admin-header__brand" aria-label={`${SITE_CONTENT.brand.nameAr} — ${SITE_CONTENT.brand.nameEn}`}>
            <img src="/images/kayan-logo-mark.png" alt="" />
            <span className="admin-header__brand-ar">{SITE_CONTENT.brand.nameAr}</span>
            <span className="admin-header__brand-en">{SITE_CONTENT.brand.nameEn}</span>
          </div>
          <div className="admin-header__actions">
            <a className="btn btn--outline btn--sm" href="/" target="_blank" rel="noopener noreferrer">
              فتح الموقع
            </a>
            <button className="btn btn--outline btn--sm" type="button" onClick={handleSignOut}>
              تسجيل الخروج
            </button>
          </div>
        </header>

        <section className="admin-welcome">
          <div>
            <h2 className="admin-welcome__title">أهلاً ميدو</h2>
            <p className="admin-welcome__text">
              متابعة الطلبات الواردة وإدارة بيانات التواصل والمحتوى من مكان واحد.
            </p>
          </div>
          <span className="admin-welcome__badge">
            {newRequestsCount > 0 ? `${newRequestsCount} طلب جديد` : 'لا توجد طلبات جديدة'}
          </span>
        </section>

        <div className="admin-tabs" role="tablist" aria-label="أقسام لوحة التحكم">
          <button
            className={`admin-tab ${activeTab === 'requests' ? 'is-active' : ''}`}
            id="admin-tab-requests"
            type="button"
            role="tab"
            aria-selected={activeTab === 'requests'}
            aria-controls="admin-panel-requests"
            tabIndex={activeTab === 'requests' ? 0 : -1}
            onClick={() => selectTab('requests')}
            onKeyDown={(event) => handleTabKeyDown(event, 'requests')}
          >
            الطلبات
            <span className="admin-tab__count">{requests.length}</span>
          </button>
          <button
            className={`admin-tab ${activeTab === 'settings' ? 'is-active' : ''}`}
            id="admin-tab-settings"
            type="button"
            role="tab"
            aria-selected={activeTab === 'settings'}
            aria-controls="admin-panel-settings"
            tabIndex={activeTab === 'settings' ? 0 : -1}
            onClick={() => selectTab('settings')}
            onKeyDown={(event) => handleTabKeyDown(event, 'settings')}
          >
            المعلومات العامة
          </button>
          <button
            className={`admin-tab ${activeTab === 'content' ? 'is-active' : ''}`}
            id="admin-tab-content"
            type="button"
            role="tab"
            aria-selected={activeTab === 'content'}
            aria-controls="admin-panel-content"
            tabIndex={activeTab === 'content' ? 0 : -1}
            onClick={() => selectTab('content')}
            onKeyDown={(event) => handleTabKeyDown(event, 'content')}
          >
            المحتوى والخدمات
          </button>
        </div>

        <div className="admin-stats" aria-label="ملخص الطلبات">
          <div className="admin-stat">
            <span className="admin-stat__label">طلبات جديدة</span>
            <strong className="admin-stat__value">{newRequestsCount}</strong>
          </div>
          <div className="admin-stat">
            <span className="admin-stat__label">نتيجة البحث الحالية</span>
            <strong className="admin-stat__value">{visibleRequests.length}</strong>
          </div>
          <div className="admin-stat">
            <span className="admin-stat__label">الطلبات المحفوظة</span>
            <strong className="admin-stat__value">{requests.length}</strong>
          </div>
        </div>

        {settingsStatus !== 'ready' && (
          <p className="admin-notice" role="status">
            إعدادات التواصل لم تُحمّل بالكامل: {settingsError ?? 'جارٍ التحميل...'}
          </p>
        )}
        {newRequestAlert > 0 && (
          <div className="admin-success admin-new-requests" role="status">
            وصل {newRequestAlert} طلب جديد منذ آخر تحديث.
            <button type="button" className="admin-inline-button" onClick={() => setNewRequestAlert(0)}>
              إخفاء
            </button>
          </div>
        )}

        <section
          className="admin-panel admin-panel--tab"
          role="tabpanel"
          id="admin-panel-requests"
          aria-labelledby="admin-tab-requests"
          hidden={activeTab !== 'requests'}
        >
            <div className="admin-panel__header">
              <div>
                <p className="admin-eyebrow">صندوق الوارد</p>
                <h2 className="admin-panel__title" id="admin-requests-title">
                  طلبات الموقع
                  <span className="admin-count">{newRequestsCount} جديدة</span>
                </h2>
                <p className="admin-muted">يعرض أحدث 100 طلب محفوظ.</p>
              </div>
              <button
                className="btn btn--outline btn--sm"
                type="button"
                onClick={() => void loadRequests()}
                disabled={requestsLoading}
              >
                {requestsLoading ? 'جارٍ التحديث...' : 'تحديث'}
              </button>
            </div>

            <div className="admin-filters" aria-label="تصفية الطلبات">
              {(Object.keys(REQUEST_FILTER_LABELS) as RequestFilter[]).map((filter) => (
                <button
                  key={filter}
                  className={`admin-filter ${requestFilter === filter ? 'is-active' : ''}`}
                  type="button"
                  aria-pressed={requestFilter === filter}
                  onClick={() => setRequestFilter(filter)}
                >
                  {REQUEST_FILTER_LABELS[filter]}
                </button>
              ))}
            </div>

            <div className="admin-request-tools">
              <input
                className="form-control admin-request-search"
                type="search"
                aria-label="البحث في الطلبات"
                placeholder="ابحث بالاسم أو الهاتف أو البريد أو محتوى الطلب..."
                value={requestSearch}
                onChange={(event) => setRequestSearch(event.target.value)}
              />
              <button
                className="btn btn--outline btn--sm"
                type="button"
                onClick={async () => {
                  setExportError('');
                  setExportingExcel(true);
                  try {
                    await downloadRequestsExcel(visibleRequests);
                  } catch (error) {
                    console.error('Excel export failed:', error);
                    setExportError('تعذّر تصدير ملف Excel. حاول مرة أخرى.');
                  } finally {
                    setExportingExcel(false);
                  }
                }}
                disabled={visibleRequests.length === 0 || exportingExcel}
              >
                {exportingExcel ? 'جارٍ تجهيز ملف Excel...' : 'تحميل النتائج لبرنامج Excel'}
              </button>
            </div>

            {exportError && <p className="admin-error" role="alert">{exportError}</p>}

            {requestsSuccess && (
              <div className="admin-success admin-new-requests" role="status">
                <span>{requestsSuccess}</span>
                <button type="button" className="admin-inline-button" onClick={() => setRequestsSuccess('')}>
                  إخفاء
                </button>
              </div>
            )}
            {requestsError && <p className="admin-error" role="alert">{requestsError}</p>}
            {requestsLoading && requests.length === 0 ? (
              <p className="admin-empty" role="status">جارٍ تحميل الطلبات...</p>
            ) : visibleRequests.length === 0 ? (
              <p className="admin-empty">لا توجد طلبات في هذا التصنيف.</p>
            ) : (
              <div className="admin-request-list">
                {visibleRequests.map((request) => (
                  <article className="admin-request" key={request.id}>
                    <div className="admin-request__header">
                      <div>
                        <h3>{request.full_name}</h3>
                        <p className="admin-request__date">
                          {new Intl.DateTimeFormat('ar-EG-u-nu-latn', {
                            dateStyle: 'medium',
                            timeStyle: 'short'
                          }).format(new Date(request.created_at))}
                        </p>
                      </div>
                      <span className={`admin-status admin-status--${request.status}`}>
                        {REQUEST_STATUS_LABELS[request.status]}
                      </span>
                    </div>
                    <div className="admin-request__details">
                      <a href={`tel:${request.phone}`} dir="ltr">{request.phone}</a>
                      {request.email && <a href={`mailto:${request.email}`}>{request.email}</a>}
                      {request.country && <span>{request.country}</span>}
                      <span>{request.service_type}</span>
                    </div>
                    <p className="admin-request__message">{request.message}</p>
                    <div className="admin-request__actions">
                      <label className="admin-status-control">
                        <span>تحديث حالة الطلب</span>
                        <select
                          className="form-control"
                          value={request.status}
                          onChange={(event) => void updateRequestStatus(request, event.target.value as RequestStatus)}
                        >
                          <option value="new">جديد</option>
                          <option value="contacted">تم التواصل</option>
                          <option value="completed">مكتمل</option>
                        </select>
                      </label>
                      {(() => {
                        const isDeleting = deletingIds.includes(request.id);
                        const isConfirming = confirmDeleteId === request.id;

                        if (isConfirming) {
                          return (
                            <div className="admin-delete-confirm" role="group" aria-label={`تأكيد حذف طلب ${request.full_name}`}>
                              <button
                                className="admin-delete-btn admin-delete-btn--confirm"
                                type="button"
                                disabled={isDeleting}
                                onClick={() => {
                                  void deleteRequest(request).finally(() => {
                                    setConfirmDeleteId((current) => current === request.id ? null : current);
                                  });
                                }}
                              >
                                {isDeleting ? 'جارٍ الحذف...' : 'تأكيد الحذف'}
                              </button>
                              <button
                                className="btn btn--outline btn--sm"
                                type="button"
                                disabled={isDeleting}
                                onClick={() => setConfirmDeleteId(null)}
                              >
                                إلغاء
                              </button>
                            </div>
                          );
                        }

                        return (
                          <button
                            className="admin-delete-btn"
                            type="button"
                            disabled={isDeleting}
                            aria-label={`حذف طلب ${request.full_name}`}
                            onClick={() => setConfirmDeleteId(request.id)}
                          >
                            {isDeleting ? 'جارٍ الحذف...' : 'حذف الطلب'}
                          </button>
                        );
                      })()}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          <section
            className="admin-panel admin-panel--tab"
            role="tabpanel"
            id="admin-panel-settings"
            aria-labelledby="admin-tab-settings"
            hidden={activeTab !== 'settings'}
          >
            <div className="admin-panel__header">
              <div>
                <p className="admin-eyebrow">المعلومات العامة</p>
                <h2 className="admin-panel__title" id="admin-settings-title">بيانات التواصل</h2>
                <p className="admin-muted">تظهر التغييرات مباشرة في أقسام الموقع.</p>
              </div>
            </div>

            <form className="admin-form admin-form--settings" onSubmit={saveSettings}>
              <fieldset className="admin-content-section admin-countries-section">
                <legend>الدول المعروضة ورموزها</legend>
                <div className="admin-country-card">
                  <div className="admin-country-card__head">
                    <span className="admin-country-card__title">الدولة الأولى (الأساسية)</span>
                  </div>
                  <div className="admin-country-row">
                    <label className="form-group">
                      <span className="form-label">اسم الدولة</span>
                      <input
                        className="form-control"
                        required
                        maxLength={72}
                        placeholder="مثال: الولايات المتحدة الأمريكية"
                        value={settingsForm.primaryCountryName}
                        onChange={(event) => updateSettingsField('primaryCountryName', event.target.value)}
                      />
                    </label>
                    <label className="form-group">
                      <span className="form-label">رمز الدولة</span>
                      <input
                        className="form-control admin-country-code-input"
                        dir="ltr"
                        required
                        maxLength={10}
                        placeholder="USA"
                        value={settingsForm.primaryCountryCode}
                        onChange={(event) =>
                          updateSettingsField('primaryCountryCode', event.target.value.toUpperCase())
                        }
                      />
                    </label>
                  </div>
                </div>

                {showSecondCountry ? (
                  <div className="admin-country-card">
                    <div className="admin-country-card__head">
                      <span className="admin-country-card__title">الدولة الثانية</span>
                      <button
                        type="button"
                        className="admin-country-remove-btn"
                        onClick={removeSecondCountry}
                      >
                        حذف الدولة الثانية
                      </button>
                    </div>
                    <div className="admin-country-row">
                      <label className="form-group">
                        <span className="form-label">اسم الدولة الثانية</span>
                        <input
                          className="form-control"
                          required
                          maxLength={72}
                          placeholder="مثال: مصر"
                          value={settingsForm.secondaryCountryName}
                          onChange={(event) => updateSettingsField('secondaryCountryName', event.target.value)}
                        />
                      </label>
                      <label className="form-group">
                        <span className="form-label">رمز الدولة الثانية</span>
                        <input
                          className="form-control admin-country-code-input"
                          dir="ltr"
                          required
                          maxLength={10}
                          placeholder="EG"
                          value={settingsForm.secondaryCountryCode}
                          onChange={(event) =>
                            updateSettingsField('secondaryCountryCode', event.target.value.toUpperCase())
                          }
                        />
                      </label>
                    </div>
                  </div>
                ) : (
                  <div>
                    <button
                      type="button"
                      className="btn btn--outline admin-country-add-btn"
                      onClick={addSecondCountry}
                    >
                      + إضافة دولة ثانية
                    </button>
                  </div>
                )}

                {(() => {
                  const previewEntries = [
                    {
                      name: settingsForm.primaryCountryName.trim(),
                      code: settingsForm.primaryCountryCode.trim().toUpperCase()
                    },
                    ...(showSecondCountry
                      ? [
                          {
                            name: settingsForm.secondaryCountryName.trim(),
                            code: settingsForm.secondaryCountryCode.trim().toUpperCase()
                          }
                        ]
                      : [])
                  ].filter((entry) => entry.name || entry.code);
                  if (previewEntries.length === 0) return null;
                  return (
                    <div className="admin-country-preview" aria-live="polite">
                      <span className="admin-country-preview__label">معاينة العرض في الموقع</span>
                      <CountryList entries={previewEntries} variant="preview" />
                    </div>
                  );
                })()}
              </fieldset>
              <label className="form-group">
                <span className="form-label">رقم الهاتف المعروض</span>
                <input
                  className="form-control"
                  type="tel"
                  dir="ltr"
                  required
                  maxLength={40}
                  value={settingsForm.phoneDisplay}
                  onChange={(event) => updateSettingsField('phoneDisplay', event.target.value)}
                />
              </label>
              <label className="form-group">
                <span className="form-label">رقم الهاتف الدولي للاتصال (E.164)</span>
                <input
                  className="form-control"
                  type="tel"
                  dir="ltr"
                  required
                  maxLength={17}
                  value={settingsForm.phoneNumber}
                  onChange={(event) => updateSettingsField('phoneNumber', event.target.value)}
                />
              </label>
              <label className="form-group">
                <span className="form-label">رقم واتساب مع رمز الدولة، دون علامة +</span>
                <input
                  className="form-control"
                  type="tel"
                  dir="ltr"
                  maxLength={16}
                  value={settingsForm.whatsappNumber}
                  onChange={(event) => updateSettingsField('whatsappNumber', event.target.value)}
                />
              </label>

              <fieldset className="admin-content-section">
                <legend>رسالة واتساب وروابط التواصل الاجتماعي</legend>
                <label className="form-group">
                  <span className="form-label">رسالة واتساب الجاهزة</span>
                  <textarea className="form-control admin-textarea" maxLength={500} rows={3}
                    value={settingsForm.whatsappDefaultMessage}
                    onChange={(event) => updateSettingsField('whatsappDefaultMessage', event.target.value)} />
                </label>
                <div className="admin-edit-grid">
                  <label className="form-group">
                    <span className="form-label">رابط إنستغرام (اختياري)</span>
                    <input className="form-control" type="url" dir="ltr" maxLength={300}
                      value={settingsForm.socialLinks.instagram}
                      onChange={(event) => updateSettingsSocialLink('instagram', event.target.value)} />
                  </label>
                  <label className="form-group">
                    <span className="form-label">رابط لينكدإن (اختياري)</span>
                    <input className="form-control" type="url" dir="ltr" maxLength={300}
                      value={settingsForm.socialLinks.linkedin}
                      onChange={(event) => updateSettingsSocialLink('linkedin', event.target.value)} />
                  </label>
                  <label className="form-group">
                    <span className="form-label">رابط فيسبوك (اختياري)</span>
                    <input className="form-control" type="url" dir="ltr" maxLength={300}
                      value={settingsForm.socialLinks.facebook}
                      onChange={(event) => updateSettingsSocialLink('facebook', event.target.value)} />
                  </label>
                </div>
              </fieldset>

              <div className="admin-form__actions">
                {settingsMessage && <p className="admin-success" role="status">{settingsMessage}</p>}
                {settingsSaveError && <p className="admin-error" role="alert">{settingsSaveError}</p>}
                <button
                  className="btn btn--primary"
                  type="submit"
                  disabled={settingsSaving || settingsStatus !== 'ready'}
                >
                  {settingsSaving ? 'جارٍ الحفظ...' : 'حفظ بيانات التواصل'}
                </button>
              </div>
            </form>
          </section>

          <section
            className="admin-panel admin-panel--tab"
            role="tabpanel"
            id="admin-panel-content"
            aria-labelledby="admin-tab-content"
            hidden={activeTab !== 'content'}
          >
            <div className="admin-panel__header">
              <div>
                <p className="admin-eyebrow">محتوى الموقع</p>
                <h2 className="admin-panel__title" id="admin-content-title">النصوص والخدمات</h2>
                <p className="admin-muted">تظهر التعديلات للزوار بعد الحفظ مباشرة.</p>
              </div>
            </div>

            {!siteContentReady && (
              <p className="admin-notice" role="status">
                {siteContentError
                  ? 'تعديل المحتوى غير مفعّل بعد. طبّق تحديث قاعدة البيانات الجديد من دليل المشروع.'
                  : 'جارٍ تحميل إعدادات المحتوى...'}
              </p>
            )}

            <form className="admin-form admin-content-form" onSubmit={saveContent}>
              <fieldset className="admin-content-section">
                <legend>واجهة الصفحة الرئيسية</legend>
                <div className="admin-edit-grid">
                  <label className="form-group">
                    <span className="form-label">الجملة الصغيرة أعلى العنوان</span>
                    <input className="form-control" maxLength={120} value={contentForm.hero.eyebrow}
                      onChange={(event) => updateHeroField('eyebrow', event.target.value)} />
                  </label>
                  <label className="form-group">
                    <span className="form-label">السطر الأول من العنوان</span>
                    <input className="form-control" maxLength={120} value={contentForm.hero.titleLine1}
                      onChange={(event) => updateHeroField('titleLine1', event.target.value)} />
                  </label>
                  <label className="form-group">
                    <span className="form-label">السطر الثاني من العنوان</span>
                    <input className="form-control" maxLength={120} value={contentForm.hero.titleLine2}
                      onChange={(event) => updateHeroField('titleLine2', event.target.value)} />
                  </label>
                  <label className="form-group">
                    <span className="form-label">وصف الصفحة الرئيسية</span>
                    <textarea className="form-control admin-textarea" maxLength={600} rows={3}
                      value={contentForm.hero.description}
                      onChange={(event) => updateHeroField('description', event.target.value)} />
                  </label>
                  <label className="form-group">
                    <span className="form-label">نص زر استكشاف الخدمات</span>
                    <input className="form-control" maxLength={60} value={contentForm.hero.servicesButtonLabel}
                      onChange={(event) => updateHeroField('servicesButtonLabel', event.target.value)} />
                  </label>
                  <label className="form-group">
                    <span className="form-label">نص زر الاستشارة</span>
                    <input className="form-control" maxLength={60} value={contentForm.hero.consultButtonLabel}
                      onChange={(event) => updateHeroField('consultButtonLabel', event.target.value)} />
                  </label>
                </div>
              </fieldset>

              <fieldset className="admin-content-section">
                <legend>إدارة الخدمات</legend>
                <button
                  className="btn btn--outline btn--sm admin-add-service-toggle"
                  type="button"
                  aria-expanded={newServiceFormOpen}
                  aria-controls={newServiceFormOpen ? 'admin-new-service-form' : undefined}
                  onClick={() => {
                    setNewServiceFormOpen((open) => !open);
                    setServiceDetailsOpen(false);
                  }}
                >
                  {newServiceFormOpen ? 'إلغاء إضافة خدمة' : 'إضافة خدمة جديدة'}
                </button>

                {newServiceFormOpen && (
                  <div className="admin-add-service" id="admin-new-service-form">
                    <div className="admin-edit-grid admin-add-service__form">
                      <label className="form-group">
                        <span className="form-label">اسم الخدمة</span>
                        <input className="form-control" maxLength={120} value={newServiceForm.title}
                          onChange={(event) => updateNewServiceField('title', event.target.value)} />
                      </label>
                      <label className="form-group">
                        <span className="form-label">الوصف المختصر</span>
                        <textarea className="form-control admin-textarea" maxLength={240} rows={2}
                          value={newServiceForm.shortDesc}
                          onChange={(event) => updateNewServiceField('shortDesc', event.target.value)} />
                      </label>
                      <label className="form-group admin-edit-grid__full">
                        <span className="form-label">تفاصيل الخدمة</span>
                        <textarea className="form-control admin-textarea" maxLength={1200} rows={3}
                          value={newServiceForm.fullOverview}
                          onChange={(event) => updateNewServiceField('fullOverview', event.target.value)} />
                      </label>
                      <label className="form-group admin-edit-grid__full">
                        <span className="form-label">الأثر على الأعمال</span>
                        <textarea className="form-control admin-textarea" maxLength={600} rows={2}
                          value={newServiceForm.impact}
                          onChange={(event) => updateNewServiceField('impact', event.target.value)} />
                      </label>
                      <div className="admin-add-service__actions admin-edit-grid__full">
                        <button className="btn btn--outline btn--sm" type="button" onClick={addService}>
                          إضافة إلى القائمة
                        </button>
                        <p className="admin-muted">احفظ محتوى الموقع بعد الإضافة لتطبيقها على الموقع.</p>
                      </div>
                    </div>
                  </div>
                )}

                <div className="admin-service-list">
                  {contentForm.services.map((service) => {
                    const isDetailsOpen = serviceDetailsOpen && selectedServiceId === service.id;
                    return (
                      <div className="admin-service-list__item" key={service.id}>
                        <div className="admin-service-list__row">
                          <span className="admin-service-list__name">{service.title}</span>
                          <button
                            className="btn btn--outline btn--sm"
                            type="button"
                            aria-expanded={isDetailsOpen}
                            aria-controls={isDetailsOpen ? 'admin-selected-service-details' : undefined}
                            onClick={() => {
                              if (isDetailsOpen) {
                                setServiceDetailsOpen(false);
                              } else {
                                setSelectedServiceId(service.id);
                                setServiceDetailsOpen(true);
                                setNewServiceFormOpen(false);
                              }
                            }}
                          >
                            {isDetailsOpen ? 'إخفاء التفاصيل' : 'عرض التفاصيل'}
                          </button>
                        </div>
                        {isDetailsOpen && selectedService && (
                          <article className="admin-service-edit" id="admin-selected-service-details">
                            <div className="admin-service-row">
                              <div className="admin-service-row__info">
                                <strong>{selectedService.title}</strong>
                                <span>{selectedService.visible ? 'ظاهرة للزوار' : 'مخفية عن الزوار'}</span>
                              </div>
                              <label className="admin-service-toggle">
                                <input
                                  type="checkbox"
                                  checked={selectedService.visible}
                                  onChange={(event) => updateServiceVisibility(selectedService.id, event.target.checked)}
                                />
                                <span>إظهار</span>
                              </label>
                            </div>
                            <div className="admin-edit-grid">
                              <label className="form-group">
                                <span className="form-label">اسم الخدمة</span>
                                <input className="form-control" maxLength={120} value={selectedService.title}
                                  onChange={(event) => updateServiceField(selectedService.id, 'title', event.target.value)} />
                              </label>
                              <label className="form-group">
                                <span className="form-label">الوصف المختصر</span>
                                <textarea className="form-control admin-textarea" maxLength={240} rows={2}
                                  value={selectedService.shortDesc}
                                  onChange={(event) => updateServiceField(selectedService.id, 'shortDesc', event.target.value)} />
                              </label>
                              <label className="form-group admin-edit-grid__full">
                                <span className="form-label">تفاصيل الخدمة</span>
                                <textarea className="form-control admin-textarea" maxLength={1200} rows={3}
                                  value={selectedService.fullOverview}
                                  onChange={(event) => updateServiceField(selectedService.id, 'fullOverview', event.target.value)} />
                              </label>
                              <label className="form-group admin-edit-grid__full">
                                <span className="form-label">الأثر على الأعمال</span>
                                <textarea className="form-control admin-textarea" maxLength={600} rows={2}
                                  value={selectedService.impact}
                                  onChange={(event) => updateServiceField(selectedService.id, 'impact', event.target.value)} />
                              </label>
                              <button
                                className="btn btn--outline btn--sm admin-remove-service"
                                type="button"
                                disabled={contentForm.services.length === 1}
                                onClick={() => removeService(selectedService.id)}
                              >
                                إزالة الخدمة
                              </button>
                            </div>
                          </article>
                        )}
                      </div>
                    );
                  })}
                </div>
              </fieldset>

              <div className="admin-form__actions">
                {contentMessage && <p className="admin-success" role="status">{contentMessage}</p>}
                {contentSaveError && <p className="admin-error" role="alert">{contentSaveError}</p>}
                <button
                  className="btn btn--primary"
                  type="submit"
                  disabled={contentSaving || !siteContentReady}
                >
                  {contentSaving ? 'جارٍ حفظ محتوى الموقع...' : 'حفظ محتوى الموقع'}
                </button>
              </div>
            </form>
          </section>
        </div>
      </main>
  );
}
