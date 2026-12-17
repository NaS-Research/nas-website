import { createHash } from 'node:crypto';
import { readFile, stat } from 'node:fs/promises';
import { GetObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import config from '../src/lib/terminologyAudioS3Config.cjs';
import { terminologyAudioKey } from '../src/lib/terminologyAudioS3.mjs';

const [term,path]=process.argv.slice(2);
if (!term || !path) throw new Error('Usage: node scripts/upload-terminology-audio-s3.mjs <term-id> <clip.mp3>');
const bucket=process.env.NAS_TERMINOLOGY_AUDIO_S3_BUCKET;
const region=process.env.NAS_TERMINOLOGY_AUDIO_S3_REGION;
if (!config.terminologyAudioOrigin(bucket,region)) throw new Error('Set the private audio bucket and region');
const maxBytes=281250;
const size=(await stat(path)).size;
if (!size || size>maxBytes) throw new Error('Invalid clip size');
const bytes=await readFile(path);
const checksum=createHash('sha256').update(bytes).digest();
const hash=checksum.toString('hex');
const key=terminologyAudioKey(term,hash);
const client=new S3Client({region,maxAttempts:3});
try {
  await client.send(new PutObjectCommand({
    Bucket:bucket,Key:key,Body:bytes,ChecksumSHA256:checksum.toString('base64'),
    ContentType:'audio/mpeg',CacheControl:'private, no-store',ServerSideEncryption:'AES256',IfNoneMatch:'*',
  }));
} catch (error) {
  if (error.$metadata?.httpStatusCode!==412) throw error;
}
const stored=await client.send(new GetObjectCommand({Bucket:bucket,Key:key}));
if (stored.ContentLength!==size || !['audio/mpeg','audio/mp3'].includes(stored.ContentType) ||
    stored.ServerSideEncryption!=='AES256') {
  throw new Error('Stored clip metadata does not match the local file');
}
const received=createHash('sha256');
for await (const chunk of stored.Body) received.update(chunk);
if (received.digest('hex')!==hash) throw new Error('Stored clip hash does not match the local file');
console.log(JSON.stringify({term_id:term,sha256:hash,key,bytes:size}));
