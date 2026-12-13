/** Single source of truth for everestz site content. */
export const site = {
  name: "everestz",
  description:
    "everestz builds intelligent technology, ambitious products, and what comes next.",
  githubUrl: "https://github.com/everestz-ai",
  xUrl: "https://x.com/everestzai",
  xHandle: "@everestzai",
} as const;

export const ohm = {
  name: "ohm",
  description:
    "A proactive personal assistant — keeping watch over your day, surfacing what matters before you ask.",
} as const;

export const oss = {
  name: "oss",
  description:
    "The open source factory — tools and libraries built in the open, for anyone to use, extend, and build upon.",
  url: site.githubUrl,
} as const;
