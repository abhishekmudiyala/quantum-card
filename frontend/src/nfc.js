// Web NFC: supported in Chrome on Android. Writes a URL record to an NDEF tag
// (NTAG213/215/216 stickers and cards work well).

export const nfcSupported = () => typeof window !== "undefined" && "NDEFReader" in window;

export async function writeUrlToTag(url, { timeoutMs = 20000 } = {}) {
  if (!nfcSupported()) {
    throw new Error("Web NFC isn't available. Use Chrome on an Android phone, or write the URL with an app like NFC Tools.");
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const ndef = new window.NDEFReader();
    await ndef.write({ records: [{ recordType: "url", data: url }] }, { signal: controller.signal });
  } catch (err) {
    if (err.name === "AbortError") throw new Error("Timed out. Hold the card against the back of your phone and try again.");
    throw err;
  } finally {
    clearTimeout(timer);
  }
}
