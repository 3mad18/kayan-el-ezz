'use client';

import React from 'react';
import { CloseIcon, DomainIcon } from './Icons';

interface ToastProps {
  visible: boolean;
  message: string;
  variant: 'success' | 'error';
}

export function Toast({ visible, message, variant }: ToastProps) {
  return (
    <div
      className={`toast ${visible ? 'is-visible' : ''} ${variant === 'error' ? 'toast--error' : ''}`}
      role="status"
      aria-live="polite"
    >
      {variant === 'error' ? <CloseIcon /> : <DomainIcon name="checkCircle" />}
      <span>{message}</span>
    </div>
  );
}
