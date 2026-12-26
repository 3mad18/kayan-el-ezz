'use client';

import React from 'react';
import { SITE_CONTENT } from '@/data/site-content';
import { buildWhatsAppUrl } from '@/lib/whatsapp';
import { ArrowLeftIcon, BrandMark, MapPinIcon, PhoneIcon, SocialPlatformIcon, WhatsAppIcon } from './Icons';
import { useContactSettings } from './ContactSettingsProvider';
import { CountryList } from './CountryList';

interface FooterProps {
  onOpenService: (serviceId: string) => void;
}

export function Footer({ onOpenService }: FooterProps) {
  const { settings, siteContent } = useContactSettings();
  const waUrl = buildWhatsAppUrl(undefined, settings);
  const year = new Date().getFullYear();
  const socialLinks = [
    { platform: 'instagram' as const, label: 'إنستغرام', href: siteContent.socialLinks.instagram },
    { platform: 'linkedin' as const, label: 'لينكدإن', href: siteContent.socialLinks.linkedin },
    { platform: 'facebook' as const, label: 'فيسبوك', href: siteContent.socialLinks.facebook }
  ].filter((link) => link.href);

  return (
    <footer className="site-footer" role="contentinfo">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-about">
            <a href="#home" className="brand" aria-label={SITE_CONTENT.brand.nameAr}>
              <span className="brand__mark">
                <BrandMark idSuffix="footer" />
              </span>
              <span className="brand__text">
                <span className="brand__name">{SITE_CONTENT.brand.nameAr}</span>
                <span className="brand__sub">{SITE_CONTENT.brand.nameEn}</span>
              </span>
            </a>
            <p>{SITE_CONTENT.brand.footerSummary}</p>
            <div className="footer-about__actions">
              <a href="#contact" className="btn btn--primary btn--sm">
                <span>تواصل معنا</span>
                <span className="btn__icon btn__arrow">
                  <ArrowLeftIcon />
                </span>
              </a>
              {waUrl && (
                <a
                  href={waUrl}
                  className="btn btn--whatsapp btn--sm"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span className="btn__icon">
                    <WhatsAppIcon />
                  </span>
                  <span>واتساب</span>
                </a>
              )}
            </div>
            {socialLinks.length > 0 && (
              <div className="footer-social-links" aria-label="روابط التواصل الاجتماعي">
                {socialLinks.map((link) => (
                  <a
                    key={link.platform}
                    className={`footer-social-link footer-social-link--${link.platform}`}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={link.label}
                    title={link.label}
                  >
                    <SocialPlatformIcon platform={link.platform} />
                  </a>
                ))}
              </div>
            )}
          </div>

          <div>
            <h3 className="footer-heading">خدماتنا</h3>
            <div className="footer-links">
              {siteContent.services.filter((service) => service.visible).map((service) => (
                <button
                  key={service.id}
                  type="button"
                  className="footer-link"
                  onClick={() => onOpenService(service.id)}
                >
                  {service.title}
                </button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="footer-heading">معلومات التواصل</h3>
            <div className="footer-contact-list">
              <div className="footer-contact-item">
                <PhoneIcon />
                <a href={settings.phoneHref} className="ltr-inline">
                  {settings.phoneDisplay}
                </a>
              </div>
              <div className="footer-contact-item footer-contact-item--countries">
                <MapPinIcon />
                <CountryList
                  countryName={settings.countryAr}
                  countryCode={settings.countryCode}
                  variant="footer"
                />
              </div>
              {waUrl && (
                <div className="footer-contact-item">
                  <WhatsAppIcon />
                  <a href={waUrl} target="_blank" rel="noopener noreferrer">
                    تواصل مباشر عبر واتساب
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <p>
            © {year} {SITE_CONTENT.brand.copyrightHolder}. جميع الحقوق محفوظة.
          </p>
          <p className="footer-bottom__note">حلول متكاملة تصنع الفرق في أعمالك</p>
        </div>
      </div>
    </footer>
  );
}
