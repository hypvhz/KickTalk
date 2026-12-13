// Hover previews. Only well-known sites are contacted, so a link posted in chat can't log your IP.
const SITES = ["x.com", "twitter.com", "youtube.com", "youtu.be", "kick.com", "twitch.tv", "instagram.com", "tiktok.com",
  "reddit.com", "imgur.com", "streamable.com", "github.com", "wikipedia.org"];

export const previewable = (value) => {
  try {
    const url = new URL(value);
    const host = url.hostname.toLowerCase();
    return url.protocol === "https:" && !url.port && SITES.some((site) => host === site || host.endsWith(`.${site}`)) ? url : null;
  } catch {
    return null;
  }
};

const decode = (text = "") =>
  text.replace(/&(#x?[0-9a-f]+|amp|quot|apos|lt|gt);/gi, (all, code) => {
    const named = { amp: "&", quot: '"', apos: "'", lt: "<", gt: ">" }[code.toLowerCase()];
    if (named) return named;
    const n = code[1].toLowerCase() === "x" ? parseInt(code.slice(2), 16) : Number(code.slice(1));
    return n <= 0x10ffff ? String.fromCodePoint(n) : all;
  });

const meta = (html, name) => {
  const tag = html.match(new RegExp(`<meta[^>]+(?:property|name)=["']${name}["'][^>]*>`, "i"))?.[0];
  return decode(tag?.match(/content=(["'])([\s\S]*?)\1/i)?.[2]);
};

export const getLinkPreview = async (value, fetchImpl) => {
  const url = previewable(value);
  if (!url) return null;
  const get = async (target) => {
    const response = await fetchImpl(target, { signal: AbortSignal.timeout(6000) });
    return response.ok ? response : null;
  };

  const tweet = /(^|\.)(x|twitter)\.com$/.test(url.hostname) && url.pathname.match(/^\/(\w+)\/status\/(\d+)/);
  if (tweet) {
    // X doesn't give apps post previews itself, so this uses the public FxTwitter service.
    const data = (await (await get(`https://api.fxtwitter.com/${tweet[1]}/status/${tweet[2]}`))?.json())?.tweet;
    if (!data) return null;
    const video = data.media?.videos?.[0];
    return {
      site: "X",
      title: `${data.author?.name} @${data.author?.screen_name}`,
      description: data.text,
      image: video?.thumbnail_url || data.media?.photos?.[0]?.url,
      video: !!video,
      date: data.created_at,
    };
  }

  if (/(^|\.)(youtube\.com|youtu\.be)$/.test(url.hostname)) {
    const data = await (await get(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(url.href)}`))?.json();
    if (data) return { site: "YouTube", title: data.title, description: data.author_name, image: data.thumbnail_url, video: true };
  }

  const response = await get(url.href);
  if (!response || (response.url && !previewable(response.url))) return null;
  const html = (await response.text()).slice(0, 1_000_000);
  const title = meta(html, "og:title") || decode(html.match(/<title[^>]*>([^<]*)/i)?.[1]).trim();
  if (!title) return null;
  const image = meta(html, "og:image");
  return {
    site: meta(html, "og:site_name") || url.hostname.replace(/^www\./, ""),
    title,
    description: meta(html, "og:description") || meta(html, "description"),
    image: image.startsWith("https://") ? image : undefined,
  };
};
