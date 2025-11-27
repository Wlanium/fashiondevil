'use client';

import { CartDrawer } from './CartDrawer';
import { editions } from '@/lib/editions';

export function CartOverlay() {
  // Default theme - pages pass their own theme to Header but CartDrawer uses a fixed theme
  const theme = editions.claude;

  return <CartDrawer theme={theme} />;
}
