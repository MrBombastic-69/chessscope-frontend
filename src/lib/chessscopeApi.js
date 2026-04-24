const DEFAULT_API_URL =
  "https://chessscope-production.up.railway.app";

export function getApiUrl(path) {
  const baseUrl = (
    process.env.CHESSSCOPE_API_URL || DEFAULT_API_URL
  ).replace(/\/$/, "");

  return `${baseUrl}${path}`;
}
