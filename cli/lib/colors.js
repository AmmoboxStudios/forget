/**
 * Color utility module with NO_COLOR and TTY support
 * Follows the NO_COLOR specification: https://no-color.org/
 */

const CODES = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m',
};

/**
 * Determine if colors should be used based on environment and TTY
 * Priority: NO_COLOR > FORCE_COLOR > TTY detection
 */
function shouldUseColor() {
  // NO_COLOR takes precedence (any non-empty value disables color)
  if ('NO_COLOR' in process.env && process.env.NO_COLOR !== '') {
    return false;
  }
  // FORCE_COLOR can force colors on or off
  if ('FORCE_COLOR' in process.env) {
    return process.env.FORCE_COLOR !== '0';
  }
  // Default: use color only if stdout is a TTY
  return process.stdout.isTTY === true;
}

const useColor = shouldUseColor();

/**
 * Wrap text in color codes if colors are enabled
 */
function colorize(code, text) {
  if (!useColor) return text;
  return `${code}${text}${CODES.reset}`;
}

export const colors = {
  red: (text) => colorize(CODES.red, text),
  green: (text) => colorize(CODES.green, text),
  yellow: (text) => colorize(CODES.yellow, text),
  cyan: (text) => colorize(CODES.cyan, text),
};
