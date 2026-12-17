function terminologyAudioOrigin(bucket,region) {
  if (!/^[a-z0-9][a-z0-9-]{1,61}[a-z0-9]$/.test(bucket ?? '') ||
      !/^[a-z]{2}(?:-[a-z]+)+-\d+$/.test(region ?? '') || region.startsWith('cn-')) {
    return null;
  }
  return `https://${bucket}.s3.${region}.amazonaws.com`;
}

module.exports={terminologyAudioOrigin};
