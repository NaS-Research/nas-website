import {instituteMember} from '@/lib/auth/institute-member';
import PharmacyToolMenu from '@/components/learn/PharmacyToolMenu';
import DrugLibraryView from '@/components/learn/DrugLibraryView';

export const metadata = {title:'Drug Library | NaS Institute', alternates:{canonical:'/institute/drug-library'}, robots:{index:false,follow:false}};

export default async function InstituteDrugLibraryPage() {
 const member = await instituteMember();
 return <><DrugLibraryView guestPreview={!member}/>{member && <PharmacyToolMenu/>}</>;
}
