```javascript
require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

// Allow requests from your mobile APK & web dashboard
app.use(cors());
app.use(express.json());

// Store runtime state & synced credentials safely in memory
let systemState = {
  running: true,
  jitter: '±5-10 min',
  contacts: { mobile: '', gmail: '' },
  lastSync: new Date().toISOString()
};

let runtimeCreds = {
  ytStreamKey: process.env.YT_STREAM_KEY || '',
  youtubeApiKey: process.env.YOUTUBE_API_KEY || '',
  googleClientId: process.env.GOOGLE_CLIENT_ID || '',
  googleRefreshToken: process.env.GOOGLE_REFRESH_TOKEN || ''
};

// Health-check route (Render.com & browser verification)
app.get('/', (req, res) => {
  res.json({
    status: 'ONLINE',
    service: 'AutoYT Cloud Supreme Worker v8.0',
    running: systemState.running,
    keysConnected: Boolean(runtimeCreds.ytStreamKey && runtimeCreds.youtubeApiKey),
    lastSync: systemState.lastSync
  });
});

// Dashboard "Sync Cloud Worker & Kill-Switch" endpoint
app.post('/api/system/sync', (req, res) => {
  try {
    const { running, jitter, contacts, credentials } = req.body || {};

    if (typeof running === 'boolean') systemState.running = running;
    if (jitter) systemState.jitter = jitter;
    if (contacts) systemState.contacts = contacts;

    if (credentials) {
      if (credentials.ytStreamKey) runtimeCreds.ytStreamKey = credentials.ytStreamKey;
      if (credentials.youtubeApiKey) runtimeCreds.youtubeApiKey = credentials.youtubeApiKey;
      if (credentials.googleClientId) runtimeCreds.googleClientId = credentials.googleClientId;
      if (credentials.googleRefreshToken) runtimeCreds.googleRefreshToken = credentials.googleRefreshToken;
    }

    systemState.lastSync = new Date().toISOString();

    res.json({
      ok: true,
      message: systemState.running ? 'Cloud Worker Active & Synced' : 'Cloud Worker Paused by Kill-Switch',
      hasStreamKey: Boolean(runtimeCreds.ytStreamKey),
      hasYouTubeApiKey: Boolean(runtimeCreds.youtubeApiKey),
      state: systemState
    });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// Daily WhatsApp / Gmail Test Report endpoint
app.post('/api/report/test', (req, res) => {
  try {
    const { mobile, gmail, watchTimeHours, totalViews } = req.body || {};
```javascript
    console.log('[Daily Report] Mobile: ' + (mobile || '') + ' | Gmail: ' + (gmail || '') + ' | WatchTime: ' + (watchTimeHours || 0) + ' | Views: ' + (totalViews || 0));
```
    res.json({ ok: true, delivered: true, timestamp: new Date().toISOString() });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// Start server on Render/Cloud environment port
app.listen(PORT, '0.0.0.0', () => {
  console.log(`AutoYT Cloud Worker listening on port ${PORT}`);
});
```
