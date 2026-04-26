import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRightIcon, InstagramIcon } from 'lucide-react';
import { Logo } from './Logo';
// Custom icons for TikTok and Pinterest since they might not be in lucide-react standard set
const TikTokIcon = ({ className }: {className?: string;}) =>
<svg
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  strokeWidth="1.5"
  strokeLinecap="round"
  strokeLinejoin="round"
  className={className}>
  
    <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
  </svg>;

const PinterestIcon = ({ className }: {className?: string;}) =>
<svg
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  strokeWidth="1.5"
  strokeLinecap="round"
  strokeLinejoin="round"
  className={className}>
  
    <line x1="12" y1="12" x2="12" y2="22" />
    <path d="M12 12c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5c0 3.31-2.69 6-6 6Z" />
  </svg>;

export function Footer() {
  return (
    <footer className="bg-brand-espresso text-brand-ivory pt-20 pb-8 relative grain-texture">
      {/* Gradient top border */}
      <div className="h-px w-full mb-0" style={{ background: 'linear-gradient(to right, transparent, #5C8A5A, #C8A96E, #5C8A5A, transparent)' }} />
      <div className="max-w-[1320px] mx-auto px-6 md:px-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-8 mb-16">
          {/* Brand Column */}
          <div className="flex flex-col gap-6">
            <Logo className="text-brand-ivory [&_span]:text-brand-ivory" />
            <p className="text-brand-beige/80 text-sm leading-relaxed max-w-[240px]">
              Clean botanical skincare rooted in nature. Formulated for every skin type.
            </p>
            <div className="flex items-center gap-4 mt-2">
              <a
                href="#"
                className="text-brand-beige hover:text-brand-rose transition-colors">
                
                <InstagramIcon className="w-5 h-5 stroke-[1.5]" />
              </a>
              <a
                href="#"
                className="text-brand-beige hover:text-brand-rose transition-colors">
                
                <TikTokIcon className="w-5 h-5 stroke-[1.5]" />
              </a>
              <a
                href="#"
                className="text-brand-beige hover:text-brand-rose transition-colors">
                
                <PinterestIcon className="w-5 h-5 stroke-[1.5]" />
              </a>
            </div>
          </div>

          {/* Shop Links */}
          <div>
            <h4 className="font-sans text-[11px] font-semibold tracking-[0.2em] uppercase text-brand-rose mb-6">
              Shop
            </h4>
            <ul className="flex flex-col gap-4">
              <li>
                <Link
                  to="/shop"
                  className="text-brand-beige hover:text-brand-ivory transition-colors text-sm">
                  
                  All Products
                </Link>
              </li>
              <li>
                <Link
                  to="/shop?category=serums"
                  className="text-brand-beige hover:text-brand-ivory transition-colors text-sm">
                  
                  Serums & Treatments
                </Link>
              </li>
              <li>
                <Link
                  to="/shop?category=moisturizers"
                  className="text-brand-beige hover:text-brand-ivory transition-colors text-sm">
                  
                  Moisturizers
                </Link>
              </li>
              <li>
                <Link
                  to="/shop?category=cleansers"
                  className="text-brand-beige hover:text-brand-ivory transition-colors text-sm">
                  
                  Cleansers
                </Link>
              </li>
              <li>
                <Link
                  to="/routine"
                  className="text-brand-beige hover:text-brand-ivory transition-colors text-sm">
                  
                  Routine Finder
                </Link>
              </li>
            </ul>
          </div>

          {/* Info Links */}
          <div>
            <h4 className="font-sans text-[11px] font-semibold tracking-[0.2em] uppercase text-brand-rose mb-6">
              Information
            </h4>
            <ul className="flex flex-col gap-4">
              <li>
                <Link
                  to="/about"
                  className="text-brand-beige hover:text-brand-ivory transition-colors text-sm">
                  
                  Our Story
                </Link>
              </li>
              <li>
                <Link
                  to="/ingredients"
                  className="text-brand-beige hover:text-brand-ivory transition-colors text-sm">
                  
                  Ingredients Glossary
                </Link>
              </li>
              <li>
                <Link
                  to="/faq"
                  className="text-brand-beige hover:text-brand-ivory transition-colors text-sm">
                  
                  FAQ & Shipping
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  className="text-brand-beige hover:text-brand-ivory transition-colors text-sm">
                  
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h4 className="font-sans text-[11px] font-semibold tracking-[0.2em] uppercase text-brand-rose mb-6">
              Join the ritual
            </h4>
            <p className="text-brand-beige/80 text-sm mb-4">
              Subscribe to receive updates, access to exclusive deals, and more.
            </p>
            <form className="relative" onSubmit={(e) => e.preventDefault()}>
              <input
                type="email"
                placeholder="Enter your email address"
                className="w-full bg-transparent border border-brand-gold/40 rounded px-4 py-3 text-sm text-brand-ivory placeholder:text-brand-beige/50 focus:outline-none focus:border-brand-gold transition-colors"
                required />
              
              <button
                type="submit"
                className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-brand-gold hover:text-brand-ivory transition-colors">
                
                <ArrowRightIcon className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-brand-gold/20 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-brand-beige/60 text-xs">
            © {new Date().getFullYear()} Lumière Botanicals. All rights reserved.
          </p>
          <div className="flex items-center gap-6 text-brand-beige/60 text-xs">
            <Link
              to="/privacy"
              className="hover:text-brand-ivory transition-colors">
              
              Privacy Policy
            </Link>
            <Link
              to="/terms"
              className="hover:text-brand-ivory transition-colors">
              
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </footer>);

}