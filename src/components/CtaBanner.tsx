import React from 'react';
import { buildWhatsAppUrl } from '@/data/site-content';
import { ArrowLeftIcon, WhatsAppIcon } from './Icons';
import { Reveal } from './Reveal';

export function CtaBanner() {
  const waUrl = buildWhatsAppUrl();

  return (
    <section className="cta-section" aria-labelledby="cta-title">
      <div className="cta-section__media" aria-hidden="true">
        <img
          src="/images/cta-horizon.jpg"
          alt=""
          width={1408}
          height={792}
          loading="lazy"
          decoding="async"
        />
        <div className="cta-section__overlay" />
      </div>

      <Reveal className="container cta-section__content">
        <p className="eyebrow" style={{ justifyContent: 'center' }}>
          ابدأ شراكتك معنا
        </p>
        <h2 className="cta-section__title" id="cta-title">
          هل تبحث عن شريك يساعدك على <span className="text-gold-gradient">تطوير أعمالك؟</span>
        </h2>
        <p className="cta-section__desc">
          دعنا نستمع إلى احتياجات مؤسستك ونصمم لك الحل الأنسب من خدمات التوظيف والمبيعات والهندسة
          والتكنولوجيا بدقة واحترافية.
        </p>
        <div className="cta-section__actions">
          <a href="#contact" className="btn btn--primary btn--lg">
            <span>تواصل معنا مباشرة</span>
            <span className="btn__icon btn__arrow">
              <ArrowLeftIcon />
            </span>
          </a>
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
        </div>
      </Reveal>
    </section>
  );
}
