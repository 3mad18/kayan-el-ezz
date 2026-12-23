'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { SITE_CONTENT, type EditableServiceContent, type HeroContent, type SocialLinks } from '@/data/site-content';
import { getSupabaseBrowserClient, getSupabaseConfigurationError } from '@/lib/supabase';
import { useContactSettings } from './ContactSettingsProvider';

type RequestStatus = 'new' | 'contacted' | 'completed';
type RequestFilter = 'all' | RequestStatus;
type DashboardTab = 'requests' | 'settings' | 'content';
type AdminAccess = 'checking' | 'allowed' | 'denied';

interface ContactRequest {
  id: string;
  full_name: string;
  phone: string;
  email: string | null;
  country: string | null;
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
  whatsappDefaultMessage: string;
  socialLinks: SocialLinks;
}

interface ContentForm {
  hero: HeroContent;
  services: EditableServiceContent[];
}

interface NewServiceForm {
  title: string;
  shortDesc: string;
  fullOverview: string;
  impact: string;
}

type EditableServiceField = 'title' | 'shortDesc' | 'fullOverview' | 'impact';

const EMPTY_NEW_SERVICE: NewServiceForm = {
  title: '',
  shortDesc: '',
  fullOverview: '',
  impact: ''
};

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
    whatsappNumber: settings.whatsappNumber,
    whatsappDefaultMessage: settings.whatsappDefaultMsg,
    socialLinks: { ...settings.socialLinks }
  };
}

function getContentForm(
  siteContent: ReturnType<typeof useContactSettings>['siteContent'],
  settings: ReturnType<typeof useContactSettings>['settings']
): ContentForm {
  return {
    hero: { ...siteContent.hero },
    services: siteContent.services.map((service) => ({ ...service }))
  };
}

function getAdminAuthEmail(username: string) {
  return `${username.trim().toLowerCase()}@kayan-el-ezz.local`;
}

function escapeCsvCell(value: string) {
  const safeValue = /^[\s]*[=+\-@]/.test(value) ? `'${value}` : value;
  return `"${safeValue.replace(/"/g, '""')}"`;
}

function exportRequestsCsv(requests: ContactRequest[]) {
  const rows = [
    ['الاسم', 'الهاتف', 'البريد الإلكتروني', 'الدولة', 'الخدمة', 'الرسالة', 'الحالة', 'تاريخ الطلب'],
    ...requests.map((request) => [
      request.full_name,
      request.phone,
      request.email ?? '',
      request.country ?? '',
      request.service_type,
      request.message,
      STATUS_LABELS[request.status],
      new Date(request.created_at).toLocaleString('ar-EG')
    ])
  ];
  const csv = `\uFEFF${rows.map((row) => row.map(escapeCsvCell).join(',')).join('\r\n')}`;
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `kayan-requests-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function AdminDashboard() {
  const supabase = getSupabaseBrowserClient();
  const {
    settings,
    siteContent,
    siteContentReady,
    siteContentError,
    status: settingsStatus,
    error: settingsError,
    refreshSettings
  } = useContactSettings();

  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [adminAccess, setAdminAccess] = useState<AdminAccess>('checking');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [isSigningIn, setIsSigningIn] = useState(false);

  const [requests, setRequests] = useState<ContactRequest[]>([]);
  const [requestFilter, setRequestFilter] = useState<RequestFilter>('all');
  const [requestSearch, setRequestSearch] = useState('');
  const [newRequestAlert, setNewRequestAlert] = useState(0);
  const [requestsLoading, setRequestsLoading] = useState(false);
  const [requestsError, setRequestsError] = useState('');
  const requestIdsRef = useRef<Set<string> | null>(null);
  const requestsLoadingRef = useRef(false);
  const [settingsForm, setSettingsForm] = useState<SettingsForm>(() => getSettingsForm(settings));
  const [settingsSaving, setSettingsSaving] = useState(false);
  const [settingsMessage, setSettingsMessage] = useState('');
  const [settingsSaveError, setSettingsSaveError] = useState('');
  const [contentForm, setContentForm] = useState<ContentForm>(() => getContentForm(siteContent, settings));
  const [contentSaving, setContentSaving] = useState(false);
  const [contentMessage, setContentMessage] = useState('');
  const [contentSaveError, setContentSaveError] = useState('');
  const [newServiceForm, setNewServiceForm] = useState<NewServiceForm>(EMPTY_NEW_SERVICE);
  const [selectedServiceId, setSelectedServiceId] = useState(() => siteContent.services[0]?.id ?? '');
  const [serviceDetailsOpen, setServiceDetailsOpen] = useState(false);
  const [newServiceFormOpen, setNewServiceFormOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<DashboardTab>('requests');

  const TAB_ORDER: DashboardTab[] = ['requests', 'settings', 'content'];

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

  useEffect(() => {
    setSettingsForm(getSettingsForm(settings));
    setContentForm(getContentForm(siteContent, settings));
    setSelectedServiceId((current) =>
      siteContent.services.some((service) => service.id === current)
        ? current
        : siteContent.services[0]?.id ?? ''
    );
  }, [settings, siteContent]);

  const selectedService = contentForm.services.find((service) => service.id === selectedServiceId)
    ?? contentForm.services[0]
    ?? null;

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

  const loadRequests = useCallback(async (background = false) => {
    if (!supabase || requestsLoadingRef.current) return;
    requestsLoadingRef.current = true;
    if (!background) setRequestsLoading(true);
    setRequestsError('');

    try {
      const { data, error } = await supabase
        .from('contact_requests')
        .select('id, full_name, phone, email, country, service_type, message, status, created_at')
        .order('created_at', { ascending: false })
        .limit(100);

      if (error) throw error;
      const nextRequests = (data ?? []) as ContactRequest[];
      const previousIds = requestIdsRef.current;
      if (previousIds) {
        const addedNewRequests = nextRequests.filter(
          (request) => request.status === 'new' && !previousIds.has(request.id)
        ).length;
        if (addedNewRequests > 0) setNewRequestAlert((count) => count + addedNewRequests);
      }
      requestIdsRef.current = new Set(nextRequests.map((request) => request.id));
      setRequests(nextRequests);
    } catch (error) {
      console.error('Failed to load contact requests.', error);
      setRequestsError('تعذر تحميل الطلبات. تحقق من اتصال Supabase وصلاحيات المدير.');
    } finally {
      requestsLoadingRef.current = false;
      if (!background) setRequestsLoading(false);
    }
  }, [supabase]);

  useEffect(() => {
    if (adminAccess === 'allowed') void loadRequests();
  }, [adminAccess, loadRequests]);

  useEffect(() => {
    if (adminAccess !== 'allowed') return;

    const refreshVisibleRequests = () => {
      if (document.visibilityState === 'visible') void loadRequests(true);
    };
    const intervalId = window.setInterval(refreshVisibleRequests, 60_000);
    document.addEventListener('visibilitychange', refreshVisibleRequests);
    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', refreshVisibleRequests);
    };
  }, [adminAccess, loadRequests]);

  const visibleRequests = useMemo(
    () => {
      const query = requestSearch.trim().toLocaleLowerCase();
      return requests.filter((request) => {
        const matchesStatus = requestFilter === 'all' || request.status === requestFilter;
        const matchesSearch = !query || [
          request.full_name,
          request.phone,
          request.email ?? '',
          request.country ?? '',
          request.service_type,
          request.message
        ].some((value) => value.toLocaleLowerCase().includes(query));
        return matchesStatus && matchesSearch;
      });
    },
    [requests, requestFilter, requestSearch]
  );
  const newRequestsCount = requests.filter((request) => request.status === 'new').length;

  async function handleSignIn(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) return;
    if (!/^[A-Za-z0-9._-]{3,32}$/.test(username.trim())) {
      setLoginError('يرجى إدخال اسم مستخدم صحيح بالحروف أو الأرقام.');
      return;
    }

    setIsSigningIn(true);
    setLoginError('');
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: getAdminAuthEmail(username),
        password
      });

      if (error) throw error;
      setSession(data.session);
      setPassword('');
    } catch (error) {
      console.error('Admin sign-in failed.', error);
      setLoginError('تعذر تسجيل الدخول. تحقق من اسم المستخدم وكلمة المرور.');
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
    const whatsappDefaultMessage = settingsForm.whatsappDefaultMessage.trim();
    if (whatsappDefaultMessage.length < 5 || whatsappDefaultMessage.length > 500) {
      setSettingsSaveError('رسالة واتساب يجب أن تكون بين 5 و500 حرف.');
      return;
    }
    for (const [platform, link] of Object.entries(settingsForm.socialLinks)) {
      const trimmedLink = link.trim();
      if (!trimmedLink) continue;
      try {
        if (new URL(trimmedLink).protocol !== 'https:') throw new Error('Invalid social URL');
      } catch {
        const platformName = platform === 'linkedin' ? 'لينكدإن' : platform === 'instagram' ? 'إنستغرام' : 'فيسبوك';
        setSettingsSaveError(`أدخل رابط ${platformName} كاملًا ويبدأ بـ https://`);
        return;
      }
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
          whatsapp_number: whatsappNumber,
          whatsapp_default_message: whatsappDefaultMessage,
          social_links: Object.fromEntries(
            Object.entries(settingsForm.socialLinks).map(([platform, link]) => [platform, link.trim()])
          )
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

  function updateHeroField(field: keyof HeroContent, value: string) {
    setContentForm((current) => ({ ...current, hero: { ...current.hero, [field]: value } }));
    setContentMessage('');
    setContentSaveError('');
  }

  function updateServiceField(id: string, field: EditableServiceField, value: string) {
    setContentForm((current) => ({
      ...current,
      services: current.services.map((service) => service.id === id ? { ...service, [field]: value } : service)
    }));
    setContentMessage('');
    setContentSaveError('');
  }

  function updateServiceVisibility(id: string, visible: boolean) {
    setContentForm((current) => ({
      ...current,
      services: current.services.map((service) => service.id === id ? { ...service, visible } : service)
    }));
    setContentMessage('');
    setContentSaveError('');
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
    setContentMessage('');
    setContentSaveError('');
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
    setContentMessage('');
    setContentSaveError('');
  }

  function updateSettingsSocialLink(field: keyof SocialLinks, value: string) {
    setSettingsForm((current) => ({
      ...current,
      socialLinks: { ...current.socialLinks, [field]: value }
    }));
    setSettingsMessage('');
    setSettingsSaveError('');
  }

  async function saveContent(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) return;

    const hero: HeroContent = {
      eyebrow: contentForm.hero.eyebrow.trim(),
      titleLine1: contentForm.hero.titleLine1.trim(),
      titleLine2: contentForm.hero.titleLine2.trim(),
      description: contentForm.hero.description.trim(),
      servicesButtonLabel: contentForm.hero.servicesButtonLabel.trim(),
      consultButtonLabel: contentForm.hero.consultButtonLabel.trim()
    };
    const visibleServices = contentForm.services.filter((service) => service.visible);
    if (visibleServices.length === 0) {
      setContentSaveError('أظهر خدمة واحدة على الأقل قبل الحفظ.');
      return;
    }
    if (
      !hero.eyebrow || !hero.titleLine1 || !hero.titleLine2 ||
      hero.description.length < 20 || !hero.servicesButtonLabel || !hero.consultButtonLabel
    ) {
      setContentSaveError('أكمل نصوص الواجهة الرئيسية، ويجب ألا يقل الوصف عن 20 حرفًا.');
      return;
    }
    if (contentForm.services.some((service) =>
      !service.title.trim() || !service.shortDesc.trim() ||
      !service.fullOverview.trim() || !service.impact.trim()
    )) {
      setContentSaveError('أكمل اسم ووصف كل خدمة ونص الأثر قبل الحفظ.');
      return;
    }

    setContentSaving(true);
    setContentMessage('');
    setContentSaveError('');
    try {
      const { data, error } = await supabase
        .from('site_settings')
        .update({
          hero_content: hero,
          service_content: contentForm.services.map(({ id, number, visible, title, shortDesc, fullOverview, impact }) => ({
            id,
            number,
            visible,
            title: title.trim(),
            shortDesc: shortDesc.trim(),
            fullOverview: fullOverview.trim(),
            impact: impact.trim()
          }))
        })
        .eq('id', 1)
        .select('id')
        .maybeSingle();

      if (error) throw error;
      if (!data) throw new Error('No site content row was updated.');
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
            <img src="/images/kayan-logo-transparent.png" alt="" />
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
                onClick={() => exportRequestsCsv(visibleRequests)}
                disabled={visibleRequests.length === 0}
              >
                تحميل النتائج لبرنامج Excel
              </button>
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
                      {request.email && <a href={`mailto:${request.email}`}>{request.email}</a>}
                      {request.country && <span>{request.country}</span>}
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
