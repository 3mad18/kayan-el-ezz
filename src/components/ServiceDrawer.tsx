'use client';

import React, { useEffect, useRef } from 'react';
import { SITE_CONTENT, type ServiceItem } from '@/data/site-content';
import { buildWhatsAppUrl } from '@/lib/whatsapp';
import { ArrowLeftIcon, CloseIcon, DomainIcon, WhatsAppIcon } from './Icons';
import { useContactSettings } from './ContactSettingsProvider';

interface ServiceDrawerProps {
  service: ServiceItem | null;
  onClose: () => void;
  onOrderService: (serviceTitle: string) => void;
}

export function ServiceDrawer({ service, onClose, onOrderService }: ServiceDrawerProps) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const isOpen = Boolean(service);
  const { settings } = useContactSettings();

  useEffect(() => {
    if (!isOpen) return;

    document.body.classList.add('is-locked');
    const timer = setTimeout(() => closeBtnRef.current?.focus(), 60);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);

    return () => {
      clearTimeout(timer);
      document.removeEventListener('keydown', onKeyDown);
      document.body.classList.remove('is-locked');
    };
  }, [isOpen, onClose]);

  const waUrl = service
    ? buildWhatsAppUrl(`السلام عليكم، أرغب في الاستفسار عن خدمة: ${service.title}`, settings)
    : null;

  return (
    <div className={`drawer ${isOpen ? 'is-open' : ''}`} aria-hidden={!isOpen}>
      <div className="drawer__backdrop" onClick={onClose} />
      <div className="drawer__panel" role="dialog" aria-modal="true" aria-labelledby="drawer-title">
        <div className="drawer__head">
          <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--gold-300)' }}>
            تفاصيل الخدمة
          </span>
          <button
            ref={closeBtnRef}
            type="button"
            className="icon-close"
            aria-label="إغلاق نافذة التفاصيل"
            onClick={onClose}
          >
            <CloseIcon />
          </button>
        </div>

        <div className="drawer__body">
          {service && (
            <>
              <div className="drawer__badge">
                <span>الخدمة {service.number}</span>
                <span>·</span>
                <span>منظومة {SITE_CONTENT.brand.nameAr}</span>
              </div>
              <h2 className="drawer__title" id="drawer-title">
                {service.title}
              </h2>
              <p className="drawer__desc">{service.fullOverview}</p>

              {service.subServices.length > 0 && (
                <>
                  <h3 className="drawer__subtitle">
                    <span>نطاق الخدمات الفرعية</span>
                  </h3>
                  <ul className="drawer__list">
                    {service.subServices.map((item) => (
                      <li key={item} className="drawer__list-item">
                        <DomainIcon name="checkCircle" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </>
              )}

              <div className="drawer__highlight">
                <div className="drawer__highlight-title">الأثر على أعمالك</div>
                <p>{service.impact}</p>
              </div>
            </>
          )}
        </div>

        <div className="drawer__foot">
          <button
            type="button"
            className="btn btn--primary"
            onClick={() => service && onOrderService(service.title)}
          >
            <span>اطلب هذه الخدمة الآن</span>
            <span className="btn__icon btn__arrow">
              <ArrowLeftIcon />
            </span>
          </button>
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
              <span>استفسر عبر واتساب</span>
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
