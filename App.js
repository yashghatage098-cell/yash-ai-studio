import React, { useRef } from 'react';
import { StyleSheet, SafeAreaView, StatusBar, Platform } from 'react-native';
import { WebView } from 'react-native-webview';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as Speech from 'expo-speech';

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
  textarea { width: 100%; height: 110px; background: #1e293b; color: #fff; border: 1px solid #334155; border-radius: 10px; padding: 10px; font-size: 14px; }
  .row { display: flex; gap: 10px; margin-top: 10px; }
  .col { flex: 1; }
  select { width: 100%; padding: 10px; background: #1e293b; color: #fff; border: 1px solid #334155; border-radius: 10px; font-size: 13px; }
  .btn { width: 100%; padding: 14px; border: none; border-radius: 10px; font-size: 15px; font-weight: bold; margin-top: 12px; }
  .btn-primary { background: linear-gradient(135deg, #0284c7, #2563eb); color: #fff; }
  .btn-success { background: #16a34a; color: #fff; display: none; }
  .status { margin-top: 10px; font-size: 13px; color: #fbbf24; text-align: center; font-weight: bold; }
  .canvas-wrap { display: flex; justify-content: center; margin-top: 10px; }
  canvas { background: #000; border-radius: 12px; border: 1px solid #334155; max-width: 100%; height: auto; }
  .scene-item { background: #1e293b; padding: 8px 10px; border-radius: 8px; font-size: 12px; border-left: 3px solid #38bdf8; margin-top: 8px; }
</style>
</head>
<body>
  <div class="header">
    <h1>🎬 YASH AI Character & World Studio</h1>
    <p>Animated Characters • Bike/Room/Forest Worlds • Marathi/Hindi Voice & SFX</p>
  </div>
  <div class="card">
    <label>१. तुमची स्टोरी पेस्ट करा (मराठी / हिंदी / English):</label>
    <textarea id="storyInput" placeholder="उदा. रात्रीच्या अंधारात राहुल बाईकवरून जंगलाच्या रस्त्याने जात होता. अचानक जुन्या खोलीच्या दाराजवळ एक भूत दिसले..."></textarea>
    <div class="row">
      <div class="col">
        <label>२. व्हिडिओ साईज:</label>
        <select id="ratioSelect">
          <option value="9:16">📱 Shorts (9:16)</option>
          <option value="16:9">🖥️ YouTube (16:9)</option>
        </select>
      </div>
      <div class="col">
        <label>३. आवाज (Male / Female):</label>
        <select id="voiceSelect">
          <option value="hi-IN|male">🎙️ हिंदी / मराठी (Male)</option>
          <option value="hi-IN|female">🎙️ हिंदी / मराठी (Female)</option>
          <option value="mr-IN|male">🎙️ शुद्ध मराठी (Male)</option>
          <option value="mr-IN|female">🎙️ शुद्ध मराठी (Female)</option>
        </select>
      </div>
    </div>
    <div class="row">
      <div class="col">
        <label>४. बॅकग्राउंड साउंड (SFX):</label>
        <select id="sfxSelect">
          <option value="auto">🔊 ऑटो (पाऊस / बाईक / भूत / प्राणी)</option>
          <option value="horror">👻 हॉरर & विजांचा कडकडाट</option>
          <option value="bike">🏍️ बाईक इंजिन & रस्ता</option>
        </select>
      </div>
      <div class="col">
        <label>५. प्रति सीन वेळ:</label>
        <select id="secSelect">
          <option value="6">६ सेकंद</option>
          <option value="8">८ सेकंद</option>
          <option value="10" selected>१० सेकंद</option>
        </select>
      </div>
    </div>
    <button class="btn btn-primary" id="genBtn">🎬 अ‍ॅनिमेटेड स्टोरी व्हिडिओ बनवा</button>
    <div class="status" id="statusText">✅ कॅरेक्टर & वर्ल्ड इंजिन रेडी आहे!</div>
  </div>
  <div class="card">
    <label>📺 लाईव्ह कॅरेक्टर व्हिडिओ आउटपुट:</label>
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
  if (window.__worldEngineLoaded) return;
  window.__worldEngineLoaded = true;

  var finalBlob = null;
  var genBtn = document.getElementById('genBtn');
  var saveBtn = document.getElementById('saveBtn');
  var statusText = document.getElementById('statusText');

  function setStatus(m) { statusText.innerText = m; }

  // Detect World & Characters from story text (Marathi, Hindi, English keywords)
  function analyzeScene(text) {
    var t = text.toLowerCase();
    var world = 'forest';
    if (/bike|motorcycle|road|car|drive|riding|बाईक|गाडी|रस्ता|रस्त्या|सड़क/.test(t)) world = 'road_bike';
    else if (/room|closet|door|house|bed|home|खोली|घर|दार|दरवाजा|कमरा/.test(t)) world = 'room';

    var hasGhost = /ghost|eye|dark|scary|demon|shadow|भूत|सावली|डोळे|आवाज|डर|भयानक/.test(t);
    var hasFemale = /girl|woman|she|her|mother|sister|मुलगी|स्त्री|ती|आई|बहीण|लड़की|औरत/.test(t);
    var hasAnimal = /dog|wolf|tiger|cat|bird|animal|कुत्रा|वाघ|पक्षी|प्राणी|कुत्ता|जानवर/.test(t);
    return { world: world, hasGhost: hasGhost, hasFemale: hasFemale, hasAnimal: hasAnimal };
  }

  // Built-in Web Audio SFX Synthesizer (Rain, Thunder, Bike Engine, Ghost Howl, Animal Bark)
  function createSFXEngine() {
    var AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    var ctx = new AudioCtx();
    var dest = ctx.createMediaStreamDestination();
    return {
      ctx: ctx,
      dest: dest,
      playSceneSFX: function(type) {
        try {
          if (ctx.state === 'suspended') ctx.resume();
          var now = ctx.currentTime;
          if (type === 'road_bike' || type === 'bike') {
            // Bike Engine Rumble
            var osc = ctx.createOscillator();
            var gain = ctx.createGain();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(55, now);
            osc.frequency.linearRampToValueAtTime(95, now + 2);
            osc.frequency.linearRampToValueAtTime(65, now + 5);
            gain.gain.setValueAtTime(0.12, now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + 6);
            osc.connect(gain);
            gain.connect(ctx.destination);
            gain.connect(dest);
            osc.start(now);
            osc.stop(now + 6);
          } else {
            // Horror Drone + Thunder
            var osc2 = ctx.createOscillator();
            var gain2 = ctx.createGain();
            osc2.type = 'triangle';
            osc2.frequency.setValueAtTime(65, now);
            osc2.frequency.linearRampToValueAtTime(42, now + 5);
            gain2.gain.setValueAtTime(0.18, now);
            gain2.gain.exponentialRampToValueAtTime(0.01, now + 6);
            osc2.connect(gain2);
            gain2.connect(ctx.destination);
            gain2.connect(dest);
            osc2.start(now);
            osc2.stop(now + 6);
          }
        } catch (e) {}
      }
    };
  }

  // Draw Articulated Human Character (Walking Legs, Swinging Arms, Blinking Eyes, Lip-Sync Mouth)
  function drawHuman(ctx, x, y, scale, f, isFemale, isScared, isTalking) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    var walk = Math.sin(f * 0.25);
    var bob = Math.abs(Math.cos(f * 0.25)) * 4;

    // Legs (animated walking)
    ctx.strokeStyle = isFemale ? '#be185d' : '#1e3a8a';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-8, 35 - bob); ctx.lineTo(-10 + walk * 14, 78); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(8, 35 - bob); ctx.lineTo(10 - walk * 14, 78); ctx.stroke();

    // Torso / Jacket or Dress
    ctx.fillStyle = isFemale ? '#ec4899' : '#2563eb';
    ctx.beginPath();
    ctx.roundRect(-18, -10 - bob, 36, 48, 10);
    ctx.fill();

    // Arms (swinging or raised in fear)
    ctx.strokeStyle = '#fcd34d';
    ctx.lineWidth = 8;
    if (isScared) {
      ctx.beginPath(); ctx.moveTo(-18, -2 - bob); ctx.lineTo(-32, -22 - bob + walk * 3); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(18, -2 - bob); ctx.lineTo(32, -22 - bob - walk * 3); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.moveTo(-18, -2 - bob); ctx.lineTo(-22 - walk * 12, 30 - bob); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(18, -2 - bob); ctx.lineTo(22 + walk * 12, 30 - bob); ctx.stroke();
    }

    // Head
    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.arc(0, -32 - bob, 20, 0, Math.PI * 2);
    ctx.fill();

    // Hair
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(0, -36 - bob, 20, Math.PI, Math.PI * 2);
    ctx.fill();
    if (isFemale) {
      ctx.fillRect(-20, -36 - bob, 7, 32);
      ctx.fillRect(13, -36 - bob, 7, 32);
    }

    // Eyes (blinking every 50 frames)
    var blink = (f % 55 === 0 || f % 56 === 0);
    ctx.fillStyle = '#000';
    if (blink) {
      ctx.fillRect(-10, -34 - bob, 6, 2);
      ctx.fillRect(4, -34 - bob, 6, 2);
    } else {
      ctx.beginPath(); ctx.arc(-7, -34 - bob, isScared ? 3.5 : 2.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(7, -34 - bob, isScared ? 3.5 : 2.5, 0, Math.PI * 2); ctx.fill();
    }

    // Lip-Sync Mouth (animated open/close when talking)
    ctx.fillStyle = '#991b1b';
    var mouthOpen = isTalking ? (3 + Math.abs(Math.sin(f * 0.65)) * 6) : 2;
    ctx.beginPath();
    ctx.ellipse(0, -22 - bob, 5, mouthOpen, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  // Draw Moving Motorcycle + Rider on Highway
  function drawBikeScene(ctx, w, h, f) {
    // Night sky
    var sky = ctx.createLinearGradient(0, 0, 0, h * 0.65);
    sky.addColorStop(0, '#020617');
    sky.addColorStop(1, '#1e1b4b');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h * 0.65);

    // Moon
    ctx.fillStyle = '#fef08a';
    ctx.beginPath(); ctx.arc(w * 0.8, h * 0.16, 26, 0, Math.PI * 2); ctx.fill();

    // Moving Trees in background
    for (var t = 0; t < 6; t++) {
      var tx = w - ((f * 6 + t * (w / 5)) % (w + 80));
      ctx.fillStyle = '#064e3b';
      ctx.beginPath();
      ctx.moveTo(tx, h * 0.65);
      ctx.lineTo(tx + 25, h * 0.42);
      ctx.lineTo(tx + 50, h * 0.65);
      ctx.fill();
    }

    // Asphalt Road
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, h * 0.65, w, h * 0.35);

    // Moving Road Stripes
    ctx.fillStyle = '#facc15';
    for (var s = 0; s < 8; s++) {
      var sx = w - ((f * 14 + s * 110) % (w + 110));
      ctx.fillRect(sx, h * 0.76, 55, 6);
    }

    // Bike & Rider
    var bx = w * 0.42;
    var by = h * 0.66 + Math.sin(f * 0.5) * 2;
    ctx.save();
    ctx.translate(bx, by);

    // Headlight Beam
    var beam = ctx.createLinearGradient(45, -15, 220, 10);
    beam.addColorStop(0, 'rgba(254, 240, 138, 0.55)');
    beam.addColorStop(1, 'rgba(254, 240, 138, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath(); ctx.moveTo(42, -18); ctx.lineTo(230, -45); ctx.lineTo(230, 25); ctx.fill();

    // Wheels (rotating spokes)
    [-38, 38].forEach(function(wx) {
      ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.arc(wx, 18, 18, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 2;
      var ang = f * 0.4;
      ctx.beginPath();
      ctx.moveTo(wx + Math.cos(ang)*16, 18 + Math.sin(ang)*16);
      ctx.lineTo(wx - Math.cos(ang)*16, 18 - Math.sin(ang)*16);
      ctx.stroke();
    });

    // Bike Body
    ctx.fillStyle = '#dc2626';
    ctx.beginPath(); ctx.moveTo(-40, 12); ctx.lineTo(-10, -14); ctx.lineTo(35, -14); ctx.lineTo(42, 12); ctx.fill();

    // Rider with Helmet
    ctx.fillStyle = '#1d4ed8';
    ctx.fillRect(-14, -44, 24, 30);
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath(); ctx.arc(2, -54, 14, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(4, -58, 11, 7);

    ctx.restore();
  }

  // Draw Haunted Room Scene
  function drawRoomScene(ctx, w, h, f) {
    ctx.fillStyle = '#18181b';
    ctx.fillRect(0, 0, w, h);
    // Floor
    ctx.fillStyle = '#27272a';
    ctx.fillRect(0, h * 0.68, w, h * 0.32);
    // Window with Rain & Lightning
    ctx.fillStyle = (f % 75 === 0) ? '#e2e8f0' : '#0f172a';
    ctx.fillRect(w * 0.12, h * 0.2, w * 0.26, h * 0.24);
    ctx.strokeStyle = '#52525b'; ctx.lineWidth = 4;
    ctx.strokeRect(w * 0.12, h * 0.2, w * 0.26, h * 0.24);
    // Wooden Closet Door (creaking slightly)
    var creak = Math.sin(f * 0.08) * 6;
    ctx.fillStyle = '#451a03';
    ctx.fillRect(w * 0.62, h * 0.22, w * 0.26, h * 0.46);
    ctx.fillStyle = '#09090b';
    ctx.fillRect(w * 0.62, h * 0.22, 10 + Math.abs(creak), h * 0.46);
  }

  // Draw Dark Forest Scene
  function drawForestScene(ctx, w, h, f) {
    var g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#020617');
    g.addColorStop(0.65, '#064e3b');
    g.addColorStop(1, '#022c22');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    if (f % 85 === 0) {
      ctx.fillStyle = 'rgba(255,255,255,0.25)';
      ctx.fillRect(0, 0, w, h);
    }

    // Moon
    ctx.fillStyle = '#fef9c3';
    ctx.beginPath(); ctx.arc(w * 0.22, h * 0.18, 28, 0, Math.PI * 2); ctx.fill();

    // Trees
    for (var i = 0; i < 7; i++) {
      var tx = i * (w / 6);
      ctx.fillStyle = '#022c22';
      ctx.fillRect(tx + 12, h * 0.35, 14, h * 0.35);
      ctx.beginPath();
      ctx.moveTo(tx - 15, h * 0.45);
      ctx.lineTo(tx + 19, h * 0.18);
      ctx.lineTo(tx + 53, h * 0.45);
      ctx.fill();
    }
  }

  // Draw Floating Ghost & Animal
  function drawGhost(ctx, x, y, f) {
    var floatY = y + Math.sin(f * 0.12) * 12;
    ctx.save();
    ctx.translate(x, floatY);
    ctx.fillStyle = 'rgba(226, 232, 240, 0.28)';
    ctx.beginPath();
    ctx.arc(0, -25, 26, Math.PI, 0);
    ctx.lineTo(26, 35);
    ctx.lineTo(0, 22);
    ctx.lineTo(-26, 35);
    ctx.closePath();
    ctx.fill();

    // Glowing Red Eyes
    ctx.fillStyle = '#ef4444';
    ctx.shadowColor = '#ef4444';
    ctx.shadowBlur = 14;
    ctx.beginPath(); ctx.arc(-9, -24, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(9, -24, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawAnimal(ctx, x, y, f) {
    var bounce = Math.abs(Math.sin(f * 0.3)) * 5;
    ctx.save();
    ctx.translate(x, y - bounce);
    ctx.fillStyle = '#92400e';
    ctx.fillRect(-22, 0, 44, 20); // body
    ctx.beginPath(); ctx.arc(24, -4, 12, 0, Math.PI * 2); ctx.fill(); // head
    ctx.fillRect(-18, 20, 6, 14); ctx.fillRect(14, 20, 6, 14); // legs
    ctx.restore();
  }

  function wrapLines(ctx, text, x, y, maxW, lineH) {
    var words = text.split(' ');
    var line = '', lines = [];
    for (var i = 0; i < words.length; i++) {
      var test = line + words[i] + ' ';
      if (ctx.measureText(test).width > maxW && i > 0) { lines.push(line); line = words[i] + ' '; }
      else { line = test; }
    }
    lines.push(line);
    var sy = y - ((lines.length - 1) * lineH) / 2;
    for (var j = 0; j < lines.length; j++) {
      ctx.strokeText(lines[j].trim(), x, sy + j * lineH);
      ctx.fillText(lines[j].trim(), x, sy + j * lineH);
    }
  }

  genBtn.onclick = async function() {
    var story = document.getElementById('storyInput').value.trim();
    if (!story) { setStatus('⚠️ कृपया आधी स्टोरी पेस्ट करा!'); return; }

    var ratio = document.getElementById('ratioSelect').value;
    var voiceCfg = document.getElementById('voiceSelect').value.split('|');
    var voiceLang = voiceCfg[0];
    var voiceGender = voiceCfg[1];
    var sfxMode = document.getElementById('sfxSelect').value;
    var secPerScene = parseInt(document.getElementById('secSelect').value, 10) || 10;

    var canvas = document.getElementById('videoCanvas');
    var ctx = canvas.getContext('2d');
    if (ratio === '9:16') { canvas.width = 480; canvas.height = 854; }
    else { canvas.width = 854; canvas.height = 480; }

    genBtn.disabled = true;
    saveBtn.style.display = 'none';

    var raw = story.split(/[.!?।\\n]+/).map(function(s){ return s.trim(); }).filter(function(s){ return s.length > 2; });
    var scenes = raw.length ? raw.slice(0, 10) : [story];
    var scenesBox = document.getElementById('scenesBox');
    scenesBox.innerHTML = '';

    for (var k = 0; k < scenes.length; k++) {
      var info = analyzeScene(scenes[k]);
      var d = document.createElement('div');
      d.className = 'scene-item';
      d.innerText = 'सीन ' + (k + 1) + ' [' + info.world.toUpperCase() + ']: ' + scenes[k];
      scenesBox.appendChild(d);
    }

    var sfx = createSFXEngine();
    var chunks = [];
    var recorder = null;
    try {
      var vStream = canvas.captureStream(24);
      if (sfx && sfx.dest) {
        sfx.dest.stream.getAudioTracks().forEach(function(tr) { vStream.addTrack(tr); });
      }
      recorder = new MediaRecorder(vStream);
      recorder.ondataavailable = function(e) { if (e.data && e.data.size > 0) chunks.push(e.data); };
      recorder.onstop = function() {
        finalBlob = new Blob(chunks, { type: 'video/webm' });
        saveBtn.style.display = 'block';
        genBtn.disabled = false;
        setStatus('✅ संपूर्ण कॅरेक्टर व्हिडिओ तयार आहे! खालील हिरव्या बटण दाबून सेव्ह करा.');
      };
      recorder.start(500);
    } catch (e) { recorder = null; }

    var fps = 24;
    for (var s = 0; s < scenes.length; s++) {
      var lineText = scenes[s];
      var sc = analyzeScene(lineText);
      setStatus('🎬 सीन ' + (s + 1) + '/' + scenes.length + ' रेंडर होत आहे (' + secPerScene + 's)...');

      // Trigger Native Android Voice (Marathi / Hindi Male & Female)
      if (window.ReactNativeWebView) {
        window.ReactNativeWebView.postMessage(JSON.stringify({
          type: 'SPEAK',
          text: lineText,
          lang: voiceLang,
          pitch: voiceGender === 'female' ? 1.25 : 0.85
        }));
      }

      // Trigger Scene Sound Effects
      if (sfx) {
        sfx.playSceneSFX(sfxMode === 'auto' ? sc.world : sfxMode);
      }

      var totalFrames = secPerScene * fps;
      for (var f = 0; f < totalFrames; f++) {
        // 1. Draw Animated World
        if (sc.world === 'road_bike') {
          drawBikeScene(ctx, canvas.width, canvas.height, f);
        } else if (sc.world === 'room') {
          drawRoomScene(ctx, canvas.width, canvas.height, f);
        } else {
          drawForestScene(ctx, canvas.width, canvas.height, f);
        }

        // 2. Draw Moving & Lip-Syncing Characters
        var charX = sc.world === 'road_bike' ? canvas.width * 0.2 : ((canvas.width * 0.25) + (f * 1.1) % (canvas.width * 0.35));
        var charY = canvas.height * 0.56;
        if (sc.world !== 'road_bike') {
          drawHuman(ctx, charX, charY, 1.35, f, false, sc.hasGhost, true);
        }
        if (sc.hasFemale) {
          drawHuman(ctx, charX + 75, charY + 5, 1.3, f + 10, true, sc.hasGhost, true);
        }
        if (sc.hasGhost) {
          drawGhost(ctx, canvas.width * 0.72, canvas.height * 0.42, f);
        }
        if (sc.hasAnimal) {
          drawAnimal(ctx, (f * 4) % canvas.width, canvas.height * 0.64, f);
        }

        // 3. Rain Overlay
        for (var r = 0; r < 30; r++) {
          var rx = (r * 79 + f * 3) % canvas.width;
          var ry = (r * 53 + f * 10) % canvas.height;
          ctx.fillStyle = 'rgba(186, 230, 253, 0.28)';
          ctx.fillRect(rx, ry, 1.5, 12);
        }

        // 4. Subtitle Gradient & Bold Text
        var grad = ctx.createLinearGradient(0, canvas.height * 0.68, 0, canvas.height);
        grad.addColorStop(0, 'rgba(0,0,0,0)');
        grad.addColorStop(1, 'rgba(0,0,0,0.92)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, canvas.height * 0.68, canvas.width, canvas.height * 0.32);

        var fs = ratio === '9:16' ? 24 : 22;
        ctx.font = 'bold ' + fs + 'px sans-serif';
        ctx.textAlign = 'center';
        ctx.lineWidth = 5;
        ctx.strokeStyle = '#000000';
        ctx.fillStyle = '#fde047';
        wrapLines(ctx, lineText, canvas.width / 2, canvas.height * 0.83, canvas.width * 0.86, fs + 9);

        await new Promise(function(res) { setTimeout(res, 40); });
      }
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
      if (data.type === 'SPEAK' && data.text) {
        Speech.stop();
        Speech.speak(data.text, {
          language: data.lang || 'hi-IN',
          pitch: data.pitch || 1.0,
          rate: 0.92,
        });
      } else if (data.type === 'SAVE_VIDEO' && data.base64) {
        const fileUri = FileSystem.documentDirectory + 'YASH_AI_CharacterStory_' + Date.now() + '.webm';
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
