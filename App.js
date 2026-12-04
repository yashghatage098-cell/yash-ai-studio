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
<style>
  * { box-sizing: border-box; font-family: sans-serif; }
  body { margin: 0; padding: 14px; background: #020617; color: #f8fafc; }
  .header { text-align: center; padding: 8px 0 12px; border-bottom: 1px solid #1e293b; margin-bottom: 12px; }
  .header h1 { margin: 0; font-size: 20px; color: #38bdf8; }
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
    <h1>🎬 YASH AI 3D Video Studio</h1>
    <p>3D Three.js World • 3D Characters & Bike • Marathi/Hindi Neural Voice</p>
  </div>
  <div class="card">
    <label>१. तुमची स्टोरी पेस्ट करा (मराठी / हिंदी / English):</label>
    <textarea id="storyInput" placeholder="उदा. रात्रीच्या अंधारात राहुल बाईकवरून जंगलाच्या रस्त्याने जात होता. अचानक जुन्या खोलीच्या दाराजवळ एक मुलगी आणि लाल डोळ्यांचं भूत दिसलं..."></textarea>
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
        <label>४. 3D कॅमेरा अँगल:</label>
        <select id="camSelect">
          <option value="dynamic">🎥 सिनेमॅटिक फिरता कॅमेरा</option>
          <option value="front">📸 फ्रंट क्लोज-अप</option>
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
    <button class="btn btn-primary" id="genBtn">🎬 3D स्टोरी व्हिडिओ तयार करा</button>
    <div class="status" id="statusText">✅ 3D इंजिन आणि मराठी/हिंदी व्हॉइस रेडी आहे!</div>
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
  if (window.__studio3DLoaded) return;
  window.__studio3DLoaded = true;

  var finalBlob = null;
  var genBtn = document.getElementById('genBtn');
  var saveBtn = document.getElementById('saveBtn');
  var statusText = document.getElementById('statusText');

  function setStatus(m) { statusText.innerText = m; }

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
          if (type === 'road_bike') {
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(58, now);
            osc.frequency.linearRampToValueAtTime(105, now + 3);
            osc.frequency.linearRampToValueAtTime(70, now + 7);
          } else {
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(60, now);
            osc.frequency.linearRampToValueAtTime(38, now + 7);
          }
          gain.gain.setValueAtTime(0.14, now);
          gain.gain.exponentialRampToValueAtTime(0.01, now + 7.5);
          osc.connect(gain);
          gain.connect(ctx.destination);
          gain.connect(dest);
          osc.start(now);
          osc.stop(now + 7.5);
        } catch (e) {}
      }
    };
  }

  // Pro Pixar-Style Sculpted 3D Articulated Character
  function build3DHuman(THREE, shirtColor, pantsColor, isFemale) {
    var group = new THREE.Group();
    var skinMat = new THREE.MeshStandardMaterial({ color: 0xf1c27d, roughness: 0.42, metalness: 0.05 });
    var shirtMat = new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.48, metalness: 0.08 });
    var pantsMat = new THREE.MeshStandardMaterial({ color: pantsColor, roughness: 0.65 });
    var hairMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.55 });
    var shoeMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 });
    var beltMat = new THREE.MeshStandardMaterial({ color: 0x090d16, roughness: 0.4 });

    var bodyRoot = new THREE.Group();
    group.add(bodyRoot);

    // Sculpted Torso (Tapered Cylinder + Rounded Shoulders)
    var torso = new THREE.Mesh(new THREE.CylinderGeometry(isFemale ? 0.28 : 0.34, isFemale ? 0.24 : 0.28, 0.92, 24), shirtMat);
    torso.position.y = 1.48;
    bodyRoot.add(torso);

    var chest = new THREE.Mesh(new THREE.SphereGeometry(isFemale ? 0.29 : 0.35, 24, 16), shirtMat);
    chest.scale.set(1.05, 0.65, 0.72);
    chest.position.y = 1.84;
    bodyRoot.add(chest);

    // Collar & Belt
    var collar = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.04, 12, 24), new THREE.MeshStandardMaterial({ color: 0xffffff }));
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 1.96;
    bodyRoot.add(collar);

    var belt = new THREE.Mesh(new THREE.CylinderGeometry(0.285, 0.285, 0.09, 24), beltMat);
    belt.position.y = 1.03;
    bodyRoot.add(belt);

    // Neck
    var neck = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.22, 16), skinMat);
    neck.position.y = 2.04;
    bodyRoot.add(neck);

    // Head Group (for nodding & expressions)
    var headGrp = new THREE.Group();
    headGrp.position.y = 2.38;
    bodyRoot.add(headGrp);

    var head = new THREE.Mesh(new THREE.SphereGeometry(0.34, 32, 32), skinMat);
    head.scale.set(0.94, 1.06, 0.96);
    headGrp.add(head);

    // Ears & Nose
    var earGeo = new THREE.SphereGeometry(0.065, 12, 12);
    var earL = new THREE.Mesh(earGeo, skinMat); earL.position.set(-0.32, -0.02, 0);
    var earR = new THREE.Mesh(earGeo, skinMat); earR.position.set(0.32, -0.02, 0);
    var nose = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.11, 12), skinMat);
    nose.rotation.x = Math.PI / 2.2;
    nose.position.set(0, -0.02, 0.34);
    headGrp.add(earL, earR, nose);

    // Sculpted Hair
    var hairTop = new THREE.Mesh(new THREE.SphereGeometry(0.36, 28, 28, 0, Math.PI * 2, 0, Math.PI * 0.56), hairMat);
    hairTop.position.set(0, 0.04, -0.02);
    headGrp.add(hairTop);
    if (isFemale) {
      var backHair = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.38, 0.78, 24, 1, false, Math.PI * 0.65, Math.PI * 1.7), hairMat);
      backHair.position.set(0, -0.25, -0.04);
      headGrp.add(backHair);
    }

    // Expressive Eyes (White Sclera + Dark Iris + Pupils + Eyebrows)
    var scleraMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    var pupilMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
    [-0.11, 0.11].forEach(function(ex) {
      var eyeWhite = new THREE.Mesh(new THREE.SphereGeometry(0.068, 16, 16), scleraMat);
      eyeWhite.scale.set(1, 1.15, 0.6);
      eyeWhite.position.set(ex, 0.04, 0.29);
      var pupil = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 12), pupilMat);
      pupil.position.set(ex, 0.04, 0.325);
      var brow = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.024, 0.03), hairMat);
      brow.position.set(ex, 0.13, 0.31);
      brow.rotation.z = ex < 0 ? 0.18 : -0.18;
      headGrp.add(eyeWhite, pupil, brow);
    });

    // Lip-Sync Mouth
    var mouth = new THREE.Mesh(new THREE.SphereGeometry(0.065, 16, 12), new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.3 }));
    mouth.scale.set(1.3, 0.45, 0.5);
    mouth.position.set(0, -0.14, 0.31);
    headGrp.add(mouth);

    // Jointed Arms with Hands (Pivot at Shoulder)
    function makeArm(side) {
      var pivot = new THREE.Group();
      pivot.position.set(side * 0.42, 1.85, 0);
      var sleeve = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 16), shirtMat);
      var armMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.08, 0.68, 16), skinMat);
      armMesh.position.y = -0.36;
      var hand = new THREE.Mesh(new THREE.SphereGeometry(0.095, 14, 14), skinMat);
      hand.position.y = -0.72;
      pivot.add(sleeve, armMesh, hand);
      return pivot;
    }
    var armL = makeArm(-1);
    var armR = makeArm(1);
    bodyRoot.add(armL, armR);

    // Jointed Legs with Sneakers (Pivot at Hip)
    function makeLeg(side) {
      var pivot = new THREE.Group();
      pivot.position.set(side * 0.16, 0.98, 0);
      var legMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.105, 0.86, 16), pantsMat);
      legMesh.position.y = -0.43;
      var shoe = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.36), shoeMat);
      shoe.position.set(0, -0.9, 0.06);
      pivot.add(legMesh, shoe);
      return pivot;
    }
    var legL = makeLeg(-1);
    var legR = makeLeg(1);
    group.add(legL, legR);

    group.userData = { armL: armL, armR: armR, legL: legL, legR: legR, mouth: mouth, head: headGrp, bodyRoot: bodyRoot };
    return group;
  }

  // Build 3D Motorcycle
  function build3DBike(THREE) {
    var bike = new THREE.Group();
    var bodyMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, metalness: 0.6, roughness: 0.3 });
    var wheelMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.8 });

    var chassis = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.45, 1.6), bodyMat);
    chassis.position.y = 0.65;
    bike.add(chassis);

    var wFront = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.1, 10, 24), wheelMat);
    wFront.rotation.y = Math.PI / 2;
    wFront.position.set(0, 0.42, 0.75);
    var wBack = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.1, 10, 24), wheelMat);
    wBack.rotation.y = Math.PI / 2;
    wBack.position.set(0, 0.42, -0.75);
    bike.add(wFront, wBack);

    // Headlight
    var lamp = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 12), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
    lamp.position.set(0, 0.85, 0.85);
    bike.add(lamp);

    var spot = new THREE.SpotLight(0xfef08a, 3.5, 18, Math.PI / 5, 0.4);
    spot.position.set(0, 0.9, 0.9);
    spot.target.position.set(0, 0.2, 8);
    bike.add(spot, spot.target);

    // 3D Rider
    var rider = build3DHuman(THREE, 0x1d4ed8, 0x0f172a, false);
    rider.scale.set(0.75, 0.75, 0.75);
    rider.position.set(0, 0.35, -0.1);
    bike.add(rider);

    bike.userData = { wFront: wFront, wBack: wBack };
    return bike;
  }

  // Build 3D Ghost with Glowing Red Eyes
  function build3DGhost(THREE) {
    var g = new THREE.Group();
    var body = new THREE.Mesh(
      new THREE.ConeGeometry(0.55, 1.8, 20),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.45 })
    );
    body.position.y = 1.4;
    g.add(body);

    var eyeMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    var e1 = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 10), eyeMat);
    e1.position.set(-0.15, 1.75, 0.32);
    var e2 = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 10), eyeMat);
    e2.position.set(0.15, 1.75, 0.32);
    g.add(e1, e2);
    return g;
  }

  // Build 3D Dog / Animal
  function build3DDog(THREE) {
    var d = new THREE.Group();
    var mat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.8 });
    var body = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.4, 0.9), mat);
    body.position.y = 0.5;
    var head = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 0.36), mat);
    head.position.set(0, 0.75, 0.45);
    d.add(body, head);
    return d;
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

    var outCanvas = document.getElementById('outCanvas');
    var outCtx = outCanvas.getContext('2d');
    if (ratio === '9:16') { outCanvas.width = 480; outCanvas.height = 854; }
    else { outCanvas.width = 854; outCanvas.height = 480; }

    // Offscreen WebGL 3D Renderer
    var glCanvas = document.createElement('canvas');
    glCanvas.width = outCanvas.width;
    glCanvas.height = outCanvas.height;
    var renderer = new THREE.WebGLRenderer({ canvas: glCanvas, antialias: true });
    renderer.setSize(outCanvas.width, outCanvas.height);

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
        setStatus('✅ 3D कॅरेक्टर व्हिडिओ तयार आहे! खालील बटण दाबून सेव्ह करा.');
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

      // Setup 3D Scene for current story line
      var scene3D = new THREE.Scene();
      scene3D.background = new THREE.Color(sc.world === 'room' ? 0x111827 : 0x020617);
      scene3D.fog = new THREE.FogExp2(0x020617, 0.045);

      var camera = new THREE.PerspectiveCamera(50, outCanvas.width / outCanvas.height, 0.1, 100);
      camera.position.set(0, 2.6, 6.2);
      camera.lookAt(0, 1.4, 0);

      var ambLight = new THREE.AmbientLight(0x94a3b8, 0.9);
      var dirLight = new THREE.DirectionalLight(0xe0f2fe, 1.4);
      dirLight.position.set(4, 8, 5);
      scene3D.add(ambLight, dirLight);

      // 3D Ground / Road / Floor
      var groundGeo = new THREE.PlaneGeometry(30, 60);
      var groundMat = new THREE.MeshStandardMaterial({
        color: sc.world === 'road_bike' ? 0x1e293b : (sc.world === 'room' ? 0x27272a : 0x064e3b)
      });
      var ground = new THREE.Mesh(groundGeo, groundMat);
      ground.rotation.x = -Math.PI / 2;
      scene3D.add(ground);

      // 3D Trees or Room Walls
      var movingProps = [];
      if (sc.world === 'room') {
        var backWall = new THREE.Mesh(new THREE.BoxGeometry(10, 6, 0.3), new THREE.MeshStandardMaterial({ color: 0x1f2937 }));
        backWall.position.set(0, 3, -3.5);
        var door = new THREE.Mesh(new THREE.BoxGeometry(1.6, 3.2, 0.2), new THREE.MeshStandardMaterial({ color: 0x451a03 }));
        door.position.set(1.8, 1.6, -3.3);
        scene3D.add(backWall, door);
      } else {
        for (var t = 0; t < 16; t++) {
          var tree = new THREE.Mesh(
            new THREE.ConeGeometry(0.8, 3.5, 8),
            new THREE.MeshStandardMaterial({ color: 0x022c22 })
          );
          tree.position.set((t % 2 === 0 ? -3.2 : 3.2), 1.75, -t * 3.5);
          scene3D.add(tree);
          movingProps.push(tree);
        }
      }

      var hero3D = null, girl3D = null, bike3D = null, ghost3D = null, dog3D = null;
      if (sc.world === 'road_bike') {
        bike3D = build3DBike(THREE);
        scene3D.add(bike3D);
      } else {
        hero3D = build3DHuman(THREE, 0x2563eb, 0x1e3a8a, false);
        hero3D.position.set(-0.6, 0, 0);
        scene3D.add(hero3D);
      }

      if (sc.hasFemale) {
        girl3D = build3DHuman(THREE, 0xec4899, 0x831843, true);
        girl3D.position.set(0.7, 0, 0.2);
        scene3D.add(girl3D);
      }
      if (sc.hasGhost) {
        ghost3D = build3DGhost(THREE);
        ghost3D.position.set(1.5, 0.3, -1.6);
        scene3D.add(ghost3D);
      }
      if (sc.hasAnimal) {
        dog3D = build3DDog(THREE);
        dog3D.position.set(-1.6, 0, 1.2);
        scene3D.add(dog3D);
      }

      var totalFrames = secPerScene * fps;
      for (var f = 0; f < totalFrames; f++) {
        // Animate 3D Camera
        if (camMode === 'dynamic') {
          camera.position.x = Math.sin(f * 0.025) * 1.4;
          camera.position.z = 6.0 - Math.sin(f * 0.015) * 0.8;
          camera.lookAt(0, 1.4, 0);
        }

        // Animate 3D Trees / Road Speed
        if (sc.world === 'road_bike') {
          movingProps.forEach(function(tr) {
            tr.position.z += 0.35;
            if (tr.position.z > 6) tr.position.z = -48;
          });
          if (bike3D) {
            bike3D.position.y = Math.sin(f * 0.4) * 0.03;
            bike3D.userData.wFront.rotation.x += 0.35;
            bike3D.userData.wBack.rotation.x += 0.35;
          }
        }

        // Animate Pro 3D Characters (Articulated Walking, Breathing, Head Turn & Lip-Sync)
        [hero3D, girl3D].forEach(function(ch, idx) {
          if (!ch) return;
          var phase = f * 0.22 + idx;
          ch.userData.legL.rotation.x = Math.sin(phase) * 0.52;
          ch.userData.legR.rotation.x = -Math.sin(phase) * 0.52;
          ch.userData.armL.rotation.x = sc.hasGhost ? -2.5 : -Math.sin(phase) * 0.48;
          ch.userData.armR.rotation.x = sc.hasGhost ? -2.5 : Math.sin(phase) * 0.48;
          ch.userData.armL.rotation.z = -0.12;
          ch.userData.armR.rotation.z = 0.12;
          ch.userData.bodyRoot.position.y = Math.abs(Math.cos(phase)) * 0.05;
          ch.userData.head.rotation.y = Math.sin(f * 0.06 + idx) * 0.25;
          ch.userData.head.rotation.x = Math.sin(f * 0.12) * 0.08;
          ch.userData.mouth.scale.y = 0.45 + Math.abs(Math.sin(f * 0.65)) * 1.4;
        });

        if (ghost3D) {
          ghost3D.position.y = 0.4 + Math.sin(f * 0.1) * 0.25;
        }
        if (dog3D) {
          dog3D.position.z = ((f * 0.08) % 6) - 2;
        }

        renderer.render(scene3D, camera);

        // Draw 3D Frame + Subtitles to Recording Canvas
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
      setStatus('✅ 3D व्हिडिओ पूर्ण झाला!');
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
        // Pick best matching native Indian voice (Marathi first, then Hindi fallback)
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
        const fileUri = FileSystem.documentDirectory + 'YASH_3D_Story_' + Date.now() + '.webm';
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
