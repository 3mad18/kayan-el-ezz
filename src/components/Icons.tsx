import React from 'react';
import type { IconName } from '@/data/site-content';

export function BrandMark(_props: { idSuffix?: string } = {}) {
  return (
    <img src="/images/kayan-logo-mark.png" alt="" aria-hidden="true" />
  );
}

export function ArrowLeftIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M19 12H5" />
      <path d="m11 18-6-6 6-6" />
    </svg>
  );
}

export function ArrowDownIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 5v14" />
      <path d="m6 13 6 6 6-6" />
    </svg>
  );
}

export function MenuIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
      <path d="M4 7h16M4 12h16M10 17h10" />
    </svg>
  );
}

export function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  );
}

export function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="3.5" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  );
}

export function MoonIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 15.2A8.5 8.5 0 0 1 8.8 4a8.5 8.5 0 1 0 11.2 11.2Z" />
    </svg>
  );
}

export function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </svg>
  );
}

export function PhoneIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6.6 3.5h3.2l1.6 4.4-2.2 1.8a12.5 12.5 0 0 0 5.1 5.1l1.8-2.2 4.4 1.6v3.2a2 2 0 0 1-2.2 2C9.8 18.6 5.4 14.2 4.6 5.7a2 2 0 0 1 2-2.2Z" />
    </svg>
  );
}

export function MapPinIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 21s7-5.6 7-11.2A7 7 0 0 0 5 9.8C5 15.4 12 21 12 21Z" />
      <circle cx="12" cy="9.8" r="2.6" />
    </svg>
  );
}

export function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20.5 11.7a8.5 8.5 0 0 1-12.6 7.4L3.5 20.5l1.4-4.2A8.5 8.5 0 1 1 20.5 11.7Z" />
      <path d="M9.4 8.9c.2-.4.4-.4.7-.4h.5c.2 0 .4.1.5.4l.7 1.6c.1.2 0 .5-.1.6l-.5.6c-.1.1-.2.3-.1.5.4.8 1.1 1.5 1.9 2 .2.1.4.1.5-.1l.6-.6c.2-.2.4-.2.6-.1l1.5.7c.3.1.4.3.4.5 0 .7-.4 1.4-1.1 1.6-.6.2-1.4.2-2.7-.4a8.4 8.4 0 0 1-3.4-3c-.8-1.1-1.2-2.1-1.1-2.9.1-.4.3-.8.6-1Z" />
    </svg>
  );
}

export type SocialPlatform = 'instagram' | 'linkedin' | 'facebook';

export function SocialPlatformIcon({ platform }: { platform: SocialPlatform }) {
  if (platform === 'instagram') {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="instagramSocialIconGradient" x1="4" y1="20" x2="20" y2="4" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FEDA75" />
            <stop offset="0.35" stopColor="#FA7E1E" />
            <stop offset="0.65" stopColor="#D62976" />
            <stop offset="1" stopColor="#4F5BD5" />
          </linearGradient>
        </defs>
        <rect x="3.5" y="3.5" width="17" height="17" rx="5" stroke="url(#instagramSocialIconGradient)" strokeWidth="1.8" />
        <circle cx="12" cy="12" r="4" stroke="url(#instagramSocialIconGradient)" strokeWidth="1.8" />
        <circle cx="17.7" cy="6.5" r="1.1" fill="#D62976" />
      </svg>
    );
  }

  if (platform === 'facebook') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M13.35 21v-8.2h2.8l.42-3.2h-3.22V7.55c0-.93.26-1.56 1.61-1.56h1.72V3.13A22.7 22.7 0 0 0 14.17 3c-2.49 0-4.19 1.52-4.19 4.31V9.6H7.16v3.2h2.82V21h3.37Z" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M19.45 3H4.55C3.69 3 3 3.68 3 4.52v14.96c0 .84.69 1.52 1.55 1.52h14.9c.86 0 1.55-.68 1.55-1.52V4.52c0-.84-.69-1.52-1.55-1.52ZM8.35 18.3H5.52V9.6h2.83v8.7ZM6.94 8.41a1.64 1.64 0 1 1 0-3.28 1.64 1.64 0 0 1 0 3.28Zm12.01 9.89h-2.82v-4.23c0-1.01-.02-2.3-1.4-2.3-1.4 0-1.61 1.09-1.61 2.23v4.3h-2.82V9.6h2.7v1.19h.04c.38-.7 1.3-1.43 2.67-1.43 2.86 0 3.39 1.88 3.39 4.33v4.61Z" />
    </svg>
  );
}

export function DomainIcon({ name }: { name: IconName }) {
  switch (name) {
    case 'layers':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m12 3 9 5-9 5-9-5 9-5Z" />
          <path d="m3 12.5 9 5 9-5" />
          <path d="m3 17 9 5 9-5" />
        </svg>
      );
    case 'globe':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18" />
          <path d="M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
        </svg>
      );
    case 'shield':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 3 4.5 6.2v5.6c0 4.6 3.1 8.4 7.5 9.7 4.4-1.3 7.5-5.1 7.5-9.7V6.2L12 3Z" />
          <path d="m9.2 12.1 2 2 3.8-4" />
        </svg>
      );
    case 'clock':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7.5V12l3 2" />
        </svg>
      );
    case 'users':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="9.5" cy="7.75" r="3.25" fill="currentColor" fillOpacity="0.14" />
          <path d="M3.5 19.25v-1.25a4.5 4.5 0 0 1 4.5-4.5h3a4.5 4.5 0 0 1 4.5 4.5v1.25" />
          <circle cx="17.25" cy="8.5" r="2.25" />
          <path d="M17.25 13.75a3.75 3.75 0 0 1 3.25 3.7v1.8" />
        </svg>
      );
    case 'chart':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3.5" y="13.5" width="3.5" height="6" rx="1" fill="currentColor" fillOpacity="0.14" />
          <rect x="10.25" y="10.5" width="3.5" height="9" rx="1" fill="currentColor" fillOpacity="0.14" />
          <rect x="17" y="6.5" width="3.5" height="13" rx="1" fill="currentColor" fillOpacity="0.14" />
          <path d="m4.5 9.5 5-3.5 4 2.5 5.5-4" />
          <path d="M16 4.5h3v3" />
        </svg>
      );
    case 'blueprint':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3.5" y="4.5" width="17" height="15" rx="1.8" />
          <path d="M9 4.5v15" />
          <path d="M3.5 11h17" />
          <path d="M14.5 11v8.5" />
          <circle cx="6.2" cy="7.8" r="0.8" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'code':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="4.5" width="18" height="15" rx="3" fill="currentColor" fillOpacity="0.1" />
          <path d="m9.25 9.75-2.5 2.25 2.5 2.25" />
          <path d="m14.75 9.75 2.5 2.25-2.5 2.25" />
          <path d="m12.8 8.75-1.6 6.5" />
        </svg>
      );
    case 'headset':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4.5 13v-1a7.5 7.5 0 0 1 15 0v1" />
          <rect x="3.5" y="12" width="3.5" height="5.5" rx="1.75" fill="currentColor" fillOpacity="0.14" />
          <rect x="17" y="12" width="3.5" height="5.5" rx="1.75" fill="currentColor" fillOpacity="0.14" />
          <path d="M18.75 17.5a3.25 3.25 0 0 1-3.25 3h-2" />
          <circle cx="12" cy="20.5" r="1.25" fill="currentColor" />
        </svg>
      );
    case 'award':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="9.5" r="5.5" />
          <path d="M8.8 14.3 7.5 21l4.5-2.4 4.5 2.4-1.3-6.7" />
        </svg>
      );
    case 'sliders':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="6.25" cy="6.25" r="2.25" fill="currentColor" fillOpacity="0.14" />
          <circle cx="17.75" cy="6.25" r="2.25" fill="currentColor" fillOpacity="0.14" />
          <circle cx="12" cy="17.75" r="2.5" fill="currentColor" fillOpacity="0.14" />
          <path d="M8.5 6.25h7" />
          <path d="M7.5 8.15 10.6 15.5" />
          <path d="M16.5 8.15 13.4 15.5" />
        </svg>
      );
    case 'zap':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M13 2.5 5 13.5h6.5L10.5 21.5 19 10.5h-6.5l.5-8Z" />
        </svg>
      );
    case 'trendingUp':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m4 17 5.5-5.5 3.5 3.5 7-7" />
          <path d="M15 8h5v5" />
        </svg>
      );
    case 'compass':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path d="m15.5 8.5-2.2 4.8-4.8 2.2 2.2-4.8 4.8-2.2Z" />
        </svg>
      );
    case 'checkCircle':
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path d="m8.8 12.2 2.2 2.2 4.4-4.6" />
        </svg>
      );
  }
}
