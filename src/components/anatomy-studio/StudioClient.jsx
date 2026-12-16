"use client";
import dynamic from 'next/dynamic';
import StudioLoading from './StudioLoading';
const Studio = dynamic(() => import('./StudioReview'), {ssr:false,
 loading:() => <StudioLoading/>});
export default function StudioClient({publicAccess=false, guestPreview=false}) { return <Studio publicAccess={publicAccess} guestPreview={guestPreview}/>; }
