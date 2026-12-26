import type { Metadata } from "next";
import { InfoPage } from "@/components/info-page";

export const metadata: Metadata = { title: "About Nextmart" };

export default function AboutPage() {
  return <InfoPage
    kicker="A SMALL IDEA, WITH ROOM TO GROW"
    title="The internet can"
    accent="feel human."
    description="Nextmart is a creative marketplace for people who make things and the people who need them. We believe good work deserves to be easy to find, fairly valued, and made with care."
    action={{ label: "Explore the marketplace", href: "/explore" }}
    sections={[
      { title: "A place for the work behind the work.", body: "Templates, source code, illustrations, and guides are more than downloads. They’re the hours, taste, and care someone put into helping another person move forward." },
      { title: "Independent is a good thing.", body: "Nextmart exists to help independent creators meet the people who value their point of view. We want the marketplace to feel like a community, not a content warehouse." },
      { title: "Make room for good ideas.", body: "We’re building a more thoughtful way to find the building blocks of your next project: less noise, more useful things, and people you can trust." },
    ]}
  />;
}
