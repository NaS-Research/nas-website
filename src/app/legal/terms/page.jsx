import { completePageMetadata } from "@/lib/pageMetadata.mjs";
import LegalPage from "@/components/LegalPage";

export const metadata = completePageMetadata({
  title: "Terms of Use | NaS Research",
  description: "Terms governing access to nasresearch.bio, NaS Research publications, and public research interfaces.",
  alternates: { canonical: "/legal/terms" },
});

const sections = [
  {
    id: "acceptance",
    title: "Acceptance",
    paragraphs: [
      "These Terms of Use govern your access to nasresearch.bio and the public and signed-in features operated by NaS Research. By accessing or using the site, you agree to these terms and our Privacy Policy. If you do not agree, do not use the site.",
      "You must be legally able to enter into these terms. If you use the site on behalf of an organization, you represent that you have authority to bind that organization.",
    ],
  },
  {
    id: "accounts",
    title: "Your NaS account",
    paragraphs: [
      "You may sign in to a private NaS workspace with email and password or an available sign-in provider. Keep your sign-in credentials secure, provide accurate information, and do not share another person's account or misrepresent an affiliation. A profile or affiliation does not establish verified researcher status or institutional endorsement.",
      "Your saved resources, notes, reading progress, and conversations are for your own research and learning. Do not store patient information, confidential records, or material you do not have permission to provide. You retain rights in the notes you submit and permit NaS and its service providers to process them to operate your workspace.",
      "You can request account deletion using the contact in our Privacy Policy. We may restrict access where needed to investigate misuse, protect accounts, or meet legal requirements.",
    ],
  },
  {
    id: "purpose",
    title: "Purpose of the site",
    paragraphs: [
      "NaS publishes institutional information, research articles, technical documents, software and system descriptions, and experimental research interfaces. This material is provided for research, education, and general information.",
      "The site does not provide medical care, diagnosis, treatment, legal advice, or financial advice. Nothing on the site creates a clinician-patient, attorney-client, fiduciary, employment, agency, partnership, or research collaboration relationship. Seek a qualified professional for decisions that require professional judgment. Contact emergency services for an emergency.",
    ],
  },
  {
    id: "institute",
    title: "Using NaS Institute",
    paragraphs: [
      "The Learning Library, 3D Studio, Clinical Signs, Conditions Library and Drug Library are educational resources. Models and comparisons may simplify anatomy, movement or scale to illustrate a concept. An example cannot establish a diagnosis or tell you what caused a symptom.",
      "Medication examples may cover only selected products, uses or reported reactions. A listing does not establish that a medicine caused a particular reaction. For decisions about your own care, consult a qualified healthcare professional.",
      "Some resources offer a limited guest preview. Others require a NaS account. Progress saved only in your browser may be unavailable on another device or after you clear site data.",
    ],
  },
  {
    id: "research-content",
    title: "Research content and publications",
    paragraphs: [
      "Scientific and technical work can change as evidence, methods, and systems develop. Our publications may discuss hypotheses, prototypes, projections, estimates, early findings, or limitations. We may correct, revise, replace, or withdraw material when appropriate.",
      "When a publication identifies a downloadable document as its version of record, that document controls if it differs from the web presentation. Citations and third-party material remain subject to their original sources and rights.",
      "You are responsible for evaluating methods, evidence, limitations, and fitness for your intended use. Do not rely on the site as the sole basis for a clinical, safety-critical, regulatory, investment, or other high-consequence decision.",
    ],
  },
  {
    id: "nicole",
    title: "Using Nicole",
    paragraphs: [
      "Nicole is an AI assistant powered by OpenAI for learning and research support. Responses are generated automatically, may be incomplete or inaccurate, and may include incorrect references. Verify important claims, citations, calculations, and recommendations against reliable sources. Nicole does not provide professional medical advice or make clinical decisions.",
      "You are responsible for the messages and other material you submit and must have permission to provide them. Do not submit patient identifiers, confidential records, credentials, or other sensitive information. Your messages and selected public-page context are processed as described in our Privacy Policy. You retain any rights you have in your inputs and permit NaS and its service providers to process them to operate Nicole and save your conversations.",
      "You can copy responses and create a separate branch of a conversation. A branch retains the conversation through the selected response; later messages in the original are not included. Saved history and the context Nicole receives are bounded, so she may not receive all earlier messages in a long conversation. Generated responses may resemble responses provided to others and may include material subject to third-party rights. Evaluate any rights and obligations that apply before publishing or reusing content.",
      "Do not use Nicole for unlawful activity, bypass usage limits, impersonate a professional, or represent unverified output as established evidence or NaS institutional endorsement. We may apply usage limits, change features, or restrict access to protect the service. Nicole cannot be relied on for emergency or safety-critical decisions.",
    ],
    supplement: (
      <>
        <h3 id="ai-safety-and-transparency" className="mb-3 mt-8 text-lg font-medium text-[var(--nas-text)]">
          AI safety and transparency
        </h3>
        <p>
          NaS operates Nicole and uses OpenAI’s API to generate responses. OpenAI supplies the underlying model.
        </p>
        <p>
          To report an unsafe response or suspected misuse,{" "}
          <a className="underline underline-offset-4" href="mailto:dalron@nasresearch.bio">email NaS Research</a>
          {" "}with a brief description. Leave out patient information, credentials, and other sensitive details.
          We may review reports and restrict access under these terms.
        </p>
        <p>
          Illinois’s Artificial Intelligence Safety Measures Act sets requirements for developers that train
          or initiate training of qualifying frontier models. The requirements that apply depend on the
          developer and its activities. Read the{" "}
          <a className="underline underline-offset-4" href="https://ftp.ilga.gov/Public%20Acts/104/104-0538.htm">enacted Illinois law</a>
          {" "}and the{" "}
          <a className="underline underline-offset-4" href="https://iemaohs.illinois.gov/hs/ai-safety-measures-act.html">Illinois agency’s guidance</a>.
        </p>
      </>
    ),
  },
  {
    id: "permitted-use",
    title: "Permitted use",
    paragraphs: [
      "You may access the public site and use its content for lawful personal, educational, scholarly, and research purposes, subject to these terms, any notice attached to specific material, and applicable law.",
    ],
  },
  {
    id: "prohibited-use",
    title: "Prohibited use",
    paragraphs: [
      "You may not misuse the site or help another person do so. Prohibited conduct includes:",
    ],
    items: [
      "Interfering with the operation, availability, or security of the site or attempting unauthorized access.",
      "Introducing malicious code, overwhelming the site with automated requests, or bypassing access controls.",
      "Using the site for unlawful, deceptive, infringing, abusive, or harmful activity.",
      "Impersonating NaS or another person, misrepresenting affiliation, or implying endorsement without written permission.",
      "Removing ownership notices or presenting NaS research or generated responses as verified clinical guidance.",
      "Submitting patient identifiers, confidential records, trade secrets, or data you do not have the right to provide.",
    ],
  },
  {
    id: "intellectual-property",
    title: "Intellectual property",
    paragraphs: [
      "The site, its original text, design, graphics, software, NaS name, and NaS marks are owned by or licensed to NaS, unless stated otherwise. These terms do not transfer any ownership rights or grant a license beyond the limited right to access and use the public site as described here.",
      "Specific publications, datasets, code, or other materials may carry separate license terms. Those terms control for that material. Rights provided by law, including fair use, are not restricted by these terms. You may not use the NaS name or marks in a way that suggests sponsorship, affiliation, or endorsement without prior written permission.",
    ],
  },
  {
    id: "communications",
    title: "Communications and feedback",
    paragraphs: [
      "Unless we agree otherwise in writing, messages and feedback sent to NaS are not confidential. Do not send material that you are not authorized to disclose.",
      "You retain any rights you hold in material you submit. You give NaS permission to receive, review, reproduce, and use that material as reasonably necessary to respond, operate the site, address security or legal issues, and evaluate feedback. General suggestions may be used without compensation or obligation to you.",
    ],
  },
  {
    id: "third-parties",
    title: "Third-party resources",
    paragraphs: [
      "The site may link to publications, datasets, websites, software, or services operated by others. Links are provided for context or convenience and do not necessarily mean NaS endorses the third party. We do not control and are not responsible for third-party content, availability, security, terms, or privacy practices.",
    ],
  },
  {
    id: "disclaimers",
    title: "Disclaimers",
    paragraphs: [
      "To the fullest extent permitted by law, the site and its content are provided “as is” and “as available.” NaS disclaims warranties of accuracy, completeness, availability, merchantability, fitness for a particular purpose, noninfringement, and any warranties arising from course of dealing or usage of trade.",
      "NaS does not warrant that the site will be uninterrupted, secure, or error-free, or that research content and generated responses will meet your requirements. Nothing in these terms excludes a warranty or right that cannot lawfully be excluded.",
    ],
  },
  {
    id: "liability",
    title: "Limitation of liability",
    paragraphs: [
      "To the fullest extent permitted by law, NaS and its founder, contributors, and service providers will not be liable for indirect, incidental, special, consequential, exemplary, or punitive damages, or for loss of data, profits, goodwill, or business opportunity arising from or related to the site.",
      "Where liability cannot be excluded, NaS liability will be limited to the amount you paid NaS to use the website feature giving rise to the claim during the twelve months before the claim. Because the public site is currently provided without charge, that amount may be zero. Some jurisdictions do not allow certain limitations, so these limitations apply only to the extent permitted by law.",
    ],
  },
  {
    id: "changes",
    title: "Changes and availability",
    paragraphs: [
      "We may change, suspend, or discontinue any part of the site and may update these terms as our work or legal obligations change. The effective date at the top identifies the current version. Continued use after revised terms take effect means you accept the revised terms.",
    ],
  },
  {
    id: "governing-law",
    title: "Governing law",
    paragraphs: [
      "These terms are governed by the laws of the State of Illinois, without regard to conflict of law principles. Any dispute that is not subject to a different requirement under applicable law will be brought in the state or federal courts located in Cook County, Illinois. If any provision is unenforceable, the remaining provisions will remain in effect.",
    ],
  },
  {
    id: "contact",
    title: "Contact",
    paragraphs: [
      "Questions about these terms may be sent to NaS Research in Chicago, Illinois at:",
    ],
    email: "dalron@nasresearch.bio",
  },
];

export default function TermsPage() {
  return (
    <LegalPage
      eyebrow="Legal · NaS Research"
      title="Terms of Use"
      summary="The rules for using our public website, reading NaS publications, and interacting with our experimental research tools."
      effectiveDate="January 1, 2027"
      sections={sections}
    />
  );
}
