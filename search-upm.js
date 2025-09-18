const axios = require("axios");

async function searchUPM(query) {
  try {
    console.log("🔍 Performing UPM web search for:", query); // ✅ log added

    const { data } = await axios.get(
      "https://www.googleapis.com/customsearch/v1",
      {
        params: {
          key: process.env.API_KEY,
          cx: process.env.CX,
          q: query,
        },
      },
    );

    const items = data.items || [];
    if (items.length === 0)
      return "لم يتم العثور على نتائج مناسبة من موقع الجامعة.";

    const first = items[0];
    return `${first.title}: ${first.snippet}\n${first.link}`;
  } catch (err) {
    console.error("❌ Error in searchUPM:", err.message);
    return "حدث خطأ أثناء البحث في موقع الجامعة.";
  }
}

module.exports = { searchUPM };
