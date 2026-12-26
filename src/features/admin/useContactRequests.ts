'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ContactRequestsRepository } from './admin-repository';
import type { ContactRequest, RequestFilter, RequestStatus } from './types';

export function useContactRequests(repository: ContactRequestsRepository | null, enabled: boolean) {
  const [requests, setRequests] = useState<ContactRequest[]>([]);
  const [requestFilter, setRequestFilter] = useState<RequestFilter>('all');
  const [requestSearch, setRequestSearch] = useState('');
  const [newRequestAlert, setNewRequestAlert] = useState(0);
  const [requestsLoading, setRequestsLoading] = useState(false);
  const [requestsError, setRequestsError] = useState('');
  const [requestsSuccess, setRequestsSuccess] = useState('');
  const [deletingIds, setDeletingIds] = useState<string[]>([]);
  const requestIdsRef = useRef<Set<string> | null>(null);
  const requestsLoadingRef = useRef(false);
  const deletingIdsRef = useRef<Set<string>>(new Set());

  const loadRequests = useCallback(async (background = false) => {
    if (!repository || requestsLoadingRef.current) return;
    requestsLoadingRef.current = true;
    if (!background) setRequestsLoading(true);
    setRequestsError('');

    try {
      const nextRequests = await repository.loadRequests();
      const filteredNext = nextRequests.filter((request) => !deletingIdsRef.current.has(request.id));
      const previousIds = requestIdsRef.current;
      if (previousIds) {
        const addedNewRequests = filteredNext.filter(
          (request) => request.status === 'new' && !previousIds.has(request.id)
        ).length;
        if (addedNewRequests > 0) setNewRequestAlert((count) => count + addedNewRequests);
      }
      requestIdsRef.current = new Set(filteredNext.map((request) => request.id));
      setRequests(filteredNext);
    } catch (error) {
      console.error('Failed to load contact requests.', error);
      setRequestsError('تعذر تحميل الطلبات. تحقق من اتصال Supabase وصلاحيات المدير.');
    } finally {
      requestsLoadingRef.current = false;
      if (!background) setRequestsLoading(false);
    }
  }, [repository]);

  useEffect(() => {
    if (enabled) void loadRequests();
  }, [enabled, loadRequests]);

  useEffect(() => {
    if (!enabled) return;

    const refreshVisibleRequests = () => {
      if (document.visibilityState === 'visible') void loadRequests(true);
    };
    const intervalId = window.setInterval(refreshVisibleRequests, 60_000);
    document.addEventListener('visibilitychange', refreshVisibleRequests);
    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', refreshVisibleRequests);
    };
  }, [enabled, loadRequests]);

  const visibleRequests = useMemo(() => {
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
  }, [requests, requestFilter, requestSearch]);

  const newRequestsCount = useMemo(
    () => requests.filter((request) => request.status === 'new').length,
    [requests]
  );

  const updateRequestStatus = useCallback(async (request: ContactRequest, status: RequestStatus) => {
    if (!repository) return;
    const previousStatus = request.status;
    setRequests((current) => current.map((item) => item.id === request.id ? { ...item, status } : item));
    setRequestsError('');
    setRequestsSuccess('');

    try {
      await repository.updateRequestStatus(request.id, status);
    } catch (error) {
      console.error('Failed to update contact request status.', error);
      setRequests((current) =>
        current.map((item) => item.id === request.id ? { ...item, status: previousStatus } : item)
      );
      setRequestsError('تعذر تحديث حالة الطلب. حاول مرة أخرى.');
    }
  }, [repository]);

  const deleteRequest = useCallback(async (request: ContactRequest): Promise<boolean> => {
    if (!repository || deletingIdsRef.current.has(request.id)) return false;
    deletingIdsRef.current.add(request.id);
    setDeletingIds(Array.from(deletingIdsRef.current));
    setRequestsError('');
    setRequestsSuccess('');

    try {
      await repository.deleteRequest(request.id);
      setRequests((current) => current.filter((item) => item.id !== request.id));
      requestIdsRef.current?.delete(request.id);
      setRequestsSuccess(`تم حذف طلب ${request.full_name} بنجاح.`);
      return true;
    } catch (error) {
      console.warn('Failed to delete contact request.', error);
      const err = error as { message?: string; details?: string; hint?: string; code?: string } | null;
      if (err?.code === '42501') {
        setRequestsError('لا توجد صلاحية لحذف الطلبات في Supabase. شغّل ملف التحديث 20261226120000_allow_admin_delete_contact_requests.sql ثم أعد المحاولة.');
      } else {
        const parts = [err?.message, err?.details, err?.hint, err?.code].filter((v): v is string => typeof v === 'string' && v.trim().length > 0);
        const message = parts.length > 0 ? parts.join(' | ') : 'تعذر حذف الطلب. تأكد من تطبيق سياسة الحذف في Supabase.';
        setRequestsError(message);
      }
      return false;
    } finally {
      deletingIdsRef.current.delete(request.id);
      setDeletingIds(Array.from(deletingIdsRef.current));
    }
  }, [repository]);

  return {
    requests,
    visibleRequests,
    requestFilter,
    setRequestFilter,
    requestSearch,
    setRequestSearch,
    newRequestAlert,
    setNewRequestAlert,
    requestsLoading,
    requestsError,
    requestsSuccess,
    setRequestsSuccess,
    deletingIds,
    loadRequests,
    newRequestsCount,
    updateRequestStatus,
    deleteRequest
  };
}
