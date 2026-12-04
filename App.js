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
  textarea, input { width: 100%; background: #1e293b; color: #fff; border: 1px solid #334155; border-radius: 10px; padding: 10px; font-size: 13px; }
  textarea { height: 110px; font-size: 14px; }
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
    <p>Fixed 3D GLTF Models • Zero Orange Screen • Recorded Audio + Voice</p>
  </div>
  <div class="card">
    <div class="row" style="margin-bottom:8px;">
      <button type="button" id="autoHorrorBtn" style="flex:1;padding:8px;border-radius:8px;border:1px solid #38bdf8;background:#1e293b;color:#38bdf8;font-size:11px;font-weight:bold;">👻 १ मिनिट हॉरर स्टोरी भरा</button>
      <button type="button" id="autoHistBtn" style="flex:1;padding:8px;border-radius:8px;border:1px solid #f59e0b;background:#1e293b;color:#fbbf24;font-size:11px;font-weight:bold;">🚩 १ मिनिट ऐतिहासिक स्टोरी भरा</button>
    </div>
    <label>१. कोणतीही स्टोरी पेस्ट करा (८-१२ ओळी = १+ मिनिट व्हिडिओ):</label>
    <textarea id="storyInput" placeholder="इथे स्टोरी पेस्ट करा किंवा वरील बटण दाबा..."></textarea>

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
          <option value="mr-IN|male">🎙️ मराठी (Male)</option>
          <option value="mr-IN|female">🎙️ मराठी (Female)</option>
          <option value="hi-IN|male">🎙️ हिंदी (Male)</option>
          <option value="hi-IN|female">🎙️ हिंदी (Female)</option>
        </select>
      </div>
    </div>

    <div class="row">
      <div class="col">
        <label>४. प्रति सीन वेळ:</label>
        <select id="secSelect">
          <option value="6">६ सेकंद</option>
          <option value="8" selected>८ सेकंद</option>
          <option value="10">१० सेकंद</option>
        </select>
      </div>
      <div class="col">
        <label>५. कॅमेरा स्टाईल:</label>
        <select id="camSelect">
          <option value="dynamic">🎥 सिनेमॅटिक फिरता कॅमेरा</option>
          <option value="front">📸 क्लोज-अप शॉट</option>
        </select>
      </div>
    </div>

    <div style="margin-top: 10px;">
      <label>६. Sarvam AI Voice Key (ऐच्छिक — व्हिडिओत AI आवाज रेकॉर्ड करण्यासाठी):</label>
      <input id="sarvamKey" type="password" placeholder="Sarvam Key असल्यास टाका, नसल्यास रिकामे ठेवा" />
    </div>

    <button class="btn btn-primary" id="genBtn">🎬 साउंड + 3D व्हिडिओ तयार करा</button>
    <div class="status" id="statusText">✅ 3D Engine आणि Sound System रेडी आहे!</div>
  </div>

  <div class="card">
    <label>📺 लाईव्ह 3D व्हिडिओ आउटपुट:</label>
    <div class="canvas-wrap">
      <canvas id="outCanvas" width="360" height="640"></canvas>
    </div>
    <button class="btn btn-success" id="saveBtn">⬇️ पूर्ण साउंड + 3D व्हिडिओ सेव्ह करा</button>
    <div id="scenesBox"></div>
  </div>
</body>
</html>`;

const ENGINE_JS = `
(function() {
  if (window.__fixed3DEngine) return;
  window.__fixed3DEngine = true;

  var finalBlob = null;
  var genBtn = document.getElementById('genBtn');
  var saveBtn = document.getElementById('saveBtn');
  var statusText = document.getElementById('statusText');

  function setStatus(m) { statusText.innerText = m; }

  var hBtn = document.getElementById('autoHorrorBtn');
  var fBtn = document.getElementById('autoHistBtn');
  if (hBtn) hBtn.onclick = function() {
    document.getElementById('storyInput').value =
      "रात्रीच्या घनदाट अंधारात राहुल आपल्या बाईकवरून जंगलाच्या सुनसान रस्त्याने वेगाने निघाला होता.\\n" +
      "अचानक समोरून एक काळा कुत्रा जोरात भुंकत त्याच्या बाईकसमोर धावत आला.\\n" +
      "घाबरून राहुलने बाईक थांबवली आणि तो शेजारील जुन्या वाड्याच्या दिशेने धावत गेला.\\n" +
      "आकाशात काळे कावळे ओरडत उडू लागले आणि वारा वेगाने वाहू लागला.\\n" +
      "जुन्या खोलीचे लाकडी दार करकर आवाज करत आपोआप उघडले.\\n" +
      "आत लाल डोळ्यांचे एक भयानक भूत हवेत तरंगत राहुलकडे पाहत होते.\\n" +
      "राहुलने हिंमत एकवटली आणि देवाचे नाव घेत मागे वळून धाव घेतली.\\n" +
      "शेवटी सकाळच्या उजेडात राहुल सुखरूप आपल्या गावी परत पोहोचला.";
    setStatus("✅ १ मिनिटाची (८ सीन्स) हॉरर स्टोरी भरली आहे!");
  };
  if (fBtn) fBtn.onclick = function() {
    document.getElementById('storyInput').value =
      "स्वराज्याच्या उंच गडावर महाराज आपल्या शूर मावळ्यांसोबत उभे होते.\\n" +
      "संध्याकाळच्या सोनेरी प्रकाशात गडावर भगवा झेंडा अभिमानाने फडकत होता.\\n" +
      "दूर जंगलाच्या वाटेने शत्रूचे सैनिक घोड्यावरून गडाकडे येत होते.\\n" +
      "आकाशात उडणाऱ्या गरुडाने जणू संकटाची चाहूल मावळ्यांना दिली.\\n" +
      "महाराजांनी तलवार उंचावली आणि सर्व मावळ्यांना सज्ज राहण्याचा आदेश दिला.\\n" +
      "गडाच्या तटबंदीवर मावळ्यांनी शत्रूवर जोरदार प्रतिहल्ला चढवला.\\n" +
      "शत्रूचे सैनिक मागे हटले आणि गडावर विजयाचा जल्लोष झाला.\\n" +
      "अशा प्रकारे मावळ्यांच्या पराक्रमाने स्वराज्याचा गड सुरक्षित राहिला.";
    setStatus("✅ १ मिनिटाची (८ सीन्स) ऐतिहासिक स्टोरी भरली आहे!");
  };

  // Fast CDN GLB Loader with safe timeout & Box3 ground-fit
  var MODEL_URLS = {
    hero: "https://cdn.jsdelivr.net/gh/mrdoob/three.js@r128/examples/models/gltf/Soldier.glb",
    fox: "https://cdn.jsdelivr.net/gh/KhronosGroup/glTF-Sample-Models@master/2.0/Fox/glTF-Binary/Fox.glb",
    horse: "https://cdn.jsdelivr.net/gh/mrdoob/three.js@r128/examples/models/gltf/Horse.glb",
    bird: "https://cdn.jsdelivr.net/gh/mrdoob/three.js@r128/examples/models/gltf/Flamingo.glb"
  };

  function loadGLTF(THREE, url) {
    return new Promise(function(resolve) {
      if (!THREE.GLTFLoader) { resolve(null); return; }
      var done = false;
      var loader = new THREE.GLTFLoader();
      loader.setCrossOrigin('anonymous');
      loader.load(
        url,
        function(gltf) { if (!done) { done = true; resolve(gltf); } },
        undefined,
        function() { if (!done) { done = true; resolve(null); } }
      );
      setTimeout(function() { if (!done) { done = true; resolve(null); } }, 6000);
    });
  }

  function fitModelToGround(THREE, obj, targetHeight, x, z, rotY) {
    obj.rotation.set(0, rotY || 0, 0);
    obj.scale.set(1, 1, 1);
    obj.updateMatrixWorld(true);
    var box = new THREE.Box3().setFromObject(obj);
    var size = new THREE.Vector3();
    box.getSize(size);
    var maxDim = Math.max(size.x, size.y, size.z) || 1;
    var s = targetHeight / maxDim;
    obj.scale.set(s, s, s);
    obj.updateMatrixWorld(true);
    var box2 = new THREE.Box3().setFromObject(obj);
    obj.position.set(x, -box2.min.y, z);
    return obj;
  }

  // Fallback high-detail 3D human if CDN is offline
  function makeFallbackHuman(THREE, shirtHex, pantsHex) {
    var g = new THREE.Group();
    var skin = new THREE.MeshStandardMaterial({ color: 0xf1c27d });
    var shirt = new THREE.MeshStandardMaterial({ color: shirtHex });
    var pants = new THREE.MeshStandardMaterial({ color: pantsHex });
    var torso = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.85, 18), shirt);
    torso.position.y = 1.35;
    var head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 20, 20), skin);
    head.position.y = 2.05;
    var legL = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.09, 0.85, 14), pants);
    legL.position.set(-0.14, 0.45, 0);
    var legR = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.09, 0.85, 14), pants);
    legR.position.set(0.14, 0.45, 0);
    g.add(torso, head, legL, legR);
    return g;
  }

  function analyzeScene(text) {
    var t = text.toLowerCase();
    var world = 'village';
    if (/room|closet|door|house|bed|home|school|office|palace|खोली|घर|दार|दरवाजा|शाळा|ऑफिस|कमरा/.test(t)) world = 'room';
    else if (/fort|king|temple|war|sword|shivaji|maharaj|soldier|किल्ला|गड|राजा|महाराज|मंदिर|युद्ध|मावळे|राजवाडा|महल/.test(t)) world = 'fort';
    else if (/city|building|market|street|station|शहर|इमारत|बाजार|बिल्डिंग|रस्ता/.test(t)) world = 'city';
    else if (/sea|ocean|beach|boat|water|river|lake|समुद्र|नदी|किनारा|पाणी|बोट|तलाव/.test(t)) world = 'water';
    else if (/grave|fire|smashan|cave|hell|स्मशान|श्मशान|आग|शेकोटी|गुहा/.test(t)) world = 'graveyard';
    else if (/forest|jungle|mountain|tree|wild|जंगल|डोंगर|झाड|वन/.test(t)) world = 'forest';
    else if (/bike|motorcycle|बाईक|दुचाकी|मोटरसायकल/.test(t)) world = 'road_bike';
    else if (/car|jeep|police|bus|truck|कार|गाडी|पोलीस|जीप/.test(t)) world = 'road_car';

    if (/bike|motorcycle|बाईक/.test(t) && (world === 'city' || world === 'village')) world = 'road_bike';
    if (/car|jeep|police|कार|गाडी|पोलीस/.test(t) && (world === 'city' || world === 'village')) world = 'road_car';

    var isNight = /night|dark|midnight|ghost|moon|scary|horror|रात्र|रात्री|अंधार|भूत|रात|भयानक/.test(t);
    var isSunset = /evening|sunset|dusk|संध्याकाळ|सूर्यास्त|शाम/.test(t);

    return {
      world: world,
      isNight: isNight,
      isSunset: isSunset,
      hasGhost: /ghost|demon|shadow|spirit|witch|भूत|सावली|आत्मा|चुड़ैल|राक्षस/.test(t),
      hasGroup: /people|crowd|friend|brother|two|men|fight|enemy|army|soldier|मित्र|भाऊ|दोघे|शत्रू|मावळे|लोक|सैनिक|दोस्त/.test(t),
      hasFemale: /girl|woman|she|her|mother|sister|wife|queen|मुलगी|स्त्री|ती|आई|बहीण|राणी|लड़की|औरत/.test(t),
      hasAnimal: /dog|wolf|tiger|fox|lion|animal|कुत्रा|लांडगा|वाघ|सिंह|प्राणी|कुत्ता|शेर/.test(t),
      hasHorse: /horse|घोडा|घोड़ा|अश्व/.test(t),
      hasBirds: /bird|crow|eagle|sky|पक्षी|कावळा|गरुड|आकाश|चिड़िया/.test(t),
      hasPolice: /police|siren|पोलीस|पुलिस/.test(t)
    };
  }

  // Recorded Sound Engine: Cinematic Music + Narration Speech Cadence + Sarvam AI MP3
  function createRecordedSoundEngine() {
    var AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    var ctx = new AudioCtx();
    var dest = ctx.createMediaStreamDestination();

    return {
      ctx: ctx,
      dest: dest,
      playCinematicTrack: async function(text, lang, gender, sarvamKey, durationSec, isNight) {
        try {
          if (ctx.state === 'suspended') await ctx.resume();
          var now = ctx.currentTime;

          // 1. Rich Cinematic Background Score (Recorded directly into Video!)
          var freqs = isNight ? [110, 130.8, 164.8] : [146.8, 185.0, 220.0];
          freqs.forEach(function(fq, idx) {
            var osc = ctx.createOscillator();
            var g = ctx.createGain();
            osc.type = idx === 0 ? 'triangle' : 'sine';
            osc.frequency.setValueAtTime(fq, now);
            g.gain.setValueAtTime(0.001, now);
            g.gain.linearRampToValueAtTime(0.055, now + 0.6);
            g.gain.setValueAtTime(0.045, now + durationSec - 0.8);
            g.gain.exponentialRampToValueAtTime(0.001, now + durationSec);
            osc.connect(g);
            g.connect(ctx.destination);
            g.connect(dest);
            osc.start(now);
            osc.stop(now + durationSec);
          });

          // 2. If Sarvam AI Key provided -> Play & Record Real Marathi/Hindi Human Voice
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

  function build3DBike(THREE, heroGLTF) {
    var bike = new THREE.Group();
    var bodyMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, metalness: 0.7, roughness: 0.25 });
    var wheelMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.8 });

    var chassis = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.44, 1.7), bodyMat);
    chassis.position.y = 0.65;
    bike.add(chassis);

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

    var rider = (heroGLTF && heroGLTF.scene) ? heroGLTF.scene.clone() : makeFallbackHuman(THREE, 0x2563eb, 0x0f172a);
    fitModelToGround(THREE, rider, 1.45, 0, -0.05, 0);
    rider.position.y = 0.52;
    bike.add(rider);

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
      new THREE.ConeGeometry(0.55, 1.9, 24),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.45 })
    );
    body.position.y = 1.35;
    g.add(body);

    var eyeMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    var e1 = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), eyeMat);
    e1.position.set(-0.15, 1.75, 0.3);
    var e2 = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), eyeMat);
    e2.position.set(0.15, 1.75, 0.3);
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
    if (typeof THREE === 'undefined') { setStatus('⚠️ Three.js लोड होत आहे, कृपया इंटरनेट तपासा!'); return; }

    var ratio = document.getElementById('ratioSelect').value;
    var voiceCfg = document.getElementById('voiceSelect').value.split('|');
    var voiceLang = voiceCfg[0];
    var voiceGender = voiceCfg[1];
    var camMode = document.getElementById('camSelect').value;
    var secPerScene = parseInt(document.getElementById('secSelect').value, 10) || 8;
    var sarvamKey = document.getElementById('sarvamKey').value.trim();

    genBtn.disabled = true;
    saveBtn.style.display = 'none';
    setStatus('⏳ 3D मॉडेल्स लोड होत आहेत (५ सेकंद थांबा)...');

    var loaded = await Promise.all([
      loadGLTF(THREE, MODEL_URLS.hero),
      loadGLTF(THREE, MODEL_URLS.fox),
      loadGLTF(THREE, MODEL_URLS.horse),
      loadGLTF(THREE, MODEL_URLS.bird)
    ]);
    var heroGLTF = loaded[0], foxGLTF = loaded[1], horseGLTF = loaded[2], birdGLTF = loaded[3];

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
    var scenes = raw.length ? raw.slice(0, 25) : [story];
    var scenesBox = document.getElementById('scenesBox');
    scenesBox.innerHTML = '';

    for (var k = 0; k < scenes.length; k++) {
      var info = analyzeScene(scenes[k]);
      var d = document.createElement('div');
      d.className = 'scene-item';
      d.innerText = '3D सीन ' + (k + 1) + ' [' + info.world.toUpperCase() + ']: ' + scenes[k];
      scenesBox.appendChild(d);
    }

    var soundEngine = createRecordedSoundEngine();
    var chunks = [];
    var recorder = null;
    try {
      var vStream = outCanvas.captureStream(24);
      if (soundEngine && soundEngine.dest) {
        soundEngine.dest.stream.getAudioTracks().forEach(function(tr) { vStream.addTrack(tr); });
      }
      recorder = new MediaRecorder(vStream);
      recorder.ondataavailable = function(e) { if (e.data && e.data.size > 0) chunks.push(e.data); };
      recorder.onstop = function() {
        finalBlob = new Blob(chunks, { type: 'video/webm' });
        saveBtn.style.display = 'block';
        genBtn.disabled = false;
        setStatus('✅ साउंड + 3D व्हिडिओ तयार आहे! खालील बटण दाबून सेव्ह करा.');
      };
      recorder.start(500);
    } catch (e) { recorder = null; }

    var fps = 24;
    for (var s = 0; s < scenes.length; s++) {
      var lineText = scenes[s];
      var sc = analyzeScene(lineText);
      setStatus('🎬 3D सीन ' + (s + 1) + '/' + scenes.length + ' रेंडर होत आहे (' + secPerScene + 's)...');

      if (soundEngine) {
        await soundEngine.playCinematicTrack(lineText, voiceLang, voiceGender, sarvamKey, secPerScene, sc.isNight);
      }
      if (window.ReactNativeWebView) {
        window.ReactNativeWebView.postMessage(JSON.stringify({
          type: 'SPEAK',
          text: lineText,
          lang: voiceLang,
          pitch: voiceGender === 'female' ? 1.2 : 0.9
        }));
      }

      var scene3D = new THREE.Scene();
      var skyHex = sc.world === 'room' ? 0x1e293b : (sc.isNight ? 0x020617 : (sc.isSunset ? 0xf97316 : 0x38bdf8));
      scene3D.background = new THREE.Color(skyHex);
      scene3D.fog = new THREE.FogExp2(skyHex, sc.isNight ? 0.032 : 0.012);

      var camera = new THREE.PerspectiveCamera(50, outCanvas.width / outCanvas.height, 0.1, 100);
      camera.position.set(0, 2.3, 6.2);
      camera.lookAt(0, 1.2, 0);

      var ambLight = new THREE.AmbientLight(sc.isNight ? 0x94a3b8 : 0xffffff, sc.isNight ? 1.2 : 1.7);
      var dirLight = new THREE.DirectionalLight(sc.isNight ? 0xfef9c3 : 0xfffbeb, sc.isNight ? 1.6 : 2.1);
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
        bikeObj = build3DBike(THREE, heroGLTF);
        scene3D.add(bikeObj);
      } else if (sc.world === 'road_car') {
        carObj = build3DCar(THREE, sc.hasPolice);
        scene3D.add(carObj);
      } else {
        var heroObj = (heroGLTF && heroGLTF.scene) ? heroGLTF.scene.clone() : makeFallbackHuman(THREE, 0x2563eb, 0x1e3a8a);
        fitModelToGround(THREE, heroObj, 1.85, -0.5, 0.3, Math.PI);
        scene3D.add(heroObj);
        if (heroGLTF && heroGLTF.animations && heroGLTF.animations.length > 0) {
          var m1 = new THREE.AnimationMixer(heroObj);
          var clip1 = heroGLTF.animations[3] || heroGLTF.animations[1] || heroGLTF.animations[0];
          m1.clipAction(clip1).play();
          mixers.push(m1);
        }
      }

      if (sc.hasFemale || sc.hasGroup) {
        var char2 = (heroGLTF && heroGLTF.scene) ? heroGLTF.scene.clone() : makeFallbackHuman(THREE, 0xec4899, 0x831843);
        fitModelToGround(THREE, char2, 1.75, 0.75, 0.35, Math.PI);
        scene3D.add(char2);
        if (heroGLTF && heroGLTF.animations && heroGLTF.animations.length > 0) {
          var m2 = new THREE.AnimationMixer(char2);
          m2.clipAction(heroGLTF.animations[0]).play();
          mixers.push(m2);
        }
      }

      if (sc.hasGhost) {
        ghostObj = build3DGhost(THREE);
        ghostObj.position.set(1.3, 0.3, -1.0);
        scene3D.add(ghostObj);
      }

      if (sc.hasAnimal && foxGLTF && foxGLTF.scene) {
        animalObj = foxGLTF.scene.clone();
        fitModelToGround(THREE, animalObj, 0.85, -1.1, 0.9, 0.4);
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
        fitModelToGround(THREE, horseObj, 1.45, 1.0, 0.5, -0.4);
        scene3D.add(horseObj);
        if (horseGLTF.animations && horseGLTF.animations.length > 0) {
          var m4 = new THREE.AnimationMixer(horseObj);
          m4.clipAction(horseGLTF.animations[0]).play();
          mixers.push(m4);
        }
      }

      if (sc.hasBirds && birdGLTF && birdGLTF.scene) {
        birdObj = birdGLTF.scene.clone();
        fitModelToGround(THREE, birdObj, 0.8, 0, 0, 0);
        birdObj.position.set(0, 3.0, -1.0);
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
          camera.lookAt(0, 1.25, 0);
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
        if (animalObj) animalObj.position.x = -1.1 + Math.sin(f * 0.05) * 0.7;
        if (horseObj) horseObj.position.x = 1.0 - Math.sin(f * 0.05) * 0.7;
        if (birdObj) {
          birdObj.position.x = Math.sin(f * 0.04) * 2.0;
          birdObj.position.y = 3.0 + Math.cos(f * 0.06) * 0.3;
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
      setStatus('✅ साउंड + 3D व्हिडिओ पूर्ण झाला!');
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
        const fileUri = FileSystem.documentDirectory + 'YASH_3D_SoundVideo_' + Date.now() + '.webm';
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
