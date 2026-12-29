/**
 * Fixed colors that tell sections, steps and people apart. The shop's own color is used for actions and the
 * frame. Full class names, because Tailwind only finds complete names.
 */
export const hues = {
  blue: { solid: "bg-linear-to-br from-blue-500 to-blue-700", soft: "bg-blue-100 text-blue-800 dark:bg-blue-400/15 dark:text-blue-200", nav: "text-blue-300" },
  indigo: { solid: "bg-linear-to-br from-indigo-500 to-indigo-700", soft: "bg-indigo-100 text-indigo-800 dark:bg-indigo-400/15 dark:text-indigo-200", nav: "text-indigo-300" },
  violet: { solid: "bg-linear-to-br from-violet-500 to-violet-700", soft: "bg-violet-100 text-violet-800 dark:bg-violet-400/15 dark:text-violet-200", nav: "text-violet-300" },
  pink: { solid: "bg-linear-to-br from-pink-600 to-pink-700", soft: "bg-pink-100 text-pink-800 dark:bg-pink-400/15 dark:text-pink-200", nav: "text-pink-300" },
  orange: { solid: "bg-linear-to-br from-orange-600 to-orange-700", soft: "bg-orange-100 text-orange-800 dark:bg-orange-400/15 dark:text-orange-200", nav: "text-orange-300" },
  amber: { solid: "bg-linear-to-br from-amber-600 to-amber-700", soft: "bg-amber-100 text-amber-900 dark:bg-amber-400/15 dark:text-amber-200", nav: "text-amber-300" },
  green: { solid: "bg-linear-to-br from-green-600 to-green-700", soft: "bg-green-100 text-green-800 dark:bg-green-400/15 dark:text-green-200", nav: "text-green-300" },
  teal: { solid: "bg-linear-to-br from-teal-600 to-teal-700", soft: "bg-teal-100 text-teal-800 dark:bg-teal-400/15 dark:text-teal-200", nav: "text-teal-300" },
  sky: { solid: "bg-linear-to-br from-sky-600 to-sky-700", soft: "bg-sky-100 text-sky-800 dark:bg-sky-400/15 dark:text-sky-200", nav: "text-sky-300" },
  slate: { solid: "bg-linear-to-br from-slate-500 to-slate-700", soft: "bg-slate-200 text-slate-700 dark:bg-slate-400/15 dark:text-slate-200", nav: "text-slate-300" },
} as const;

export type Hue = keyof typeof hues;

const people: Hue[] = ["blue", "violet", "teal", "orange", "pink", "green", "indigo", "sky", "amber"];

/** The same person always gets the same color. */
export const hueOf = (text: string): Hue =>
  people[[...text].reduce((sum, letter) => (sum * 31 + letter.codePointAt(0)!) >>> 0, 7) % people.length]!;
