import Link from "next/link";
import { Container } from "../ui";
import { BrandLogo } from "./BrandLogo";

export function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300 py-12 border-t border-slate-800">
      <Container>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          {/* Brand Info */}
          <div className="md:col-span-1 space-y-4">
            <BrandLogo inverse className="text-white" />
            <p className="text-sm text-slate-300">
              Building secure, scalable, and modern software, AI automation, and cloud solutions.
            </p>
          </div>

          {/* Service Pillars */}
          <nav aria-label="Footer services">
            <h2 className="text-sm font-semibold text-white tracking-wider uppercase mb-4">Services</h2>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/services/software-engineering" className="hover:text-white transition-colors">
                  Software Engineering
                </Link>
              </li>
              <li>
                <Link href="/services/ai-engineering-automation" className="hover:text-white transition-colors">
                  AI Engineering & Automation
                </Link>
              </li>
              <li>
                <Link href="/services/cloud-devops-appsec" className="hover:text-white transition-colors">
                  Cloud, DevOps & AppSec
                </Link>
              </li>
            </ul>
          </nav>

          {/* Quick Links */}
          <nav aria-label="Footer company links">
            <h2 className="text-sm font-semibold text-white tracking-wider uppercase mb-4">Company</h2>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/portfolio" className="hover:text-white transition-colors">
                  Portfolio & Case Studies
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition-colors">
                  Contact
                </Link>
              </li>
            </ul>
          </nav>

          {/* Contact Details */}
          <div>
            <h2 className="text-sm font-semibold text-white tracking-wider uppercase mb-4">Inquiries</h2>
            <p className="text-sm text-slate-300 mb-2">
              Ready to talk about your project?
            </p>
            <Link
              href="/contact"
              className="inline-block px-4 py-2 text-xs font-semibold text-white bg-brand rounded hover:bg-brand-hover transition-colors"
            >
              Start a Conversation
            </Link>
          </div>
        </div>

        <div className="pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-300">
          <p>© 2026 FARDOF. All rights reserved.</p>
          <p className="mt-2 sm:mt-0">Built with Next.js App Router & Tailwind CSS</p>
        </div>
      </Container>
    </footer>
  );
}
