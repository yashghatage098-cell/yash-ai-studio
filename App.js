import React, { useRef } from 'react';
import { StyleSheet, SafeAreaView, StatusBar, Platform } from 'react-native';
import { WebView } from 'react-native-webview';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as Speech from 'expo-speech';
import { MODELS_B64 } from './modelsBundle';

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
    <h1>🎬 YASH AI 3D Cinema Studio</h1>
    <p>Offline CC0 Rigged 3D Models • Real Rider • Wolf/Horse/Birds • Marathi Voice</p>
  </div>
  <div class="card">
    <label>१. तुमची स्टोरी पेस्ट करा (मराठी / हिंदी / English):</label>
    <textarea id="storyInput" placeholder="उदा. रात्री राहुल बाईकवरून जंगलाच्या रस्त्याने जात होता. अचानक एक काळा कुत्रा आणि घोडा धावत आला आणि आकाशात पक्षी उडू लागले. पुढे जुन्या खोलीत एक साधू बाबा आणि भूत उभं होतं..."></textarea>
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
    <button class="btn btn-primary" id="genBtn">🎬 खऱ्या 3D मॉडेल्सचा व्हिडिओ बनवा</button>
    <div class="status" id="statusText">✅ सर्व ऑफलाईन 3D GLB मॉडेल्स रेडी आहेत!</div>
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

const buildEngineJS = (modelsB64) => `
(function() {
  if (window.__offline3DLoaded) return;
  window.__offline3DLoaded = true;

  var BUNDLED_GLB = ${JSON.stringify(modelsB64)};
  var finalBlob = null;
  var genBtn = document.getElementById('genBtn');
  var saveBtn = document.getElementById('saveBtn');
  var statusText = document.getElementById('statusText');

  function setStatus(m) { statusText.innerText = m; }

  function parseBase64GLB(THREE, b64) {
    return new Promise(function(resolve) {
      if (!b64 || !THREE.GLTFLoader) { resolve(null); return; }
      try {
        var bin = atob(b64);
        var len = bin.length;
        var bytes = new Uint8Array(len);
        for (var i = 0; i < len; i++) bytes[i] = bin.charCodeAt(i);
        var loader = new THREE.GLTFLoader();
        loader.parse(bytes.buffer, '', function(gltf) { resolve(gltf); }, function() { resolve(null); });
      } catch (e) { resolve(null); }
    });
  }

  function analyzeScene(text) {
    var t = text.toLowerCase();
    var world = 'village';
    if (/room|closet|door|house|bed|home|school|office|खोली|घर|दार|दरवाजा|शाळा|कमरा/.test(t)) world = 'room';
    else if (/fort|king|temple|palace|war|sword|किल्ला|राजा|मंदिर|युद्ध|राजवाडा|महल/.test(t)) world = 'fort';
    else if (/city|building|market|street|शहर|इमारत|बाजार|बिल्डिंग/.test(t)) world = 'city';
    else if (/sea|ocean|beach|boat|water|river|समुद्र|नदी|किनारा|पाणी|बोट/.test(t)) world = 'water';
    else if (/grave|fire|smashan|cave|स्मशान|श्मशान|आग|शेकोटी|गुहा/.test(t)) world = 'graveyard';
    else if (/forest|jungle|mountain|tree|जंगल|डोंगर|झाड|वन/.test(t)) world = 'forest';
    else if (/bike|motorcycle|बाईक|दुचाकी|मोटरसायकल/.test(t)) world = 'road_bike';
    else if (/car|jeep|police|कार|गाडी|पोलीस|जीप/.test(t)) world = 'road_car';

    if (/bike|motorcycle|बाईक/.test(t) && (world === 'city' || world === 'village')) world = 'road_bike';
    if (/car|jeep|police|कार|गाडी|पोलीस/.test(t) && (world === 'city' || world === 'village')) world = 'road_car';

    var isNight = /night|dark|midnight|ghost|moon|रात्र|रात्री|अंधार|भूत|रात/.test(t);
    var isRain = /rain|storm|thunder|पाऊस|वादळ|विजा|बारिश/.test(t);

    return {
      world: world,
      isNight: isNight,
      isRain: isRain,
      hasGhost: /ghost|demon|shadow|spirit|भूत|सावली|आत्मा|चुड़ैल/.test(t),
      hasTwoPeople: /friend|brother|two|men|fight|enemy|मित्र|भाऊ|दोघे|शत्रू|दोस्त|लड़ाई/.test(t),
      hasFemale: /girl|woman|she|her|mother|sister|wife|queen|मुलगी|स्त्री|ती|आई|बहीण|राणी|लड़की|औरत/.test(t),
      hasBaba: /baba|sadhu|saint|king|tantrik|साधू|बाबा|राजा|संत|गुरु/.test(t),
      hasAnimal: /dog|wolf|tiger|fox|lion|animal|कुत्रा|लांडगा|वाघ|सिंह|प्राणी|कुत्ता|शेर/.test(t),
      hasHorse: /horse|घोडा|घोड़ा/.test(t),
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

  function build3DBikeWithRealRider(THREE, heroGLTF) {
    var bike = new THREE.Group();
    var bodyMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, metalness: 0.7, roughness: 0.25 });
    var wheelMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.8 });

    var chassis = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.44, 1.7), bodyMat);
    chassis.position.y = 0.65;
    bike.add(chassis);

    var handle = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.85, 10), new THREE.MeshStandardMaterial({ color: 0xcbd5e1 }));
    handle.rotation.z = Math.PI / 2;
    handle.position.set(0, 1.05, 0.55);
    bike.add(handle);

    var wFront = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.1, 10, 24), wheelMat);
    wFront.rotation.y = Math.PI / 2;
    wFront.position.set(0, 0.42, 0.82);
    var wBack = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.1, 10, 24), wheelMat);
    wBack.rotation.y = Math.PI / 2;
    wBack.position.set(0, 0.42, -0.82);
    bike.add(wFront, wBack);

    var lamp = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 12), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
    lamp.position.set(0, 0.88, 0.9);
    bike.add(lamp);

    var spot = new THREE.SpotLight(0xfef08a, 4.0, 22, Math.PI / 5, 0.4);
    spot.position.set(0, 0.9, 0.95);
    spot.target.position.set(0, 0.2, 8);
    bike.add(spot, spot.target);

    if (heroGLTF && heroGLTF.scene) {
      var rider = heroGLTF.scene.clone();
      rider.scale.set(0.95, 0.95, 0.95);
      rider.position.set(0, 0.42, -0.05);
      bike.add(rider);
    }

    bike.userData = { wFront: wFront, wBack: wBack };
    return bike;
  }

  function build3DCar(THREE, isPolice) {
    var car = new THREE.Group();
    var bodyMat = new THREE.MeshStandardMaterial({ color: isPolice ? 0xf8fafc : 0x0284c7, metalness: 0.65, roughness: 0.22 });
    var glassMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.1 });

    var lower = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.58, 3.4), bodyMat);
    lower.position.y = 0.62;
    var cabin = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.52, 1.85), glassMat);
    cabin.position.set(0, 1.15, -0.15);
    car.add(lower, cabin);

    var wMat = new THREE.MeshStandardMaterial({ color: 0x090d16 });
    var wheels = [];
    [[-0.86, 0.38, 1.1], [0.86, 0.38, 1.1], [-0.86, 0.38, -1.1], [0.86, 0.38, -1.1]].forEach(function(pos) {
      var w = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.24, 18), wMat);
      w.rotation.z = Math.PI / 2;
      w.position.set(pos[0], pos[1], pos[2]);
      car.add(w);
      wheels.push(w);
    });

    [-0.55, 0.55].forEach(function(hx) {
      var hl = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
      hl.position.set(hx, 0.68, 1.72);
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
      new THREE.ConeGeometry(0.6, 2.0, 24),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.42 })
    );
    body.position.y = 1.45;
    g.add(body);

    var eyeMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    var e1 = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), eyeMat);
    e1.position.set(-0.16, 1.85, 0.32);
    var e2 = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), eyeMat);
    e2.position.set(0.16, 1.85, 0.32);
    g.add(e1, e2);
    return g;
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
    if (typeof THREE === 'undefined') { setStatus('⚠️ Three.js लोड होत आहे, कृपया २ सेकंद थांबा!'); return; }

    var ratio = document.getElementById('ratioSelect').value;
    var voiceCfg = document.getElementById('voiceSelect').value.split('|');
    var voiceLang = voiceCfg[0];
    var voiceGender = voiceCfg[1];
    var camMode = document.getElementById('camSelect').value;
    var secPerScene = parseInt(document.getElementById('secSelect').value, 10) || 10;

    genBtn.disabled = true;
    saveBtn.style.display = 'none';
    setStatus('⏳ ऑफलाईन 3D GLB मॉडेल्स तयार होत आहेत...');

    var heroGLTF = await parseBase64GLB(THREE, BUNDLED_GLB.hero);
    var foxGLTF = await parseBase64GLB(THREE, BUNDLED_GLB.fox);
    var horseGLTF = await parseBase64GLB(THREE, BUNDLED_GLB.horse);
    var birdGLTF = await parseBase64GLB(THREE, BUNDLED_GLB.bird);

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
        setStatus('✅ खऱ्या 3D मॉडेल्सचा व्हिडिओ तयार आहे! खालील बटण दाबून सेव्ह करा.');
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
      var skyHex = sc.world === 'room' ? 0x1e293b : (sc.isNight ? 0x020617 : 0x38bdf8);
      scene3D.background = new THREE.Color(skyHex);
      scene3D.fog = new THREE.FogExp2(skyHex, sc.isNight ? 0.038 : 0.015);

      var camera = new THREE.PerspectiveCamera(50, outCanvas.width / outCanvas.height, 0.1, 100);
      camera.position.set(0, 2.4, 6.2);
      camera.lookAt(0, 1.25, 0);

      var ambLight = new THREE.AmbientLight(sc.isNight ? 0x94a3b8 : 0xffffff, sc.isNight ? 1.1 : 1.6);
      var dirLight = new THREE.DirectionalLight(sc.isNight ? 0xfef9c3 : 0xfffbeb, sc.isNight ? 1.5 : 2.1);
      dirLight.position.set(4, 10, 6);
      scene3D.add(ambLight, dirLight);

      var groundMap = {
        road_bike: 0x1e293b, road_car: 0x1e293b, room: 0x44403c,
        water: 0x0284c7, fort: 0x78350f, city: 0x334155,
        graveyard: 0x1f2937, forest: 0x064e3b, village: 0x15803d
      };
      var ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 80), new THREE.MeshStandardMaterial({ color: groundMap[sc.world] || 0x15803d }));
      ground.rotation.x = -Math.PI / 2;
      scene3D.add(ground);

      var movingProps = [];
      if (sc.world === 'room') {
        var backWall = new THREE.Mesh(new THREE.BoxGeometry(10, 6, 0.3), new THREE.MeshStandardMaterial({ color: 0x334155 }));
        backWall.position.set(0, 3, -3.5);
        var door = new THREE.Mesh(new THREE.BoxGeometry(1.6, 3.2, 0.2), new THREE.MeshStandardMaterial({ color: 0x78350f }));
        door.position.set(1.8, 1.6, -3.3);
        scene3D.add(backWall, door);
      } else if (sc.world === 'fort') {
        var fortWall = new THREE.Mesh(new THREE.BoxGeometry(14, 5, 1.2), new THREE.MeshStandardMaterial({ color: 0x92400e }));
        fortWall.position.set(0, 2.5, -5.5);
        var flagPole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 3, 8), new THREE.MeshStandardMaterial({ color: 0xfacc15 }));
        flagPole.position.set(0, 6, -5.5);
        var bhagwa = new THREE.Mesh(new THREE.ConeGeometry(0.6, 1.2, 4), new THREE.MeshBasicMaterial({ color: 0xf97316 }));
        bhagwa.rotation.z = -Math.PI / 2;
        bhagwa.position.set(0.6, 7, -5.5);
        scene3D.add(fortWall, flagPole, bhagwa);
      } else {
        for (var t = 0; t < 16; t++) {
          var propMesh;
          if (sc.world === 'city') {
            var bh = 3 + (t % 4) * 1.4;
            propMesh = new THREE.Mesh(new THREE.BoxGeometry(1.8, bh, 1.8), new THREE.MeshStandardMaterial({ color: 0x475569 }));
            propMesh.position.set((t % 2 === 0 ? -3.8 : 3.8), bh / 2, -t * 4.2);
          } else if (sc.world === 'graveyard') {
            propMesh = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.3, 0.25), new THREE.MeshStandardMaterial({ color: 0x64748b }));
            propMesh.position.set((t % 2 === 0 ? -3.2 : 3.2), 0.65, -t * 3.5);
          } else {
            propMesh = new THREE.Mesh(new THREE.ConeGeometry(0.9, 3.6, 8), new THREE.MeshStandardMaterial({ color: sc.isNight ? 0x022c22 : 0x166534 }));
            propMesh.position.set((t % 2 === 0 ? -3.4 : 3.4), 1.8, -t * 3.5);
          }
          scene3D.add(propMesh);
          movingProps.push(propMesh);
        }
      }

      var mixers = [];
      var bikeObj = null, carObj = null, ghostObj = null, animalObj = null, horseObj = null, birdObj = null;

      if (sc.world === 'road_bike') {
        bikeObj = build3DBikeWithRealRider(THREE, heroGLTF);
        scene3D.add(bikeObj);
      } else if (sc.world === 'road_car') {
        carObj = build3DCar(THREE, sc.hasPolice);
        scene3D.add(carObj);
      } else if (heroGLTF && heroGLTF.scene) {
        var heroObj = heroGLTF.scene.clone();
        heroObj.scale.set(1.3, 1.3, 1.3);
        heroObj.rotation.y = Math.PI;
        heroObj.position.set(-0.6, 0, 0);
        scene3D.add(heroObj);
        if (heroGLTF.animations && heroGLTF.animations.length > 0) {
          var m1 = new THREE.AnimationMixer(heroObj);
          var clip1 = heroGLTF.animations[3] || heroGLTF.animations[1] || heroGLTF.animations[0];
          m1.clipAction(clip1).play();
          mixers.push(m1);
        }
      }

      if ((sc.hasFemale || sc.hasBaba || sc.hasTwoPeople) && heroGLTF && heroGLTF.scene) {
        var char2 = heroGLTF.scene.clone();
        char2.scale.set(sc.hasFemale ? 1.18 : 1.32, sc.hasFemale ? 1.18 : 1.32, sc.hasFemale ? 1.18 : 1.32);
        char2.rotation.y = Math.PI;
        char2.position.set(0.75, 0, 0.15);
        scene3D.add(char2);
        if (heroGLTF.animations && heroGLTF.animations.length > 0) {
          var m2 = new THREE.AnimationMixer(char2);
          m2.clipAction(heroGLTF.animations[0]).play();
          mixers.push(m2);
        }
      }

      if (sc.hasGhost) {
        ghostObj = build3DGhost(THREE);
        ghostObj.position.set(1.5, 0.3, -1.5);
        scene3D.add(ghostObj);
      }

      if (sc.hasAnimal && foxGLTF && foxGLTF.scene) {
        animalObj = foxGLTF.scene.clone();
        animalObj.scale.set(0.022, 0.022, 0.022);
        animalObj.position.set(-1.3, 0, 0.6);
        scene3D.add(animalObj);
        if (foxGLTF.animations && foxGLTF.animations.length > 0) {
          var m3 = new THREE.AnimationMixer(animalObj);
          var runClip = foxGLTF.animations[2] || foxGLTF.animations[1] || foxGLTF.animations[0];
          m3.clipAction(runClip).play();
          mixers.push(m3);
        }
      }

      if (sc.hasHorse && horseGLTF && horseGLTF.scene) {
        horseObj = horseGLTF.scene.clone();
        horseObj.scale.set(0.012, 0.012, 0.012);
        horseObj.position.set(1.2, 0, 0.4);
        scene3D.add(horseObj);
        if (horseGLTF.animations && horseGLTF.animations.length > 0) {
          var m4 = new THREE.AnimationMixer(horseObj);
          m4.clipAction(horseGLTF.animations[0]).play();
          mixers.push(m4);
        }
      }

      if (sc.hasBirds && birdGLTF && birdGLTF.scene) {
        birdObj = birdGLTF.scene.clone();
        birdObj.scale.set(0.018, 0.018, 0.018);
        birdObj.position.set(0, 3.2, -1.5);
        scene3D.add(birdObj);
        if (birdGLTF.animations && birdGLTF.animations.length > 0) {
          var m5 = new THREE.AnimationMixer(birdObj);
          m5.clipAction(birdGLTF.animations[0]).play();
          mixers.push(m5);
        }
      }

      var totalFrames = secPerScene * fps;
      for (var f = 0; f < totalFrames; f++) {
        mixers.forEach(function(mx) { mx.update(0.04); });

        if (camMode === 'dynamic') {
          camera.position.x = Math.sin(f * 0.025) * 1.4;
          camera.position.z = 6.0 - Math.sin(f * 0.015) * 0.8;
          camera.lookAt(0, 1.3, 0);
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

        if (ghostObj) ghostObj.position.y = 0.4 + Math.sin(f * 0.1) * 0.25;
        if (animalObj) animalObj.position.z = ((f * 0.08) % 6) - 2;
        if (horseObj) horseObj.position.z = ((f * 0.09) % 6) - 2;
        if (birdObj) {
          birdObj.position.x = Math.sin(f * 0.04) * 2.2;
          birdObj.position.y = 3.2 + Math.cos(f * 0.06) * 0.35;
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
  const engineScript = buildEngineJS(MODELS_B64);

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
        const fileUri = FileSystem.documentDirectory + 'YASH_3D_Cinema_' + Date.now() + '.webm';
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
        injectedJavaScript={engineScript}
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
