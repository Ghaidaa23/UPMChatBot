// Express: Web framework for creating the API server
const express = require("express");

// CORS: Allows frontend apps from other origins to access this server
const cors = require("cors");

// Body-parser: Parses JSON data from POST requests
const bodyParser = require("body-parser");

// File system utilities: used for reading/writing files and handling paths
const fs = require("fs");
const path = require("path");

// OpenAI SDK: for interacting with OpenAI's Assistants API. SDK (Software Development Kit)
const OpenAI = require("openai");

// Custom function: called when the assistant triggers the search_upm_website tool
const { searchUPM } = require("./search-upm");

// Function to create or load the assistant, defined in a separate service file
const { createAssistant } = require("./openai.service");


const app = express();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Enable Cross-Origin Resource Sharing (CORS)
// This allows your frontend (from another origin) to talk to this backend
app.use(cors());

// Parse incoming JSON data in requests
// So when someone sends a POST request with JSON, you can access it in req.body
app.use(bodyParser.json());

// Serve static files from the "public" folder
// For example: HTML, CSS, JavaScript files for your frontend
app.use(express.static("public"));


const logsDir = path.join(__dirname, "logs");
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir);
}

function logMessageToFile(threadId, role, content) {
  const filePath = path.join(logsDir, `thread_${threadId}.json`);
  const logEntry = {
    timestamp: new Date().toISOString(),
    role,
    content,
  };

  let existingLogs = [];

  if (fs.existsSync(filePath)) {
    try {
      const data = fs.readFileSync(filePath, "utf8");
      existingLogs = JSON.parse(data);
    } catch (err) {
      console.error("Failed to read or parse existing log file:", err);
    }
  }

  existingLogs.push(logEntry);
  fs.writeFileSync(filePath, JSON.stringify(existingLogs, null, 2));
}

(async () => {
  const assistant = await createAssistant(openai);

  app.get("/", (req, res) => {
    res.send("Welcome to UPM Chat Assistant API");
  });

  app.get("/start", async (req, res) => {
    try {
      const thread = await openai.beta.threads.create();
      return res.json({ thread_id: thread.id });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: "Failed to create thread" });
    }
  });

  app.post("/chat", async (req, res) => {
    try {
      const assistantId = assistant.id;
      const threadId = req.body.thread_id;
      const message = req.body.message;

      if (!threadId) {
        return res.status(400).json({ error: "Missing thread_id" });
      }

      logMessageToFile(threadId, "user", message);
      console.log(`Received message: ${message} for thread ID: ${threadId}`);

      await openai.beta.threads.messages.create(threadId, {
        role: "user",
        content: message,
      });

      // Create the run with file_search tool
      const run = await openai.beta.threads.runs.create(threadId, {
        assistant_id: assistantId,
        tool_choice: { type: "file_search" },
      });

      // Poll until run is completed or a tool is required
      let runStatus;
      do {
        await new Promise((resolve) => setTimeout(resolve, 1000));
        runStatus = await openai.beta.threads.runs.retrieve(threadId, run.id);
      } while (
        runStatus.status !== "completed" &&
        runStatus.status !== "failed" &&
        runStatus.status !== "requires_action"
      );

      // 🧠 If assistant asked to call a tool function
      if (runStatus.status === "requires_action") {
        const toolCall = runStatus.required_action.submit_tool_outputs.tool_calls[0];

        if (toolCall.function.name === "search_upm_website") {
          const userQuery = JSON.parse(toolCall.function.arguments).query;
          const result = await searchUPM(userQuery);

          await openai.beta.threads.runs.submitToolOutputs(threadId, run.id, {
            tool_outputs: [
              {
                tool_call_id: toolCall.id,
                output: result,
              },
            ],
          });

          // Poll again for final assistant message
          let finalStatus;
          do {
            await new Promise((resolve) => setTimeout(resolve, 1000));
            finalStatus = await openai.beta.threads.runs.retrieve(threadId, run.id);
          } while (finalStatus.status !== "completed");

          const messages = await openai.beta.threads.messages.list(threadId);
          const assistantMessage = messages.data.find(
            (msg) => msg.role === "assistant",
          );

          const response = assistantMessage?.content?.[0]?.text?.value || "No response.";
          logMessageToFile(threadId, "assistant", response);
          return res.json({ response });
        }
      }

      // ⚠️ If failed
      if (runStatus.status === "failed") {
        throw new Error("Assistant run failed");
      }

      // ✅ Normal response without tool
      const messages = await openai.beta.threads.messages.list(threadId);
      const assistantMessage = messages.data.find(
        (msg) => msg.role === "assistant",
      );

      if (!assistantMessage || !assistantMessage.content?.[0]?.text?.value) {
        throw new Error("No response from assistant");
      }

      const response = assistantMessage.content[0].text.value;
      logMessageToFile(threadId, "assistant", response);
      return res.json({ response });

    } catch (error) {
      console.error("❌ Chat handler error:", error);
      return res.status(500).json({ error: "Failed to process chat message" });
    }
    });


  app.listen(8080, () => {
    console.log("Server running on port 8080");
  });
})();
