import React from 'react';
import { SITE_CONTENT } from '@/data/site-content';
import { DomainIcon } from './Icons';
import { Reveal } from './Reveal';

export function About() {
  return (
    <section className="section section--band" id="about" aria-labelledby="about-title">
      <div className="container">
        <div className="about-grid">
          <Reveal>
            <p className="eyebrow">من نحن</p>
            <h2 className="section-title" id="about-title">
              شريك أعمال يجمع <span className="text-gold">الخبرة المتخصصة</span> وكفاءة التنفيذ
            </h2>
            <p className="about-content__text">
              في{' '}
              <strong style={{ color: 'var(--ink-primary)', fontWeight: 600 }}>
                {SITE_CONTENT.brand.nameAr}
              </strong>{' '}
              نؤمن بأن نمو الشركات يبدأ من وضوح الهيكل التشغيلي وتوفر الكفاءات المناسبة في الوقت
              الصحيح. لذلك نعمل كشريك متكامل يوفر لك حلول الأعمال، والتوظيف عن بُعد، والمبيعات
              والتدريب، والمكتب الفني الهندسي، والحلول التقنية، والدعم الفني تحت مظلة واحدة.
            </p>
            <p className="about-content__text">
              نساعد الشركات والمؤسسات على تقليل أعباء التشغيل اليومية والحد من التعقيدات الإدارية
              والتقنية، لتتمكن قيادتك من التركيز على التوسع وبناء القيمة الحقيقية في سوق الأعمال.
            </p>

            <div className="about-pillars">
              {SITE_CONTENT.aboutFocus.map((item) => (
                <div key={item.title} className="about-pillar">
                  <div className="about-pillar__title">
                    <DomainIcon name={item.icon} />
                    <span>{item.title}</span>
                  </div>
                  <p>{item.desc}</p>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal className="about-visual" delay={2}>
            <div className="about-visual__backdrop" aria-hidden="true" />
            <figure className="about-frame">
              <img
                src="/images/about-executive.jpg"
                alt="قاعة اجتماعات تنفيذية حديثة بتصميم فاخر وإضاءة دافئة"
                width={1200}
                height={900}
                loading="lazy"
                decoding="async"
              />
              <figcaption className="about-frame__caption">
                <span className="about-frame__tag">رؤية تنفيذية متكاملة</span>
                <span className="about-frame__label">
                  نربط الكفاءات المتخصصة بالتقنية والهندسة لخدمة أهدافك
                </span>
              </figcaption>
            </figure>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
