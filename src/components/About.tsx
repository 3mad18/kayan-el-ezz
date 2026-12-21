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
              شريك أعمال يجمع <span className="text-gold">الخبرة البشرية</span> والذكاء التشغيلي
            </h2>
            <p className="about-content__text">
              في{' '}
              <strong style={{ color: 'var(--ink-primary)', fontWeight: 600 }}>
                {SITE_CONTENT.brand.nameAr}
              </strong>{' '}
              نؤمن بأن نمو الشركات يبدأ من تصميم عمليات واضحة وربط الكفاءات المناسبة بالأدوات الرقمية
              الصحيحة في الوقت المناسب. لذلك نعمل كشريك متكامل يجمع التوظيف الذكي، المبيعات،
              البرمجيات، الأتمتة والأنظمة السحابية والدعم الفني تحت منظومة تشغيل واحدة.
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
            <div className="tech-console" role="img" aria-label="لوحة تشغيل تقنية ومؤشرات أداء رقمية">
              <div className="tech-console__head">
                <span>لوحة التحكم المركزية</span>
                <span className="tech-console__status">متصل</span>
              </div>
              <div className="tech-console__body">
                <div className="tech-console__rail">
                  <span className="is-active" />
                  <span />
                  <span />
                  <span />
                  <span />
                </div>
                <div className="tech-console__content">
                  <div className="tech-console__title">
                    <span>أداء المنظومة</span>
                    <strong>+28%</strong>
                  </div>
                  <div className="tech-chart" aria-hidden="true">
                    <i style={{ height: '38%' }} />
                    <i style={{ height: '52%' }} />
                    <i style={{ height: '46%' }} />
                    <i style={{ height: '68%' }} />
                    <i style={{ height: '61%' }} />
                    <i style={{ height: '84%' }} />
                    <i style={{ height: '76%' }} />
                  </div>
                  <div className="tech-console__cards">
                    <div><span>التشغيل الآلي</span><strong>92%</strong></div>
                    <div><span>طلبات النظام</span><strong>1.2K</strong></div>
                    <div><span>وقت الاستجابة</span><strong>0.8s</strong></div>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
