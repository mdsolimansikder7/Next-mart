import type { Metadata } from "next";
import { InfoPage } from "@/components/info-page";

export const metadata: Metadata = { title: "Contact us" };

export default function ContactPage() {
  return <InfoPage
    kicker="REAL HUMANS, THOUGHTFUL ANSWERS"
    title="We’re all"
    accent="ears."
    description="Questions about a purchase, your shop, or just want to say hi? We’d love to hear from you."
    action={{ label: "Email the team", href: "mailto:hello@nextmart.studio?subject=Hello%20Nextmart" }}
    sections={[
      { title: "For buyers.", body: "Need a hand finding a download, understanding a license, or getting in touch with a creator? Email hello@nextmart.studio and tell us what’s going on." },
      { title: "For creators.", body: "Thinking about opening a shop, or already selling with us? We can help with setup, product questions, and making your work feel at home." },
      { title: "A little patience goes a long way.", body: "We’re a small team and read every note. We’ll get back to you as soon as we can, usually within two business days." },
    ]}
  />;
}
