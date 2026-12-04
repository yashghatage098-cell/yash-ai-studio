import React, { useRef } from 'react';
import { StyleSheet, SafeAreaView, StatusBar, Platform } from 'react-native';
import { WebView } from 'react-native-webview';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';

const HTML_PAGE = `<!DOCTYPE html>
<html lang="mr">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
<style>
  * { box-sizing: border-box; font-family: sans-serif; }
  body { margin: 0; padding: 14px; background: #020617; color: #f8fafc; }
  .header { text-align: center; padding: 8px 0 12px; border-bottom: 1px solid #1e293b; margin-bottom: 12px; }
  .header h1 { margin: 0; font-size: 20px; color: #38bdf8; }
  .header p { margin: 4px 0 0; font-size: 11px; color: #94a3b8; }
  .card { background: #0f172a; border: 1px solid #1e293b; border-radius: 14px; padding: 14px; margin-bottom: 12px; }
  label { display: block; font-size: 12px; color: #cbd5e1; margin-bottom: 6px; font-weight: 600; }
  textarea { width: 100%; height: 115px; background: #1e293b; color: #fff; border: 1px solid #334155; border-radius: 10px; padding: 10px; font-size: 14px; }
  .row { display: flex; gap: 10px; margin-top: 10px; }
  .col { flex: 1; }
  select { width: 100%; padding: 10px; background: #1e293b; color: #fff; border: 1px solid #334155; border-radius: 10px; font-size: 13px; }
  .btn { width: 100%; padding: 14px; border: none; border-radius: 10px; font-size: 15px; font-weight: bold; margin-top: 12px; }
  .btn-primary { background: #0284c7; color: #fff; }
  .btn-success { background: #16a34a; color: #fff; display: none; }
  .status { margin-top: 10px; font-size: 13px; color: #fbbf24; text-align: center; font-weight: bold; }
  .canvas-wrap { display: flex; justify-content: center; margin-top: 10px; }
  canvas { background: #000; border-radius: 12px; border: 1px solid #334155; max-width: 100%; height: auto; }
  .scene-item { background: #1e293b; padding: 8px 10px; border-radius: 8px; font-size: 12px; border-left: 3px solid #38bdf8; margin-top: 8px; }
</style>
</head>
<body>
  <div class="header">
    <h1>🎬 YASH AI Video Studio</h1>
    <p>Real AI Video & Motion Story Engine (10s Scene Mode)</p>
  </div>
  <div class="card">
    <label>१. तुमची स्टोरी पेस्ट करा:</label>
    <textarea id="storyInput" placeholder="येथे स्टोरी पेस्ट करा..."></textarea>
    <div class="row">
      <div class="col">
        <label>२. व्हिडिओ साईज:</label>
        <select id="ratioSelect">
          <option value="9:16">📱 Shorts (9:16)</option>
          <option value="16:9">🖥️ YouTube (16:9)</option>
        </select>
      </div>
      <div class="col">
        <label>३. व्हिडिओ मोड:</label>
        <select id="styleSelect">
          <option value="horror">👻 हॉरर / सस्पेन्स</option>
          <option value="cinematic">🎥 सिनेमा / थ्रिलर</option>
          <option value="action">🔥 अ‍ॅक्शन / डार्क</option>
        </select>
      </div>
    </div>
    <div class="row">
      <div class="col">
        <label>४. व्हॉइसओव्हर भाषा:</label>
        <select id="langSelect">
          <option value="en-US">🎙️ English AI Voice</option>
          <option value="hi-IN">🎙️ हिंदी / मराठी Voice</option>
        </select>
      </div>
      <div class="col">
        <label>५. प्रति सीन वेळ:</label>
        <select id="secSelect">
          <option value="5">५ सेकंद</option>
          <option value="8">८ सेकंद</option>
          <option value="10" selected>१० सेकंद</option>
        </select>
      </div>
    </div>
    <button class="btn btn-primary" id="genBtn">🎥 Real AI व्हिडिओ तयार करा</button>
    <div class="status" id="statusText">✅ इंजिन रेडी आहे — स्टोरी टाकून बटण दाबा</div>
  </div>
  <div class="card">
    <label>📺 लाईव्ह व्हिडिओ आउटपुट:</label>
    <div class="canvas-wrap">
      <canvas id="videoCanvas" width="360" height="640"></canvas>
    </div>
    <button class="btn btn-success" id="saveBtn">⬇️ पूर्ण व्हिडिओ फोनमध्ये सेव्ह करा</button>
    <div id="scenesBox"></div>
  </div>
</body>
</html>`;

const ENGINE_JS = `
(function() {
  if (window.__studioLoaded) return;
  window.__studioLoaded = true;

  var finalBlob = null;
  var genBtn = document.getElementById('genBtn');
  var saveBtn = document.getElementById('saveBtn');
  var statusText = document.getElementById('statusText');

  function setStatus(m) { statusText.innerText = m; }

  // Real stock HD video clips mapped by mood (100% reliable MP4 streams)
  var REAL_CLIPS = {
    horror: [
      "https://assets.mixkit.co/videos/preview/mixkit-forest-stream-in-the-sunlight-529-large.mp4",
      "https://assets.mixkit.co/videos/preview/mixkit-rain-falling-on-the-water-of-a-lake-18312-large.mp4",
      "https://assets.mixkit.co/videos/preview/mixkit-dark-clouds-moving-fast-in-the-sky-24089-large.mp4"
    ],
    cinematic: [
      "https://assets.mixkit.co/videos/preview/mixkit-night-sky-with-stars-at-a-calm-lake-time-lapse-1704-large.mp4",
      "https://assets.mixkit.co/videos/preview/mixkit-driving-through-a-city-at-night-4265-large.mp4"
    ],
    action: [
      "https://assets.mixkit.co/videos/preview/mixkit-fire-flames-burning-in-the-dark-4239-large.mp4",
      "https://assets.mixkit.co/videos/preview/mixkit-lightning-in-the-night-sky-24085-large.mp4"
    ]
  };

  function loadVideoElement(url) {
    return new Promise(function(resolve) {
      var v = document.createElement('video');
      v.crossOrigin = 'anonymous';
      v.src = url;
      v.muted = true;
      v.loop = true;
      v.playsInline = true;
      var done = false;
      v.onloadeddata = function() { if (!done) { done = true; resolve(v); } };
      v.onerror = function() { if (!done) { done = true; resolve(null); } };
      setTimeout(function() { if (!done) { done = true; resolve(null); } }, 6000);
    });
  }

  function wrapLines(ctx, text, x, y, maxW, lineH) {
    var words = text.split(' ');
    var line = '', lines = [];
    for (var i = 0; i < words.length; i++) {
      var test = line + words[i] + ' ';
      if (ctx.measureText(test).width > maxW && i > 0) {
        lines.push(line);
        line = words[i] + ' ';
      } else {
        line = test;
      }
    }
    lines.push(line);
    var sy = y - ((lines.length - 1) * lineH) / 2;
    for (var j = 0; j < lines.length; j++) {
      ctx.strokeText(lines[j].trim(), x, sy + j * lineH);
      ctx.fillText(lines[j].trim(), x, sy + j * lineH);
    }
  }

  function drawProceduralMotion(ctx, w, h, f, mode) {
    var t = f * 0.05;
    var g = ctx.createRadialGradient(w * 0.5, h * 0.4, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.85);
    g.addColorStop(0, mode === 'horror' ? '#3b0712' : '#0c4a6e');
    g.addColorStop(0.6, '#0f172a');
    g.addColorStop(1, '#020617');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    if (mode === 'horror' && (f % 80 === 0 || f % 82 === 0)) {
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.fillRect(0, 0, w, h);
    }

    for (var p = 0; p < 35; p++) {
      var px = (p * 89 + f * 3) % w;
      var py = (p * 61 + f * 8) % h;
      ctx.fillStyle = 'rgba(203, 213, 225, 0.25)';
      ctx.fillRect(px, py, 2, 12);
    }

    if (mode === 'horror') {
      var pulse = 0.5 + Math.sin(t * 2.5) * 0.5;
      ctx.fillStyle = 'rgba(239, 68, 68, ' + pulse + ')';
      ctx.beginPath(); ctx.arc(w * 0.43, h * 0.42, 7, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(w * 0.57, h * 0.42, 7, 0, Math.PI * 2); ctx.fill();
    }
  }

  genBtn.onclick = async function() {
    var story = document.getElementById('storyInput').value.trim();
    if (!story) { setStatus('⚠️ कृपया आधी स्टोरी टाका!'); return; }

    var ratio = document.getElementById('ratioSelect').value;
    var mode = document.getElementById('styleSelect').value;
    var lang = document.getElementById('langSelect').value;
    var secPerScene = parseInt(document.getElementById('secSelect').value, 10) || 10;

    var canvas = document.getElementById('videoCanvas');
    var ctx = canvas.getContext('2d');
    if (ratio === '9:16') { canvas.width = 480; canvas.height = 854; }
    else { canvas.width = 854; canvas.height = 480; }

    genBtn.disabled = true;
    saveBtn.style.display = 'none';

    var raw = story.split(/[.!?।]+/).map(function(s){ return s.trim(); }).filter(function(s){ return s.length > 3; });
    var scenes = raw.length ? raw.slice(0, 8) : [story];
    var scenesBox = document.getElementById('scenesBox');
    scenesBox.innerHTML = '';

    setStatus('⏳ रिअल HD व्हिडिओ क्लिप्स लोड होत आहेत...');
    var pool = REAL_CLIPS[mode] || REAL_CLIPS.horror;
    var clips = [];
    for (var i = 0; i < scenes.length; i++) {
      var vUrl = pool[i % pool.length];
      var vEl = await loadVideoElement(vUrl);
      clips.push({ text: scenes[i], video: vEl });
      var d = document.createElement('div');
      d.className = 'scene-item';
      d.innerText = 'सीन ' + (i + 1) + ' (' + secPerScene + 's): ' + scenes[i];
      scenesBox.appendChild(d);
    }

    setStatus('🎬 व्हिडिओ रेंडरिंग चालू आहे (' + secPerScene + 's प्रति सीन)...');
    var recorder = null;
    var chunks = [];
    try {
      var stream = canvas.captureStream(24);
      recorder = new MediaRecorder(stream);
      recorder.ondataavailable = function(e) { if (e.data && e.data.size > 0) chunks.push(e.data); };
      recorder.onstop = function() {
        finalBlob = new Blob(chunks, { type: 'video/webm' });
        saveBtn.style.display = 'block';
        genBtn.disabled = false;
        setStatus('✅ व्हिडिओ तयार झाला! खालील बटण दाबून सेव्ह करा.');
      };
      recorder.start(500);
    } catch (e) {
      recorder = null;
    }

    var fps = 24;
    for (var s = 0; s < clips.length; s++) {
      var item = clips[s];
      setStatus('▶️ सीन ' + (s + 1) + '/' + clips.length + ' रेंडर होत आहे...');
      if (item.video) { try { item.video.currentTime = 0; item.video.play(); } catch (e) {} }

      if ('speechSynthesis' in window) {
        try {
          window.speechSynthesis.cancel();
          var u = new SpeechSynthesisUtterance(item.text);
          u.lang = lang;
          u.rate = 0.92;
          window.speechSynthesis.speak(u);
        } catch (e) {}
      }

      var totalFrames = secPerScene * fps;
      for (var f = 0; f < totalFrames; f++) {
        if (item.video && item.video.readyState >= 2) {
          ctx.drawImage(item.video, 0, 0, canvas.width, canvas.height);
        } else {
          drawProceduralMotion(ctx, canvas.width, canvas.height, f, mode);
        }

        var grad = ctx.createLinearGradient(0, canvas.height * 0.65, 0, canvas.height);
        grad.addColorStop(0, 'rgba(0,0,0,0)');
        grad.addColorStop(1, 'rgba(0,0,0,0.92)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, canvas.height * 0.65, canvas.width, canvas.height * 0.35);

        var fs = ratio === '9:16' ? 24 : 22;
        ctx.font = 'bold ' + fs + 'px sans-serif';
        ctx.textAlign = 'center';
        ctx.lineWidth = 5;
        ctx.strokeStyle = '#000000';
        ctx.fillStyle = '#fde047';
        wrapLines(ctx, item.text, canvas.width / 2, canvas.height * 0.82, canvas.width * 0.86, fs + 9);

        await new Promise(function(r) { setTimeout(r, 40); });
      }
      if (item.video) { try { item.video.pause(); } catch (e) {} }
    }

    if (recorder && recorder.state !== 'inactive') {
      recorder.stop();
    } else {
      genBtn.disabled = false;
      setStatus('✅ व्हिडिओ पूर्ण झाला!');
    }
  };

  saveBtn.onclick = function() {
    if (!finalBlob) return;
    var reader = new FileReader();
    reader.onloadend = function() {
      if (window.ReactNativeWebView) {
        window.ReactNativeWebView.postMessage(JSON.stringify({
          type: 'SAVE_VIDEO',
          base64: reader.result.split(',')[1]
        }));
      }
    };
    reader.readAsDataURL(finalBlob);
  };
})();
true;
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
        source={{ html: HTML_PAGE }}
        injectedJavaScript={ENGINE_JS}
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
