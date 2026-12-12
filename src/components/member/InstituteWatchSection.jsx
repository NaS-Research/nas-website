import {Suspense} from 'react';
import {learningVideos} from '@/data/learningVideos';
import {getLatestLearningVideos} from '@/lib/learningVideoFeed';
import InstituteWatch from './InstituteWatch';

async function LatestWatch() {
  const videos = await getLatestLearningVideos();
  return <InstituteWatch videos={videos.length ? videos : learningVideos}/>;
}

export default function InstituteWatchSection({preview = false}) {
  if (preview) return <InstituteWatch videos={learningVideos}/>;
  return (
    <Suspense fallback={<InstituteWatch videos={learningVideos} staticPreview/>}>
      <LatestWatch/>
    </Suspense>
  );
}
