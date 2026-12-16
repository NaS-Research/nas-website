import StudioPage from '@/components/anatomy-studio/StudioPage';

export const metadata = {
 title: 'NaS 3D Studio',
 description: 'Explore three models from NaS 3D Studio before signing in.',
 alternates: {canonical:'/institute/3d-studio'},
};

export default function GuestStudioPage() {
 return <StudioPage guestPreview/>;
}
