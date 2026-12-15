import {Suspense} from 'react';
import {learningVideos} from '@/data/learningVideos';
import {getLatestLearningVideos} from '@/lib/learningVideoFeed';
import {instituteWatchProgramming} from '@/lib/instituteWatchProgramming.mjs';
import InstituteWatch from './InstituteWatch';

async function LatestWatch() {
  const videos = await getLatestLearningVideos({includeInstitutePlaylists: true});
  return <InstituteWatch {...instituteWatchProgramming(videos.length ? videos : learningVideos)}/>;
}

export default function InstituteWatchSection({preview = false, guestPreview = false}) {
  const fallback = instituteWatchProgramming(learningVideos);
  if (guestPreview) return <InstituteWatch {...fallback} staticPreview guestPreview/>;
  if (preview) return <InstituteWatch {...fallback}/>;
  return (
    <Suspense fallback={<InstituteWatch {...fallback} staticPreview/>}>
      <LatestWatch/>
    </Suspense>
  );
}
