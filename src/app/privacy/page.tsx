import type { Metadata } from "next";
import { InfoPage } from "@/components/info-page";

export const metadata: Metadata = { title: "Privacy policy" };

export default function PrivacyPage() {
  return <InfoPage
    kicker="LAST UPDATED DECEMBER 2026"
    title="Your trust"
    accent="matters."
    description="This page outlines the privacy principles Nextmart is designed around. The final policy should be reviewed and completed against the production services and applicable law before launch."
    sections={[
      { title: "Information you share.", body: "A marketplace may need account details, profile information, purchase history, and messages to provide its services. Nextmart should collect only what is needed and explain why it is needed at the point of collection." },
      { title: "How information is used.", body: "Information should be used to provide accounts, deliver purchases, support creators and buyers, prevent abuse, and improve the marketplace. It should not be sold to data brokers." },
      { title: "Payments and security.", body: "Payment details should be handled by the payment processor. The marketplace should use appropriate technical and organizational safeguards and should never store full card details." },
      { title: "Your choices and questions.", body: "People should be able to access, correct, or request deletion of their information, subject to legal and operational requirements. Contact hello@nextmart.studio with privacy questions." },
    ]}
  />;
}
