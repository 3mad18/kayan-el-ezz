'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

export type ToastVariant = 'success' | 'error';

export interface TimedToastState {
  visible: boolean;
  message: string;
  variant: ToastVariant;
}

export function useTimedToast(duration = 4200) {
  const [toast, setToast] = useState<TimedToastState>({ visible: false, message: '', variant: 'success' });
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const notify = useCallback((message: string, variant: ToastVariant = 'success') => {
    setToast({ visible: true, message, variant });
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      setToast((current) => ({ ...current, visible: false }));
    }, duration);
  }, [duration]);

  useEffect(() => () => {
    if (timerRef.current) clearTimeout(timerRef.current);
  }, []);

  return { toast, notify };
}
