# Song Alarm App

Ready-to-run music alarm app with a neon login screen, local song upload, alarm controls, theme switching, PWA install support, and a backend endpoint for YouTube search.

## Run

Double-click `start.bat`, or run:

```powershell
npm start
```

Then open:

```text
http://localhost:4317
```

## Login

Use any name and any 4+ digit PIN. This is a local app login for the front screen, not a cloud account.

## Install Like An App

Open the app in Chrome or Edge at `http://localhost:4317`, then use the browser install button in the address bar or the app's `Install` button.

On Android, open the public HTTPS link in Chrome and choose **Install app** or **Add to Home screen**.

On iPhone/iPad, open the public HTTPS link in Safari, tap **Share**, then **Add to Home Screen**.

## YouTube Search

Direct YouTube search is wired through the backend at `/api/youtube/search`.

To enable it:

```powershell
$env:YOUTUBE_API_KEY="your_youtube_data_api_key"
npm start
```

Without the key, local song upload and alarm features still work. YouTube search will show a clear setup message.

## 🚀 Global Hosting (Cloud)

I have prepared this project with all necessary data settings for cloud hosting. Once you create your accounts, follow these steps:

### 1. GitHub (Code Storage)
- Create a new repository on GitHub and upload all files from this folder.

### 2. Render.com (Recommended / Free)
- Create an account at [Render.com](https://render.com).
- Click **"New"** > **"Blueprint"**.
- Connect your GitHub repository.
- It will automatically read the `render.yaml` I added.
- It will ask for your `YOUTUBE_API_KEY`. Paste your Google Cloud key there.
- Click **Apply**. Your app will be live on an `https://` URL in 2 minutes.

### 3. Railway.app (Alternative)
- Create an account at [Railway.app](https://railway.app).
- Click **"New Project"** > **"Deploy from GitHub"**.
- Once deployed, go to the **Settings** or **Variables** tab.
- Add a variable named `YOUTUBE_API_KEY` with your key.
- Add a variable named `PORT` with value `4317`.
- It will use the `Dockerfile` I provided automatically.

---

## 📱 Mobile Installation
Once hosted at a public `https://` URL:
- **Android**: Open the link in Chrome, tap the app's **Install** button or Chrome menu > **Install app**.
- **iOS**: Open in Safari, tap **Share**, then **Add to Home Screen**.
