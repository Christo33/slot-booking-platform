import type { ReactNode } from "react";
import { colors } from "../../../libs/design-tokens";
import "./style.css";

export const metadata = {
  title: "Slot Booking",
  description: "Service workspace and connectivity",
};

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body style={{ background: colors.paper, color: colors.ink }}>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <header>
          <strong>Slot Booking</strong>
          <nav aria-label="Workspace sections">
            <a href="#customer">Customer</a>
            <a href="#provider">Provider</a>
            <a href="#administrator">Administrator</a>
            <a href="/account">Account</a>
          </nav>
        </header>
        <main id="main" tabIndex={-1}>
          {children}
        </main>
      </body>
    </html>
  );
}
