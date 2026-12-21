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
        <div className="hero__image" />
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
              ندمج الكوادر المتخصصة والأتمتة والبرمجيات والأنظمة الرقمية في منظومة واحدة، لتعمل شركتك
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

          <div className="command-deck" aria-label="لوحة تشغيل ذكية">
            <div className="command-deck__topbar">
              <div className="command-deck__brand">
                <span className="command-deck__status" />
                <span>KE / COMMAND CENTER</span>
              </div>
              <div className="command-deck__controls" aria-hidden="true">
                <span />
                <span />
                <span />
              </div>
            </div>

            <div className="command-deck__body">
              <aside className="command-deck__rail" aria-hidden="true">
                <span className="is-active">01</span>
                <span>02</span>
                <span>03</span>
                <span>04</span>
              </aside>

              <div className="command-deck__main">
                <div className="command-deck__heading">
                  <div>
                    <span>System performance</span>
                    <strong>+28.4%</strong>
                  </div>
                  <span className="command-deck__live">LIVE DATA</span>
                </div>

                <div className="command-deck__chart" aria-hidden="true">
                  <div className="command-deck__chart-labels">
                    <span>100</span><span>75</span><span>50</span><span>25</span>
                  </div>
                  <svg viewBox="0 0 520 210" preserveAspectRatio="none">
                    <defs>
                      <linearGradient id="chartFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#64d9ee" stopOpacity="0.34" />
                        <stop offset="100%" stopColor="#64d9ee" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    <path className="command-deck__area" d="M0 176 C55 168 62 135 112 144 C168 154 174 88 224 112 C280 138 295 65 344 82 C398 101 422 42 520 22 L520 210 L0 210Z" fill="url(#chartFill)" />
                    <path className="command-deck__line" d="M0 176 C55 168 62 135 112 144 C168 154 174 88 224 112 C280 138 295 65 344 82 C398 101 422 42 520 22" fill="none" />
                    <circle cx="520" cy="22" r="5" className="command-deck__dot" />
                  </svg>
                </div>

                <div className="command-deck__stats">
                  <div>
                    <span>العمليات الآلية</span>
                    <strong>92%</strong>
                    <i><b style={{ width: '92%' }} /></i>
                  </div>
                  <div>
                    <span>سرعة الاستجابة</span>
                    <strong>0.8<small>s</small></strong>
                    <i><b style={{ width: '76%' }} /></i>
                  </div>
                  <div>
                    <span>الأنظمة المتصلة</span>
                    <strong>24</strong>
                    <i><b style={{ width: '84%' }} /></i>
                  </div>
                </div>
              </div>
            </div>

            <div className="command-deck__footer">
              <span><i /> الكوادر المتصلة</span>
              <span><i /> الأتمتة نشطة</span>
              <span><i /> الدعم متاح</span>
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
