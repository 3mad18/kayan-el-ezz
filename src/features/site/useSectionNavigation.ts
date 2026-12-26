'use client';

import { useCallback, useEffect } from 'react';
import { SITE_CONTENT } from '@/data/site-content';

const MOBILE_MEDIA_QUERY = '(max-width: 960px)';
const VALID_SECTION_IDS = new Set(SITE_CONTENT.navLinks.map((item) => item.id));

function isMobileViewport() {
  return window.matchMedia(MOBILE_MEDIA_QUERY).matches;
}

function resolveSectionId(rawId: string): string | null {
  if (VALID_SECTION_IDS.has(rawId)) return rawId;
  return null;
}

function applyMobileSection(sectionId: string) {
  document.documentElement.dataset.mobileSection = sectionId;
  window.dispatchEvent(new CustomEvent('kayan:section-change', { detail: sectionId }));
}

export function useSectionNavigation() {
  const scrollToSection = useCallback((sectionId: string, updateHash = true) => {
    const validId = resolveSectionId(sectionId);
    if (!validId) return;

    if (isMobileViewport()) {
      applyMobileSection(validId);
      window.scrollTo({ top: 0, behavior: 'auto' });

      if (updateHash) {
        const hash = `#${validId}`;
        if (window.location.hash !== hash) window.history.pushState(null, '', hash);
      }
      return;
    }

    const target = document.getElementById(validId);
    if (!target) return;

    const headerHeight = document.querySelector('.site-header')?.getBoundingClientRect().height ?? 76;
    const top = validId === 'home'
      ? 0
      : Math.max(0, target.getBoundingClientRect().top + window.scrollY - headerHeight);

    window.scrollTo({ top, behavior: 'smooth' });

    if (updateHash) {
      const hash = `#${validId}`;
      if (window.location.hash !== hash) window.history.pushState(null, '', hash);
    }
  }, []);

  useEffect(() => {
    const syncInitialSection = () => {
      const id = window.location.hash.replace('#', '');
      const validId = resolveSectionId(id) ?? 'home';
      applyMobileSection(validId);
      if (id && resolveSectionId(id) && !isMobileViewport()) {
        window.setTimeout(() => scrollToSection(id, false), 80);
      }
    };

    const handleHashNavigation = () => {
      const id = window.location.hash.replace('#', '');
      const validId = resolveSectionId(id) ?? 'home';

      if (isMobileViewport()) {
        applyMobileSection(validId);
        window.scrollTo({ top: 0, behavior: 'auto' });
        return;
      }

      if (!resolveSectionId(id)) return;
      window.setTimeout(() => scrollToSection(id, false), 80);
    };

    const mediaQuery = window.matchMedia(MOBILE_MEDIA_QUERY);
    const handleViewportChange = () => {
      if (mediaQuery.matches) {
        const id = window.location.hash.replace('#', '');
        applyMobileSection(resolveSectionId(id) ?? 'home');
      }
    };

    const sections = SITE_CONTENT.navLinks
      .map((item) => document.getElementById(item.id))
      .filter((section): section is HTMLElement => section !== null);
    let scrollFrame = 0;

    const handleScroll = () => {
      if (isMobileViewport() || scrollFrame) return;
      scrollFrame = window.requestAnimationFrame(() => {
        scrollFrame = 0;
        if (!sections.length) return;

        const headerHeight = document.querySelector('.site-header')?.getBoundingClientRect().height ?? 76;
        const activationLine = Math.max(headerHeight, window.innerHeight * 0.45);
        let currentSection = sections[0];

        for (const section of sections) {
          if (section.getBoundingClientRect().top > activationLine) break;
          currentSection = section;
        }

        const hash = `#${currentSection.id}`;
        if (window.location.hash !== hash && !(currentSection.id === 'home' && !window.location.hash)) {
          window.history.replaceState(window.history.state, '', hash);
        }
      });
    };

    syncInitialSection();
    window.addEventListener('hashchange', handleHashNavigation);
    window.addEventListener('popstate', handleHashNavigation);
    window.addEventListener('scroll', handleScroll, { passive: true });
    mediaQuery.addEventListener('change', handleViewportChange);

    const handleAnchorClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = (event.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
      if (!anchor) return;
      const id = anchor.getAttribute('href')?.replace('#', '');
      if (!id || !resolveSectionId(id)) return;
      event.preventDefault();
      scrollToSection(id);
    };

    document.addEventListener('click', handleAnchorClick);
    return () => {
      window.removeEventListener('hashchange', handleHashNavigation);
      window.removeEventListener('popstate', handleHashNavigation);
      window.removeEventListener('scroll', handleScroll);
      mediaQuery.removeEventListener('change', handleViewportChange);
      if (scrollFrame) window.cancelAnimationFrame(scrollFrame);
      document.removeEventListener('click', handleAnchorClick);
    };
  }, [scrollToSection]);

  return scrollToSection;
}
