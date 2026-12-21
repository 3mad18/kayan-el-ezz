import React from 'react';
import { SITE_CONTENT } from '@/data/site-content';
import { Reveal } from './Reveal';

export function HowWeWork() {
  return (
    <section className="section section--void" id="how-we-work" aria-labelledby="process-title">
      <div className="container">
        <Reveal className="section-header section-header--center">
          <p className="eyebrow">آلية العمل</p>
          <h2 className="section-title" id="process-title">
            منهجية واضحة من <span className="text-gold">الفهم إلى التطوير</span> المستمر
          </h2>
          <p className="section-lead">
            نتبع خمس خطوات منظمة تضمن لك انطلاقة سلسة، وضوحاً في المخرجات، وتحسيناً متواصلاً
            للأداء.
          </p>
        </Reveal>

        <div className="process-wrap">
          <div className="process-track">
            {SITE_CONTENT.workSteps.map((step) => (
              <article key={step.num} className="process-step">
                <div className="process-step__node" aria-hidden="true">
                  {step.num}
                </div>
                <h3 className="process-step__title">{step.title}</h3>
                <p className="process-step__desc">{step.desc}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
