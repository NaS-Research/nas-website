import Link from 'next/link';
import Footer from '@/components/Footer';
import StudioClient from './StudioClient';

export default function StudioPage({guestPreview = false}) {
 return <div className="nas-page">
  <StudioClient publicAccess guestPreview={guestPreview}/>
  <div className="nas-shell" style={{paddingTop:24,paddingBottom:16}}>
   <Link href="/institute#interactive-library" className="nas-text-link">← Learn</Link>
  </div>
  <Footer/>
 </div>;
}
