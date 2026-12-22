'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { getSupabaseBrowserClient, getSupabaseConfigurationError } from '@/lib/supabase';
import { useContactSettings } from './ContactSettingsProvider';

type RequestStatus = 'new' | 'contacted' | 'completed';
type RequestFilter = 'all' | RequestStatus;
type AdminAccess = 'checking' | 'allowed' | 'denied';

interface ContactRequest {
  id: string;
  full_name: string;
  phone: string;
  email: string;
  service_type: string;
  message: string;
  status: RequestStatus;
  created_at: string;
}

interface SettingsForm {
  countryName: string;
  countryCode: string;
  phoneDisplay: string;
  phoneNumber: string;
  whatsappNumber: string;
}

const STATUS_LABELS: Record<RequestStatus, string> = {
  new: 'جديد',
  contacted: 'تم التواصل',
  completed: 'مكتمل'
};

const FILTER_LABELS: Record<RequestFilter, string> = {
  all: 'الكل',
  new: 'جديدة',
  contacted: 'تم التواصل',
  completed: 'مكتملة'
};

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

function getSettingsForm(settings: ReturnType<typeof useContactSettings>['settings']): SettingsForm {
  return {
    countryName: settings.countryAr,
    countryCode: settings.countryCode,
    phoneDisplay: settings.phoneDisplay,
    phoneNumber: settings.phoneHref.replace(/^tel:/, ''),
    whatsappNumber: settings.whatsappNumber
  };
}

export function AdminDashboard() {
  const supabase = getSupabaseBrowserClient();
  const { settings, status: settingsStatus, error: settingsError, refreshSettings } = useContactSettings();

  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [adminAccess, setAdminAccess] = useState<AdminAccess>('checking');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [isSigningIn, setIsSigningIn] = useState(false);

  const [requests, setRequests] = useState<ContactRequest[]>([]);
  const [requestFilter, setRequestFilter] = useState<RequestFilter>('all');
  const [requestsLoading, setRequestsLoading] = useState(false);
  const [requestsError, setRequestsError] = useState('');
  const [settingsForm, setSettingsForm] = useState<SettingsForm>(() => getSettingsForm(settings));
  const [settingsSaving, setSettingsSaving] = useState(false);
  const [settingsMessage, setSettingsMessage] = useState('');
  const [settingsSaveError, setSettingsSaveError] = useState('');

  useEffect(() => {
    setSettingsForm(getSettingsForm(settings));
  }, [settings]);

  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false);
      return;
    }

    let active = true;
    const loadSession = async () => {
      try {
        const { data, error } = await supabase.auth.getSession();
        if (!active) return;
        if (error) throw error;
        setSession(data.session);
        setAuthLoading(false);
      } catch (error) {
        if (!active) return;
        console.error('Failed to restore the admin session.', error);
        setLoginError('تعذر التحقق من جلسة الإدارة. أعد تحميل الصفحة وحاول مرة أخرى.');
        setAuthLoading(false);
      }
    };

    void loadSession();
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!active) return;
      setSession(nextSession);
      setAuthLoading(false);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [supabase]);

  useEffect(() => {
    if (!supabase || !session) {
      setAdminAccess('checking');
      return;
    }

    let active = true;
    setAdminAccess('checking');

    const checkAdminAccess = async () => {
      try {
        const { data, error } = await supabase
          .from('admin_users')
          .select('user_id')
          .eq('user_id', session.user.id)
          .maybeSingle();

        if (error) throw error;
        if (!active) return;

        if (!data) {
          setAdminAccess('denied');
          setLoginError('هذا الحساب ليس لديه صلاحية إدارة الموقع.');
          const { error: signOutError } = await supabase.auth.signOut();
          if (signOutError) console.error('Failed to sign out a non-admin user.', signOutError);
          return;
        }

        setLoginError('');
        setAdminAccess('allowed');
      } catch (error) {
        if (!active) return;
        console.error('Failed to verify admin access.', error);
        setLoginError('تعذر التحقق من صلاحيات المدير. راجع إعدادات قاعدة البيانات.');
        setAdminAccess('denied');
      }
    };

    void checkAdminAccess();
    return () => {
      active = false;
    };
  }, [session, supabase]);

  const loadRequests = useCallback(async () => {
    if (!supabase) return;
    setRequestsLoading(true);
    setRequestsError('');

    try {
      const { data, error } = await supabase
        .from('contact_requests')
        .select('id, full_name, phone, email, service_type, message, status, created_at')
        .order('created_at', { ascending: false })
        .limit(100);

      if (error) throw error;
      setRequests((data ?? []) as ContactRequest[]);
    } catch (error) {
      console.error('Failed to load contact requests.', error);
      setRequestsError('تعذر تحميل الطلبات. تحقق من اتصال Supabase وصلاحيات المدير.');
    } finally {
      setRequestsLoading(false);
    }
  }, [supabase]);

  useEffect(() => {
    if (adminAccess === 'allowed') void loadRequests();
  }, [adminAccess, loadRequests]);

  const visibleRequests = useMemo(
    () => requests.filter((request) => requestFilter === 'all' || request.status === requestFilter),
    [requests, requestFilter]
  );
  const newRequestsCount = requests.filter((request) => request.status === 'new').length;

  async function handleSignIn(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) return;

    setIsSigningIn(true);
    setLoginError('');
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password
      });

      if (error) throw error;
      setSession(data.session);
      setPassword('');
    } catch (error) {
      console.error('Admin sign-in failed.', error);
      setLoginError('تعذر تسجيل الدخول. تحقق من البريد الإلكتروني وكلمة المرور.');
    } finally {
      setIsSigningIn(false);
    }
  }

  async function handleSignOut() {
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    if (error) {
      console.error('Admin sign-out failed.', error);
      setLoginError('تعذر تسجيل الخروج. حاول مرة أخرى.');
      return;
    }
    setSession(null);
    setAdminAccess('checking');
  }

  async function updateRequestStatus(request: ContactRequest, status: RequestStatus) {
    if (!supabase) return;
    const previousStatus = request.status;
    setRequests((current) => current.map((item) => item.id === request.id ? { ...item, status } : item));
    setRequestsError('');

    try {
      const { error } = await supabase
        .from('contact_requests')
        .update({ status })
        .eq('id', request.id);

      if (error) throw error;
    } catch (error) {
      console.error('Failed to update contact request status.', error);
      setRequests((current) =>
        current.map((item) => item.id === request.id ? { ...item, status: previousStatus } : item)
      );
      setRequestsError('تعذر تحديث حالة الطلب. حاول مرة أخرى.');
    }
  }

  function updateSettingsField(field: keyof SettingsForm, value: string) {
    setSettingsForm((current) => ({ ...current, [field]: value }));
    setSettingsMessage('');
    setSettingsSaveError('');
  }

  async function saveSettings(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) return;

    const countryName = settingsForm.countryName.trim();
    const countryCode = settingsForm.countryCode.trim();
    const phoneNumber = settingsForm.phoneNumber.trim().replace(/[\s\-()]/g, '');
    const phoneDisplay = settingsForm.phoneDisplay.trim();
    const whatsappNumber = settingsForm.whatsappNumber.trim().replace(/[\s\-()]/g, '').replace(/^\+/, '');

    if (!countryName || !/^[A-Za-z0-9-]{2,10}$/.test(countryCode)) {
      setSettingsSaveError('أدخل اسم الدولة ورمزًا صحيحًا للدولة مثل USA أو KSA.');
      return;
    }
    if (!/^\+?\d{7,16}$/.test(phoneNumber) || phoneDisplay.length < 7) {
      setSettingsSaveError('أدخل رقم هاتف دوليًا صحيحًا، ورقمًا ظاهرًا للزوار.');
      return;
    }
    if (whatsappNumber && !/^\d{7,16}$/.test(whatsappNumber)) {
      setSettingsSaveError('رقم واتساب يجب أن يحتوي على 7 إلى 16 رقمًا مع رمز الدولة.');
      return;
    }

    setSettingsSaving(true);
    setSettingsMessage('');
    setSettingsSaveError('');
    try {
      const { data, error } = await supabase
        .from('site_settings')
        .update({
          country_name: countryName,
          country_code: countryCode,
          phone_display: phoneDisplay,
          phone_number: phoneNumber,
          whatsapp_number: whatsappNumber
        })
        .eq('id', 1)
        .select('id')
        .maybeSingle();

      if (error) throw error;
      if (!data) throw new Error('No settings row was updated.');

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
                <span className="form-label">البريد الإلكتروني</span>
                <input
                  className="form-control"
                  type="email"
                  autoComplete="username"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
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
            <p className="admin-muted">الطلبات الواردة وبيانات التواصل العامة.</p>
          </div>
          <div className="admin-header__actions">
            <a className="btn btn--outline btn--sm" href="/">عرض الموقع</a>
            <button className="btn btn--outline btn--sm" type="button" onClick={handleSignOut}>
              تسجيل الخروج
            </button>
          </div>
        </header>

        {settingsStatus !== 'ready' && (
          <p className="admin-notice" role="status">
            إعدادات التواصل لم تُحمّل بالكامل: {settingsError ?? 'جارٍ التحميل...'}
          </p>
        )}

        <div className="admin-grid">
          <section className="admin-panel" aria-labelledby="admin-requests-title">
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
              {(Object.keys(FILTER_LABELS) as RequestFilter[]).map((filter) => (
                <button
                  key={filter}
                  className={`admin-filter ${requestFilter === filter ? 'is-active' : ''}`}
                  type="button"
                  aria-pressed={requestFilter === filter}
                  onClick={() => setRequestFilter(filter)}
                >
                  {FILTER_LABELS[filter]}
                </button>
              ))}
            </div>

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
                          {new Intl.DateTimeFormat('ar-EG', {
                            dateStyle: 'medium',
                            timeStyle: 'short'
                          }).format(new Date(request.created_at))}
                        </p>
                      </div>
                      <span className={`admin-status admin-status--${request.status}`}>
                        {STATUS_LABELS[request.status]}
                      </span>
                    </div>
                    <div className="admin-request__details">
                      <a href={`tel:${request.phone}`} dir="ltr">{request.phone}</a>
                      <a href={`mailto:${request.email}`}>{request.email}</a>
                      <span>{request.service_type}</span>
                    </div>
                    <p className="admin-request__message">{request.message}</p>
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
                  </article>
                ))}
              </div>
            )}
          </section>

          <section className="admin-panel" aria-labelledby="admin-settings-title">
            <div className="admin-panel__header">
              <div>
                <p className="admin-eyebrow">المعلومات العامة</p>
                <h2 className="admin-panel__title" id="admin-settings-title">بيانات التواصل</h2>
                <p className="admin-muted">تظهر التغييرات مباشرة في أقسام الموقع.</p>
              </div>
            </div>

            <form className="admin-form" onSubmit={saveSettings}>
              <label className="form-group">
                <span className="form-label">اسم الدولة المعروض</span>
                <input
                  className="form-control"
                  required
                  maxLength={100}
                  value={settingsForm.countryName}
                  onChange={(event) => updateSettingsField('countryName', event.target.value)}
                />
              </label>
              <label className="form-group">
                <span className="form-label">رمز الدولة (مثل USA أو KSA)</span>
                <input
                  className="form-control"
                  required
                  maxLength={10}
                  value={settingsForm.countryCode}
                  onChange={(event) => updateSettingsField('countryCode', event.target.value)}
                />
              </label>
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

              {settingsMessage && <p className="admin-success" role="status">{settingsMessage}</p>}
              {settingsSaveError && <p className="admin-error" role="alert">{settingsSaveError}</p>}
              <button
                className="btn btn--primary btn--full"
                type="submit"
                disabled={settingsSaving || settingsStatus !== 'ready'}
              >
                {settingsSaving ? 'جارٍ الحفظ...' : 'حفظ بيانات التواصل'}
              </button>
            </form>
          </section>
        </div>
      </div>
    </main>
  );
}
