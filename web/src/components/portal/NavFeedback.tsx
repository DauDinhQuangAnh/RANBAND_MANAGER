"use client";

import {
  createContext,
  useContext,
  useEffect,
  useReducer,
  useState,
  type ReactNode,
  type AnchorHTMLAttributes,
} from "react";
import { pushDashboardView } from "@/lib/portal/navigation";
import Link, { useLinkStatus } from "next/link";
import { usePathname } from "next/navigation";

const PendingLinks = createContext<(delta: number) => void>(() => {});

function ProgressBar() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setVisible(true), 120);
    return () => window.clearTimeout(timer);
  }, []);
  return visible ? (
    <div role="status" aria-label="Đang chuyển trang" className="rb-progress" />
  ) : null;
}

export function NavFeedback({ children }: { children: ReactNode }) {
  const [pending, report] = useReducer((count: number, delta: number) => count + delta, 0);
  return (
    <PendingLinks.Provider value={report}>
      {pending > 0 && <ProgressBar />}
      {children}
    </PendingLinks.Provider>
  );
}

// A streamed loading boundary can outlive the pending link that opened it.
export function NavigationPending() {
  const report = useContext(PendingLinks);
  useEffect(() => {
    report(1);
    return () => report(-1);
  }, [report]);
  return <span className="rb-pending" hidden />;
}

export function LinkFeedback() {
  const { pending } = useLinkStatus();
  return pending ? <NavigationPending /> : null;
}

export function PortalPageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return (
    <div key={pathname} className="rb-page">
      {children}
    </div>
  );
}

export function PortalLink({
  href,
  children,
  ...props
}: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  return (
    <Link
      {...props}
      href={href}
      prefetch={false}
      onNavigate={(event) => {
        if (pushDashboardView(href)) event.preventDefault();
      }}
    >
      {children}
      <LinkFeedback />
    </Link>
  );
}
