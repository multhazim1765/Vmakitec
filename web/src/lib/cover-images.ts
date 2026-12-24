// Keep external or future custom cover URLs intact.
export function coverImageProps(src: string, sizes: string) {
  const slug = /^\/projects\/([\w-]+)\/cover\.jpg$/.exec(src)?.[1];
  if (!slug) return { src };
  const prefix = "/optimized/cover-" + slug + "-";
  return {
    src: prefix + "1024.webp",
    srcSet: [480, 768, 1024, 1344].map(w => prefix + w + ".webp " + w + "w").join(", "),
    sizes,
    decoding: "async" as const,
  };
}
