import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
const [lutPath,fieldPath,posterPath,out] = process.argv.slice(2);
if (!out) throw Error('Pass the source RG16F LUT, R16F disk, poster.jpg and output directory.');
const lut = readFileSync(lutPath), disk = readFileSync(fieldPath), poster = readFileSync(posterPath);
const width=6144, height=640, stripe=2048, diskSize=1024;
if(lut.length!==width*height*4 || disk.length!==diskSize*diskSize*2) throw Error('Unexpected texture dimensions.');
// Put each third of the lookup below the previous one, keeping dimensions <=2048 for phones.
const atlas = Buffer.alloc(lut.length);
for(let i=0;i<3;i++) for(let y=0;y<height;y++){
 const from=(y*width+i*stripe)*4;
 lut.copy(atlas,(i*height+y)*stripe*4,from,from+stripe*4);
}
const info={asset:{version:'2.0',generator:'NaS Schwarzschild Lensing Export 1'},scene:0,scenes:[{}],
 buffers:[{byteLength:atlas.length+disk.length}],
 bufferViews:[{buffer:0,byteOffset:0,byteLength:atlas.length},{buffer:0,byteOffset:atlas.length,byteLength:disk.length}],
 extras:{sagittariusLensing:{schema:1,lut:0,field:1,lutWidth:width,lutHeight:height,diskSize}}};
const json=Buffer.from(JSON.stringify(info)), padded=Buffer.alloc((json.length+3)&~3,0x20);
json.copy(padded);
const header=Buffer.alloc(20), next=Buffer.alloc(8);
header.write('glTF'); header.writeUInt32LE(2,4); header.writeUInt32LE(28+padded.length+atlas.length+disk.length,8);
header.writeUInt32LE(padded.length,12); header.write('JSON',16);
next.writeUInt32LE(atlas.length+disk.length,0); next.write('BIN\0',4);
const glb=Buffer.concat([header,padded,next,atlas,disk]);
if(glb.length+poster.length>30_000_000) throw Error('Combined files exceed the 30 MB release budget.');
const sha=data=>createHash('sha256').update(data).digest('hex');
const id='sagittarius-a', modelSHA256=sha(glb), posterSHA256=sha(poster);
const manifest={
 model:{id,bytes:glb.length,sha:modelSHA256,key:`models/${id}/${modelSHA256}/web.glb`,
 path:`/studio/anatomy/nas/${id}-${modelSHA256.slice(0,16)}.glb`,type:'model/gltf-binary'},
 poster:{id,bytes:poster.length,sha:posterSHA256,key:`models/${id}/${posterSHA256}/poster.jpg`,type:'image/jpeg'},
 totalBytes:glb.length+poster.length,sourceLutSHA256:sha(lut),sourceDiskSHA256:sha(disk)};
writeFileSync(join(out,'web.glb'),glb); writeFileSync(join(out,'poster.jpg'),poster);
writeFileSync(join(out,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');
console.log(JSON.stringify(manifest,null,2));
