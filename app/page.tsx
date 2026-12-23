import { Metadata } from "next";
import Notebook from "./components/notebook/Notebook";
import { generateMetadata } from "./utils/metadata";
import { SITE_URL } from "./utils/site";
import resumeData from "../data/resumeData.json";

export const metadata: Metadata = generateMetadata("home");

const { personalInfo, experience, education, og } = resumeData;
const currentRole = experience.find((exp) => exp.current) ?? experience[0];

/** schema.org Person, so search engines can show a profile for the site */
const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: personalInfo.name,
  url: `${SITE_URL}/`,
  image: `${SITE_URL}/Abdullah_Almofleh_image_400.webp`,
  jobTitle: currentRole?.title,
  worksFor: currentRole ? { "@type": "Organization", name: currentRole.company } : undefined,
  email: `mailto:${personalInfo.email}`,
  address: {
    "@type": "PostalAddress",
    addressLocality: personalInfo.location.split(",")[0]?.trim(),
    addressCountry: personalInfo.location.split(",")[1]?.trim(),
  },
  alumniOf: { "@type": "CollegeOrUniversity", name: education.school },
  knowsAbout: og.topSkills,
  sameAs: [personalInfo.links.linkedin, personalInfo.links.github],
};

export default function Resume() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd).replace(/</g, "\\u003c") }}
      />
      <noscript>
        {/* Without JS the notebook degrades to a plain stacked paper document. */}
        <style>{`
          .nb-book{width:min(96vw,860px)!important;height:auto!important;aspect-ratio:auto!important}
          .nb-spread{position:static!important;display:block!important;perspective:none!important}
          .nb-half{position:static!important}
          .nb-sheetwrap{position:static!important;visibility:visible!important;margin-bottom:24px}
          .nb-sheet{position:static!important}
          .nb-sheet-inner{position:static!important;overflow:visible!important}
          .nb-coverleaf,.nb-tabs-d,.nb-tabs-m,.nb-ctl,.nb-gutter,.nb-stack-l,.nb-stack-r{display:none!important}
          .nb-bookback{display:none!important}
          .nb-draw{stroke-dashoffset:0!important;animation:none!important}
          .nb-hl{background-size:100% 82%!important;animation:none!important}
          .nb-colflow{columns:auto!important;height:auto!important;width:auto!important;transform:none!important}
          .nb-pageview{overflow:visible!important}
          .nb-measure,.nb-probe,.nb-corner{display:none!important}
        `}</style>
      </noscript>
      <Notebook />
    </>
  );
}
