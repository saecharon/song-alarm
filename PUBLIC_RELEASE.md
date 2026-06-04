# Public Release Plan

## Fastest Public Version

Deploy `song-alarm-app` to a Node.js host and set this environment variable on the host:

```text
YOUTUBE_API_KEY=your_google_cloud_youtube_data_api_key
```

Use:

```text
npm start
```

The public URL must use HTTPS. After that, users can open the link and install the app from the browser.

## Android

Option 1: Publish as a PWA. Users open the HTTPS link in Chrome and install it.

Option 2: Package it for Google Play using Trusted Web Activity. This wraps the public PWA URL in an Android app shell.

## iOS

Option 1: Use Safari Add to Home Screen. This is the easiest path.

Option 2: Build a native wrapper with Capacitor and submit through Apple Developer. This requires an Apple Developer account, app icons, screenshots, signing, and review.

## Important Notes

- YouTube API key must stay on the server, never inside frontend code.
- For public users, replace the demo local login with real accounts if you need private user data.
- Mobile browsers may require one user interaction before alarm audio can autoplay.
- iOS has stricter background/audio limits, so the most reliable alarm behavior is when the app is open or recently active.
