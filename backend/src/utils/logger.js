const isDev = process.env.NODE_ENV === "development";

export const log = (...args) => {
  if (isDev) console.log(...args);
};

export const warn = (...args) => {
  if (isDev) console.warn(...args);
};

export const error = (...args) => {
  console.error(...args); // Always show errors
};
