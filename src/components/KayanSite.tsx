'use client';

import React, { useCallback, useRef, useState } from 'react';
import { SITE_CONTENT, type ServiceItem } from '@/data/site-content';
import { Header } from './Header';
import { Hero } from './Hero';
import { About } from './About';
import { Services } from './Services';
import { WhyUs } from './WhyUs';
import { HowWeWork } from './HowWeWork';
import { CtaBanner } from './CtaBanner';
import { ContactSection } from './ContactSection';
import { Footer } from './Footer';
import { ServiceDrawer } from './ServiceDrawer';
import { Toast } from './Toast';

export function KayanSite() {
  const [activeService, setActiveService] = useState<ServiceItem | null>(null);
  const [preselectedService, setPreselectedService] = useState('');
  const [toast, setToast] = useState<{
    visible: boolean;
    message: string;
    variant: 'success' | 'error';
  }>({ visible: false, message: '', variant: 'success' });

  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const openService = useCallback((serviceId: string) => {
    const found = SITE_CONTENT.services.find((s) => s.id === serviceId) ?? null;
    setActiveService(found);
  }, []);

  const closeService = useCallback(() => {
    setActiveService(null);
  }, []);

  const notify = useCallback((message: string, variant: 'success' | 'error' = 'success') => {
    setToast({ visible: true, message, variant });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToast((prev) => ({ ...prev, visible: false }));
    }, 4200);
  }, []);

  const handleOrderService = useCallback((serviceTitle: string) => {
    setActiveService(null);
    setPreselectedService(serviceTitle);
    const contactEl = document.getElementById('contact');
    contactEl?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  return (
    <>
      <a href="#main-content" className="skip-link">
        انتقل إلى المحتوى الرئيسي
      </a>

      <Header />

      <main id="main-content">
        <Hero onOpenService={openService} />
        <div className="hairline-divider" aria-hidden="true" />
        <About />
        <div className="hairline-divider" aria-hidden="true" />
        <Services onOpenService={openService} />
        <div className="hairline-divider" aria-hidden="true" />
        <WhyUs />
        <div className="hairline-divider" aria-hidden="true" />
        <HowWeWork />
        <CtaBanner />
        <ContactSection selectedService={preselectedService} onNotify={notify} />
      </main>

      <Footer onOpenService={openService} />

      <ServiceDrawer
        service={activeService}
        onClose={closeService}
        onOrderService={handleOrderService}
      />

      <Toast visible={toast.visible} message={toast.message} variant={toast.variant} />
    </>
  );
}
