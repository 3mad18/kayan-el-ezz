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
  const requestIdsRef = useRef<Set<string> | null>(null);
  const requestsLoadingRef = useRef(false);

  const loadRequests = useCallback(async (background = false) => {
    if (!repository || requestsLoadingRef.current) return;
    requestsLoadingRef.current = true;
    if (!background) setRequestsLoading(true);
    setRequestsError('');

    try {
      const nextRequests = await repository.loadRequests();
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

  const deleteRequest = useCallback(async (request: ContactRequest) => {
    if (!repository) return;
    setRequests((current) => current.filter((item) => item.id !== request.id));
    requestIdsRef.current?.delete(request.id);
    setRequestsError('');
    try {
      await repository.deleteRequest(request.id);
    } catch (error) {
      console.warn('Failed to delete contact request.', error);
      setRequests((current) => [request, ...current].sort((a, b) => +new Date(b.created_at) - +new Date(a.created_at)));
      requestIdsRef.current?.add(request.id);
      const err = error as { message?: string; details?: string; hint?: string; code?: string } | null;
      const parts = [err?.message, err?.details, err?.hint, err?.code].filter((v): v is string => typeof v === 'string' && v.trim().length > 0);
      const message = parts.length > 0 ? parts.join(' | ') : 'تعذر حذف الطلب. تأكد من تطبيق سياسة الحذف في Supabase.';
      setRequestsError(message);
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
    loadRequests,
    newRequestsCount,
    updateRequestStatus,
    deleteRequest
  };
}
