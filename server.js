```javascript
require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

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

app.get('/', (req, res) => {
  res.json({
    status: 'ONLINE',
    service: 'AutoYT Cloud Supreme Worker v8.0',
    running: systemState.running,
    keysConnected: Boolean(runtimeCreds.ytStreamKey && runtimeCreds.youtubeApiKey),
    lastSync: systemState.lastSync
  });
});

app.post('/api/system/sync', (req, res) => {
  try {
    const { running, jitter, contacts, credentials } = req.body || {};

    if (typeof running === 'boolean') systemState.running = running;
    if (typeof jitter === 'string' && jitter.trim()) systemState.jitter = jitter.trim();
    if (contacts && typeof contacts === 'object') {
      systemState.contacts = {
        mobile: typeof contacts.mobile === 'string' ? contacts.mobile : systemState.contacts.mobile,
        gmail: typeof contacts.gmail === 'string' ? contacts.gmail : systemState.contacts.gmail
      };
    }

    if (credentials && typeof credentials === 'object') {
      if (typeof credentials.ytStreamKey === 'string' && credentials.ytStreamKey) {
        runtimeCreds.ytStreamKey = credentials.ytStreamKey;
      }
      if (typeof credentials.youtubeApiKey === 'string' && credentials.youtubeApiKey) {
        runtimeCreds.youtubeApiKey = credentials.youtubeApiKey;
      }
      if (typeof credentials.googleClientId === 'string' && credentials.googleClientId) {
        runtimeCreds.googleClientId = credentials.googleClientId;
      }
      if (typeof credentials.googleRefreshToken === 'string' && credentials.googleRefreshToken) {
        runtimeCreds.googleRefreshToken = credentials.googleRefreshToken;
      }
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

app.post('/api/report/test', (req, res) => {
  try {
    const { mobile, gmail, watchTimeHours, totalViews } = req.body || {};
    console.log('[Daily Report]', { mobile, gmail, watchTimeHours, totalViews });
    res.json({ ok: true, delivered: true, timestamp: new Date().toISOString() });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`AutoYT Cloud Worker listening on port ${PORT}`);
});
```
