# LM Studio Setup Guide for PowerGuard

This document explains how to set up and connect the PowerGuard application to a local LM Studio instance for offline AI capabilities.

## 1. Install LM Studio
Download and install LM Studio from [https://lmstudio.ai](https://lmstudio.ai). It is available for Windows, Mac, and Linux.

## 2. Download a Local Model
1. Open LM Studio.
2. Search for the model: `mistralai/ministral-3-3b` (or any other general-purpose instruction model).
3. Download the model (e.g., a GGUF format version).

## 3. Start LM Studio & Local Server
1. Navigate to the **Local Server** tab (usually a folder/server icon) in LM Studio.
2. Select the model you downloaded from the dropdown at the top.
3. Configure the server:
   - Ensure the port is set to **1234**.
   - Ensure CORS is enabled (usually on by default).
4. Click **Start Server**.

## 4. Confirm Port 1234
Check the LM Studio server logs in the interface to confirm it says:
`Server listening on http://localhost:1234`

## 5. Configure the PowerGuard Environment Variables
In the root directory of the PowerGuard project, create or edit the `.env` file and ensure it contains the following:

```env
VITE_LM_STUDIO_BASE_URL=http://localhost:1234
VITE_LM_STUDIO_CHAT_PATH=/api/v1/chat
VITE_LM_STUDIO_MODEL=mistralai/ministral-3-3b
VITE_LM_API_TOKEN=
VITE_LM_STUDIO_ENABLED=true
```

## 6. Start the PowerGuard Application
Run the development server:
```bash
npm run dev
```

## 7. Open the AI Assistant
Navigate to the PowerGuard application in your browser (e.g., `http://localhost:3000`).
Click the blue **AI Assistant** floating button in the bottom right corner of the screen.

## 8. Check Connection Status
At the top of the AI Assistant window, you should see a status indicator:
- **Connected**: The application has successfully connected to LM Studio and verified the API is responding.
- **Disconnected**: The application cannot reach LM Studio.

## 9. Send a Test Message
Type the following into the chat input and press Enter:
> "What is the capital of France?"

**Expected Response:**
> "Paris."

## Troubleshooting

- **"Start LM Studio and make sure the local API server is running."**
  - Check if LM Studio is open and you have clicked "Start Server".
  - Verify the port is `1234`.
  - Check browser console for CORS errors. Ensure LM Studio server settings have CORS enabled.
- **No Response / Loading forever:**
  - Check LM Studio server logs. The model might still be loading into RAM/VRAM.
  - Verify your computer has enough RAM to run the selected model.
- **Wrong Model Responding:**
  - Ensure the model loaded in the LM Studio Local Server tab matches the `VITE_LM_STUDIO_MODEL` in your `.env`.

## Optional ranking on the account dashboard

Open an outage and select **Show recommendations**. PowerGuard checks the outage,
saved losses and insurance conditions locally. It compares three earlier reports
with similar durations when available. The comparison describes past records only.

To enable **Rank with local AI**, set the following in `backend/.env` and
restart PowerGuard. Replace the example model name with the identifier of
the model loaded in LM Studio.

```dotenv
LM_STUDIO_BASE_URL=http://127.0.0.1:1234/v1
LM_STUDIO_MODEL=your-loaded-model
```

This feature uses the backend settings independently of the demo chat settings.
The button appears when there are multiple suggestions. The backend sends only
the predefined action codes and titles to the loopback endpoint. It accepts
a JSON array containing each action code once. A failed request or invalid
ranking leaves the original actions in place. The model cannot modify amounts,
write a claim, or introduce new instructions.
