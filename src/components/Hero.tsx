'use client';

import React from 'react';
import { SITE_CONTENT } from '@/data/site-content';
import { ArrowLeftIcon, DomainIcon } from './Icons';

interface HeroProps {
  onOpenService: (serviceId: string) => void;
}

export function Hero({ onOpenService }: HeroProps) {
  return (
    <section className="hero" id="home" aria-labelledby="hero-title">
      <div className="hero__media" aria-hidden="true">
        <img
          src="/images/hero-architecture.jpg"
          alt=""
          className="hero__image"
          width={1408}
          height={792}
          decoding="async"
          fetchPriority="high"
        />
        <div className="hero__overlay" />
        <div className="hero__glow" />
      </div>

      <div className="container hero__inner">
        <div className="hero__content">
          <p className="hero__eyebrow">
            <span className="hero__eyebrow-dot" aria-hidden="true" />
            <span>منظومة حلول الأعمال والهندسة والتقنية</span>
          </p>

          <h1 className="hero__title" id="hero-title">
            حلول متكاملة...
            <span className="hero__title-accent text-gold-gradient">تصنع الفرق في أعمالك</span>
          </h1>

          <p className="hero__desc">
            نقدم لك منظومة متكاملة من حلول التوظيف والمبيعات والهندسة والتكنولوجيا، لنساعدك على تطوير
            أعمالك وتحقيق أهدافك بكفاءة واحترافية.
          </p>

          <div className="hero__actions">
            <a href="#services" className="btn btn--primary btn--lg">
              <span>اكتشف خدماتنا</span>
              <span className="btn__icon btn__arrow">
                <ArrowLeftIcon />
              </span>
            </a>
            <a href="#contact" className="btn btn--outline btn--lg">
              <span>تواصل معنا</span>
              <span className="btn__icon btn__arrow">
                <ArrowLeftIcon />
              </span>
            </a>
          </div>

          <div className="hero__sectors" aria-label="قطاعات خدماتنا الرئيسية">
            <p className="hero__sectors-label">خمسة قطاعات متخصصة ضمن شراكة واحدة</p>
            <div className="hero__sectors-list">
              {SITE_CONTENT.services.map((service) => (
                <button
                  key={service.id}
                  type="button"
                  className="sector-chip"
                  onClick={() => onOpenService(service.id)}
                >
                  <DomainIcon name={service.icon} />
                  <span>{service.title}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="pillars-bar" aria-label="مرتكزات العمل">
          {SITE_CONTENT.heroPillars.map((pillar) => (
            <div key={pillar.title} className="pillar-item">
              <div className="icon-tile icon-tile--sm">
                <DomainIcon name={pillar.icon} />
              </div>
              <div>
                <h3 className="pillar-item__title">{pillar.title}</h3>
                <p className="pillar-item__desc">{pillar.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
