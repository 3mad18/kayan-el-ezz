import React from 'react';
import { SITE_CONTENT } from '@/data/site-content';
import { DomainIcon } from './Icons';
import { Reveal } from './Reveal';

export function WhyUs() {
  return (
    <section
      className="section section--band bg-grid-pattern"
      id="why-us"
      aria-labelledby="why-title"
    >
      <div className="container">
        <Reveal className="section-header section-header--center">
          <p className="eyebrow">لماذا نحن؟</p>
          <h2 className="section-title" id="why-title">
            ركائز تصنع الفارق في <span className="text-gold">شراكتنا معك</span>
          </h2>
          <p className="section-lead">
            نركز على تقديم قيمة عملية ملموسة في جودة الكوادر ومرونة الحلول وكفاءة التكلفة وسرعة
            الاستجابة.
          </p>
        </Reveal>

        <div className="why-matrix">
          {SITE_CONTENT.whyUs.map((item) => (
            <article key={item.num} className="why-item">
              <div className="why-item__head">
                <div className="icon-tile icon-tile--sm">
                  <DomainIcon name={item.icon} />
                </div>
                <span className="why-item__index">{item.num}</span>
              </div>
              <h3 className="why-item__title">{item.title}</h3>
              <p className="why-item__desc">{item.desc}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
