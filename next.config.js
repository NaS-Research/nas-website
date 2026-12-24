const { legacyRoutes } = require('./src/lib/auth/institute-routes.cjs');
const nystagmusImages = require("./src/app/institute/clinical-signs/public-study/adult-media.json");
const saturnPosters = require("./src/app/learn/saturn-rings/posters.json");
const production = process.env.NODE_ENV === "production";
const {terminologyAudioOrigin} = require("./src/lib/terminologyAudioS3Config.cjs");
const audioOrigin = terminologyAudioOrigin(
  process.env.NAS_TERMINOLOGY_AUDIO_S3_BUCKET, process.env.NAS_TERMINOLOGY_AUDIO_S3_REGION
);
// Inline scripts support static Next.js hydration and the atlas import map.
// This baseline restricts destinations; nonce-based script enforcement remains separate work.
const csp = [
  "default-src 'self'", "base-uri 'self'", "object-src 'none'",
  "frame-ancestors 'self'", "form-action 'self' https://mwjbecfyflaltxvxerje.supabase.co https://accounts.google.com",
  `script-src 'self' 'unsafe-inline' ${production ? "'wasm-unsafe-eval'" : "'unsafe-eval'"} https://static.sketchfab.com`,
  "style-src 'self' 'unsafe-inline'", "img-src 'self' data: blob: https://d2jscton1nmbq9.cloudfront.net/public-media/ https://d2jscton1nmbq9.cloudfront.net/models/ldlr-docking/643fc2501bf96f8ae97346d4fe8a5e61785d056173587fbd7a2229776926dcac/poster.png https://d2jscton1nmbq9.cloudfront.net/models/apob-100/3da487e110d8f706d67375e8fa49945718dd156bfcce7e940a0dcf99c921dc60/poster.png https://d2jscton1nmbq9.cloudfront.net/models/apob-100/1fed6b424d25b82648208ed4041fae6193ce93333db159841686aabf300e697b/poster.png https://d2jscton1nmbq9.cloudfront.net/models/lipoprotein-cutaway/8dc437fb7ec9467d3740c12a927201e45894e19832a7af18b9b047ed8de90b3f/poster.png https://d2jscton1nmbq9.cloudfront.net/models/hand-and-forearm/fd97dc925fa47e0f6d14a61f17970e0dbdfde2f214dd2d2077d777f4015afe6e/poster.jpg https://lh3.googleusercontent.com https://lh4.googleusercontent.com https://lh5.googleusercontent.com https://lh6.googleusercontent.com https://d2jscton1nmbq9.cloudfront.net/drug-library/cover-art/ https://d2jscton1nmbq9.cloudfront.net/models/milky-way/72481f418bf49a0c077d0f21409ed9e78c15c72ef394bc4fbf51c4297b5e56e3/poster.jpg https://d2jscton1nmbq9.cloudfront.net/models/europa/c76f73a60c40ecc686b6c45e12b00f4e3c5cfb9e63e0e8d3e04895cffda811ec/poster.jpg https://d2jscton1nmbq9.cloudfront.net/models/pluto/5949ac600374365b947e8a1e7fe816a0a788df827685a7de273458139ebfa366/poster.jpg https://d2jscton1nmbq9.cloudfront.net/models/io/f7285a12b6d3d4087843d342f7ee77bbe22cfb7d7928b2f622f3b59c50d76cb5/poster.jpg https://d2jscton1nmbq9.cloudfront.net/models/metformin-tablet/4023981786e68cda29be29e79f144f107a68952854117991b4c098136f96b7fd/poster.jpg https://d2jscton1nmbq9.cloudfront.net/models/sagittarius-a/800d1ba15a8e9aecc575909e3212809d40e8d9a017baa895e8d04c513cfd81ff/poster.jpg https://d2jscton1nmbq9.cloudfront.net/models/uranus/b9567a8310db666fa7651be1dd2e69b7b6fbcd46dae0517d6769c17ff9848543/poster.jpg https://d2jscton1nmbq9.cloudfront.net/models/neptune/355926298a7cc9c7adf7f3f93cd1f548c801d625c4104bc239fdcc1f3c731085/poster.jpg https://d2jscton1nmbq9.cloudfront.net/models/ganymede/4f66432a66cc25596b7e0318c0e257b345ec71baa9b7aa57a0a0ed42860b3820/poster.jpg https://d2jscton1nmbq9.cloudfront.net/models/titan/65990a841cf6c2ce1b08d0f03c02ddaa9c03781b6dc9e3f3a262a8d5fa500885/poster.jpg https://d2jscton1nmbq9.cloudfront.net/models/callisto/f2d15ed27f53539a14a77e6cbd548b3c84ffbff8d068d918449a479368073f08/poster.jpg https://d2jscton1nmbq9.cloudfront.net/models/charon/951dfd992052de3bd408dea4488e4fbbb7684b51f1e711cd9879eba90d422e49/poster.jpg https://d2jscton1nmbq9.cloudfront.net/models/enceladus/e971fda75c607fe72f65ed1897408c0b13a97850b2eb0fcf068e18c5fe0702c0/poster.jpg https://d2jscton1nmbq9.cloudfront.net/models/triton/ef032460e736caa939444227776d1815e12a8f68046e041481e53af2368820d6/poster.jpg https://d2jscton1nmbq9.cloudfront.net/models/active-comet/eaf78a6fe9e8e481c8d069f57aef7b0978ab36b5bda40b520e3f24dcb2ee5aab/poster.jpg " + [...Object.values(saturnPosters), ...Object.values(nystagmusImages)].join(" "),
  "font-src 'self' data:", `media-src 'self' blob: https://d2jscton1nmbq9.cloudfront.net/public-media/${audioOrigin ? ' ' + audioOrigin : ''}`,
  `connect-src 'self' blob: https://d2jscton1nmbq9.cloudfront.net/models/${production ? "" : " ws: wss:"}`,
  "frame-src 'self' https://sketchfab.com https://www.youtube-nocookie.com", "worker-src 'self' blob:",
  ...(production ? ["upgrade-insecure-requests"] : []),
].join("; ");
module.exports = {
  // This server-only audit is read at request time after the owner check.
  outputFileTracingIncludes: {
    "/learn/heart/art/**": ["./src/app/learn/heart/plates/*.webp"],
    "/learn/pharmacy-practice/media/**": ["./src/app/learn/pharmacy-practice/_assets/*"],
    "/api/admin/clinical-entries": ["./docs/drug-library/completion-audit.json"],
  },
  // Sample-only design review is available on deploy previews, never production.
  env: {
    NAS_PRODUCTION_WORK_SYNC: process.env.CONTEXT === 'production' && process.env.BRANCH === 'main' && process.env.NETLIFY === 'true' ? 'true' : 'false',
    NAS_WORKSPACE_DESIGN_PREVIEW: process.env.CONTEXT === 'deploy-preview' ? 'true' : 'false', NAS_WORKSPACE_PREVIEW_ORIGIN: process.env.CONTEXT === 'deploy-preview' ? (process.env.DEPLOY_PRIME_URL || '') : '' },
  experimental: {cpus:1, webpackMemoryOptimizations:true},
  poweredByHeader: false,
  async redirects() {
    return [
      { source: "/products/3d-models-and-assets", destination: "/products/3d-collections", permanent: true },
      { source: "/research/papers/nas-bbb-prediction-audit-v1.pdf", destination: "/research/papers/nas-bbb-prediction-audit-v1.1.pdf", permanent: true },
      { source: "/research/papers/nas-brca-002-pam50-repeatability.pdf", destination: "/research/papers/nas-brca-002-pam50-repeatability-v1.0.1.pdf", permanent: true },
      { source: "/research/papers/alphagenome-atlas-rnu4-2.pdf", destination: "/research/papers/alphagenome-atlas-rnu4-2-v1.3.pdf", permanent: true },
      { source: "/research/bbb-audit/research-package-v1.zip", destination: "/research/bbb-audit/research-package-v1.1.zip", permanent: true },
      { source: "/research/nas-brca-002/reproducibility.zip", destination: "/research/nas-brca-002/reproducibility-v1.0.1.zip", permanent: true },
      { source: "/research/programs", destination: "/products", permanent: true },
      { source: "/contact", destination: "/support", permanent: true },
      ...legacyRoutes.map(([source, destination]) => ({source, destination, permanent: true})),
      { source: "/workspace", destination: "/institute", permanent: false },
    ];
  },
  images: { remotePatterns: [{ protocol: "https", hostname: "i.ytimg.com", port: "", pathname: "/vi/*/hq720.jpg", search: "" }] },
  async headers() {
    return [{ source: "/:path*", headers: [
      { key: "Content-Security-Policy", value: csp },
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Frame-Options", value: "SAMEORIGIN" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
      ...(production ? [{ key: "Strict-Transport-Security", value: "max-age=31536000" }] : []),
    ] }, {source:"/anatomy-release-preview/models/mobile/:path*",headers:[
      {key:"Cache-Control",value:"public, max-age=31536000, immutable"},
      {key:"Content-Type",value:"model/gltf-binary"}
    ]}];
  },
};
