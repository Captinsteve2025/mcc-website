"use client";

import { MCC_BOOKINGS_EMAIL } from "@/lib/bookings-contact";

import Link from "next/link";
import Image from "next/image";
import { Phone, Mail, MapPin } from "lucide-react";
import { Logo } from "@/components/Logo";
import { charterStyleHref, charterStyles } from "@/lib/charter-styles";
import { destinationGuides } from "@/app/destinations/destination-guides";

const accentColor = "#337891";

const connectLinks = [
  {
    icon: "whatsapp",
    label: "Contact My Caribbean Charters on WhatsApp",
    href: "https://wa.me/message/432OVZHEU7HAJ1",
  },
  {
    icon: "email",
    label: "Email My Caribbean Charters",
    href: "mailto:info@mycaribbeancharters.com",
  },
  {
    icon: "instagram",
    label: "My Caribbean Charters on Instagram",
    href: "https://www.instagram.com/mycaribbeancharters/",
  },
  {
    icon: "facebook",
    label: "My Caribbean Charters on Facebook",
    href: "https://facebook.com/mycaribbeancharters",
  },
  {
    icon: "youtube",
    label: "My Caribbean Charters on YouTube",
    href: "https://www.youtube.com/channel/UCeJnv0OcnQ8cFG_lv2ew0Lg",
  },
  {
    icon: "linkedin",
    label: "Andrea Gonzalez on LinkedIn",
    href: "https://www.linkedin.com/in/andrea-gonzalez-489a5814a/",
  },
  {
    icon: "pinterest",
    label: "My Caribbean Charters on Pinterest",
    href: "https://www.pinterest.com/5f9d1dacf9868632bade82d3df0445/_created/",
  },
];

// Authority badges - local images
const authorityBadges = [
  {
    name: "IYBA - International Yacht Brokers Association",
    image: "/images/badge-iyba.png",
    url: "https://www.iyba.org/",
  },
  {
    name: "VIPCA - Virgin Islands Professional Charter Association",
    image: "/images/badge-vipca.png",
    url: "https://www.vipca.org/",
  },
  {
    name: "BVI Charter Yacht Society - Accredited Broker 2025",
    image: "/images/badge-bvi-charter-white.png",
    url: "https://www.bvicrewedyachts.com/",
  },
  {
    name: "Maritime Training",
    image: "/images/badge-maritime-training.png",
  },
];

export function Footer({ showLogin = false }: { showLogin?: boolean }) {
  return (
    <footer className="bg-[#061625] text-white">
      <div className="container mx-auto px-4 py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
          <div className="lg:col-span-1">
            <Link href="/" className="inline-block mb-4">
              <Logo variant="light" />
            </Link>
            <p className="text-white/70 text-sm leading-relaxed mb-6">Expert yacht charter services in the Caribbean. Your trusted partner for unforgettable sailing experiences.</p>
            <Link href="/reviews" className="mb-6 inline-block rounded-sm text-sm text-white/80 underline underline-offset-4 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4">
              Guest Reviews
            </Link>
            <h4 className="font-semibold text-lg mb-4">Connect With Us</h4>
            <ul className="flex flex-wrap gap-3">
              {connectLinks.map(({ icon, label, href }) => (
                <li key={icon}>
                  <a
                    href={href}
                    aria-label={label}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors"
                  >
                    <Image
                      src={`/images/social/${icon}.svg`}
                      alt=""
                      width={20}
                      height={20}
                      className="object-contain"
                    />
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-lg mb-4">Charter Styles</h4>
            <ul className="space-y-2">
              {charterStyles.map((style) => (
                <li key={style.slug}><Link href={charterStyleHref(style.slug)} className="text-white/70 hover:text-white text-sm transition-colors">{style.name}</Link></li>
              ))}
              <li><Link href="/bvi-cabin-charter" className="text-white/70 hover:text-white text-sm transition-colors">BVI Cabin Charters</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="mb-4 text-lg font-semibold"><Link href="/destinations" className="hover:underline focus-visible:underline">Destinations</Link></h4>
            <ul className="space-y-2">{destinationGuides.map((dest) => <li key={dest.id}><Link href={dest.href} className="text-white/70 hover:text-white text-sm transition-colors">{dest.name}</Link></li>)}</ul>
          </div>
          <div>
            <h4 className="font-semibold text-lg mb-4">Contact Us</h4>
            <ul className="space-y-4">
              <li>
                <a href={`mailto:${MCC_BOOKINGS_EMAIL}`} className="flex items-center gap-3 text-white/70 hover:text-white text-sm transition-colors">
                  <Mail className="w-5 h-5 flex-shrink-0" style={{ color: accentColor }} />
                  <span className="min-w-0 break-words">{MCC_BOOKINGS_EMAIL}</span>
                </a>
              </li>
              <li className="flex items-start gap-3 text-white/70 text-sm">
                <MapPin className="w-5 h-5 flex-shrink-0 mt-0.5" style={{ color: accentColor }} />
                <span>Tortola, British Virgin Islands</span>
              </li>
              <li>
                <a href="tel:+1-786-520-1558" className="flex items-center gap-3 text-white/70 hover:text-white text-sm transition-colors">
                  <Phone className="w-5 h-5 flex-shrink-0" style={{ color: accentColor }} />
                  <span>+1 786-520-1558 - Cell/WhatsApp</span>
                </a>
              </li>
              <li>
                <a href="tel:+1-284-342-3268" className="flex items-center gap-3 text-white/70 hover:text-white text-sm transition-colors">
                  <Phone className="w-5 h-5 flex-shrink-0" style={{ color: accentColor }} />
                  <span>+1 284 342 3268 - Office</span>
                </a>
              </li>
              <li>
                <a href="tel:+1-786-246-0809" className="flex items-center gap-3 text-white/70 hover:text-white text-sm transition-colors">
                  <Phone className="w-5 h-5 flex-shrink-0" style={{ color: accentColor }} />
                  <span>+1 786-246-0809 (US)</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Proud Members / Authority Badges Section */}
        <div className="mt-12 pt-8 border-t border-white/10">
          <div className="flex flex-col items-center gap-6">
            <h4 className="font-semibold text-lg">Proud Members</h4>
            <div className="flex flex-wrap items-center justify-center gap-6 md:gap-10">
              {authorityBadges.map((badge) => {
                const image = (
                  <Image
                    src={badge.image}
                    alt={badge.name}
                    width={160}
                    height={60}
                    className="h-10 md:h-12 w-auto object-contain"
                  />
                );
                return badge.url ? (
                  <a
                    key={badge.name}
                    href={badge.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block opacity-90 hover:opacity-100 transition-opacity"
                    title={badge.name}
                  >
                    {image}
                  </a>
                ) : (
                  <span key={badge.name} className="block opacity-90">{image}</span>
                );
              })}
            </div>
          </div>
        </div>

        {/* Copyright Section */}
        <div className="mt-8 pt-8 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-white/50 text-sm">© {new Date().getFullYear()} My Caribbean Charters. All rights reserved.</p>
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
            <Link href="/privacy-policy" className="text-white/50 hover:text-white text-sm transition-colors">Privacy Policy</Link>
            {showLogin && (
              // eslint-disable-next-line @next/next/no-html-link-for-pages -- Sign-in needs its own document security headers.
              <a href="/login" className="text-sm text-white/70 underline-offset-4 hover:text-white hover:underline focus-visible:underline">Log in</a>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
