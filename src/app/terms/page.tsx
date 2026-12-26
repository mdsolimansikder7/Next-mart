import type { Metadata } from "next";
import { InfoPage } from "@/components/info-page";

export const metadata: Metadata = { title: "Terms and conditions" };

export default function TermsPage() {
  return <InfoPage
    kicker="LAST UPDATED DECEMBER 2026"
    title="The good"
    accent="ground rules."
    description="These are starter terms written for the Nextmart frontend preview, not production legal terms. They must be reviewed by qualified counsel before the marketplace accepts real transactions."
    sections={[
      { title: "Using Nextmart.", body: "Use the marketplace lawfully and respectfully. Do not misuse accounts, interfere with the service, or upload content you do not have the right to share." },
      { title: "Digital products and licenses.", body: "Each creator is responsible for describing their product and license. Buyers should review the product page and license before purchase; creators retain rights to their work except for the permissions they grant." },
      { title: "Creators and marketplace fees.", body: "Creators are responsible for the accuracy and legality of their listings. The current product concept uses a 10% marketplace fee and a 90% creator share, subject to final seller terms and payment configuration." },
      { title: "Support and updates.", body: "We aim to make the marketplace dependable and helpful. Service availability, refunds, disputes, intellectual-property procedures, and other operational terms need to be specified in the final terms." },
    ]}
  />;
}
