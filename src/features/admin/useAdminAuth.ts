'use client';

import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import type { Session } from '@supabase/supabase-js';
import type { AdminAuthRepository } from './admin-repository';
import type { AdminAccess } from './types';

export function useAdminAuth(repository: AdminAuthRepository | null) {
  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [adminAccess, setAdminAccess] = useState<AdminAccess>('checking');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [isSigningIn, setIsSigningIn] = useState(false);

  useEffect(() => {
    if (!repository) {
      setAuthLoading(false);
      return;
    }

    let active = true;
    const loadSession = async () => {
      try {
        const session = await repository.getSession();
        if (!active) return;
        setSession(session);
      } catch (error) {
        if (!active) return;
        console.error('Failed to restore the admin session.', error);
        setLoginError('تعذر التحقق من جلسة الإدارة. أعد تحميل الصفحة وحاول مرة أخرى.');
      } finally {
        if (active) setAuthLoading(false);
      }
    };

    void loadSession();
    const unsubscribe = repository.onSessionChange((nextSession) => {
      if (!active) return;
      setSession(nextSession);
      setAuthLoading(false);
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [repository]);

  useEffect(() => {
    if (!repository || !session) {
      setAdminAccess('checking');
      return;
    }

    let active = true;
    setAdminAccess('checking');

    const checkAdminAccess = async () => {
      try {
        if (!repository) throw new Error('Admin services are unavailable.');
        const hasAccess = await repository.hasAdminAccess(session.user.id);
        if (!active) return;

        if (!hasAccess) {
          setAdminAccess('denied');
          setLoginError('هذا الحساب ليس لديه صلاحية إدارة الموقع.');
          await repository.signOut();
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
  }, [repository, session]);

  async function handleSignIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!repository) return;
    if (!/^[A-Za-z0-9._-]{3,32}$/.test(username.trim())) {
      setLoginError('يرجى إدخال اسم مستخدم صحيح بالحروف أو الأرقام.');
      return;
    }

    setIsSigningIn(true);
    setLoginError('');
    try {
      setSession(await repository.signIn(username, password));
      setPassword('');
    } catch (error) {
      console.error('Admin sign-in failed.', error);
      setLoginError('تعذر تسجيل الدخول. تحقق من اسم المستخدم وكلمة المرور.');
    } finally {
      setIsSigningIn(false);
    }
  }

  async function handleSignOut() {
    if (!repository) return;
    try {
      await repository.signOut();
      setSession(null);
      setAdminAccess('checking');
    } catch (error) {
      console.error('Admin sign-out failed.', error);
      setLoginError('تعذر تسجيل الخروج. حاول مرة أخرى.');
    }
  }

  return {
    session,
    authLoading,
    adminAccess,
    username,
    setUsername,
    password,
    setPassword,
    loginError,
    setLoginError,
    isSigningIn,
    handleSignIn,
    handleSignOut
  };
}
