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
  .btn-success { background: #16a34a; color: #fff; display: none; }
  .status { margin-top: 10px; font-size: 12px; color: #fbbf24; text-align: center; min-height: 18px; }
  .canvas-wrap { display: flex; justify-content: center; margin-top: 10px; }
  canvas { background: #000; border-radius: 12px; border: 1px solid #334155; max-width: 100%; height: auto; }
  .scene-item { background: #1e293b; padding: 8px 10px; border-radius: 8px; font-size: 12px; border-left: 3px solid #38bdf8; margin-top: 8px; }
</style>
</head>
<body>
  <div class="header">
    <h1>🎬 YASH AI Video Studio</h1>
    <p>Real AI Text-to-Video Generator (No Static Images)</p>
  </div>

  <div class="card">
    <label>१. तुमची स्टोरी पेस्ट करा (AI थेट मूव्हिंग व्हिडिओ क्लिप्स बनवेल):</label>
    <textarea id="storyInput" placeholder="उदा. रात्रीच्या अंधारात जंगलातून एक गाडी वेगाने जात होती. अचानक समोर एक सावली दिसली..."></textarea>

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
          <option value="cinematic realistic 4k movie scene, dramatic motion">🎥 रिअ‍ॅलिस्टिक सिनेमा व्हिडिओ</option>
          <option value="dark horror mystery foggy night, realistic motion">👻 हॉरर / सस्पेन्स व्हिडिओ</option>
          <option value="action thriller dramatic camera movement, 4k">🔥 अ‍ॅक्शन / थ्रिलर व्हिडिओ</option>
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
          <option value="4">४ सेकंद व्हिडिओ</option>
          <option value="5" selected>५ सेकंद व्हिडिओ</option>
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
  let raw = text.split(/[।.!?\n]+/).map(s => s.trim()).filter(s => s.length > 4);
  return raw.length ? raw.slice(0, 8) : [text.trim()];
}

// Free HuggingFace LTX-Video / Text-to-Video Gradio API Caller
async function fetchAIVideoClip(prompt) {
  try {
    const spaces = [
      "https://lightricks-ltx-video-distilled.hf.space",
      "https://wan-ai-wan-2-1-t2v-1-3b.hf.space"
    ];
    for (let s = 0; s < spaces.length; s++) {
      try {
        const callRes = await fetch(spaces[s] + "/call/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ data: [prompt, "blurry, static, low quality, distorted", 512, 512, 25, 3.0, Math.floor(Math.random()*99999)] })
        });
        if (!callRes.ok) continue;
        const { event_id } = await callRes.json();
        if (!event_id) continue;

        const streamRes = await fetch(spaces[s] + "/call/generate/" + event_id);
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
            setTimeout(rej, 15000);
          });
          return vid;
        }
      } catch (e) {}
    }
  } catch (e) {}
  return null;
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
  const story = document.getElementById('storyInput').value.trim();
  if (!story) { setStatus("⚠️ आधी स्टोरी टाका!"); return; }

  const ratio = document.getElementById('ratioSelect').value;
  const style = document.getElementById('styleSelect').value;
  const lang = document.getElementById('langSelect').value;
  const secPerScene = parseInt(document.getElementById('secSelect').value, 10);

  const canvas = document.getElementById('videoCanvas');
  const ctx = canvas.getContext('2d');
  if (ratio === '9:16') { canvas.width = 540; canvas.height = 960; }
  else { canvas.width = 960; canvas.height = 540; }

  document.getElementById('genBtn').disabled = true;
  document.getElementById('saveBtn').style.display = 'none';
  const scenes = splitStory(story);
  const scenesBox = document.getElementById('scenesBox');
  scenesBox.innerHTML = '';

  const clips = [];
  for (let i = 0; i < scenes.length; i++) {
    setStatus("🎥 AI व्हिडिओ क्लिप जनरेट होत आहे: सीन " + (i + 1) + "/" + scenes.length + " (३०-४५ सेकंद लागतील)...");
    const vidEl = await fetchAIVideoClip(scenes[i] + ", " + style);
    clips.push({ text: scenes[i], video: vidEl });
    const div = document.createElement('div');
    div.className = 'scene-item';
    div.innerText = "सीन " + (i + 1) + (vidEl ? " (✅ Real AI Video)" : " (⚡ Live Motion)") + ": " + scenes[i];
    scenesBox.appendChild(div);
  }

  setStatus("🎬 सर्व व्हिडिओ क्लिप्स आणि आवाज एकत्र करत आहे...");
  const stream = canvas.captureStream(30);
  const chunks = [];
  const recorder = new MediaRecorder(stream, { mimeType: 'video/webm' });
  recorder.ondataavailable = e => { if (e.data.size > 0) chunks.push(e.data); };
  recorder.onstop = () => {
    finalVideoBlob = new Blob(chunks, { type: 'video/webm' });
    document.getElementById('saveBtn').style.display = 'block';
    document.getElementById('genBtn').disabled = false;
    setStatus("✅ संपूर्ण AI स्टोरी व्हिडिओ तयार आहे!");
  };

  recorder.start();

  for (let i = 0; i < clips.length; i++) {
    const item = clips[i];
    if (item.video) { item.video.currentTime = 0; item.video.play(); }

    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(item.text);
      u.lang = lang; u.rate = 0.95;
      window.speechSynthesis.speak(u);
    }

    const frames = secPerScene * 30;
    for (let f = 0; f < frames; f++) {
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      if (item.video && item.video.readyState >= 2) {
        ctx.drawImage(item.video, 0, 0, canvas.width, canvas.height);
      } else {
        // Real-time particle & light-beam motion fallback (no static images)
        const t = f * 0.08;
        const g = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
        g.addColorStop(0, '#020617');
        g.addColorStop(0.5 + Math.sin(t)*0.2, '#1e1b4b');
        g.addColorStop(1, '#090d16');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        for (let p = 0; p < 30; p++) {
          const px = ((p * 97 + f * 3) % canvas.width);
          const py = ((p * 53 + Math.sin(t + p) * 40 + canvas.height) % canvas.height);
          ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
          ctx.beginPath(); ctx.arc(px, py, 3, 0, Math.PI * 2); ctx.fill();
        }
      }

      const grad = ctx.createLinearGradient(0, canvas.height * 0.68, 0, canvas.height);
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(1, 'rgba(0,0,0,0.9)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, canvas.height * 0.68, canvas.width, canvas.height * 0.32);

      const fontSize = ratio === '9:16' ? 28 : 26;
      ctx.font = 'bold ' + fontSize + 'px sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#000000';
      ctx.fillStyle = '#fde047';
      wrapText(ctx, item.text, canvas.width / 2, canvas.height * 0.84, canvas.width * 0.86, fontSize + 10);

      await new Promise(r => setTimeout(r, 33));
    }
    if (item.video) item.video.pause();
  }
  recorder.stop();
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
