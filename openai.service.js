const fs = require("fs");
const path = require("path");

const createAssistant = async (openai) => {
  const assistantFilePath = "assistant.json";

  if (!fs.existsSync(assistantFilePath)) {
    const fileIds = [];

    // مجلد ملفات البيانات الجديد
    const dataFilesDir = path.join("public", "data files");

    // قراءة جميع الملفات ذات الامتداد .docx أو .pdf
    const dataFiles = fs
      .readdirSync(dataFilesDir)
      .filter((file) => file.endsWith(".docx") || file.endsWith(".pdf"));

    for (const filename of dataFiles) {
      const filePath = path.join(dataFilesDir, filename);
      const uploadedFile = await openai.files.create({
        file: fs.createReadStream(filePath),
        purpose: "assistants",
      });
      fileIds.push(uploadedFile.id);
    }

    // إنشاء vector store
    const vectorStore = await openai.beta.vectorStores.create({
      name: "UPM Knowledge Base",
      file_ids: fileIds,
    });

    // ✅ تعريف وظيفة البحث في موقع UPM
    const functions = [
      {
        name: "search_upm_website",
        description: "Search the UPM website for any public academic information not found in documents",
        parameters: {
          type: "object",
          properties: {
            query: {
              type: "string",
              description: "A user question that requires looking up information from the official University of Prince Mugrin (UPM) website — such as admission policies, academic calendar, grading system, study plans, or services not found in uploaded files.",
            },
          },
          required: ["query"],
        },
      },
    ];

    // إنشاء الـ assistant
    const assistant = await openai.beta.assistants.create({
      name: "UPM Assistant with UPM website search",
      instructions: `Answer questions about University of Prince Mugrin (UPM) using the uploaded documents. 
If the answer is not found in the files, you MUST call the 'search_upm_website' function to find relevant information from the official UPM website.
Respond in the same language the user uses: if the user asks in English, respond in English; if the user asks in Arabic, respond in Arabic. 
If you are asked to provide a study plan, then provide the entire study plan with all years and courses.
Do not include document references unless explicitly requested.
`,
      tools: [
        { type: "file_search" },
        { type: "function", function: functions[0] },
      ],
      tool_resources: {
        file_search: { vector_store_ids: [vectorStore.id] },
      },
      model: "gpt-4o-mini",
    });

    fs.writeFileSync(assistantFilePath, JSON.stringify(assistant));
    return assistant;
  } else {
    const assistant = JSON.parse(fs.readFileSync(assistantFilePath));
    return assistant;
  }
};

module.exports = { createAssistant };
