// Shared looks for form fields and buttons
export const FIELD = 'w-full h-12 px-4 rounded-xl bg-white border border-stone-400 transition-shadow focus:shadow-lg focus:shadow-brand-900/10 text-stone-900 placeholder:text-stone-500 disabled:opacity-60';
export const LABEL = 'block mb-1.5 text-sm font-semibold';
export const HINT = 'mt-1.5 text-sm text-stone-600';

const BUTTON = 'inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full font-semibold text-center transition active:scale-[0.97] disabled:opacity-50';
export const PRIMARY = `${BUTTON} bg-brand-600 text-white hover:bg-brand-700`;
export const OUTLINE = `${BUTTON} border border-stone-400 hover:bg-stone-200/70`;
export const DANGER = `${BUTTON} bg-brick-600 text-white hover:bg-brick-700`;
export const LINK = 'font-semibold text-brand-700 underline underline-offset-4 hover:text-brand-900';
