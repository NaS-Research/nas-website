import {instituteMember} from '@/lib/auth/institute-member';
import {cookies} from 'next/headers';
import {notFound} from 'next/navigation';
import DrugProfilePage, {generateMetadata as profileMetadata} from '@/app/learn/pharmacy/drugs/[slug]/page';
import PharmacyToolMenu from '@/components/learn/PharmacyToolMenu';
import InstituteAccessCard from '@/components/member/InstituteAccessCard';
import Footer from '@/components/Footer';
import {getCoreDrug} from '@/data/drugLibrary';
import {drugLibraryPath, guestDrugCookie, guestDrugLibraryPath} from '@/lib/auth/guest-drug-library.mjs';

export async function generateMetadata({params}) {
 return {...await profileMetadata({params}), robots:{index:false,follow:false}};
}

export default async function InstituteDrugProfilePage({params}) {
 const {slug} = await params;
 const drug = getCoreDrug(slug);
 if (!drug) notFound();
 const selected = (await cookies()).get(guestDrugCookie)?.value;
 const member = await instituteMember();
 if (selected === slug || member) return <><DrugProfilePage params={params}/>{member && <PharmacyToolMenu/>}</>;
 return <>
  <InstituteAccessCard title="Keep exploring the Drug Library." eyebrow="Guest preview"
   next={drugLibraryPath + '/' + slug} back={{href:guestDrugLibraryPath,label:'Back to Drug Library'}}>
   You’ve opened your guest profile. Sign in or create an account to open <strong>{drug.generic}</strong> and explore the full library.
  </InstituteAccessCard>
  <Footer/>
 </>;
}
