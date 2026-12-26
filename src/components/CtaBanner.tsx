'use client';

import React from 'react';
import { buildWhatsAppUrl } from '@/lib/whatsapp';
import { ArrowDownIcon, WhatsAppIcon } from './Icons';
import { Reveal } from './Reveal';
import { useContactSettings } from './ContactSettingsProvider';
import { EngagementDurations } from './EngagementDurations';

export function CtaBanner() {
  const { settings } = useContactSettings();
  const waUrl = buildWhatsAppUrl(undefined, settings);

  return (
    <section className="section cta-section" aria-labelledby="cta-title">
      <div className="cta-section__media" aria-hidden="true">
        <div className="cta-section__grid" />
        <div className="cta-section__overlay" />
      </div>

      <Reveal className="container cta-section__content">
        <h2 className="cta-section__title" id="cta-title">
          هل تبحث عن شريك يساعدك على <span className="text-gold-gradient">تطوير أعمالك؟</span>
        </h2>
        <p className="cta-section__desc">
          دعنا نستمع إلى احتياجات مؤسستك ونصمم لك حلًا رقميًا يناسب التوظيف والمبيعات والأتمتة
          وتطوير الأنظمة بدقة واحترافية.
        </p>
        <EngagementDurations />
        <div className="cta-section__actions">
          {waUrl && (
            <a
              href={waUrl}
              className="btn btn--whatsapp btn--lg"
              target="_blank"
              rel="noopener noreferrer"
            >
              <span className="btn__icon">
                <WhatsAppIcon />
              </span>
              <span>محادثة عبر واتساب</span>
            </a>
          )}
          <a href="#contact" className="btn btn--primary btn--lg">
            <span>تواصل معنا مباشرة</span>
            <span className="btn__icon btn__arrow--down">
              <ArrowDownIcon />
            </span>
          </a>
        </div>
      </Reveal>
    </section>
  );
}
