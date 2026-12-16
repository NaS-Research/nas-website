import DrugLibraryView from '@/components/learn/DrugLibraryView';

export const metadata = {title:'Drug Library | NaS Institute', robots:{index:false,follow:false}};

export default function GuestDrugLibraryPage() {
 return <DrugLibraryView guestPreview/>;
}
