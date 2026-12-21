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
        <div className="hero__main">
          <div className="hero__content">
            <p className="hero__eyebrow">
              <span className="hero__eyebrow-dot" aria-hidden="true" />
              <span>حلول أعمال مدعومة بالأنظمة والتقنية</span>
            </p>

            <h1 className="hero__title" id="hero-title">
              نبني منظومة عمل ذكية
              <span className="hero__title-accent text-gold-gradient">تصنع نموًا مستدامًا</span>
            </h1>

            <p className="hero__desc">
              ندمج الكوادر المتخصصة والأتمتة والحلول الهندسية والتقنية في منظومة واحدة، لتعمل شركتك
              أسرع بوضوح وكفاءة قابلة للقياس.
            </p>

            <div className="hero__actions">
              <a href="#services" className="btn btn--primary btn--lg">
                <span>استكشف الخدمات</span>
                <span className="btn__icon btn__arrow">
                  <ArrowLeftIcon />
                </span>
              </a>
              <a href="#contact" className="btn btn--outline btn--lg">
                <span>احجز استشارة تقنية</span>
                <span className="btn__icon btn__arrow">
                  <ArrowLeftIcon />
                </span>
              </a>
            </div>

            <div className="hero__sectors" aria-label="قطاعات خدماتنا الرئيسية">
              <p className="hero__sectors-label">منظومة رقمية متصلة، مدعومة بخبرة بشرية</p>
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

          <div className="hero-system" aria-label="نظام إدارة متكامل">
            <div className="hero-system__head">
              <div>
                <span className="hero-system__status-dot" />
                <span>نظام الكيان الذكي</span>
              </div>
              <span className="hero-system__live">LIVE</span>
            </div>
            <div className="hero-system__grid">
              <div className="hero-system__core">
                <span>KE</span>
                <i />
              </div>
              {SITE_CONTENT.services.slice(0, 4).map((service, index) => (
                <div
                  key={service.id}
                  className={`hero-system__node hero-system__node--${index + 1}`}
                >
                  <DomainIcon name={service.icon} />
                  <span>{service.title}</span>
                </div>
              ))}
              <span className="hero-system__line hero-system__line--1" />
              <span className="hero-system__line hero-system__line--2" />
              <span className="hero-system__line hero-system__line--3" />
              <span className="hero-system__line hero-system__line--4" />
            </div>
            <div className="hero-system__metrics">
              <div><strong>5</strong><span>مسارات متصلة</span></div>
              <div><strong>24/7</strong><span>دعم وتشغيل</span></div>
              <div><strong>1</strong><span>منظومة موحدة</span></div>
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
