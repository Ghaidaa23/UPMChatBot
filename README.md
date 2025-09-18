# UPM Academic Chatbot

A smart chatbot assistant for Prince Muqrin University (UPM) students that answers academic-related questions using uploaded documents and live search from the official UPM website.

---

## Features

- Chat UI embedded in a website
- Answers questions about study plans (Arabic & English DOCX files) 
- Answers frequently asked questions (FAQs)
- Uses OpenAI Assistant API for natural language understanding  
- Searches uploaded files and UPM’s official website  
- Automatically logs user and assistant messages  
- Supports **bilingual interaction**: understands and responds in both **Arabic and English**
- Powered by **GPT-4o-mini** from OpenAI — a smart and cost-efficient model (can be replaced with another model if needed)



---

## How to Run Independently for Testing (on [Replit](https://replit.com/))

### 1. Upload Project Files

- Go to [https://replit.com/](https://replit.com/) and create a new **Node.js** Replit project
- Upload all the following files and folders exactly as shown:
  - `index.js`
  - `search-upm.js`
  - `openai.service.js`
  - `assistant.json` (this will be generated automatically on first run, no need to upload it manually)
  - `package.json`
  - `generated-icon.png` (optional: used for UI branding)
  - `public/` folder, which must contain:
    - `index.html`
    - `images/` folder (icons, logos, etc.)
    - `data files/` folder (your `.docx` or `.pdf` documents with study plans, FAQs, etc.)
  - `logs/` folder (can be empty — it will be used to store chat logs)

---

### 2. Add Environment Variables (Secrets)

Go to the Secrets Manager (🔒 icon in Replit sidebar) and add:

- `OPENAI_API_KEY` = your OpenAI key  
- `API_KEY` = your Google API key  
- `CX` = your Google Custom Search Engine ID



Here’s how to get each key:

#### a. OpenAI API Key
- Visit: https://platform.openai.com/account/api-keys  
- Log in and click “Create new secret key”  
- Copy and paste it into `OPENAI_API_KEY` in Replit Secrets

> **Note:** You must add credit to your OpenAI account to be able to use the API.


#### b. Google API Key
- Go to: https://console.cloud.google.com/  
- Create a new project  
- Navigate to “APIs & Services” → “Credentials”  
- Click “+ Create Credentials” → API Key  
- Copy and paste it into `API_KEY` in Replit Secrets


#### c. Google Custom Search Engine ID (CX)
- Visit: https://programmablesearchengine.google.com/  
- Create a new search engine that searches `upm.edu.sa`  
- Go to the “Control Panel” and copy the Search engine ID  
- Paste it into `CX` in Replit Secrets

---


### 3. Start the Server

- Click "Run" in Replit to start the Node.js server
- Wait for the server to fully load (you should see "Server running on port 8080" in the Console)
- Then click on the **Web View** tab or the Replit URL to open and interact with the chatbot


---

## 🔁 How to Update Content

- To update or add new study plans, majors, or FAQs:
  - Place the new `.docx` or `.pdf` files inside the `public/data files/` folder
  - **Delete the `assistant.json` file** to ensure the assistant gets regenerated with the updated content
  - Restart the Replit project by clicking "Run" again

> The assistant will automatically re-upload the new files and recreate the assistant configuration when the project runs.


## Folder Structure

├── index.js
├── openai.service.js
├── search-upm.js
├── assistant.json ← auto-generated on first run
├── package.json ← contains project dependencies
├── generated-icon.png ← (optional) used in UI
├── public/
│ ├── index.html
│ ├── images/ ← chatbot icons, logos, etc.
│ ├── data files/ ← your DOCX/PDF academic files
├── logs/ ← saved chat logs


---
## How to Process Study Plans

If there are any changes or updates to the study plans, they must be processed before being used by the chatbot. This ensures that the assistant can understand and extract the academic content correctly.

### Guidelines for Preparing Study Plans
- Study plans must be in either Microsoft Word (`.docx`) or PDF format.
- Files should be placed in the folder: `public/data files/`
- The clearer the formatting and structure, the better the chatbot understands the content.

### To Process a Study Plan Manually
1. Open the study plan document.
2. Give the full content to ChatGPT (or another language model).
3. Ask it to extract and rewrite the content in **English first**, then in **Arabic**.
4. Save the Arabic and English outputs into **two separate text files**.
5. Repeat the process for each major or specialization.
6. You should end up with **two files per study plan**: one in Arabic and one in English.

These processed files can then be compiled or converted back into a final `.docx` or `.pdf` file and placed in the `public/data files/` folder to be picked up by the chatbot.

## Notes

- The chatbot loads data from documents in `public/data files/`  
- It uses OpenAI's file search and a custom UPM website search tool  
- Answers are generated by GPT and are only as accurate as the documents provided  

---
## License

This project was developed by **Hedayah Bokhari** and **Rasha Ashawe** in 2025.  
The code is provided to Prince Muqrin University (UPM) for official internal use.  
All rights are reserved by the authors unless explicitly permitted in writing.


