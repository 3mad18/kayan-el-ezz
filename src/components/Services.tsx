'use client';

import React from 'react';
import { ArrowLeftIcon, DomainIcon } from './Icons';
import { Reveal } from './Reveal';
import { useContactSettings } from './ContactSettingsProvider';

interface ServicesProps {
  onOpenService: (serviceId: string) => void;
}

export function Services({ onOpenService }: ServicesProps) {
  const { siteContent } = useContactSettings();
  const services = siteContent.services.filter((service) => service.visible);
  const serviceCount = new Intl.NumberFormat('ar-EG').format(services.length);

  return (
    <section className="section services-section" id="services" aria-labelledby="services-title">
      <div className="container">
        <Reveal className="section-header">
          <h2 className="section-title" id="services-title">
            {serviceCount} مسارات <span className="text-gold">ذكية ومتصلة</span> لتطوير أعمالك
          </h2>
          <p className="section-lead">
            حلول مترابطة تجمع الكفاءات والأدوات الرقمية لدعم نمو أعمالك.
          </p>
        </Reveal>

        <div className="services-grid">
          {services.map((service) => (
            <article key={service.id} className="service-card">
              <div className="service-card__top">
                <div className="icon-tile">
                  <DomainIcon name={service.icon} />
                </div>
                <span className="service-card__num">{service.number}</span>
              </div>
              <h3 className="service-card__title">{service.title}</h3>
              <p className="service-card__desc">{service.shortDesc}</p>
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
