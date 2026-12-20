import { GetObjectCommand, HeadObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import config from './terminologyAudioS3Config.cjs';

const expiresIn=120;
const contentType='audio/mpeg';
const cacheControl='private, no-store';
const prefix='terminology-audio';

export function isTerminologyAudioId(term) {
  return typeof term === 'string' && term.length <= 40 && /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(term);
}

export function terminologyAudioKey(term,sha256) {
  if (!isTerminologyAudioId(term) || !/^[a-f0-9]{64}$/.test(sha256)) {
    throw new Error('Invalid terminology audio reference');
  }
  return `${prefix}/${term}/${sha256}.mp3`;
}

export function getTerminologyAudioSigner(env=process.env) {
  const bucket=env.NAS_TERMINOLOGY_AUDIO_S3_BUCKET;
  const region=env.NAS_TERMINOLOGY_AUDIO_S3_REGION;
  const accessKeyId=env.NAS_TERMINOLOGY_AUDIO_S3_ACCESS_KEY_ID;
  const secretAccessKey=env.NAS_TERMINOLOGY_AUDIO_S3_SECRET_ACCESS_KEY;
  const sessionToken=env.NAS_TERMINOLOGY_AUDIO_S3_SESSION_TOKEN;
  const origin=config.terminologyAudioOrigin(bucket,region);
  if (!origin || !accessKeyId || !secretAccessKey) return null;
  const client=new S3Client({region,credentials:{accessKeyId,secretAccessKey,sessionToken},
    responseChecksumValidation:'WHEN_REQUIRED'});

  return {
    async sign(term,sha256,method) {
      const params={Bucket:bucket,Key:terminologyAudioKey(term,sha256),
        ResponseCacheControl:cacheControl,ResponseContentType:contentType};
      const operation=method==='HEAD' ? new HeadObjectCommand(params) : new GetObjectCommand(params);
      const url=await getSignedUrl(client,operation,{expiresIn});
      if (new URL(url).origin!==origin) throw new Error('Unexpected terminology audio origin');
      return url;
    },
  };
}
