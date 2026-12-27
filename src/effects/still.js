// True for visitors who ask their device for less motion. The pages are also rendered at build time, where there is no browser to ask.
export const still = typeof matchMedia === 'undefined' ? { matches: false } : matchMedia('(prefers-reduced-motion:reduce)');
