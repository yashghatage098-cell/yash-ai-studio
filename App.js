import React, { useRef, useEffect } from 'react';
import { StyleSheet, SafeAreaView, StatusBar, Platform, Alert } from 'react-native';
import { WebView } from 'react-native-webview';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as MediaLibrary from 'expo-media-library';
import * as Speech from 'expo-speech';

const HTML_PAGE = `<!DOCTYPE html>
<html lang="mr">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>
<style>
  * { box-sizing: border-box; font-family: sans-serif; }
  body { margin: 0; padding: 14px; background: #0c0a09; color: #fafaf9; }
  .header { text-align: center; padding: 8px 0 12px; border-bottom: 1px solid #292524; margin-bottom: 12px; }
  .header h1 { margin: 0; font-size: 18px; color: #f59e0b; }
  .header p { margin: 4px 0 0; font-size: 11px; color: #a8a29e; }
  .card { background: #1c1917; border: 1px solid #292524; border-radius: 14px; padding: 14px; margin-bottom: 12px; }
  label { display: block; font-size: 12px; color: #d6d3d1; margin-bottom: 6px; font-weight: 600; }
  textarea, input { width: 100%; background: #292524; color: #fff; border: 1px solid #44403c; border-radius: 10px; padding: 10px; font-size: 13px; }
  textarea { height: 115px; font-size: 14px; line-height: 1.4; }
  .row { display: flex; gap: 10px; margin-top: 10px; }
  .col { flex: 1; }
  select { width: 100%; padding: 10px; background: #292524; color: #fff; border: 1px solid #44403c; border-radius: 10px; font-size: 13px; }
  .btn { width: 100%; padding: 14px; border: none; border-radius: 10px; font-size: 15px; font-weight: bold; margin-top: 10px; }
  .btn-primary { background: linear-gradient(135deg, #d97706, #b45309); color: #fff; }
  .btn-danger { background: #dc2626; color: #fff; display: none; }
  .btn-success { background: #16a34a; color: #fff; }
  .status { margin-top: 10px; font-size: 13px; color: #fbbf24; text-align: center; font-weight: bold; }
  .stage { position: relative; width: 100%; display: flex; justify-content: center; margin-top: 10px; }
  .canvas-box { position: relative; border-radius: 12px; overflow: hidden; border: 2px solid #f59e0b; background: #0c0a09; }
  canvas { display: block; max-width: 100%; height: auto; }
  .scene-item { background: #292524; padding: 8px 10px; border-radius: 8px; font-size: 12px; border-left: 3px solid #f59e0b; margin-top: 8px; }
</style>
</head>
<body>
  <div class="header">
    <h1>🎬 YASH 3D Stone Age Cinema Studio</h1>
    <p>3D Pixar-Style आदिमानव • दगडी चबुतरा • वाफाळणारे अन्न • डायनासोर • Zero Limit</p>
  </div>
  <div class="card">
    <label>१. तुमची अश्मयुगाची / डायनासोरची स्टोरी इथे पेस्ट करा:</label>
    <textarea id="storyInput" placeholder="उदा. हजारो वर्षांपूर्वी अश्मयुगाच्या काळात आदिमानवांनी दगडावर वाफाळणारे बटाटे आणि फळे शिजवण्याची कला शोधली..."></textarea>

    <div class="row">
      <div class="col">
        <label>२. व्हिडिओ साईज:</label>
        <select id="ratioSelect">
          <option value="9:16">📱 Shorts / Reels (9:16)</option>
          <option value="16:9">🖥️ YouTube Long (16:9)</option>
        </select>
      </div>
      <div class="col">
        <label>३. आवाज:</label>
        <select id="voiceSelect">
          <option value="mr-IN|male">🎙️ मराठी (Male)</option>
          <option value="mr-IN|female">🎙️ मराठी (Female)</option>
          <option value="hi-IN|male">🎙️ हिंदी (Male)</option>
          <option value="hi-IN|female">🎙️ हिंदी (Female)</option>
          <option value="en-IN|male">🎙️ English (Male)</option>
        </select>
      </div>
    </div>

    <div class="row">
      <div class="col">
        <label>४. प्रति सीन वेळ:</label>
        <select id="secSelect">
          <option value="8" selected>८ सेकंद (8s / Scene)</option>
          <option value="6">६ सेकंद (6s / Scene)</option>
          <option value="10">१० सेकंद (10s / Scene)</option>
        </select>
      </div>
      <div class="col">
        <label>५. व्हिडिओ लांबी:</label>
        <select id="targetMinSelect">
          <option value="64" selected>⏱️ किमान १ मिनिट (64s+)</option>
          <option value="96">⏱️ १.५ मिनिट (96s+)</option>
          <option value="0">📄 फक्त स्टोरीच्या ओळींनुसार</option>
        </select>
      </div>
    </div>

    <div style="margin-top: 10px;">
      <label>६. Sarvam AI Voice Key (ऐच्छिक):</label>
      <input id="sarvamKey" type="password" placeholder="रिकामे ठेवले तरी इनबिल्ट व्हॉइस + आदिवासी म्युझिक चालेल" />
    </div>

    <button class="btn btn-primary" id="genBtn">🎬 3D अश्मयुग व्हिडिओ तयार करा (Zero Limit)</button>
    <button class="btn btn-danger" id="stopBtn">⏹️ थांबवा / रिसेट करा</button>
    <div class="status" id="statusText">✅ 3D Pixar-Style Stone Age Engine रेडी!</div>
  </div>

  <div class="card">
    <label>📺 लाईव्ह 3D व्हिडिओ प्रिव्ह्यू:</label>
    <div class="stage">
      <div class="canvas-box">
        <canvas id="outCanvas" width="360" height="640"></canvas>
        <canvas id="glCanvas" width="360" height="640" style="position:absolute;left:0;top:0;opacity:0.01;pointer-events:none;"></canvas>
      </div>
    </div>
    <button class="btn btn-success" id="saveBtn">⬇️ व्हिडिओ गॅलरीमध्ये डाउनलोड / सेव्ह करा</button>
    <div id="scenesBox"></div>
  </div>
</body>
</html>`;

const ENGINE_JS = `
(function() {
  if (window.__yash3DStoneAge) return;
  window.__yash3DStoneAge = true;

  var finalBlob = null;
  var cancelRender = false;

  var genBtn = document.getElementById('genBtn');
  var stopBtn = document.getElementById('stopBtn');
  var saveBtn = document.getElementById('saveBtn');
  var statusText = document.getElementById('statusText');

  function setStatus(m) { statusText.innerText = m; }

  // 1. Stone Age Story Analyzer
  function analyzeStoneAgeLine(text) {
    var t = " " + text.toLowerCase().replace(/[.,!?।()]/g, " ") + " ";
    var hasFood = /(food|potato|potatoes|cook|cooked|fire|eat|fruit|fruits|feast|discover|बटाटे|अन्न|फळे|शिजव|आग|खाऊ|रस|चव|शोध)/.test(t);
    var hasCave = /(cave|shelter|rock|guha|गुहा|गुहेत|कंदरा)/.test(t);
    var hasDino = /(dino|dinosaur|trex|monster|beast|डायनासोर|डायनोसॉर|राक्षस)/.test(t);
    var hasTiger = /(tiger|lion|wolf|hunt|animal|वाघ|सिंह|लांडगा|शिकार|प्राणी)/.test(t);
    var isNight = /(night|dark|midnight|moon|amavasya|रात्र|रात्री|अंधार|काळोख|अमावस्या|चंद्र)/.test(t);
    var hasRain = /(rain|storm|पाऊस|पावसामुळे|पावसाळ्यात|वादळ)/.test(t);

    return {
      hasFood: hasFood || (!hasDino && !hasTiger),
      hasCave: hasCave,
      hasDino: hasDino,
      hasTiger: hasTiger,
      isNight: isNight,
      hasRain: hasRain,
      mood: (hasDino || isNight) ? 'horror' : (hasTiger ? 'action' : 'happy')
    };
  }

  // 2. 3D Pixar-Style Caveman Builder (Tall Mustache, Curly Smiling, Top-Bun)
  function build3DCaveman(THREE, variant) {
    var group = new THREE.Group();
    var skinHex = variant === 'curly' ? 0xe0a278 : (variant === 'bun' ? 0xd49166 : 0xd99b72);
    var skinMat = new THREE.MeshStandardMaterial({ color: skinHex, roughness: 0.55 });
    var furHex = variant === 'curly' ? 0x5c3a21 : (variant === 'bun' ? 0x9a4e1c : 0xc2935b);
    var furMat = new THREE.MeshStandardMaterial({ color: furHex, roughness: 0.88 });
    var hairMat = new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.85 });

    var hScale = variant === 'curly' ? 0.82 : (variant === 'bun' ? 0.96 : 1.06);

    // Legs
    var legGeo = new THREE.CylinderGeometry(0.11, 0.09, 0.65, 14);
    var legL = new THREE.Mesh(legGeo, skinMat);
    legL.position.set(-0.15, 0.32, 0);
    var legR = new THREE.Mesh(legGeo, skinMat);
    legR.position.set(0.15, 0.32, 0);
    group.add(legL, legR);

    // Fur Tunic Body
    var torso = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.30, 0.72, 16), furMat);
    torso.position.y = 0.92;
    torso.castShadow = true;
    group.add(torso);

    // Rope Belt
    var belt = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.025, 10, 24), new THREE.MeshStandardMaterial({ color: 0x78350f }));
    belt.rotation.x = Math.PI / 2;
    belt.position.y = 0.82;
    group.add(belt);

    // Arms
    var armGeo = new THREE.CylinderGeometry(0.08, 0.07, 0.58, 12);
    var armL = new THREE.Mesh(armGeo, skinMat);
    armL.position.set(-0.32, 0.98, 0.12);
    armL.rotation.set(-0.45, 0, 0.25);
    var armR = new THREE.Mesh(armGeo, skinMat);
    armR.position.set(0.32, 0.98, 0.12);
    armR.rotation.set(-0.45, 0, -0.25);
    group.add(armL, armR);

    // Expressive Pixar-Style Head
    var head = new THREE.Mesh(new THREE.SphereGeometry(0.26, 24, 24), skinMat);
    head.scale.set(0.95, 1.12, 0.98);
    head.position.y = 1.52;
    head.castShadow = true;
    group.add(head);

    // Big Expressive Cartoon Nose (Signature Pixar/Croods feature!)
    var nose = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 16), new THREE.MeshStandardMaterial({ color: 0xc87d55, roughness: 0.5 }));
    nose.scale.set(1.1, 0.95, 1.25);
    nose.position.set(0, 1.50, 0.25);
    group.add(nose);

    // Big Expressive Eyes
    var eyeWhite = new THREE.MeshBasicMaterial({ color: 0xffffff });
    var pupilMat = new THREE.MeshBasicMaterial({ color: 0x1c1917 });
    [-0.085, 0.085].forEach(function(ex) {
      var ew = new THREE.Mesh(new THREE.SphereGeometry(0.052, 14, 14), eyeWhite);
      ew.position.set(ex, 1.58, 0.21);
      var ep = new THREE.Mesh(new THREE.SphereGeometry(0.026, 12, 12), pupilMat);
      ep.position.set(ex, 1.58, 0.255);
      group.add(ew, ep);
    });

    // Hair & Facial Hair per Character Variant
    if (variant === 'tall') {
      // Shaggy Hair + Thick Handlebar Mustache
      var hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.28, 20, 20, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat);
      hairCap.position.set(0, 1.56, -0.02);
      group.add(hairCap);

      var stache = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.028, 10, 18, Math.PI), hairMat);
      stache.position.set(0, 1.40, 0.24);
      group.add(stache);
    } else if (variant === 'curly') {
      // Curly Afro Hair Puff + Big Happy Smile
      for (var c = 0; c < 14; c++) {
        var ang = (c / 14) * Math.PI * 2;
        var curl = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), hairMat);
        curl.position.set(Math.cos(ang) * 0.21, 1.66 + (c % 2) * 0.06, Math.sin(ang) * 0.21);
        group.add(curl);
      }
      var topCurl = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 14), hairMat);
      topCurl.position.set(0, 1.72, -0.02);
      group.add(topCurl);
    } else {
      // Top Bun Hair + Heavy Eyebrow
      var baseHair = new THREE.Mesh(new THREE.SphereGeometry(0.27, 18, 18, 0, Math.PI * 2, 0, Math.PI * 0.52), hairMat);
      baseHair.position.set(0, 1.56, -0.02);
      var bun = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 14), hairMat);
      bun.position.set(0, 1.84, -0.04);
      group.add(baseHair, bun);
    }

    // Animated Mouth
    var mouth = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 12), new THREE.MeshBasicMaterial({ color: variant === 'curly' ? 0xffffff : 0x7f1d1d }));
    mouth.scale.set(1.3, 0.65, 0.6);
    mouth.position.set(0, 1.37, 0.23);
    group.add(mouth);

    group.scale.set(hScale, hScale, hScale);
    group.userData = { armL: armL, armR: armR, head: head, mouth: mouth };
    return group;
  }

  // 3. Stone Altar Table + Steaming Potatoes/Food + Rising Steam Particles
  function buildStoneFoodTable(THREE) {
    var tbl = new THREE.Group();
    var stoneMat = new THREE.MeshStandardMaterial({ color: 0x78716c, roughness: 0.9 });

    var base1 = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.52, 0.24, 14), stoneMat);
    base1.position.y = 0.12;
    var base2 = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 0.22, 14), stoneMat);
    base2.position.y = 0.34;
    var topSlab = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.58, 0.16, 18), new THREE.MeshStandardMaterial({ color: 0xa8a29e, roughness: 0.85 }));
    topSlab.position.y = 0.52;
    tbl.add(base1, base2, topSlab);

    // Pile of Golden Baked Potatoes / Fruits
    var potMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.65 });
    var positions = [
      [0, 0.66, 0], [-0.18, 0.64, 0.12], [0.18, 0.64, 0.10],
      [-0.12, 0.64, -0.15], [0.14, 0.64, -0.14], [0, 0.76, 0.02],
      [-0.24, 0.63, -0.02], [0.24, 0.63, 0.02]
    ];
    positions.forEach(function(pos) {
      var pot = new THREE.Mesh(new THREE.SphereGeometry(0.105, 14, 14), potMat);
      pot.scale.set(1.25, 0.88, 1.0);
      pot.position.set(pos[0], pos[1], pos[2]);
      tbl.add(pot);
    });

    // Rising Steam Spheres
    var steams = [];
    var steamMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35 });
    for (var s = 0; s < 8; s++) {
      var st = new THREE.Mesh(new THREE.SphereGeometry(0.07 + (s % 3) * 0.02, 10, 10), steamMat);
      st.position.set((s % 3 - 1) * 0.14, 0.85 + s * 0.12, (s % 2 - 0.5) * 0.1);
      tbl.add(st);
      steams.push(st);
    }
    tbl.userData = { steams: steams };
    return tbl;
  }

  // 4. 3D Prehistoric Dinosaur (T-Rex)
  function build3DDino(THREE) {
    var dino = new THREE.Group();
    var dinoMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.7 });
    var body = new THREE.Mesh(new THREE.SphereGeometry(0.55, 18, 18), dinoMat);
    body.scale.set(0.85, 1.0, 1.45);
    body.position.set(0, 1.05, 0);

    var head = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.38, 0.65), dinoMat);
    head.position.set(0, 1.62, 0.58);

    var jaw = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.14, 0.56), dinoMat);
    jaw.position.set(0, 1.38, 0.54);

    var tail = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.35, 12), dinoMat);
    tail.rotation.x = -Math.PI / 2.2;
    tail.position.set(0, 1.0, -0.95);

    var legL = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.75, 12), dinoMat);
    legL.position.set(-0.26, 0.38, 0);
    var legR = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.75, 12), dinoMat);
    legR.position.set(0.26, 0.38, 0);

    dino.add(body, head, jaw, tail, legL, legR);
    dino.userData = { jaw: jaw, legL: legL, legR: legR };
    return dino;
  }

  function buildTimeline(rawLines, secPerScene, targetSec) {
    var list = rawLines.map(function(txt, idx) {
      return { text: txt, shot: idx % 3 };
    });
    if (!targetSec || targetSec <= 0) return list.slice(0, 25);
    var needed = Math.ceil(targetSec / secPerScene);
    var out = [];
    for (var i = 0; i < needed; i++) {
      out.push({ text: rawLines[i % rawLines.length], shot: i % 3 });
    }
    return out;
  }

  function speakClearVoice(text, lang, gender) {
    try {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
        var u = new SpeechSynthesisUtterance(text);
        u.lang = lang || 'mr-IN';
        u.pitch = gender === 'female' ? 1.18 : 0.90;
        u.rate = 0.92;
        u.volume = 1.0;
        window.speechSynthesis.speak(u);
      }
    } catch (e) {}
    if (window.ReactNativeWebView) {
      window.ReactNativeWebView.postMessage(JSON.stringify({
        type: 'SPEAK',
        text: text,
        lang: lang,
        pitch: gender === 'female' ? 1.18 : 0.90
      }));
    }
  }

  function createTribalMusicEngine() {
    var AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    var ctx = new AudioCtx();
    var dest = ctx.createMediaStreamDestination();

    return {
      ctx: ctx,
      dest: dest,
      playSceneMusicAndVoice: async function(text, lang, gender, sarvamKey, durationSec, mood) {
        try {
          if (ctx.state === 'suspended') await ctx.resume();
          var now = ctx.currentTime;
          var cfg = {
            horror: { notes: [82.4, 87.3, 73.4, 65.4, 82.4, 61.7], wave: 'sawtooth', vol: 0.06 },
            action: { notes: [110.0, 146.8, 110.0, 164.8, 130.8, 196.0], wave: 'triangle', vol: 0.09 },
            happy:  { notes: [196.0, 246.9, 293.7, 246.9, 293.7, 392.0], wave: 'triangle', vol: 0.075 }
          }[mood || 'happy'];

          var step = durationSec / cfg.notes.length;
          cfg.notes.forEach(function(fq, idx) {
            var osc = ctx.createOscillator();
            var drum = ctx.createOscillator();
            var g = ctx.createGain();
            osc.type = cfg.wave;
            drum.type = 'sine';
            osc.frequency.setValueAtTime(fq, now + idx * step);
            drum.frequency.setValueAtTime(65, now + idx * step);
            drum.frequency.exponentialRampToValueAtTime(32, now + idx * step + 0.25);
            g.gain.setValueAtTime(0.001, now + idx * step);
            g.gain.linearRampToValueAtTime(cfg.vol, now + idx * step + 0.10);
            g.gain.exponentialRampToValueAtTime(0.002, now + (idx + 1) * step);
            osc.connect(g);
            drum.connect(g);
            g.connect(ctx.destination);
            g.connect(dest);
            osc.start(now + idx * step);
            drum.start(now + idx * step);
            osc.stop(now + (idx + 1) * step);
            drum.stop(now + (idx + 1) * step);
          });

          if (sarvamKey && sarvamKey.length > 8) {
            var res = await fetch("https://api.sarvam.ai/text-to-speech", {
              method: "POST",
              headers: { "Content-Type": "application/json", "api-subscription-key": sarvamKey },
              body: JSON.stringify({
                inputs: [text.slice(0, 480)],
                target_language_code: lang,
                speaker: gender === 'female' ? 'anushka' : 'abhilash',
                model: "bulbul:v2",
                pace: 1.0
              })
            });
            var json = await res.json();
            if (json && json.audios && json.audios[0]) {
              var bin = atob(json.audios[0]);
              var buf = new Uint8Array(bin.length);
              for (var i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
              var audioBuf = await ctx.decodeAudioData(buf.buffer);
              var src = ctx.createBufferSource();
              src.buffer = audioBuf;
              src.connect(ctx.destination);
              src.connect(dest);
              src.start(0);
              return true;
            }
          }
        } catch (e) {}
        return false;
      }
    };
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

  stopBtn.onclick = function() {
    cancelRender = true;
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) {}
    if (window.ReactNativeWebView) {
      window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'STOP_SPEAK' }));
    }
    genBtn.disabled = false;
    stopBtn.style.display = 'none';
    setStatus('⏹️ थांबवले!');
  };

  genBtn.onclick = async function() {
    var story = document.getElementById('storyInput').value.trim();
    if (!story) { setStatus('⚠️ कृपया आधी स्टोरी पेस्ट करा!'); return; }
    if (typeof THREE === 'undefined') { setStatus('⚠️ 3D Engine लोड होत आहे, ५ सेकंदांनी पुन्हा दाबा!'); return; }

    cancelRender = false;
    genBtn.disabled = true;
    stopBtn.style.display = 'block';

    var recorder = null;
    try {
      var ratio = document.getElementById('ratioSelect').value;
      var voiceCfg = document.getElementById('voiceSelect').value.split('|');
      var voiceLang = voiceCfg[0];
      var voiceGender = voiceCfg[1];
      var secPerScene = parseInt(document.getElementById('secSelect').value, 10) || 8;
      var rawTarget = parseInt(document.getElementById('targetMinSelect').value, 10);
      var targetSec = isNaN(rawTarget) ? 64 : rawTarget;
      var sarvamKey = document.getElementById('sarvamKey').value.trim();

      var outCanvas = document.getElementById('outCanvas');
      var outCtx = outCanvas.getContext('2d');
      var glCanvas = document.getElementById('glCanvas');
      if (ratio === '9:16') {
        outCanvas.width = 480; outCanvas.height = 854;
        glCanvas.width = 480; glCanvas.height = 854;
      } else {
        outCanvas.width = 854; outCanvas.height = 480;
        glCanvas.width = 854; glCanvas.height = 480;
      }

      var renderer = null;
      var useWebGL = false;
      try {
        renderer = new THREE.WebGLRenderer({ canvas: glCanvas, antialias: true, preserveDrawingBuffer: true, powerPreference: 'default' });
        renderer.setSize(glCanvas.width, glCanvas.height);
        useWebGL = true;
      } catch (glErr) {
        useWebGL = false;
      }

      var raw = story.split(/[.!?।\n]+/).map(function(s){ return s.trim(); }).filter(function(s){ return s.length > 2; });
      var baseLines = raw.length ? raw : [story];
      var timeline = buildTimeline(baseLines, secPerScene, targetSec);
      var totalSeconds = timeline.length * secPerScene;

      var scenesBox = document.getElementById('scenesBox');
      scenesBox.innerHTML = '';
      for (var k = 0; k < timeline.length; k++) {
        var d = document.createElement('div');
        d.className = 'scene-item';
        d.innerText = '🎬 3D सीन ' + (k + 1) + ' (' + secPerScene + 's): ' + timeline[k].text;
        scenesBox.appendChild(d);
      }

      var audioEngine = createTribalMusicEngine();
      var chunks = [];
      try {
        var vStream = outCanvas.captureStream(24);
        if (audioEngine && audioEngine.dest) {
          audioEngine.dest.stream.getAudioTracks().forEach(function(tr) { vStream.addTrack(tr); });
        }
        recorder = new MediaRecorder(vStream);
        recorder.ondataavailable = function(e) { if (e.data && e.data.size > 0) chunks.push(e.data); };
        recorder.onstop = function() {
          if (!cancelRender && chunks.length > 0) {
            finalBlob = new Blob(chunks, { type: 'video/webm' });
            setStatus('✅ ' + totalSeconds + ' सेकंदांचा 3D Pixar-Style व्हिडिओ रेडी!');
          }
        };
        recorder.start(500);
      } catch (e) { recorder = null; }

      var fps = 24;
      for (var s = 0; s < timeline.length; s++) {
        if (cancelRender) break;
        var item = timeline[s];
        var lineText = item.text;
        var sc = analyzeStoneAgeLine(lineText);

        // Build Rich 3D Prehistoric Jungle Scene
        var scene3D = useWebGL ? new THREE.Scene() : null;
        if (useWebGL) {
        var skyCol = sc.isNight ? 0x0b132b : 0x2d4c3e;
        scene3D.background = new THREE.Color(skyCol);
        scene3D.fog = new THREE.FogExp2(skyCol, 0.055);

        var camera = new THREE.PerspectiveCamera(42, glCanvas.width / glCanvas.height, 0.1, 60);

        // Warm Cinematic Pixar 3-Point Lighting
        var hemi = new THREE.HemisphereLight(0xfffbeb, 0x3f2e21, 0.95);
        var keyLight = new THREE.DirectionalLight(0xffedd5, 1.25);
        keyLight.position.set(3, 6, 5);
        var rimLight = new THREE.DirectionalLight(0x93c5fd, 0.45);
        rimLight.position.set(-4, 4, -4);
        var fireLight = new THREE.PointLight(0xf97316, 1.4, 5);
        fireLight.position.set(-1.3, 0.8, 0.9);
        scene3D.add(hemi, keyLight, rimLight, fireLight);

        // Jungle Ground
        var ground = new THREE.Mesh(
          new THREE.PlaneGeometry(30, 30),
          new THREE.MeshStandardMaterial({ color: sc.isNight ? 0x1c251c : 0x4d5d3b, roughness: 0.95 })
        );
        ground.rotation.x = -Math.PI / 2;
        scene3D.add(ground);

        // Lush 3D Prehistoric Trees & Bushes in Background
        for (var t = 0; t < 10; t++) {
          var treeGrp = new THREE.Group();
          var trk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.26, 2.6, 10), new THREE.MeshStandardMaterial({ color: 0x451a03 }));
          trk.position.y = 1.3;
          var foliage = new THREE.Mesh(
            new THREE.SphereGeometry(1.15, 14, 14),
            new THREE.MeshStandardMaterial({ color: t % 3 === 0 ? 0x7c2d12 : 0x2f5233, roughness: 0.85 })
          );
          foliage.position.y = 2.8;
          treeGrp.add(trk, foliage);
          treeGrp.position.set(-5.5 + t * 1.25, 0, -4.5 - (t % 3) * 1.5);
          scene3D.add(treeGrp);
        }

        // The 3 Iconic 3D Cavemen around the Stone Table!
        var tallCaveman = build3DCaveman(THREE, 'tall');
        tallCaveman.position.set(-0.78, 0, 0.1);
        tallCaveman.rotation.y = 0.45;

        var curlyCaveman = build3DCaveman(THREE, 'curly');
        curlyCaveman.position.set(0.05, 0, -0.35);

        var bunCaveman = build3DCaveman(THREE, 'bun');
        bunCaveman.position.set(0.78, 0, 0.12);
        bunCaveman.rotation.y = -0.45;

        scene3D.add(tallCaveman, curlyCaveman, bunCaveman);

        var foodTable = null;
        if (sc.hasFood && !sc.hasDino) {
          foodTable = buildStoneFoodTable(THREE);
          foodTable.position.set(0.05, 0, 0.55);
          scene3D.add(foodTable);
        }

        var dinoObj = null;
        if (sc.hasDino) {
          dinoObj = build3DDino(THREE);
          dinoObj.position.set(1.35, 0, -0.6);
          dinoObj.rotation.y = -0.6;
          scene3D.add(dinoObj);
        }

        }
        setStatus('🎬 3D सीन ' + (s + 1) + '/' + timeline.length + ' (' + ((s + 1) * secPerScene) + 's/' + totalSeconds + 's)...');
        speakClearVoice(lineText, voiceLang, voiceGender);
        if (audioEngine) {
          await audioEngine.playSceneMusicAndVoice(lineText, voiceLang, voiceGender, sarvamKey, secPerScene, sc.mood);
        }

        var totalFrames = secPerScene * fps;
        for (var f = 0; f < totalFrames; f++) {
          if (cancelRender) break;
          var p = f / totalFrames;

          // Smooth Pixar Cinema Camera Motion
          if (item.shot === 0) {
            camera.position.set(Math.sin(p * Math.PI) * 0.45, 1.38, 3.65 - p * 0.45);
            camera.lookAt(0, 1.05, 0.1);
          } else if (item.shot === 1) {
            camera.position.set(-0.85 + p * 1.7, 1.45, 3.45);
            camera.lookAt(0, 1.05, 0.1);
          } else {
            camera.position.set(0.65 - p * 1.3, 1.32, 3.25);
            camera.lookAt(0, 1.12, 0.1);
          }

          // Expressive Character Talking, Nodding & Steam Animation
          tallCaveman.userData.mouth.scale.y = 0.55 + Math.abs(Math.sin(f * 0.42)) * 1.4;
          tallCaveman.userData.head.rotation.z = Math.sin(f * 0.12) * 0.08;
          curlyCaveman.position.y = Math.abs(Math.sin(f * 0.22)) * 0.04;
          bunCaveman.userData.head.rotation.y = -0.2 + Math.sin(f * 0.1) * 0.15;

          if (foodTable) {
            foodTable.userData.steams.forEach(function(st, idx) {
              st.position.y = 0.82 + ((f * 0.025 + idx * 0.15) % 0.85);
            });
          }

          if (dinoObj) {
            dinoObj.position.x = 1.35 - p * 0.55;
            dinoObj.userData.jaw.rotation.x = Math.abs(Math.sin(f * 0.35)) * 0.35;
          }

          if (useWebGL && renderer && scene3D) {
            renderer.render(scene3D, camera);
            outCtx.drawImage(glCanvas, 0, 0, outCanvas.width, outCanvas.height);
          } else {
            // 3D-Shaded Pixar Fallback Renderer
            var w = outCanvas.width, h = outCanvas.height;
            var bg = outCtx.createLinearGradient(0, 0, 0, h);
            bg.addColorStop(0, sc.isNight ? '#0b132b' : '#1e3a2f');
            bg.addColorStop(1, '#292524');
            outCtx.fillStyle = bg;
            outCtx.fillRect(0, 0, w, h);
            outCtx.fillStyle = '#4d5d3b';
            outCtx.fillRect(0, h * 0.62, w, h * 0.38);

            // 3 Cavemen + Stone Table with Steaming Potatoes
            [
              { x: w * 0.26, y: h * 0.56, col: '#c2935b', sc: 1.08 },
              { x: w * 0.50, y: h * 0.58, col: '#5c3a21', sc: 0.88 },
              { x: w * 0.74, y: h * 0.56, col: '#9a4e1c', sc: 1.0 }
            ].forEach(function(c, idx) {
              var bob = Math.sin(f * 0.2 + idx) * 4;
              outCtx.fillStyle = c.col;
              outCtx.beginPath();
              outCtx.ellipse(c.x, c.y + bob, 26 * c.sc, 42 * c.sc, 0, 0, Math.PI * 2);
              outCtx.fill();
              outCtx.fillStyle = '#e0a278';
              outCtx.beginPath();
              outCtx.arc(c.x, c.y - 54 * c.sc + bob, 22 * c.sc, 0, Math.PI * 2);
              outCtx.fill();
              outCtx.fillStyle = '#1c1917';
              outCtx.beginPath();
              outCtx.arc(c.x, c.y - 62 * c.sc + bob, 23 * c.sc, Math.PI, 0);
              outCtx.fill();
            });

            // Stone Table + Potatoes + Steam
            outCtx.fillStyle = '#78716c';
            outCtx.fillRect(w * 0.34, h * 0.66, w * 0.32, 28);
            outCtx.fillStyle = '#d97706';
            for (var pt = 0; pt < 5; pt++) {
              outCtx.beginPath();
              outCtx.arc(w * 0.40 + pt * 22, h * 0.65, 11, 0, Math.PI * 2);
              outCtx.fill();
            }
          }

          // Cinematic Subtitles
          var grad = outCtx.createLinearGradient(0, outCanvas.height * 0.68, 0, outCanvas.height);
          grad.addColorStop(0, 'rgba(0,0,0,0)');
          grad.addColorStop(1, 'rgba(0,0,0,0.92)');
          outCtx.fillStyle = grad;
          outCtx.fillRect(0, outCanvas.height * 0.68, outCanvas.width, outCanvas.height * 0.32);

          var fs = ratio === '9:16' ? 24 : 22;
          outCtx.font = 'bold ' + fs + 'px sans-serif';
          outCtx.textAlign = 'center';
          outCtx.lineWidth = 5;
          outCtx.strokeStyle = '#000000';
          outCtx.fillStyle = '#fde047';
          wrapLines(outCtx, lineText, outCanvas.width / 2, outCanvas.height * 0.83, outCanvas.width * 0.86, fs + 9);

          await new Promise(function(res) { setTimeout(res, 40); });
        }
      }

      if (recorder && recorder.state !== 'inactive') {
        recorder.stop();
      }
    } catch (mainErr) {
      setStatus('❌ Error: ' + (mainErr && mainErr.message ? mainErr.message : mainErr));
    } finally {
      genBtn.disabled = false;
      stopBtn.style.display = 'none';
    }
  };

  saveBtn.onclick = function() {
    if (!finalBlob) {
      setStatus('⚠️ आधी वरील बटण दाबून व्हिडिओ पूर्ण तयार होऊ द्या!');
      return;
    }
    setStatus('⏳ व्हिडिओ गॅलरीमध्ये सेव्ह होत आहे...');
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

  useEffect(() => {
    (async () => {
      try {
        await MediaLibrary.requestPermissionsAsync();
      } catch (e) {}
    })();
  }, []);

  const handleMessage = async (event) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data.type === 'STOP_SPEAK') {
        Speech.stop();
      } else if (data.type === 'SPEAK' && data.text) {
        Speech.stop();
        const voices = await Speech.getAvailableVoicesAsync();
        const targetLang = data.lang || 'mr-IN';
        const matched =
          voices.find((v) => v.language && v.language.toLowerCase().startsWith(targetLang.toLowerCase())) ||
          voices.find((v) => v.language && v.language.toLowerCase().includes('hi')) ||
          voices.find((v) => v.language && v.language.toLowerCase().includes('in'));

        Speech.speak(data.text, {
          voice: matched ? matched.identifier : undefined,
          language: matched ? matched.language : 'hi-IN',
          pitch: data.pitch || 1.0,
          rate: 0.92,
        });
      } else if (data.type === 'SAVE_VIDEO' && data.base64) {
        const fileUri = FileSystem.documentDirectory + 'YASH_3D_StoneAge_' + Date.now() + '.webm';
        await FileSystem.writeAsStringAsync(fileUri, data.base64, {
          encoding: FileSystem.EncodingType.Base64,
        });

        try {
          const perm = await MediaLibrary.requestPermissionsAsync();
          if (perm.status === 'granted') {
            await MediaLibrary.saveToLibraryAsync(fileUri);
            Alert.alert('✅ सेव्ह झाले!', 'तुमचा 3D अश्मयुग व्हिडिओ फोनच्या Gallery / Movies फोल्डरमध्ये सेव्ह झाला आहे!');
          }
        } catch (err) {}

        if (await Sharing.isAvailableAsync()) {
          await Sharing.shareAsync(fileUri);
        }
      }
    } catch (e) {}
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0c0a09" />
      <WebView
        ref={webRef}
        source={{ html: HTML_PAGE }}
        injectedJavaScript={ENGINE_JS}
        originWhitelist={['*']}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        mediaPlaybackRequiresUserAction={false}
        allowsInlineMediaPlayback={true}
        onMessage={handleMessage}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0c0a09',
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
});
