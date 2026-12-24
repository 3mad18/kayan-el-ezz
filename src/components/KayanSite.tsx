'use client';

import React, { useCallback, useState } from 'react';
import type { ServiceItem } from '@/data/site-content';
import { Services } from './Services';
import { ContactSection } from './ContactSection';
import { Footer } from './Footer';
import { ServiceDrawer } from './ServiceDrawer';
import { Toast } from './Toast';
import { useContactSettings } from './ContactSettingsProvider';
import { useSectionNavigation } from '@/features/site/useSectionNavigation';
import { useTimedToast } from '@/features/site/useTimedToast';

interface KayanSiteProps {
  beforeServices: React.ReactNode;
  afterServices: React.ReactNode;
}

export function KayanSite({ beforeServices, afterServices }: KayanSiteProps) {
  const { siteContent } = useContactSettings();
  const [activeService, setActiveService] = useState<ServiceItem | null>(null);
  const [preselectedService, setPreselectedService] = useState('');
  const scrollToSection = useSectionNavigation();
  const { toast, notify } = useTimedToast();

  const openService = useCallback((serviceId: string) => {
    const found = siteContent.services.find((service) => service.id === serviceId && service.visible) ?? null;
    setActiveService(found);
  }, [siteContent.services]);

  const closeService = useCallback(() => {
    setActiveService(null);
  }, []);

  const handleOrderService = useCallback((serviceTitle: string) => {
    setActiveService(null);
    setPreselectedService(serviceTitle);
    window.setTimeout(() => scrollToSection('contact'), 180);
  }, [scrollToSection]);

  return (
    <>
      <main id="main-content">
        {beforeServices}
        <Services onOpenService={openService} />
        {afterServices}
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
