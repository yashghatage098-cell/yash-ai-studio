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
<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/GLTFLoader.js"></script>
<style>
  * { box-sizing: border-box; font-family: sans-serif; }
  body { margin: 0; padding: 14px; background: #020617; color: #f8fafc; }
  .header { text-align: center; padding: 8px 0 12px; border-bottom: 1px solid #1e293b; margin-bottom: 12px; }
  .header h1 { margin: 0; font-size: 19px; color: #38bdf8; }
  .header p { margin: 4px 0 0; font-size: 11px; color: #94a3b8; }
  .card { background: #0f172a; border: 1px solid #1e293b; border-radius: 14px; padding: 14px; margin-bottom: 12px; }
  label { display: block; font-size: 12px; color: #cbd5e1; margin-bottom: 6px; font-weight: 600; }
  textarea { width: 100%; height: 105px; background: #1e293b; color: #fff; border: 1px solid #334155; border-radius: 10px; padding: 10px; font-size: 14px; }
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
    <h1>🎬 YASH AI 3D Pro Studio</h1>
    <p>GLTF Rigged Characters • Bike/Car • Baba/Ghost • Wolf/Birds • Marathi Voice</p>
  </div>
  <div class="card">
    <label>१. तुमची स्टोरी पेस्ट करा (मराठी / हिंदी / English):</label>
    <textarea id="storyInput" placeholder="उदा. रात्री राहुल बाईकवरून जंगलाच्या रस्त्याने जात होता. समोर एक कुत्रा आणि आकाशात पक्षी उडत होते. पुढे जुन्या खोलीजवळ एक साधू बाबा आणि लाल डोळ्यांचं भूत उभं होतं..."></textarea>
    <div class="row">
      <div class="col">
        <label>२. व्हिडिओ साईज:</label>
        <select id="ratioSelect">
          <option value="9:16">📱 Shorts (9:16)</option>
          <option value="16:9">🖥️ YouTube (16:9)</option>
        </select>
      </div>
      <div class="col">
        <label>३. आवाज (Marathi / Hindi):</label>
        <select id="voiceSelect">
          <option value="mr-IN|male">🎙️ शुद्ध मराठी (Male)</option>
          <option value="mr-IN|female">🎙️ शुद्ध मराठी (Female)</option>
          <option value="hi-IN|male">🎙️ हिंदी (Male)</option>
          <option value="hi-IN|female">🎙️ हिंदी (Female)</option>
        </select>
      </div>
    </div>
    <div class="row">
      <div class="col">
        <label>४. 3D कॅमेरा मूव्हमेंट:</label>
        <select id="camSelect">
          <option value="dynamic">🎥 सिनेमॅटिक फिरता कॅमेरा</option>
          <option value="front">📸 क्लोज-अप शॉट</option>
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
    <button class="btn btn-primary" id="genBtn">🎬 3D Pro स्टोरी व्हिडिओ तयार करा</button>
    <div class="status" id="statusText">✅ GLTF 3D इंजिन आणि सर्व कॅरेक्टर्स रेडी आहेत!</div>
  </div>
  <div class="card">
    <label>📺 लाईव्ह 3D व्हिडिओ आउटपुट:</label>
    <div class="canvas-wrap">
      <canvas id="outCanvas" width="360" height="640"></canvas>
    </div>
    <button class="btn btn-success" id="saveBtn">⬇️ पूर्ण 3D व्हिडिओ फोनमध्ये सेव्ह करा</button>
    <div id="scenesBox"></div>
  </div>
</body>
</html>`;

const ENGINE_JS = `
(function() {
  if (window.__pro3DLoaded) return;
  window.__pro3DLoaded = true;

  var finalBlob = null;
  var genBtn = document.getElementById('genBtn');
  var saveBtn = document.getElementById('saveBtn');
  var statusText = document.getElementById('statusText');

  function setStatus(m) { statusText.innerText = m; }

  // 100% Copyright-Free (CC0 / Public Domain) Khronos Rigged GLB Models
  var GLB_URLS = {
    human: "https://raw.githubusercontent.com/mrdoob/three.js/r128/examples/models/gltf/Soldier.glb",
    animal: "https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/Fox/glTF-Binary/Fox.glb"
  };

  function loadGLTFModel(THREE, url, timeoutMs) {
    return new Promise(function(resolve) {
      if (!THREE.GLTFLoader) { resolve(null); return; }
      var done = false;
      var loader = new THREE.GLTFLoader();
      loader.load(
        url,
        function(gltf) { if (!done) { done = true; resolve(gltf); } },
        undefined,
        function() { if (!done) { done = true; resolve(null); } }
      );
      setTimeout(function() { if (!done) { done = true; resolve(null); } }, timeoutMs || 7000);
    });
  }

  function analyzeScene(text) {
    var t = text.toLowerCase();
    var world = 'forest';
    if (/bike|motorcycle|बाईक|दुचाकी|मोटरसायकल/.test(t)) world = 'road_bike';
    else if (/car|jeep|police|कार|गाडी|पोलीस|जीप/.test(t)) world = 'road_car';
    else if (/room|closet|door|house|bed|home|खोली|घर|दार|दरवाजा|कमरा/.test(t)) world = 'room';
    else if (/grave|fire|smashan|स्मशान|श्मशान|आग|शेकोटी/.test(t)) world = 'graveyard';

    return {
      world: world,
      hasGhost: /ghost|eye|dark|scary|demon|shadow|भूत|सावली|डोळे|डर|भयानक/.test(t),
      hasFemale: /girl|woman|she|her|mother|sister|मुलगी|स्त्री|ती|आई|बहीण|लड़की|औरत/.test(t),
      hasBaba: /baba|sadhu|saint|tantrik|mantra|साधू|बाबा|तांत्रिक|संत|मंत्र/.test(t),
      hasAnimal: /dog|wolf|tiger|fox|animal|कुत्रा|लांडगा|वाघ|प्राणी|कुत्ता|भेड़िया/.test(t),
      hasBirds: /bird|crow|eagle|sky|पक्षी|कावळा|गरुड|आकाश|चिड़िया/.test(t),
      hasPolice: /police|siren|पोलीस|पुलिस/.test(t)
    };
  }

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
          var osc = ctx.createOscillator();
          var gain = ctx.createGain();
          if (type === 'road_bike' || type === 'road_car') {
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(55, now);
            osc.frequency.linearRampToValueAtTime(110, now + 3);
            osc.frequency.linearRampToValueAtTime(68, now + 8);
          } else {
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(58, now);
            osc.frequency.linearRampToValueAtTime(36, now + 8);
          }
          gain.gain.setValueAtTime(0.14, now);
          gain.gain.exponentialRampToValueAtTime(0.01, now + 8.5);
          osc.connect(gain);
          gain.connect(ctx.destination);
          gain.connect(dest);
          osc.start(now);
          osc.stop(now + 8.5);
        } catch (e) {}
      }
    };
  }

  // Sculpted 3D Character (Fallback / Female / Sadhu Baba)
  function buildSculptedHuman(THREE, shirtColor, pantsColor, opts) {
    opts = opts || {};
    var group = new THREE.Group();
    var skinMat = new THREE.MeshStandardMaterial({ color: 0xf1c27d, roughness: 0.42 });
    var shirtMat = new THREE.MeshStandardMaterial({ color: opts.isBaba ? 0xea580c : shirtColor, roughness: 0.5 });
    var pantsMat = new THREE.MeshStandardMaterial({ color: opts.isBaba ? 0xc2410c : pantsColor, roughness: 0.65 });
    var hairMat = new THREE.MeshStandardMaterial({ color: opts.isBaba ? 0xe2e8f0 : 0x111827, roughness: 0.6 });
    var shoeMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 });

    var bodyRoot = new THREE.Group();
    group.add(bodyRoot);

    var torso = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.26, 0.92, 24), shirtMat);
    torso.position.y = 1.48;
    bodyRoot.add(torso);

    var headGrp = new THREE.Group();
    headGrp.position.y = 2.35;
    bodyRoot.add(headGrp);

    var head = new THREE.Mesh(new THREE.SphereGeometry(0.33, 28, 28), skinMat);
    head.scale.set(0.94, 1.06, 0.96);
    headGrp.add(head);

    var hairTop = new THREE.Mesh(new THREE.SphereGeometry(0.35, 24, 24, 0, Math.PI * 2, 0, Math.PI * 0.56), hairMat);
    hairTop.position.set(0, 0.04, -0.02);
    headGrp.add(hairTop);

    if (opts.isFemale) {
      var backHair = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.37, 0.78, 24), hairMat);
      backHair.position.set(0, -0.25, -0.06);
      headGrp.add(backHair);
    }
    if (opts.isBaba) {
      // White Beard & Tilak
      var beard = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.48, 16), hairMat);
      beard.rotation.x = Math.PI;
      beard.position.set(0, -0.32, 0.22);
      var tilak = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.11, 0.03), new THREE.MeshBasicMaterial({ color: 0xdc2626 }));
      tilak.position.set(0, 0.14, 0.33);
      headGrp.add(beard, tilak);
    }

    var scleraMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    var pupilMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
    [-0.11, 0.11].forEach(function(ex) {
      var ew = new THREE.Mesh(new THREE.SphereGeometry(0.065, 14, 14), scleraMat);
      ew.scale.set(1, 1.15, 0.6);
      ew.position.set(ex, 0.04, 0.28);
      var ep = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 10), pupilMat);
      ep.position.set(ex, 0.04, 0.315);
      headGrp.add(ew, ep);
    });

    var mouth = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 10), new THREE.MeshBasicMaterial({ color: 0x991b1b }));
    mouth.scale.set(1.3, 0.45, 0.5);
    mouth.position.set(0, -0.13, 0.3);
    headGrp.add(mouth);

    function makeArm(side) {
      var p = new THREE.Group();
      p.position.set(side * 0.4, 1.84, 0);
      var m = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.075, 0.68, 14), skinMat);
      m.position.y = -0.34;
      p.add(m);
      if (opts.isBaba && side === 1) {
        // Trishul Staff
        var staff = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.3, 10), new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.7 }));
        staff.position.set(0, -0.2, 0.2);
        p.add(staff);
      }
      return p;
    }
    var armL = makeArm(-1), armR = makeArm(1);
    bodyRoot.add(armL, armR);

    function makeLeg(side) {
      var p = new THREE.Group();
      p.position.set(side * 0.16, 0.98, 0);
      var m = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.1, 0.86, 14), pantsMat);
      m.position.y = -0.43;
      var sh = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.34), shoeMat);
      sh.position.set(0, -0.9, 0.05);
      p.add(m, sh);
      return p;
    }
    var legL = makeLeg(-1), legR = makeLeg(1);
    group.add(legL, legR);

    group.userData = { armL: armL, armR: armR, legL: legL, legR: legR, mouth: mouth, head: headGrp, bodyRoot: bodyRoot };
    return group;
  }

  function build3DBike(THREE) {
    var bike = new THREE.Group();
    var bodyMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, metalness: 0.65, roughness: 0.25 });
    var wheelMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.8 });

    var chassis = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.45, 1.65), bodyMat);
    chassis.position.y = 0.65;
    bike.add(chassis);

    var wFront = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.1, 10, 24), wheelMat);
    wFront.rotation.y = Math.PI / 2;
    wFront.position.set(0, 0.42, 0.78);
    var wBack = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.1, 10, 24), wheelMat);
    wBack.rotation.y = Math.PI / 2;
    wBack.position.set(0, 0.42, -0.78);
    bike.add(wFront, wBack);

    var lamp = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 12), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
    lamp.position.set(0, 0.85, 0.88);
    bike.add(lamp);

    var spot = new THREE.SpotLight(0xfef08a, 3.8, 20, Math.PI / 5, 0.4);
    spot.position.set(0, 0.9, 0.9);
    spot.target.position.set(0, 0.2, 8);
    bike.add(spot, spot.target);

    var rider = buildSculptedHuman(THREE, 0x1d4ed8, 0x0f172a, {});
    rider.scale.set(0.75, 0.75, 0.75);
    rider.position.set(0, 0.35, -0.1);
    bike.add(rider);

    bike.userData = { wFront: wFront, wBack: wBack };
    return bike;
  }

  function build3DCar(THREE, isPolice) {
    var car = new THREE.Group();
    var bodyMat = new THREE.MeshStandardMaterial({ color: isPolice ? 0xf8fafc : 0x0284c7, metalness: 0.6, roughness: 0.25 });
    var glassMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.1 });

    var lower = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.58, 3.3), bodyMat);
    lower.position.y = 0.62;
    var cabin = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.52, 1.8), glassMat);
    cabin.position.set(0, 1.15, -0.15);
    car.add(lower, cabin);

    var wMat = new THREE.MeshStandardMaterial({ color: 0x090d16 });
    var wheels = [];
    [[-0.85, 0.38, 1.05], [0.85, 0.38, 1.05], [-0.85, 0.38, -1.05], [0.85, 0.38, -1.05]].forEach(function(pos) {
      var w = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.24, 18), wMat);
      w.rotation.z = Math.PI / 2;
      w.position.set(pos[0], pos[1], pos[2]);
      car.add(w);
      wheels.push(w);
    });

    // Headlights
    [-0.55, 0.55].forEach(function(hx) {
      var hl = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
      hl.position.set(hx, 0.68, 1.66);
      car.add(hl);
    });

    var sirenR = null, sirenB = null;
    if (isPolice) {
      sirenR = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.2), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
      sirenR.position.set(-0.22, 1.48, -0.15);
      sirenB = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.2), new THREE.MeshBasicMaterial({ color: 0x3b82f6 }));
      sirenB.position.set(0.22, 1.48, -0.15);
      car.add(sirenR, sirenB);
    }

    car.userData = { wheels: wheels, sirenR: sirenR, sirenB: sirenB };
    return car;
  }

  function build3DGhost(THREE) {
    var g = new THREE.Group();
    var body = new THREE.Mesh(
      new THREE.ConeGeometry(0.58, 1.9, 24),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.42 })
    );
    body.position.y = 1.4;
    g.add(body);

    var eyeMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    var e1 = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 10), eyeMat);
    e1.position.set(-0.15, 1.8, 0.32);
    var e2 = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 10), eyeMat);
    e2.position.set(0.15, 1.8, 0.32);
    g.add(e1, e2);
    return g;
  }

  function build3DBirds(THREE) {
    var flock = new THREE.Group();
    var birdMat = new THREE.MeshBasicMaterial({ color: 0x090d16, side: THREE.DoubleSide });
    var birds = [];
    for (var i = 0; i < 6; i++) {
      var b = new THREE.Group();
      var wL = new THREE.Mesh(new THREE.PlaneGeometry(0.35, 0.12), birdMat);
      wL.position.x = -0.18;
      var wR = new THREE.Mesh(new THREE.PlaneGeometry(0.35, 0.12), birdMat);
      wR.position.x = 0.18;
      b.add(wL, wR);
      b.position.set((i - 2.5) * 0.9, 3.6 + (i % 2) * 0.4, -2 - i * 0.8);
      b.userData = { wL: wL, wR: wR, phase: i };
      flock.add(b);
      birds.push(b);
    }
    flock.userData = { birds: birds };
    return flock;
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
    if (typeof THREE === 'undefined') { setStatus('⚠️ 3D लायब्ररी लोड होत आहे, इंटरनेट तपासा!'); return; }

    var ratio = document.getElementById('ratioSelect').value;
    var voiceCfg = document.getElementById('voiceSelect').value.split('|');
    var voiceLang = voiceCfg[0];
    var voiceGender = voiceCfg[1];
    var camMode = document.getElementById('camSelect').value;
    var secPerScene = parseInt(document.getElementById('secSelect').value, 10) || 10;

    genBtn.disabled = true;
    saveBtn.style.display = 'none';

    setStatus('⏳ खऱ्या 3D Rigged कॅरेक्टर्स आणि प्राण्यांचे मॉडेल्स लोड होत आहेत...');
    var humanGLTF = await loadGLTFModel(THREE, GLB_URLS.human, 8000);
    var animalGLTF = await loadGLTFModel(THREE, GLB_URLS.animal, 8000);

    var outCanvas = document.getElementById('outCanvas');
    var outCtx = outCanvas.getContext('2d');
    if (ratio === '9:16') { outCanvas.width = 480; outCanvas.height = 854; }
    else { outCanvas.width = 854; outCanvas.height = 480; }

    var glCanvas = document.createElement('canvas');
    glCanvas.width = outCanvas.width;
    glCanvas.height = outCanvas.height;
    var renderer = new THREE.WebGLRenderer({ canvas: glCanvas, antialias: true });
    renderer.setSize(outCanvas.width, outCanvas.height);

    var raw = story.split(/[.!?।\\n]+/).map(function(s){ return s.trim(); }).filter(function(s){ return s.length > 2; });
    var scenes = raw.length ? raw.slice(0, 10) : [story];
    var scenesBox = document.getElementById('scenesBox');
    scenesBox.innerHTML = '';

    for (var k = 0; k < scenes.length; k++) {
      var info = analyzeScene(scenes[k]);
      var d = document.createElement('div');
      d.className = 'scene-item';
      d.innerText = '3D सीन ' + (k + 1) + ' [' + info.world.toUpperCase() + ']: ' + scenes[k];
      scenesBox.appendChild(d);
    }

    var sfx = createSFXEngine();
    var chunks = [];
    var recorder = null;
    try {
      var vStream = outCanvas.captureStream(24);
      if (sfx && sfx.dest) {
        sfx.dest.stream.getAudioTracks().forEach(function(tr) { vStream.addTrack(tr); });
      }
      recorder = new MediaRecorder(vStream);
      recorder.ondataavailable = function(e) { if (e.data && e.data.size > 0) chunks.push(e.data); };
      recorder.onstop = function() {
        finalBlob = new Blob(chunks, { type: 'video/webm' });
        saveBtn.style.display = 'block';
        genBtn.disabled = false;
        setStatus('✅ 3D Pro व्हिडिओ तयार आहे! खालील बटण दाबून सेव्ह करा.');
      };
      recorder.start(500);
    } catch (e) { recorder = null; }

    var fps = 24;
    for (var s = 0; s < scenes.length; s++) {
      var lineText = scenes[s];
      var sc = analyzeScene(lineText);
      setStatus('🎬 3D सीन ' + (s + 1) + '/' + scenes.length + ' रेंडर होत आहे (' + secPerScene + 's)...');

      if (window.ReactNativeWebView) {
        window.ReactNativeWebView.postMessage(JSON.stringify({
          type: 'SPEAK',
          text: lineText,
          lang: voiceLang,
          pitch: voiceGender === 'female' ? 1.2 : 0.9
        }));
      }
      if (sfx) sfx.playSceneSFX(sc.world);

      var scene3D = new THREE.Scene();
      scene3D.background = new THREE.Color(sc.world === 'room' ? 0x111827 : 0x020617);
      scene3D.fog = new THREE.FogExp2(0x020617, 0.042);

      var camera = new THREE.PerspectiveCamera(50, outCanvas.width / outCanvas.height, 0.1, 100);
      camera.position.set(0, 2.5, 6.4);
      camera.lookAt(0, 1.3, 0);

      var ambLight = new THREE.AmbientLight(0xcbd5e1, 1.1);
      var dirLight = new THREE.DirectionalLight(0xfef9c3, 1.6);
      dirLight.position.set(4, 8, 5);
      scene3D.add(ambLight, dirLight);

      var groundColor = (sc.world === 'road_bike' || sc.world === 'road_car') ? 0x1e293b : (sc.world === 'room' ? 0x27272a : 0x064e3b);
      var ground = new THREE.Mesh(new THREE.PlaneGeometry(32, 64), new THREE.MeshStandardMaterial({ color: groundColor }));
      ground.rotation.x = -Math.PI / 2;
      scene3D.add(ground);

      var movingProps = [];
      if (sc.world === 'room') {
        var backWall = new THREE.Mesh(new THREE.BoxGeometry(10, 6, 0.3), new THREE.MeshStandardMaterial({ color: 0x1f2937 }));
        backWall.position.set(0, 3, -3.5);
        var door = new THREE.Mesh(new THREE.BoxGeometry(1.6, 3.2, 0.2), new THREE.MeshStandardMaterial({ color: 0x451a03 }));
        door.position.set(1.8, 1.6, -3.3);
        scene3D.add(backWall, door);
      } else {
        for (var t = 0; t < 16; t++) {
          var propMesh = sc.world === 'graveyard'
            ? new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.3, 0.25), new THREE.MeshStandardMaterial({ color: 0x64748b }))
            : new THREE.Mesh(new THREE.ConeGeometry(0.85, 3.6, 8), new THREE.MeshStandardMaterial({ color: 0x022c22 }));
          propMesh.position.set((t % 2 === 0 ? -3.3 : 3.3), sc.world === 'graveyard' ? 0.65 : 1.8, -t * 3.5);
          scene3D.add(propMesh);
          movingProps.push(propMesh);
        }
      }

      var mixers = [];
      var heroObj = null, isGLTFHero = false, girlObj = null, babaObj = null, bikeObj = null, carObj = null, ghostObj = null, animalObj = null, birdsObj = null;

      if (sc.world === 'road_bike') {
        bikeObj = build3DBike(THREE);
        scene3D.add(bikeObj);
      } else if (sc.world === 'road_car') {
        carObj = build3DCar(THREE, sc.hasPolice);
        scene3D.add(carObj);
      } else {
        if (humanGLTF && humanGLTF.scene) {
          heroObj = humanGLTF.scene.clone();
          heroObj.scale.set(1.25, 1.25, 1.25);
          heroObj.rotation.y = Math.PI;
          heroObj.position.set(-0.65, 0, 0);
          scene3D.add(heroObj);
          isGLTFHero = true;
          if (humanGLTF.animations && humanGLTF.animations.length > 0) {
            var m1 = new THREE.AnimationMixer(heroObj);
            var walkClip = humanGLTF.animations[3] || humanGLTF.animations[1] || humanGLTF.animations[0];
            m1.clipAction(walkClip).play();
            mixers.push(m1);
          }
        } else {
          heroObj = buildSculptedHuman(THREE, 0x2563eb, 0x1e3a8a, {});
          heroObj.position.set(-0.65, 0, 0);
          scene3D.add(heroObj);
        }
      }

      if (sc.hasFemale) {
        girlObj = buildSculptedHuman(THREE, 0xec4899, 0x831843, { isFemale: true });
        girlObj.position.set(0.75, 0, 0.2);
        scene3D.add(girlObj);
      }
      if (sc.hasBaba) {
        babaObj = buildSculptedHuman(THREE, 0xea580c, 0xc2410c, { isBaba: true });
        babaObj.position.set(1.3, 0, -0.4);
        scene3D.add(babaObj);
      }
      if (sc.hasGhost) {
        ghostObj = build3DGhost(THREE);
        ghostObj.position.set(1.5, 0.3, -1.5);
        scene3D.add(ghostObj);
      }
      if (sc.hasAnimal) {
        if (animalGLTF && animalGLTF.scene) {
          animalObj = animalGLTF.scene.clone();
          animalObj.scale.set(0.022, 0.022, 0.022);
          animalObj.position.set(-1.5, 0, 0.8);
          scene3D.add(animalObj);
          if (animalGLTF.animations && animalGLTF.animations.length > 0) {
            var m2 = new THREE.AnimationMixer(animalObj);
            var runClip = animalGLTF.animations[2] || animalGLTF.animations[1] || animalGLTF.animations[0];
            m2.clipAction(runClip).play();
            mixers.push(m2);
          }
        } else {
          animalObj = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.45, 0.9), new THREE.MeshStandardMaterial({ color: 0x78350f }));
          animalObj.position.set(-1.5, 0.3, 0.8);
          scene3D.add(animalObj);
        }
      }
      if (sc.hasBirds) {
        birdsObj = build3DBirds(THREE);
        scene3D.add(birdsObj);
      }

      var totalFrames = secPerScene * fps;
      for (var f = 0; f < totalFrames; f++) {
        mixers.forEach(function(mx) { mx.update(0.04); });

        if (camMode === 'dynamic') {
          camera.position.x = Math.sin(f * 0.025) * 1.4;
          camera.position.z = 6.2 - Math.sin(f * 0.015) * 0.8;
          camera.lookAt(0, 1.35, 0);
        }

        if (sc.world === 'road_bike' || sc.world === 'road_car') {
          movingProps.forEach(function(tr) {
            tr.position.z += 0.38;
            if (tr.position.z > 6) tr.position.z = -48;
          });
          if (bikeObj) {
            bikeObj.position.y = Math.sin(f * 0.4) * 0.03;
            bikeObj.userData.wFront.rotation.x += 0.35;
            bikeObj.userData.wBack.rotation.x += 0.35;
          }
          if (carObj) {
            carObj.position.y = Math.sin(f * 0.35) * 0.02;
            carObj.userData.wheels.forEach(function(w) { w.rotation.x += 0.35; });
            if (carObj.userData.sirenR) {
              carObj.userData.sirenR.visible = (f % 10 < 5);
              carObj.userData.sirenB.visible = (f % 10 >= 5);
            }
          }
        }

        if (heroObj && !isGLTFHero && heroObj.userData.legL) {
          var ph = f * 0.22;
          heroObj.userData.legL.rotation.x = Math.sin(ph) * 0.5;
          heroObj.userData.legR.rotation.x = -Math.sin(ph) * 0.5;
          heroObj.userData.mouth.scale.y = 0.45 + Math.abs(Math.sin(f * 0.65)) * 1.4;
        }

        [girlObj, babaObj].forEach(function(ch, idx) {
          if (!ch || !ch.userData.legL) return;
          var phase = f * 0.2 + idx;
          ch.userData.legL.rotation.x = Math.sin(phase) * 0.45;
          ch.userData.legR.rotation.x = -Math.sin(phase) * 0.45;
          ch.userData.mouth.scale.y = 0.45 + Math.abs(Math.sin(f * 0.65)) * 1.4;
        });

        if (ghostObj) ghostObj.position.y = 0.4 + Math.sin(f * 0.1) * 0.25;
        if (animalObj) animalObj.position.z = ((f * 0.09) % 6) - 2;
        if (birdsObj) {
          birdsObj.userData.birds.forEach(function(b) {
            b.userData.wL.rotation.z = Math.sin(f * 0.45 + b.userData.phase) * 0.6;
            b.userData.wR.rotation.z = -Math.sin(f * 0.45 + b.userData.phase) * 0.6;
            b.position.x += 0.03;
            if (b.position.x > 4) b.position.x = -4;
          });
        }

        renderer.render(scene3D, camera);
        outCtx.drawImage(glCanvas, 0, 0, outCanvas.width, outCanvas.height);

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
    } else {
      genBtn.disabled = false;
      setStatus('✅ 3D Pro व्हिडिओ पूर्ण झाला!');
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
          rate: 0.9,
        });
      } else if (data.type === 'SAVE_VIDEO' && data.base64) {
        const fileUri = FileSystem.documentDirectory + 'YASH_3D_ProStory_' + Date.now() + '.webm';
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
