import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { metaEnabled } from "@/lib/meta-server";
import { MCC_BOOKINGS_EMAIL } from "@/lib/bookings-contact";

const canonical = "https://www.mycaribbeancharters.com/privacy-policy";
const title = "Privacy Policy | My Caribbean Charters";
const description = "Learn how My Caribbean Charters handles website analytics, charter enquiries and requests about your personal information.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical },
  openGraph: { title, description, url: canonical, type: "website" },
};

export default function PrivacyPolicyPage() {
  return (
    <>
      <Header compact />
      <article className="bg-white text-[#061625]">
        <div className="bg-[#061625] px-5 pb-12 pt-32 text-white sm:px-6 md:pb-16 md:pt-40">
          <div className="mx-auto max-w-3xl">
            <h1 className="font-display text-4xl font-normal italic sm:text-5xl md:text-6xl">Privacy Policy</h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-white/90 sm:text-lg">
              How My Caribbean Charters handles information when you visit our website or contact us about a charter.
            </p>
          </div>
        </div>

        <div className="mx-auto max-w-3xl space-y-9 px-5 py-12 leading-relaxed text-[#061625]/90 sm:px-6 md:py-16 [&_a]:break-words [&_a]:font-medium [&_a]:underline [&_a]:underline-offset-4 [&_h2]:mb-3 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:italic [&_h2]:text-[#061625] [&_p+p]:mt-3">
          <section>
            <h2>Who we are</h2>
            <p>My Caribbean Charters operates this website at <Link href="/">www.mycaribbeancharters.com</Link>.</p>
          </section>

          <section>
            <h2>Charter enquiries</h2>
            <p>
              When you request a proposal or contact us, we use the details you provide to respond and help plan your charter.
              This may include your name, contact details, travel dates, guest count, preferred destination, budget and any notes you provide.
            </p>
            <p>
              We store website enquiries in Supabase and use Resend to deliver notifications to our bookings team and acknowledgements to guests.
              When arranging your charter, we may share relevant trip details with the yacht operator or other providers involved in the arrangements.
            </p>
          </section>

          <section>
            <h2>Website analytics and browser storage</h2>
            <p>
              We use Vercel Web Analytics to see which pages are visited and which steps visitors reach in our enquiry forms and charter concierge.
              These analytics events record the type of interaction and its outcome, with no form answers or contact details.
              Vercel Speed Insights measures how the site performs.
              You can read more about Vercel&apos;s handling of data in its <a href="https://vercel.com/legal/privacy-policy">privacy policy</a>.
            </p>
            <p>
              The site uses browser session storage to remember where a charter enquiry started and carry context such as a destination, a viewed yacht or campaign tags between pages.
              This context may accompany your enquiry so our team can understand what prompted it.
            </p>
          </section>

          {metaEnabled() && <section id="meta-advertising">
            <h2>Optional Meta advertising</h2>
            <p>
              If you allow Meta advertising, we use the Meta Pixel and Conversions API to measure visits and saved charter enquiries
              and to help Meta optimise our Facebook and Instagram campaigns. Meta can receive browser and advertising cookie
              identifiers, an IP address, browser information and an event ID. We keep enquiry form answers and contact details out of these events.
            </p>
            <p>
              Use <a href="#advertising-preferences">Advertising preferences</a> to decline or withdraw consent.
              Your preference is stored for 90 days. You can read more in <a href="https://www.facebook.com/privacy/policy/">Meta&apos;s privacy policy</a>.
            </p>
          </section>}

          <section>
            <h2>Embedded content and external links</h2>
            <p>
              Some pages may include content from other websites, such as images or videos. Those providers may collect data, use cookies or measure your interaction with their content.
              Their own privacy policies apply when you interact with their content or follow a link to their site.
            </p>
          </section>

          <section>
            <h2>Retention and your rights</h2>
            <p>
              You can ask for a copy of the personal information we hold about you or ask us to correct or erase it.
              Some information may need to be kept for administrative, legal or security purposes.
            </p>
            <p>
              For questions about how long an enquiry record is kept or to make a privacy request, email <a href={`mailto:${MCC_BOOKINGS_EMAIL}`}>{MCC_BOOKINGS_EMAIL}</a> or visit <Link href="/contact-us">Contact Us</Link>.
            </p>
          </section>
        </div>
      </article>
      <Footer />
    </>
  );
}
