/* ============================================
   CONTENTSTACK API — Shared Helper
   Provides fetchEntries(contentTypeUid) for
   any page to pull data from Contentstack.
   ============================================ */

const CS_API_KEY       = "blt72c5764c3e14aba5";
const CS_DELIVERY_TOKEN = "csf81f204d1a49d6a6a8b1faf1";
const CS_ENVIRONMENT   = "development";
const CS_BASE_URL      = "https://cdn.contentstack.io/v3";

/**
 * Fetch all entries for a given content type.
 * @param {string} contentTypeUid  e.g. "task_name"
 * @param {Object} params          Optional extra query params
 * @returns {Promise<Array>}       Array of entry objects
 */
async function fetchEntries(contentTypeUid, params = {}) {
  const query = new URLSearchParams({
    environment: CS_ENVIRONMENT,
    ...params
  });

  const url = `${CS_BASE_URL}/content_types/${contentTypeUid}/entries?${query}`;

  const response = await fetch(url, {
    method: "GET",
    headers: {
      api_key: CS_API_KEY,
      access_token: CS_DELIVERY_TOKEN,
    },
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(`Contentstack error ${response.status}: ${err.error_message || response.statusText}`);
  }

  const data = await response.json();
  return data.entries || [];
}