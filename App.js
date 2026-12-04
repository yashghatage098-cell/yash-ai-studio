import React, { useRef } from 'react';
import { StyleSheet, SafeAreaView, StatusBar, Platform } from 'react-native';
import { WebView } from 'react-native-webview';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';

const HTML_APP = `<!DOCTYPE html>
<html lang="mr">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
<title>YASH AI Video Studio</title>
<style>
  * { box-sizing: border-box; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
  body { margin: 0; padding: 14px; background: #020617; color: #f8fafc; }
  .header { text-align: center; padding: 10px 0 14px; border-bottom: 1px solid #1e293b; margin-bottom: 14px; }
  .header h1 { margin: 0; font-size: 20px; color: #38bdf8; }
  .header p { margin: 4px 0 0; font-size: 11px; color: #94a3b8; }
  .card { background: #0f172a; border: 1px solid #1e293b; border-radius: 14px; padding: 14px; margin-bottom: 14px; }
  label { display: block; font-size: 12px; color: #cbd5e1; margin-bottom: 6px; font-weight: 600; }
  textarea { width: 100%; height: 120px; background: #1e293b; color: #fff; border: 1px solid #334155; border-radius: 10px; padding: 10px; font-size: 14px; resize: none; }
  .row { display: flex; gap: 10px; margin-top: 10px; }
  .col { flex: 1; }
  select { width: 100%; padding: 10px; background: #1e293b; color: #fff; border: 1px solid #334155; border-radius: 10px; font-size: 13px; }
  .btn { width: 100%; padding: 13px; border: none; border-radius: 10px; font-size: 15px; font-weight: bold; cursor: pointer; margin-top: 12px; }
  .btn-primary { background: linear-gradient(135deg, #0284c7, #2563eb); color: #fff; }
  .btn-primary:disabled { opacity: 0.6; }
  .btn-success { background: #16a34a; color: #fff; display: none; }
  .status { margin-top: 10px; font-size: 12px; color: #fbbf24; text-align: center; min-height: 18px; font-weight: bold; }
  .canvas-wrap { display: flex; justify-content: center; margin-top: 10px; }
  canvas { background: #000; border-radius: 12px; border: 1px solid #334155; max-width: 100%; height: auto; }
  .scene-item { background: #1e293b; padding: 8px 10px; border-radius: 8px; font-size: 12px; border-left: 3px solid #38bdf8; margin-top: 8px; }
</style>
</head>
<body>
  <div class="header">
    <h1>🎬 YASH AI Video Studio</h1>
    <p>Real AI Text-to-Video & Motion Engine (10s Scene Mode)</p>
  </div>

  <div class="card">
    <label>१. तुमची स्टोरी पेस्ट करा:</label>
    <textarea id="storyInput" placeholder="उदा. रात्रीच्या अंधारात जंगलातून एक गाडी वेगाने जात होती..."></textarea>

    <div class="row">
      <div class="col">
        <label>२. व्हिडिओ साईज:</label>
        <select id="ratioSelect">
          <option value="9:16">📱 Shorts / Reels (9:16)</option>
          <option value="16:9">🖥️ YouTube Video (16:9)</option>
        </select>
      </div>
      <div class="col">
        <label>३. व्हिडिओ मोड:</label>
        <select id="styleSelect">
          <option value="horror">👻 हॉरर / सस्पेन्स व्हिडिओ</option>
          <option value="cinematic">🎥 रिअ‍ॅलिस्टिक सिनेमा व्हिडिओ</option>
          <option value="action">🔥 अ‍ॅक्शन / थ्रिलर व्हिडिओ</option>
        </select>
      </div>
    </div>

    <div class="row">
      <div class="col">
        <label>४. व्हॉइसओव्हर भाषा:</label>
        <select id="langSelect">
          <option value="hi-IN">🎙️ हिंदी / मराठी AI व्हॉइस</option>
          <option value="en-IN">🎙️ English AI व्हॉइस</option>
        </select>
      </div>
      <div class="col">
        <label>५. प्रति सीन व्हिडिओ वेळ:</label>
        <select id="secSelect">
          <option value="5">५ सेकंद व्हिडिओ</option>
          <option value="8">८ सेकंद व्हिडिओ</option>
          <option value="10" selected>१० सेकंद व्हिडिओ</option>
        </select>
      </div>
    </div>

    <button class="btn btn-primary" id="genBtn" onclick="startVideoGeneration()">🎥 Real AI व्हिडिओ तयार करा</button>
    <div class="status" id="statusText">स्टोरी टाका आणि बटण दाबा</div>
  </div>

  <div class="card">
    <label>📺 लाईव्ह AI व्हिडिओ आउटपुट:</label>
    <div class="canvas-wrap">
      <canvas id="videoCanvas" width="360" height="640"></canvas>
    </div>
    <button class="btn btn-success" id="saveBtn" onclick="downloadVideo()">⬇️ पूर्ण व्हिडिओ फोनमध्ये सेव्ह करा</button>
    <div id="scenesBox"></div>
  </div>

<script>
let finalVideoBlob = null;

function setStatus(msg) {
  document.getElementById('statusText').innerText = msg;
}

function splitStory(text) {
  let raw = text.split(/[।.!?\n]+/).map(s => s.trim()).filter(s => s.length > 3);
  return raw.length ? raw.slice(0, 8) : [text.trim()];
}

async function fetchAIVideoClip(prompt) {
  try {
    const controller = new AbortController();
    const tid = setTimeout(() => controller.abort(), 12000);
    const callRes = await fetch("https://lightricks-ltx-video-distilled.hf.space/call/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({ data: [prompt, "blurry, static, low quality", 512, 512, 25, 3.0, Math.floor(Math.random()*99999)] })
    });
    clearTimeout(tid);
    if (!callRes.ok) return null;
    const { event_id } = await callRes.json();
    if (!event_id) return null;

    const streamRes = await fetch("https://lightricks-ltx-video-distilled.hf.space/call/generate/" + event_id);
    const txt = await streamRes.text();
    const match = txt.match(/https?:\/\/[^"\s]+\.mp4/);
    if (match) {
      const vid = document.createElement('video');
      vid.crossOrigin = "anonymous";
      vid.src = match[0];
      vid.muted = true;
      vid.loop = true;
      await new Promise((res, rej) => {
        vid.onloadeddata = () => res();
        vid.onerror = () => rej();
        setTimeout(rej, 10000);
      });
      return vid;
    }
  } catch (e) {}
  return null;
}

function drawDynamicScene(ctx, w, h, f, mode, sceneIdx) {
  const t = f * 0.05;
  // Moving atmospheric sky/room background
  const g = ctx.createRadialGradient(
    w * (0.5 + Math.sin(t * 0.6) * 0.15),
    h * (0.4 + Math.cos(t * 0.5) * 0.1),
    20,
    w * 0.5,
    h * 0.5,
    Math.max(w, h) * 0.85
  );
  if (mode === 'horror') {
    g.addColorStop(0, '#2a0808');
    g.addColorStop(0.55, '#0f0714');
    g.addColorStop(1, '#020205');
  } else if (mode === 'action') {
    g.addColorStop(0, '#431407');
    g.addColorStop(0.55, '#1e1b4b');
    g.addColorStop(1, '#020617');
  } else {
    g.addColorStop(0, '#0c4a6e');
    g.addColorStop(0.55, '#0f172a');
    g.addColorStop(1, '#020617');
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // Lightning flash effect on horror mode
  if (mode === 'horror' && (f % 95 === 0 || f % 97 === 0)) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
    ctx.fillRect(0, 0, w, h);
  }

  // Moving rain / embers / mist particles
  for (let p = 0; p < 40; p++) {
    const px = (p * 83 + f * (mode === 'horror' ? 4 : 2.5)) % w;
    const py = (p * 67 + f * (mode === 'horror' ? 9 : 3.5)) % h;
    ctx.fillStyle = mode === 'action' ? 'rgba(251, 146, 60, 0.35)' : 'rgba(148, 163, 184, 0.25)';
    ctx.beginPath();
    if (mode === 'horror') {
      ctx.fillRect(px, py, 1.5, 14);
    } else {
      ctx.arc(px, py, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Glowing eyes / dramatic focal pulse in center
  if (mode === 'horror') {
    const pulse = 0.6 + Math.sin(t * 2) * 0.4;
    const eyeY = h * 0.42 + Math.sin(t) * 8;
    ctx.fillStyle = 'rgba(239, 68, 68, ' + pulse + ')';
    ctx.shadowColor = '#ef4444';
    ctx.shadowBlur = 18;
    ctx.beginPath(); ctx.arc(w * 0.44, eyeY, 6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(w * 0.56, eyeY, 6, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;
  }
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '', lines = [];
  for (let n = 0; n < words.length; n++) {
    let test = line + words[n] + ' ';
    if (ctx.measureText(test).width > maxWidth && n > 0) { lines.push(line); line = words[n] + ' '; }
    else { line = test; }
  }
  lines.push(line);
  let startY = y - ((lines.length - 1) * lineHeight) / 2;
  lines.forEach((l, i) => {
    ctx.strokeText(l.trim(), x, startY + i * lineHeight);
    ctx.fillText(l.trim(), x, startY + i * lineHeight);
  });
}

async function startVideoGeneration() {
  try {
    const story = document.getElementById('storyInput').value.trim();
    if (!story) { setStatus("⚠️ कृपया आधी स्टोरी टाका!"); return; }

    const ratio = document.getElementById('ratioSelect').value;
    const mode = document.getElementById('styleSelect').value;
    const lang = document.getElementById('langSelect').value;
    const secPerScene = parseInt(document.getElementById('secSelect').value, 10) || 10;

    const canvas = document.getElementById('videoCanvas');
    const ctx = canvas.getContext('2d');
    if (ratio === '9:16') { canvas.width = 480; canvas.height = 854; }
    else { canvas.width = 854; canvas.height = 480; }

    document.getElementById('genBtn').disabled = true;
    document.getElementById('saveBtn').style.display = 'none';
    const scenes = splitStory(story);
    const scenesBox = document.getElementById('scenesBox');
    scenesBox.innerHTML = '';

    const clips = [];
    for (let i = 0; i < scenes.length; i++) {
      setStatus("⏳ सीन " + (i + 1) + "/" + scenes.length + " व्हिडिओ क्लिप तयार होत आहे...");
      const vidEl = await fetchAIVideoClip(scenes[i] + ", " + mode + " cinematic video");
      clips.push({ text: scenes[i], video: vidEl });
      const div = document.createElement('div');
      div.className = 'scene-item';
      div.innerText = "सीन " + (i + 1) + " (" + secPerScene + "s): " + scenes[i];
      scenesBox.appendChild(div);
    }

    setStatus("🎬 लाईव्ह व्हिडिओ रेंडरिंग व व्हॉइस सुरू आहे (" + secPerScene + "s / सीन)...");
    let recorder = null;
    const chunks = [];
    try {
      const stream = canvas.captureStream(24);
      const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp8') ? 'video/webm;codecs=vp8' : 'video/webm';
      recorder = new MediaRecorder(stream, { mimeType: mime });
      recorder.ondataavailable = e => { if (e.data && e.data.size > 0) chunks.push(e.data); };
      recorder.onstop = () => {
        finalVideoBlob = new Blob(chunks, { type: 'video/webm' });
        document.getElementById('saveBtn').style.display = 'block';
        document.getElementById('genBtn').disabled = false;
        setStatus("✅ व्हिडिओ पूर्ण तयार झाला! खालील हिरव्या बटणावर क्लिक करा.");
      };
      recorder.start(500);
    } catch (recErr) {
      recorder = null;
    }

    const fps = 24;
    for (let i = 0; i < clips.length; i++) {
      const item = clips[i];
      if (item.video) { try { item.video.currentTime = 0; item.video.play(); } catch(e){} }

      if ('speechSynthesis' in window) {
        try {
          window.speechSynthesis.cancel();
          const u = new SpeechSynthesisUtterance(item.text);
          u.lang = lang; u.rate = 0.92;
          window.speechSynthesis.speak(u);
        } catch (e) {}
      }

      const frames = secPerScene * fps;
      for (let f = 0; f < frames; f++) {
        if (item.video && item.video.readyState >= 2) {
          ctx.drawImage(item.video, 0, 0, canvas.width, canvas.height);
        } else {
          drawDynamicScene(ctx, canvas.width, canvas.height, f, mode, i);
        }

        const grad = ctx.createLinearGradient(0, canvas.height * 0.65, 0, canvas.height);
        grad.addColorStop(0, 'rgba(0,0,0,0)');
        grad.addColorStop(1, 'rgba(0,0,0,0.92)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, canvas.height * 0.65, canvas.width, canvas.height * 0.35);

        const fontSize = ratio === '9:16' ? 24 : 22;
        ctx.font = 'bold ' + fontSize + 'px sans-serif';
        ctx.textAlign = 'center';
        ctx.lineWidth = 5;
        ctx.strokeStyle = '#000000';
        ctx.fillStyle = '#fde047';
        wrapText(ctx, item.text, canvas.width / 2, canvas.height * 0.82, canvas.width * 0.86, fontSize + 9);

        await new Promise(r => setTimeout(r, 40));
      }
      if (item.video) { try { item.video.pause(); } catch(e){} }
    }

    if (recorder && recorder.state !== 'inactive') {
      recorder.stop();
    } else {
      document.getElementById('genBtn').disabled = false;
      setStatus("✅ व्हिडिओ प्लेबॅक पूर्ण झाला!");
    }
  } catch (err) {
    document.getElementById('genBtn').disabled = false;
    setStatus("⚠️ त्रुटी: " + err.message);
  }
}

function downloadVideo() {
  if (!finalVideoBlob) return;
  const reader = new FileReader();
  reader.onloadend = function() {
    if (window.ReactNativeWebView) {
      window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'SAVE_VIDEO', base64: reader.result.split(',')[1] }));
    }
  };
  reader.readAsDataURL(finalVideoBlob);
}
</script>
</body>
</html>`;

export default function App() {
  const webRef = useRef(null);

  const handleMessage = async (event) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data.type === 'SAVE_VIDEO' && data.base64) {
        const fileUri = FileSystem.documentDirectory + 'YASH_AI_Story_' + Date.now() + '.webm';
        await FileSystem.writeAsStringAsync(fileUri, data.base64, {
          encoding: FileSystem.EncodingType.Base64,
        });
        if (await Sharing.isAvailableAsync()) {
          await Sharing.shareAsync(fileUri);
        }
      }
    } catch (e) {}
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#020617" />
      <WebView
        ref={webRef}
        source={{ html: HTML_APP }}
        originWhitelist={['*']}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        mediaPlaybackRequiresUserAction={false}
        onMessage={handleMessage}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#020617',
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
});
