import React, { useRef } from 'react';
import { StyleSheet, SafeAreaView, StatusBar, Platform } from 'react-native';
import { WebView } from 'react-native-webview';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';

const HTML_APP = `
<!DOCTYPE html>
<html lang="mr">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
<title>YASH AI Studio</title>
<style>
  * { box-sizing: border-box; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
  body { margin: 0; padding: 14px; background: #020617; color: #f8fafc; }
  .header { text-align: center; padding: 10px 0 14px; border-bottom: 1px solid #1e293b; margin-bottom: 14px; }
  .header h1 { margin: 0; font-size: 20px; color: #38bdf8; letter-spacing: 0.5px; }
  .header p { margin: 4px 0 0; font-size: 11px; color: #94a3b8; }
  .card { background: #0f172a; border: 1px solid #1e293b; border-radius: 14px; padding: 14px; margin-bottom: 14px; }
  label { display: block; font-size: 12px; color: #cbd5e1; margin-bottom: 6px; font-weight: 600; }
  textarea { width: 100%; height: 125px; background: #1e293b; color: #fff; border: 1px solid #334155; border-radius: 10px; padding: 10px; font-size: 14px; resize: none; }
  .row { display: flex; gap: 10px; margin-top: 10px; }
  .col { flex: 1; }
  select { width: 100%; padding: 10px; background: #1e293b; color: #fff; border: 1px solid #334155; border-radius: 10px; font-size: 13px; }
  .btn { width: 100%; padding: 13px; border: none; border-radius: 10px; font-size: 15px; font-weight: bold; cursor: pointer; margin-top: 12px; }
  .btn-primary { background: linear-gradient(135deg, #0284c7, #2563eb); color: #fff; }
  .btn-success { background: #16a34a; color: #fff; display: none; }
  .status { margin-top: 10px; font-size: 12px; color: #fbbf24; text-align: center; min-height: 18px; }
  .canvas-wrap { display: flex; justify-content: center; margin-top: 10px; }
  canvas { background: #000; border-radius: 12px; border: 1px solid #334155; max-width: 100%; height: auto; }
  .scenes-list { margin-top: 10px; display: flex; flex-direction: column; gap: 8px; }
  .scene-item { background: #1e293b; padding: 8px 10px; border-radius: 8px; font-size: 12px; border-left: 3px solid #38bdf8; }
</style>
</head>
<body>
  <div class="header">
    <h1>🎬 YASH AI Studio</h1>
    <p>AI Story-to-Video Generator • Shorts (9:16) & YouTube (16:9)</p>
  </div>

  <div class="card">
    <label>१. तुमची स्टोरी किंवा स्क्रिप्ट पेस्ट करा (मराठी / हिंदी / English):</label>
    <textarea id="storyInput" placeholder="उदा. रात्रीचे बारा वाजले होते. जुन्या वाड्याच्या दारावर कोणीतरी जोरात थाप मारली..."></textarea>

    <div class="row">
      <div class="col">
        <label>२. व्हिडिओ साईज (Format):</label>
        <select id="ratioSelect">
          <option value="9:16">📱 Shorts / Reels (9:16)</option>
          <option value="16:9">🖥️ YouTube Video (16:9)</option>
        </select>
      </div>
      <div class="col">
        <label>३. व्हिडिओ स्टाईल:</label>
        <select id="styleSelect">
          <option value="cinematic dark mystery, realistic 8k">👻 हॉरर / रहस्य (Dark)</option>
          <option value="dramatic epic cinematic lighting, 8k">🔥 मोटिव्हेशनल / अ‍ॅक्शन</option>
          <option value="vibrant 3d animation pixar style">🎨 3D अ‍ॅनिमेशन स्टाईल</option>
        </select>
      </div>
    </div>

    <div class="row">
      <div class="col">
        <label>४. व्हॉइसओव्हर भाषा:</label>
        <select id="langSelect">
          <option value="hi-IN">🎙️ हिंदी / मराठी (AI Voice)</option>
          <option value="en-IN">🎙️ English (Indian Accent)</option>
        </select>
      </div>
      <div class="col">
        <label>५. प्रति सीन वेळ:</label>
        <select id="secSelect">
          <option value="4">४ सेकंद / सीन</option>
          <option value="5" selected>५ सेकंद / सीन</option>
          <option value="6">६ सेकंद / सीन</option>
        </select>
      </div>
    </div>

    <button class="btn btn-primary" id="genBtn" onclick="startGeneration()">✨ AI व्हिडिओ तयार करा</button>
    <div class="status" id="statusText">स्टोरी टाकून बटण दाबा</div>
  </div>

  <div class="card">
    <label>🎥 लाईव्ह व्हिडिओ प्रिव्ह्यू & रेंडरिंग:</label>
    <div class="canvas-wrap">
      <canvas id="videoCanvas" width="360" height="640"></canvas>
    </div>
    <button class="btn btn-success" id="saveBtn" onclick="downloadVideo()">⬇️ व्हिडिओ फोनमध्ये सेव्ह करा</button>
    <div class="scenes-list" id="scenesBox"></div>
  </div>

<script>
let finalVideoBlob = null;

function setStatus(msg) {
  document.getElementById('statusText').innerText = msg;
}

function splitStoryIntoScenes(text) {
  let raw = text.split(/[।.!?\\n]+/).map(s => s.trim()).filter(s => s.length > 4);
  if (raw.length === 0) return [text.trim()];
  return raw.slice(0, 12);
}

function loadAIImage(prompt, w, h) {
  return new Promise((resolve) => {
    const seed = Math.floor(Math.random() * 999999);
    const url = "https://image.pollinations.ai/prompt/" + encodeURIComponent(prompt) + "?width=" + w + "&height=" + h + "&seed=" + seed + "&nologo=true";
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => {
      const fb = document.createElement('canvas');
      fb.width = w; fb.height = h;
      const c = fb.getContext('2d');
      c.fillStyle = '#0f172a'; c.fillRect(0, 0, w, h);
      resolve(fb);
    };
    img.src = url;
  });
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let lines = [];
  for (let n = 0; n < words.length; n++) {
    let testLine = line + words[n] + ' ';
    if (ctx.measureText(testLine).width > maxWidth && n > 0) {
      lines.push(line);
      line = words[n] + ' ';
    } else {
      line = testLine;
    }
  }
  lines.push(line);
  let startY = y - ((lines.length - 1) * lineHeight) / 2;
  lines.forEach((l, i) => {
    ctx.strokeText(l.trim(), x, startY + i * lineHeight);
    ctx.fillText(l.trim(), x, startY + i * lineHeight);
  });
}

async function startGeneration() {
  const story = document.getElementById('storyInput').value.trim();
  if (!story) { setStatus("⚠️ कृपया आधी स्टोरी पेस्ट करा!"); return; }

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
  const scenes = splitStoryIntoScenes(story);
  const scenesBox = document.getElementById('scenesBox');
  scenesBox.innerHTML = '';

  const loadedScenes = [];
  for (let i = 0; i < scenes.length; i++) {
    setStatus("🎨 AI इमेज तयार होत आहे: सीन " + (i + 1) + " / " + scenes.length + "...");
    const prompt = scenes[i] + ", " + style + ", no text, high detail";
    const img = await loadAIImage(prompt, canvas.width, canvas.height);
    loadedScenes.push({ text: scenes[i], img: img });
    const div = document.createElement('div');
    div.className = 'scene-item';
    div.innerText = "सीन " + (i + 1) + ": " + scenes[i];
    scenesBox.appendChild(div);
  }

  setStatus("🎬 व्हिडिओ रेंडरिंग व व्हॉइस सिंक सुरू आहे...");
  const stream = canvas.captureStream(30);
  const chunks = [];
  const recorder = new MediaRecorder(stream, { mimeType: 'video/webm' });
  recorder.ondataavailable = e => { if (e.data.size > 0) chunks.push(e.data); };
  recorder.onstop = () => {
    finalVideoBlob = new Blob(chunks, { type: 'video/webm' });
    document.getElementById('saveBtn').style.display = 'block';
    document.getElementById('genBtn').disabled = false;
    setStatus("✅ व्हिडिओ तयार आहे! खालील बटण दाबून सेव्ह करा.");
  };

  recorder.start();

  for (let i = 0; i < loadedScenes.length; i++) {
    const item = loadedScenes[i];
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(item.text);
      utter.lang = lang;
      utter.rate = 0.95;
      window.speechSynthesis.speak(utter);
    }

    const totalFrames = secPerScene * 30;
    for (let f = 0; f < totalFrames; f++) {
      const progress = f / totalFrames;
      const scale = 1.0 + progress * 0.12;
      const w = canvas.width * scale;
      const h = canvas.height * scale;
      const offsetX = (canvas.width - w) / 2;
      const offsetY = (canvas.height - h) / 2;

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(item.img, offsetX, offsetY, w, h);

      // Dark gradient at bottom for crisp subtitles
      const grad = ctx.createLinearGradient(0, canvas.height * 0.65, 0, canvas.height);
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(1, 'rgba(0,0,0,0.88)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, canvas.height * 0.65, canvas.width, canvas.height * 0.35);

      // Subtitle styling
      const fontSize = ratio === '9:16' ? 28 : 26;
      ctx.font = 'bold ' + fontSize + 'px sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#000000';
      ctx.fillStyle = '#fde047';
      wrapText(ctx, item.text, canvas.width / 2, canvas.height * 0.84, canvas.width * 0.86, fontSize + 10);

      await new Promise(r => setTimeout(r, 33));
    }
  }

  recorder.stop();
}

function downloadVideo() {
  if (!finalVideoBlob) return;
  const reader = new FileReader();
  reader.onloadend = function() {
    if (window.ReactNativeWebView) {
      window.ReactNativeWebView.postMessage(JSON.stringify({
        type: 'SAVE_VIDEO',
        base64: reader.result.split(',')[1]
      }));
    } else {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(finalVideoBlob);
      a.download = 'YASH_AI_Story_' + Date.now() + '.webm';
      a.click();
    }
  };
  reader.readAsDataURL(finalVideoBlob);
}
</script>
</body>
</html>
`;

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
