import React from 'react';
import { Reveal } from './Reveal';

const durations = [
  { term: 'شهري', length: 'شهر واحد', number: '٠١' },
  { term: 'نصف سنوي', length: '٦ أشهر', number: '٠٦' },
  { term: 'سنوي', length: '١٢ شهرًا', number: '١٢' }
];

export function EngagementDurations() {
  return (
    <section className="section section--void duration-section" aria-labelledby="duration-title">
      <div className="container">
        <Reveal className="section-header section-header--center">
          <h2 className="section-title" id="duration-title">
            مدد تعاون <span className="text-gold">مرنة</span>
          </h2>
          <p className="section-lead">اختار المدة المناسبة لاحتياجات أعمالك.</p>
        </Reveal>

        <div className="duration-options">
          {durations.map((duration) => (
            <article className="duration-option" key={duration.term}>
              <span className="duration-option__number" aria-hidden="true">{duration.number}</span>
              <h3 className="duration-option__term">{duration.term}</h3>
              <p className="duration-option__length">{duration.length}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
