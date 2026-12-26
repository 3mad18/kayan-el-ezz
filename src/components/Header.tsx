'use client';

import React, { useEffect, useRef, useState } from 'react';
import { SITE_CONTENT } from '@/data/site-content';
import { buildWhatsAppUrl } from '@/lib/whatsapp';
import { ArrowLeftIcon, BrandMark, CloseIcon, MenuIcon, MoonIcon, SunIcon, WhatsAppIcon } from './Icons';
import { useContactSettings } from './ContactSettingsProvider';

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeId, setActiveId] = useState('home');
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');
  const toggleBtnRef = useRef<HTMLButtonElement>(null);

  const { settings } = useContactSettings();
  const waUrl = buildWhatsAppUrl(undefined, settings);
  const desktopLinks = SITE_CONTENT.navLinks;

  useEffect(() => {
    setTheme(document.documentElement.dataset.theme === 'light' ? 'light' : 'dark');
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(nextTheme);
    document.documentElement.dataset.theme = nextTheme;
    window.localStorage.setItem('kayan-theme', nextTheme);
  };

  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        setScrolled(window.scrollY > 20);
        frame = 0;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    document.body.classList.toggle('is-locked', menuOpen);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && menuOpen) {
        setMenuOpen(false);
        toggleBtnRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.classList.remove('is-locked');
    };
  }, [menuOpen]);

  useEffect(() => {
    const initialSection = document.documentElement.dataset.mobileSection;
    if (initialSection) setActiveId(initialSection);

    const onSectionChange = (event: Event) => {
      const nextId = (event as CustomEvent<string>).detail;
      if (nextId) setActiveId(nextId);
    };
    window.addEventListener('kayan:section-change', onSectionChange);

    const ids = ['home', 'about', 'services', 'why-us', 'contact'];
    const sections = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (!('IntersectionObserver' in window) || !sections.length) {
      return () => window.removeEventListener('kayan:section-change', onSectionChange);
    }

    const mobileMedia = window.matchMedia('(max-width: 960px)');
    const spy = new IntersectionObserver(
      (entries) => {
        if (mobileMedia.matches) return;
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        });
      },
      { rootMargin: '-76px 0px -55% 0px', threshold: 0 }
    );

    sections.forEach((sec) => spy.observe(sec));
    return () => {
      spy.disconnect();
      window.removeEventListener('kayan:section-change', onSectionChange);
    };
  }, []);

  return (
    <>
      <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`} role="banner">
        <div className="container site-header__inner">
          <a href="#home" className="brand" aria-label={`${SITE_CONTENT.brand.nameAr} - الصفحة الرئيسية`}>
            <span className="brand__mark">
              <BrandMark idSuffix="header" />
            </span>
            <span className="brand__text">
              <span className="brand__name">{SITE_CONTENT.brand.nameAr}</span>
              <span className="brand__sub">{SITE_CONTENT.brand.nameEn}</span>
            </span>
          </a>

          <nav className="site-nav" aria-label="التنقل الرئيسي">
            {desktopLinks.map((item) => (
              <a
                key={item.id}
                href={item.href}
                className={`site-nav__link ${activeId === item.id ? 'is-active' : ''}`}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="site-header__actions">
            <button
              type="button"
              className="theme-toggle"
              onClick={toggleTheme}
              aria-label="تبديل الوضع اللوني"
              title="تبديل الوضع اللوني"
            >
              <span className="theme-toggle__icon theme-toggle__icon--light" aria-hidden="true">
                <MoonIcon />
              </span>
              <span className="theme-toggle__icon theme-toggle__icon--dark" aria-hidden="true">
                <SunIcon />
              </span>
            </button>
            <a href="#contact" className="btn btn--primary btn--sm btn--header">
              <span>اطلب خدمتك الآن</span>
              <span className="btn__icon btn__arrow">
                <ArrowLeftIcon />
              </span>
            </a>
            <button
              ref={toggleBtnRef}
              type="button"
              className="nav-toggle"
              aria-label="فتح القائمة"
              aria-controls="mobile-menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen(true)}
            >
              <MenuIcon />
            </button>
          </div>
        </div>
      </header>

      <div
        id="mobile-menu"
        className={`mobile-menu ${menuOpen ? 'is-open' : ''}`}
        aria-hidden={!menuOpen}
      >
        <div className="mobile-menu__backdrop" onClick={() => setMenuOpen(false)} />
        <div className="mobile-menu__panel" role="dialog" aria-modal="true" aria-label="قائمة التنقل">
          <div>
            <div className="mobile-menu__head">
              <a href="#home" className="brand" onClick={() => setMenuOpen(false)}>
                <span className="brand__mark">
                  <BrandMark idSuffix="mobile" />
                </span>
                <span className="brand__text">
                  <span className="brand__name">{SITE_CONTENT.brand.nameAr}</span>
                  <span className="brand__sub">{SITE_CONTENT.brand.nameEn}</span>
                </span>
              </a>
              <button
                type="button"
                className="icon-close"
                aria-label="إغلاق القائمة"
                onClick={() => setMenuOpen(false)}
              >
                <CloseIcon />
              </button>
            </div>

            <nav className="mobile-menu__links" aria-label="روابط الموبايل">
              {SITE_CONTENT.navLinks.map((item) => (
                <a
                  key={item.id}
                  href={item.href}
                  className={`mobile-menu__link ${activeId === item.id ? 'is-active' : ''}`}
                  onClick={() => setMenuOpen(false)}
                >
                  <span>{item.label}</span>
                  <span className="btn__icon">
                    <ArrowLeftIcon />
                  </span>
                </a>
              ))}
            </nav>
          </div>

          <div className="mobile-menu__footer">
            <button
              type="button"
              className="theme-toggle theme-toggle--mobile"
              onClick={toggleTheme}
              aria-label="تبديل الوضع اللوني"
            >
              <span className="theme-toggle__icon theme-toggle__icon--light" aria-hidden="true">
                <MoonIcon />
              </span>
              <span className="theme-toggle__icon theme-toggle__icon--dark" aria-hidden="true">
                <SunIcon />
              </span>
              <span>{theme === 'light' ? 'الوضع الداكن' : 'الوضع الفاتح'}</span>
            </button>
            <a href="#contact" className="btn btn--primary btn--full" onClick={() => setMenuOpen(false)}>
              <span>اطلب خدمتك الآن</span>
              <span className="btn__icon btn__arrow">
                <ArrowLeftIcon />
              </span>
            </a>
            {waUrl && (
              <a
                href={waUrl}
                className="btn btn--whatsapp btn--full"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMenuOpen(false)}
              >
                <span className="btn__icon">
                  <WhatsAppIcon />
                </span>
                <span>تواصل عبر واتساب</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
