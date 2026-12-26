import type { Metadata } from "next";
import { InfoPage } from "@/components/info-page";
import { SellerApplication } from "@/components/seller-application";

export const metadata: Metadata = { title: "Become a seller" };

export default function BecomeSellerPage() {
  return <>
    <InfoPage
      kicker="FOR PEOPLE WHO MAKE THINGS"
      title="Your work has"
      accent="a place here."
      description="A fair, friendly home for the digital goods you’ve made with care. Set up your shop, meet your people, and earn on your own terms."
      action={{ label: "Apply to become a seller", href: "#apply" }}
      sections={[
        { title: "A shop that feels like yours.", body: "Build a storefront around your work and tell the story behind it. Your products, your voice, your little corner of the internet." },
        { title: "Keep it simple.", body: "Upload your files, set your price, and share your products with the Nextmart community. Your customers get a smooth checkout and instant access." },
        { title: "A fair deal, by design.", body: "Creators receive 90% of each sale. Nextmart keeps a 10% marketplace fee to support secure payments, discovery, and the platform." },
        { title: "Real people, real support.", body: "We’re here to help you get set up, understand the basics, and build a shop that works for you. No gatekeeping or mysterious fine print." },
      ]}
    />
    <SellerApplication />
  </>;
}
