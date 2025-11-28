/**
 * Utility functions for FashionDevil Storefront
 */

/**
 * Base URL for the site - from environment or default
 */
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://shop.fashiondevil.de';

/**
 * Normalize media URLs from Saleor API
 *
 * Handles various URL formats:
 * - Relative URLs: /media/... -> https://shop.fashiondevil.de/media/...
 * - localhost URLs: http://localhost:8000/... -> https://shop.fashiondevil.de/...
 * - Already correct URLs: returned as-is
 * - Null/undefined: returns placeholder
 */
export function normalizeMediaUrl(url: string | undefined | null): string {
  if (!url) {
    return '/placeholder.jpg';
  }

  // Already a full URL with correct domain
  if (url.startsWith(SITE_URL)) {
    return url;
  }

  // Relative URL - prepend site URL
  if (url.startsWith('/')) {
    return `${SITE_URL}${url}`;
  }

  // localhost URL (development) - replace with production URL
  if (url.includes('localhost:8000')) {
    return url.replace('http://localhost:8000', SITE_URL);
  }

  // Other full URLs (external) - return as-is
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url;
  }

  // Fallback - treat as relative
  return `${SITE_URL}/${url}`;
}

/**
 * Format currency amount
 */
export function formatPrice(amount: number, currency: string = 'EUR'): string {
  return new Intl.NumberFormat('de-DE', {
    style: 'currency',
    currency,
  }).format(amount);
}

/**
 * Format price with simple EUR suffix (for German locale)
 */
export function formatPriceSimple(amount: number): string {
  return `${amount.toFixed(2)} EUR`;
}

/**
 * Validate email format
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validate German postal code (PLZ)
 */
export function isValidPostalCodeDE(postalCode: string): boolean {
  return /^\d{5}$/.test(postalCode);
}

/**
 * Validate Austrian postal code
 */
export function isValidPostalCodeAT(postalCode: string): boolean {
  return /^\d{4}$/.test(postalCode);
}

/**
 * Validate Swiss postal code
 */
export function isValidPostalCodeCH(postalCode: string): boolean {
  return /^\d{4}$/.test(postalCode);
}

/**
 * Validate postal code based on country
 */
export function isValidPostalCode(postalCode: string, countryCode: string): boolean {
  const validators: Record<string, (code: string) => boolean> = {
    DE: isValidPostalCodeDE,
    AT: isValidPostalCodeAT,
    CH: isValidPostalCodeCH,
    // NL, BE, FR use various formats - basic check
    NL: (code) => /^[0-9]{4}\s?[A-Za-z]{2}$/.test(code),
    BE: (code) => /^\d{4}$/.test(code),
    FR: (code) => /^\d{5}$/.test(code),
  };

  const validator = validators[countryCode];
  if (validator) {
    return validator(postalCode);
  }

  // Default: at least 4 characters
  return postalCode.length >= 4;
}

/**
 * Truncate text with ellipsis
 */
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength - 3) + '...';
}

/**
 * Generate a unique ID
 */
export function generateId(): string {
  return Math.random().toString(36).substring(2, 11);
}

/**
 * Debounce function
 */
export function debounce<T extends (...args: unknown[]) => unknown>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null;

  return (...args: Parameters<T>) => {
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

/**
 * Class names helper (like clsx but simpler)
 */
export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ');
}
