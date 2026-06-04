'use client';
import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { FaXTwitter, FaLinkedinIn, FaYoutube, FaGithub } from 'react-icons/fa6';

const socialLinks = [
  { icon: FaXTwitter, href: '#', label: 'X (Twitter)' },
  { icon: FaLinkedinIn, href: '#', label: 'LinkedIn' },
  { icon: FaYoutube, href: '#', label: 'YouTube' },
  { icon: FaGithub, href: '#', label: 'GitHub' },
];

const footerLinks: { title: string; links: [string, string][] }[] = [
  {
    title: 'Courses',
    links: [
      ['Browse Courses', '/courses'],
      ['Learning Paths', '/learning-paths'],
      ['Verify Certificate', '/verify'],
      ['Certificates', '/dashboard/certificates'],
    ],
  },
  {
    title: 'Company',
    links: [
      ['About Us', '/about'],
      ['Blog', '/blog'],
      ['Careers', '/careers'],
      ['Press', '/press'],
    ],
  },
  {
    title: 'Resources',
    links: [
      ['Help Center', '/help'],
      ['Teach on Coursio', '/teach'],
      ['For Teams', '/teams'],
      ['Contact', '/contact'],
    ],
  },
  {
    title: 'Legal',
    links: [
      ['Privacy Policy', '/privacy'],
      ['Terms of Service', '/terms'],
      ['Cookie Policy', '/cookies'],
    ],
  },
];

export default function Footer() {
  return (
    <footer className="bg-white border-t border-[#E5E7EB] text-[#64748B]">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-10 py-16">
        <div className="grid grid-cols-2 gap-10 md:grid-cols-3 lg:grid-cols-6">
          {/* Brand */}
          <div className="col-span-2">
            <Link href="/" className="inline-block mb-5">
              <Image src="/coursiologoh.png" width={120} height={40} alt="Coursio" className="rounded-lg" />
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-[#64748B]">
              Professional courses taught by industry experts. Build skills that move your career forward.
            </p>
            <div className="mt-6 flex gap-2.5">
              {socialLinks.map(({ icon: Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  className="grid h-9 w-9 place-items-center rounded-lg border border-[#E5E7EB] text-[#64748B] transition-colors hover:border-[#0F172A] hover:text-[#0F172A]"
                >
                  <Icon size={15} />
                </a>
              ))}
            </div>
          </div>

          {/* Link columns */}
          {footerLinks.map(({ title, links }) => (
            <div key={title}>
              <h3 className="mb-4 text-sm font-semibold text-[#0F172A]">{title}</h3>
              <ul className="space-y-3">
                {links.map(([label, href]) => (
                  <li key={label}>
                    <Link href={href} className="text-sm text-[#64748B] transition-colors hover:text-[#1E73FF]">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-[#E5E7EB] pt-7 sm:flex-row">
          <p className="text-sm text-[#94A3B8]">© {new Date().getFullYear()} Coursio, Inc. All rights reserved.</p>
          <p className="text-sm text-[#94A3B8]">Crafted for ambitious learners worldwide.</p>
        </div>
      </div>
    </footer>
  );
}
