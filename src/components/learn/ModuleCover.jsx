import Image from "next/image";

export default function ModuleCover({cover, alt, ...props}) {
  const {src, width, height, srcSet} = cover;
  if (!srcSet) return <Image {...props} src={src} width={width} height={height} alt={alt}/>;

  // Use the original CDN variants directly so the ring detail survives a single encode.
  return <img loading="lazy" decoding="async" {...props} srcSet={srcSet} src={src}
    width={width} height={height} alt={alt} style={{objectFit: "contain", background: "#000"}}/>;
}
