import type { MetadataRoute } from "next";
export const dynamic = "force-static";
const urls = ["/", "/water-eject/", "/iphone-speaker-cleaner/", "/android-speaker-cleaner/", "/airpods-speaker-cleaner/", "/speaker-dust-cleaner/", "/ear-speaker-cleaner/", "/speaker-test/", "/guides/", "/guides/apple-watch-water-eject/", "/guides/water-eject-shortcut/", "/about/", "/contact/", "/privacy-policy/", "/terms/", "/blog/", "/authors/", "/authors/muhammad-komail/", "/how-to-clean-airpod-speaker/", "/how-to-test-if-speaker-is-blown/", "/how-to-remove-dust-from-iphone-speaker/", "/laptop-speaker-static-noise-cleaner/", "/water-eject-frequency/", "/water-eject-shortcut-iphone/", "/water-eject-apple-watch/", "/is-speaker-cleaner-sound-safe/", "/how-to-clean-phone-speaker/", "/how-to-clean-iphone-speaker/", "/does-speaker-cleaner-sound-work/", "/category/how-to-guides/", "/category/sound-science/", "/category/device-guides/", "/category/dust-cleaning/"];
export default function sitemap(): MetadataRoute.Sitemap {
  return urls.map((u) => ({ url: "https://cleansonicz.com" + u }));
}
