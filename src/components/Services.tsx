'use client';

import React from 'react';
import { SITE_CONTENT } from '@/data/site-content';
import { ArrowLeftIcon, DomainIcon } from './Icons';
import { Reveal } from './Reveal';

interface ServicesProps {
  onOpenService: (serviceId: string) => void;
}

export function Services({ onOpenService }: ServicesProps) {
  return (
    <section className="section services-section" id="services" aria-labelledby="services-title">
      <div className="container">
        <Reveal className="section-header">
          <p className="eyebrow">خدماتنا</p>
          <h2 className="section-title" id="services-title">
            خمسة مسارات <span className="text-gold">ذكية ومتصلة</span> لتطوير أعمالك
          </h2>
          <p className="section-lead">
            صممنا خدماتنا لتعمل كمنظومة مترابطة تجمع الطاقات البشرية والأدوات الرقمية، مع مرونة كاملة
            في اختيار مسار واحد أو بناء تجربة تشغيل متكاملة.
          </p>
        </Reveal>

        <div className="services-grid">
          {SITE_CONTENT.services.map((service) => (
            <article key={service.id} className="service-card">
              <div className="service-card__top">
                <div className="icon-tile">
                  <DomainIcon name={service.icon} />
                </div>
                <span className="service-card__num">{service.number}</span>
              </div>
              <h3 className="service-card__title">{service.title}</h3>
              <p className="service-card__desc">{service.shortDesc}</p>
              <ul className="service-card__list" aria-label="أهم الخدمات الفرعية">
                {service.subServices.map((item) => (
                  <li key={item} className="service-card__item">
                    <span className="service-card__dot" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <div className="service-card__footer">
                <button
                  type="button"
                  className="service-card__cta"
                  onClick={() => onOpenService(service.id)}
                  aria-label={`اكتشف المزيد عن ${service.title}`}
                >
                  <span>اكتشف المزيد</span>
                  <ArrowLeftIcon />
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
