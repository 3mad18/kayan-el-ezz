import React from 'react';
import { Reveal } from './Reveal';

const durations = [
  { term: 'شهري', length: 'شهر واحد', number: '٠١' },
  { term: 'نصف سنوي', length: '٦ أشهر', number: '٠٦' },
  { term: 'سنوي', length: '١٢ شهرًا', number: '١٢' }
];

export function EngagementDurations() {
  return (
    <div className="cta-section__durations" aria-labelledby="duration-title">
      <Reveal className="duration-section__header">
        <h3 className="duration-section__title" id="duration-title">
          مدد تعاون <span className="text-gold">مرنة</span>
        </h3>
        <p className="duration-section__lead">اختار المدة المناسبة لاحتياجات أعمالك.</p>
      </Reveal>

      <div className="duration-options">
        {durations.map((duration) => (
          <article className="duration-option" key={duration.term}>
            <span className="duration-option__number" aria-hidden="true">{duration.number}</span>
            <h4 className="duration-option__term">{duration.term}</h4>
            <p className="duration-option__length">{duration.length}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
