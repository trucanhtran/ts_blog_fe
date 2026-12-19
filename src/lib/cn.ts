/** Join class names, skipping falsy values. Tiny local stand-in for clsx. */
export const cn = (...classes: Array<string | false | null | undefined>): string =>
  classes.filter(Boolean).join(" ");

export default cn;
