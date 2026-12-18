import { completePageMetadata } from "@/lib/pageMetadata.mjs";
import LegalPage from "@/components/LegalPage";

export const metadata = completePageMetadata({
  title: "Privacy Policy | NaS Research",
  description: "How NaS Research collects, uses, protects, and shares information through nasresearch.bio.",
  alternates: { canonical: "/legal/privacy" },
});

const sections = [
  {
    id: "scope",
    title: "Scope",
    paragraphs: [
      "This Privacy Policy applies to nasresearch.bio and the features NaS Research operates here, including our research library, Institute tools, signed-in workspace, and contact links. It does not apply to third-party websites, platforms, or services that may be linked from the site.",
      "NaS Research is currently a founder-led research organization based in Chicago, Illinois. In this policy, “NaS,” “we,” “us,” and “our” refer to NaS Research.",
    ],
  },
  {
    id: "information-we-collect",
    title: "Information we collect",
    paragraphs: [
      "We collect information you choose to provide when you contact us by email. This may include your name, email address, affiliation, the contents of your message, and any attachments you send.",
      "Nicole processes messages you send and stores your conversations and named folders with your account. Drug searches and label requests are handled by our website and sent to U.S. National Library of Medicine services (RxNorm and DailyMed) and the U.S. Food and Drug Administration (openFDA). Use drug names only; do not enter patient details or other sensitive information.",
      "When you use the search in the navigation bar, your browser sends your search terms to NaS to find matching pages. Some library searches also put search terms in the page address, where they may appear in browser history or a link you share. The Sitemap filters its list in your browser. Keep patient information and other sensitive details out of searches.",
      "Our hosting and security providers may automatically process basic technical information needed to deliver and protect the site. This can include an IP address, browser and device information, requested pages, timestamps, referring pages, and error or security logs.",
      "If you create a NaS account with email and password, we collect your email address, name, and any affiliation you provide. Supabase handles password verification. Resend delivers account confirmation and password reset emails.",
      "If you create a NaS account with Google, we receive your Google account identifier, email address, and basic profile information such as your name and profile image. Google verifies your sign-in; NaS does not receive your Google password or access to your Gmail messages. We store reading progress, saved resources, and notes that you choose to keep in your private workspace. The website does not accept payments.",
    ],
  },
  {
    id: "nicole",
    title: "Conversations with Nicole",
    paragraphs: [
      "Nicole is an educational and research assistant powered by OpenAI. When you send a message, we send your question, a bounded portion of the current conversation history, relevant public NaS resource information and any public page you explicitly choose to include to OpenAI to generate a response. We do not include your saved notes, account profile or other conversations in the model request. A pseudonymous account identifier is included for abuse prevention.",
      "Your conversation messages, responses, names and folders are saved with your NaS account using Supabase so you can return to them on another device. An account-scoped browser cache keeps a recovery copy of your conversations, folders and pending edits between visits while you remain signed in. It clears when you sign out; the account copy remains available after your next login. We also save your selected conversation and open folders with your account so you can resume your work. You can rename or delete individual conversations. Removing a folder keeps its conversations. Branching creates a separate saved copy of the conversation through the selected response; deleting the original does not delete an existing branch. Conversation search runs within your signed-in browser on your saved library and does not send search terms to OpenAI. Copying a response writes it to your device clipboard, where other device features or applications may have access according to your settings. Account deletion also removes your stored conversation library, subject to limited backup retention.",
      "OpenAI processes requests under its applicable API terms and retention policies, including operational and abuse-monitoring records. We request that responses not be stored as retrievable response objects; this does not mean that OpenAI keeps no operational or abuse-monitoring records. Do not enter patient details or other sensitive personal information. Nicole can make mistakes and is not a substitute for professional medical advice or source verification.",
    ],
  },
  {
    id: "cookies",
    title: "Cookies and similar technologies",
    paragraphs: [
      "NaS does not currently use targeted advertising cookies or intentionally deploy nonessential analytics cookies on this website. Essential technologies used by hosting, delivery, and security providers may operate to make the site available and protect it from misuse.",
      "Netlify hosts our website. We use Supabase for authentication and private workspace storage. Session cookies keep you signed in and help protect access to your account.",
      "Your browser can save lesson progress and pharmacy assessment results on this device. Clinical Signs uses tab storage to remember your search, view and sort order. Clearing site data can erase local progress and preferences and sign you out. It does not delete records saved to your account.",
      "To manage guest previews, 3D Studio keeps the identifiers of models you open in local storage. The Drug Library sets a cookie that identifies the first medication profile you preview. Your browser sends that cookie with requests to our site for up to one year, unless you clear it sooner.",
      "Some 3D models load through Amazon CloudFront. Some anatomy views use Sketchfab, and embedded videos use YouTube’s privacy-enhanced player. When these resources load, your browser connects to the provider, which can receive your IP address, browser information and the resource requested. Embedded players may also use browser storage.",
      "If our use of cookies or analytics changes materially, we will update this policy and provide any choices required by applicable law.",
    ],
  },
  {
    id: "how-we-use-information",
    title: "How we use information",
    paragraphs: [
      "We use account information to authenticate you, synchronize your private workspace, and let you return to saved work. We also use information to operate, maintain, secure, and improve the website; provide educational search results; answer correspondence; understand interest in our work; investigate errors or misuse; and comply with legal obligations.",
      "We do not use information submitted through this website to provide medical care, diagnose a condition, or make a clinical decision about an individual.",
    ],
  },
  {
    id: "how-we-share-information",
    title: "How we share information",
    paragraphs: [
      "We may share information with service providers that support website hosting, security, email, and educational resources. These providers process information for the services they perform for us and are subject to their own contractual and legal obligations.",
      "We may also disclose information when required by law, to protect the rights or safety of NaS or others, to investigate misuse, in connection with an organizational transaction, or with your direction or consent.",
      "NaS does not sell or rent personal information. We do not share personal information for cross-context behavioral advertising.",
    ],
  },
  {
    id: "retention",
    title: "Retention",
    paragraphs: [
      "Account profile and workspace records remain associated with your account until you remove them or request account deletion, subject to legal requirements and limited backup retention. We retain other information only for as long as reasonably necessary for the purpose for which it was collected, including correspondence, security, recordkeeping, and legal obligations. Service providers may retain technical logs according to their own retention schedules.",
      "When information is no longer needed, we take reasonable steps to delete or deidentify it. Limited copies may remain temporarily in backups or where retention is required by law.",
    ],
  },
  {
    id: "security",
    title: "Security and sensitive information",
    paragraphs: [
      "We use reasonable administrative and technical measures designed to protect information. No website, network, or storage system can guarantee absolute security.",
      "This public website is not a patient portal or a system intended to receive protected health information. Please do not send patient records, government identification numbers, financial credentials, unpublished proprietary data, or other highly sensitive information through the site or ordinary email.",
    ],
  },
  {
    id: "children",
    title: "Children’s privacy",
    paragraphs: [
      "This website is intended for a general professional and adult audience. It is not directed to children under 13, and we do not knowingly collect personal information from children under 13. If you believe a child has provided personal information, contact us so we can review and delete it where appropriate.",
    ],
  },
  {
    id: "choices",
    title: "Your choices and rights",
    paragraphs: [
      "You may ask us to access, correct, or delete personal information you have provided to us. To request deletion of your NaS account and its private workspace, email the contact below from your account email address; we verify ownership before processing the request. Removing NaS access in Google settings stops future Google authorization but does not itself delete your NaS account. You may also ask a privacy question or withdraw consent where consent is the basis for processing. We will respond as required by applicable law and may need to verify your identity before completing a request.",
      "You can control browser technologies through your browser settings. Disabling essential technologies may affect how the site functions.",
    ],
  },
  {
    id: "international-use",
    title: "International use",
    paragraphs: [
      "NaS operates from the United States. If you access the website from another country, your information may be processed in the United States or other locations where our service providers operate. Those locations may have different data protection laws from your home jurisdiction.",
    ],
  },
  {
    id: "changes",
    title: "Changes to this policy",
    paragraphs: [
      "We may revise this policy as the website, our research services, or legal requirements change. The effective date at the top of this page identifies the current version. Material changes will be presented on this page or through another appropriate notice.",
    ],
  },
  {
    id: "contact",
    title: "Contact",
    paragraphs: [
      "For privacy questions or requests, contact NaS Research in Chicago, Illinois at:",
    ],
    email: "dalron@nasresearch.bio",
  },
];

export default function PrivacyPolicyPage() {
  return (
    <LegalPage
      eyebrow="Legal · NaS Research"
      title="Privacy Policy"
      summary="How information is handled when you visit NaS, use our educational tools, or contact us."
      effectiveDate="December 18, 2026"
      sections={sections}
    />
  );
}
