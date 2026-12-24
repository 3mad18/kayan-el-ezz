import React from 'react';
import { KayanSite } from '@/components/KayanSite';
import { Header } from '@/components/Header';
import { Hero } from '@/components/Hero';
import { About } from '@/components/About';
import { WhyUs } from '@/components/WhyUs';
import { CtaBanner } from '@/components/CtaBanner';
import { EngagementDurations } from '@/components/EngagementDurations';

export default function HomePage() {
  return (
    <>
      <a href="#main-content" className="skip-link">
        انتقل إلى المحتوى الرئيسي
      </a>
      <Header />
      <KayanSite
        beforeServices={
          <>
            <Hero />
            <About />
          </>
        }
        afterServices={
          <>
            <WhyUs />
            <CtaBanner />
            <EngagementDurations />
          </>
        }
      />
    </>
  );
}
