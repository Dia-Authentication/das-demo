import { OperatorNav } from '@/components/nav';
import { ToastProvider } from '@/components/ui';

/**
 * Operator shell.
 *
 * Desktop (md+): pt-16 for the fixed 64px top header.
 * Mobile (<md):  pt-12 for the slim top bar, pb-20 for the fixed bottom nav.
 *
 * P5 scroll-and-fixed-element-coexistence: padding reserves space so content
 * never hides behind fixed nav elements.
 */
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      <OperatorNav />
      <div className="pt-12 pb-20 md:pt-16 md:pb-0 animate-fade-in">{children}</div>
    </ToastProvider>
  );
}
