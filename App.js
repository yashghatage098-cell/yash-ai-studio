import React, { useRef, useEffect } from 'react';
import { StyleSheet, SafeAreaView, StatusBar, Platform, Alert } from 'react-native';
import { WebView } from 'react-native-webview';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as MediaLibrary from 'expo-media-library';
import * as Speech from 'expo-speech';
import { Asset } from 'expo-asset';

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
  textarea { height: 105px; font-size: 14px; }
  .row { display: flex; gap: 10px; margin-top: 10px; }
  .col { flex: 1; }
  select { width: 100%; padding: 10px; background: #1e293b; color: #fff; border: 1px solid #334155; border-radius: 10px; font-size: 13px; }
  .btn { width: 100%; padding: 14px; border: none; border-radius: 10px; font-size: 15px; font-weight: bold; margin-top: 10px; }
  .btn-primary { background: linear-gradient(135deg, #0284c7, #2563eb); color: #fff; }
  .btn-danger { background: #dc2626; color: #fff; display: none; }
  .btn-success { background: #16a34a; color: #fff; }
  .status { margin-top: 10px; font-size: 13px; color: #fbbf24; text-align: center; font-weight: bold; }
  .stage { position: relative; width: 100%; display: flex; justify-content: center; margin-top: 10px; }
  .canvas-box { position: relative; border-radius: 12px; overflow: hidden; border: 2px solid #334155; background: #0f172a; }
  canvas { display: block; max-width: 100%; height: auto; }
  #subCanvas { position: absolute; top: 0; left: 0; width: 100%; height: 100%; pointer-events: none; }
  .scene-item { background: #1e293b; padding: 8px 10px; border-radius: 8px; font-size: 12px; border-left: 3px solid #38bdf8; margin-top: 8px; }
</style>
</head>
<body>
  <div class="header">
    <h1>🎬 YASH AI 3D Cinema Studio</h1>
    <p>8s Cinematic Scenes • Live 3D Render • Background Music + Voice • Gallery Save</p>
  </div>
  <div class="card">
    <div class="row" style="margin-bottom:8px;">
      <button type="button" id="autoHorrorBtn" style="flex:1;padding:8px;border-radius:8px;border:1px solid #38bdf8;background:#1e293b;color:#38bdf8;font-size:11px;font-weight:bold;">👻 १ मिनिट हॉरर स्टोरी</button>
      <button type="button" id="autoHistBtn" style="flex:1;padding:8px;border-radius:8px;border:1px solid #f59e0b;background:#1e293b;color:#fbbf24;font-size:11px;font-weight:bold;">🚩 १ मिनिट ऐतिहासिक स्टोरी</button>
    </div>
    <label>१. कोणतीही स्टोरी पेस्ट करा (८ सीन्स × ८ सेकंद = १+ मिनिट व्हिडिओ):</label>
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
          <option value="8" selected>८ सेकंद (8 Scenes = 64s)</option>
          <option value="6">६ सेकंद</option>
          <option value="10">१० सेकंद</option>
        </select>
      </div>
      <div class="col">
        <label>५. टार्गेट व्हिडिओ वेळ:</label>
        <select id="targetMinSelect">
          <option value="64" selected>⏱️ १ मिनिट+ (64 सेकंद)</option>
          <option value="96">⏱️ १.५ मिनिट (96 सेकंद)</option>
          <option value="0">📄 फक्त ओळींनुसार</option>
        </select>
      </div>
    </div>

    <div style="margin-top: 10px;">
      <label>६. Sarvam AI Voice Key (ऐच्छिक — अजून क्लिअर मानवी आवाजासाठी):</label>
      <input id="sarvamKey" type="password" placeholder="रिकामे ठेवले तरी इनबिल्ट AI व्हॉइस + म्युझिक चालेल" />
    </div>

    <button class="btn btn-primary" id="genBtn">🎬 8s सीन + व्हॉइस + म्युझिक 3D व्हिडिओ बनवा</button>
    <button class="btn btn-danger" id="stopBtn">⏹️ थांबवा / रिसेट करा (नवीन व्हिडिओसाठी)</button>
    <div class="status" id="statusText">✅ लाईव्ह 3D कॅमेरा, म्युझिक आणि व्हॉइस रेडी!</div>
  </div>

  <div class="card">
    <label>📺 लाईव्ह 3D व्हिडिओ आउटपुट:</label>
    <div class="stage">
      <div class="canvas-box">
        <canvas id="glCanvas" width="360" height="640"></canvas>
        <canvas id="subCanvas" width="360" height="640"></canvas>
      </div>
    </div>
    <button class="btn btn-success" id="saveBtn">⬇️ व्हिडिओ गॅलरीमध्ये डाउनलोड / सेव्ह करा</button>
    <div id="scenesBox"></div>
  </div>
</body>
</html>`;

const ENGINE_JS = `
(function() {
  if (window.__cinemaStudioV5) return;
  window.__cinemaStudioV5 = true;

  var finalBlob = null;
  var cancelRender = false;
  var renderer = null;
  var OFFLINE_MODELS = { hero: null, char2: null, horse: null, bird: null };
  var RAW_B64 = { hero: '', char2: '', horse: '', bird: '' };

  var genBtn = document.getElementById('genBtn');
  var stopBtn = document.getElementById('stopBtn');
  var saveBtn = document.getElementById('saveBtn');
  var statusText = document.getElementById('statusText');

  function setStatus(m) { statusText.innerText = m; }

  window.receiveOfflineModel = function(key, b64) {
    RAW_B64[key] = b64;
  };

  function decodeB64ToGLTF(THREE, b64) {
    return new Promise(function(resolve) {
      if (!b64 || !THREE.GLTFLoader) { resolve(null); return; }
      try {
        var bin = atob(b64);
        var bytes = new Uint8Array(bin.length);
        for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        var loader = new THREE.GLTFLoader();
        loader.parse(bytes.buffer, '', function(gltf) { resolve(gltf); }, function() { resolve(null); });
      } catch (e) { resolve(null); }
    });
  }

  function loadGLTF(THREE, key, cdnUrl) {
    return new Promise(async function(resolve) {
      if (OFFLINE_MODELS[key]) { resolve(OFFLINE_MODELS[key]); return; }
      if (RAW_B64[key] && RAW_B64[key].length > 100) {
        var parsed = await decodeB64ToGLTF(THREE, RAW_B64[key]);
        if (parsed) { OFFLINE_MODELS[key] = parsed; resolve(parsed); return; }
      }
      if (!THREE.GLTFLoader) { resolve(null); return; }
      var done = false;
      var loader = new THREE.GLTFLoader();
      loader.setCrossOrigin('anonymous');
      loader.load(cdnUrl, function(gltf) {
        if (!done) { done = true; OFFLINE_MODELS[key] = gltf; resolve(gltf); }
      }, undefined, function() {
        if (!done) { done = true; resolve(null); }
      });
      setTimeout(function() { if (!done) { done = true; resolve(null); } }, 4500);
    });
  }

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
    setStatus("✅ १ मिनिटाची (८ सीन्स × ८ सेकंद = ६४s) हॉरर स्टोरी भरली!");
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
    setStatus("✅ १ मिनिटाची (८ सीन्स × ८ सेकंद = ६४s) ऐतिहासिक स्टोरी भरली!");
  };

  function buildClean3DAnimal(THREE, isTiger) {
    var g = new THREE.Group();
    var furMat = new THREE.MeshStandardMaterial({ color: isTiger ? 0xd97706 : 0x1e293b, roughness: 0.6 });
    var body = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.45, 1.0), furMat);
    body.position.y = 0.58;
    var head = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.36, 0.44), furMat);
    head.position.set(0, 0.82, 0.58);
    var eyeMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    var e1 = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), eyeMat);
    e1.position.set(-0.1, 0.88, 0.81);
    var e2 = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), eyeMat);
    e2.position.set(0.1, 0.88, 0.81);
    g.add(body, head, e1, e2);
    var legs = [];
    [[-0.15, 0.25, 0.34], [0.15, 0.25, 0.34], [-0.15, 0.25, -0.34], [0.15, 0.25, -0.34]].forEach(function(p) {
      var l = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.055, 0.5, 8), furMat);
      l.position.set(p[0], p[1], p[2]);
      g.add(l);
      legs.push(l);
    });
    g.userData = { legs: legs };
    return g;
  }

  function make3DCharacter(THREE, shirtHex, pantsHex) {
    var g = new THREE.Group();
    var skin = new THREE.MeshStandardMaterial({ color: 0xf1c27d });
    var shirt = new THREE.MeshStandardMaterial({ color: shirtHex });
    var pants = new THREE.MeshStandardMaterial({ color: pantsHex });
    var torso = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.88, 18), shirt);
    torso.position.y = 1.38;
    var head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 20, 20), skin);
    head.position.y = 2.08;
    var armL = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.07, 0.72, 12), shirt);
    armL.position.set(-0.36, 1.38, 0);
    var armR = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.07, 0.72, 12), shirt);
    armR.position.set(0.36, 1.38, 0);
    var legL = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.09, 0.88, 14), pants);
    legL.position.set(-0.14, 0.45, 0);
    var legR = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.09, 0.88, 14), pants);
    legR.position.set(0.14, 0.45, 0);
    g.add(torso, head, armL, armR, legL, legR);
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
      isTiger: /tiger|lion|वाघ|सिंह|शेर/.test(t),
      hasHorse: /horse|घोडा|घोड़ा|अश्व/.test(t),
      hasBirds: /bird|crow|eagle|sky|पक्षी|कावळा|गरुड|आकाश|चिड़िया/.test(t),
      hasPolice: /police|siren|पोलीस|पुलिस/.test(t)
    };
  }

  function buildTimeline(rawLines, secPerScene, targetSec) {
    var list = rawLines.map(function(txt, idx) {
      return { text: txt, shot: idx % 3 };
    });
    if (!targetSec || targetSec <= 0) return list.slice(0, 20);
    var needed = Math.ceil(targetSec / secPerScene);
    var out = [];
    for (var i = 0; i < needed; i++) {
      var src = rawLines[i % rawLines.length];
      out.push({ text: src, shot: i % 3 });
    }
    return out;
  }

  function speakClearVoice(text, lang, gender) {
    try {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
        var u = new SpeechSynthesisUtterance(text);
        u.lang = lang || 'hi-IN';
        u.pitch = gender === 'female' ? 1.18 : 0.92;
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
        pitch: gender === 'female' ? 1.18 : 0.92
      }));
    }
  }

  // Cinematic Background Song + Sarvam AI Voice Recorder
  function createMusicAndVoiceEngine() {
    var AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    var ctx = new AudioCtx();
    var dest = ctx.createMediaStreamDestination();

    return {
      ctx: ctx,
      dest: dest,
      playSceneMusicAndVoice: async function(text, lang, gender, sarvamKey, durationSec, isNight) {
        try {
          if (ctx.state === 'suspended') await ctx.resume();
          var now = ctx.currentTime;

          // Cinematic Melodic Background Score (4-note emotional progression)
          var notes = isNight ? [110.0, 130.8, 146.8, 123.5] : [146.8, 185.0, 220.0, 196.0];
          var step = durationSec / notes.length;
          notes.forEach(function(fq, idx) {
            var osc = ctx.createOscillator();
            var pad = ctx.createOscillator();
            var g = ctx.createGain();
            osc.type = 'triangle';
            pad.type = 'sine';
            osc.frequency.setValueAtTime(fq, now + idx * step);
            pad.frequency.setValueAtTime(fq * 2, now + idx * step);
            g.gain.setValueAtTime(0.001, now + idx * step);
            g.gain.linearRampToValueAtTime(0.075, now + idx * step + 0.25);
            g.gain.exponentialRampToValueAtTime(0.002, now + (idx + 1) * step);
            osc.connect(g);
            pad.connect(g);
            g.connect(ctx.destination);
            g.connect(dest);
            osc.start(now + idx * step);
            pad.start(now + idx * step);
            osc.stop(now + (idx + 1) * step);
            pad.stop(now + (idx + 1) * step);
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

    var lamp = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 12), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
    lamp.position.set(0, 0.88, 0.9);
    bike.add(lamp);

    var rider = (heroGLTF && heroGLTF.scene) ? heroGLTF.scene.clone() : make3DCharacter(THREE, 0x2563eb, 0x0f172a);
    rider.scale.set(0.9, 0.9, 0.9);
    rider.position.set(0, 0.55, -0.05);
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
      new THREE.MeshStandardMaterial({ color: 0xf1f5f9, transparent: true, opacity: 0.55 })
    );
    body.position.y = 1.35;
    g.add(body);

    var eyeMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    var e1 = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), eyeMat);
    e1.position.set(-0.15, 1.75, 0.32);
    var e2 = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), eyeMat);
    e2.position.set(0.15, 1.75, 0.32);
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

  stopBtn.onclick = function() {
    cancelRender = true;
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) {}
    if (window.ReactNativeWebView) {
      window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'STOP_SPEAK' }));
    }
    genBtn.disabled = false;
    stopBtn.style.display = 'none';
    setStatus('⏹️ थांबवले! आता नवीन व्हिडिओ बनवू शकता.');
  };

  genBtn.onclick = async function() {
    var story = document.getElementById('storyInput').value.trim();
    if (!story) { setStatus('⚠️ कृपया आधी स्टोरी पेस्ट करा!'); return; }
    if (typeof THREE === 'undefined') { setStatus('⚠️ Three.js लोड होत आहे, २ सेकंद थांबा!'); return; }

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
      var targetSec = parseInt(document.getElementById('targetMinSelect').value, 10) || 64;
      var sarvamKey = document.getElementById('sarvamKey').value.trim();

      setStatus('⏳ 3D मॉडेल्स तयार होत आहेत...');
      var loaded = await Promise.all([
        loadGLTF(THREE, 'hero', "https://cdn.jsdelivr.net/gh/mrdoob/three.js@r128/examples/models/gltf/Soldier.glb"),
        loadGLTF(THREE, 'char2', "https://cdn.jsdelivr.net/gh/mrdoob/three.js@r128/examples/models/gltf/RobotExpressive/RobotExpressive.glb"),
        loadGLTF(THREE, 'horse', "https://cdn.jsdelivr.net/gh/mrdoob/three.js@r128/examples/models/gltf/Horse.glb"),
        loadGLTF(THREE, 'bird', "https://cdn.jsdelivr.net/gh/mrdoob/three.js@r128/examples/models/gltf/Flamingo.glb")
      ]);
      var heroGLTF = loaded[0], char2GLTF = loaded[1], horseGLTF = loaded[2], birdGLTF = loaded[3];

      var glCanvas = document.getElementById('glCanvas');
      var subCanvas = document.getElementById('subCanvas');
      var subCtx = subCanvas.getContext('2d');

      if (ratio === '9:16') {
        glCanvas.width = 480; glCanvas.height = 854;
        subCanvas.width = 480; subCanvas.height = 854;
      } else {
        glCanvas.width = 854; glCanvas.height = 480;
        subCanvas.width = 854; subCanvas.height = 480;
      }

      // Direct Visible Canvas WebGLRenderer (100% Bright 3D Output, Zero Black Screen!)
      if (!renderer) {
        renderer = new THREE.WebGLRenderer({ canvas: glCanvas, antialias: true, preserveDrawingBuffer: true });
      }
      renderer.setSize(glCanvas.width, glCanvas.height, false);

      // Composite canvas for recording 3D + Subtitles together
      var recCanvas = document.createElement('canvas');
      recCanvas.width = glCanvas.width;
      recCanvas.height = glCanvas.height;
      var recCtx = recCanvas.getContext('2d');

      var raw = story.split(/[.!?।\\n]+/).map(function(s){ return s.trim(); }).filter(function(s){ return s.length > 2; });
      var baseLines = raw.length ? raw : [story];
      var timeline = buildTimeline(baseLines, secPerScene, targetSec);
      var totalSeconds = timeline.length * secPerScene;

      var scenesBox = document.getElementById('scenesBox');
      scenesBox.innerHTML = '';
      for (var k = 0; k < timeline.length; k++) {
        var info = analyzeScene(timeline[k].text);
        var d = document.createElement('div');
        d.className = 'scene-item';
        d.innerText = 'सीन ' + (k + 1) + ' (' + secPerScene + 's) [' + info.world.toUpperCase() + ']: ' + timeline[k].text;
        scenesBox.appendChild(d);
      }

      var audioEngine = createMusicAndVoiceEngine();
      var chunks = [];
      try {
        var vStream = recCanvas.captureStream(24);
        if (audioEngine && audioEngine.dest) {
          audioEngine.dest.stream.getAudioTracks().forEach(function(tr) { vStream.addTrack(tr); });
        }
        recorder = new MediaRecorder(vStream);
        recorder.ondataavailable = function(e) { if (e.data && e.data.size > 0) chunks.push(e.data); };
        recorder.onstop = function() {
          if (!cancelRender && chunks.length > 0) {
            finalBlob = new Blob(chunks, { type: 'video/webm' });
            setStatus('✅ ' + totalSeconds + ' सेकंदांचा 3D व्हिडिओ रेडी! खालील हिरवे सेव्ह बटण दाबा.');
          }
        };
        recorder.start(500);
      } catch (e) { recorder = null; }

      var fps = 24;
      for (var s = 0; s < timeline.length; s++) {
        if (cancelRender) break;
        var item = timeline[s];
        var lineText = item.text;
        var sc = analyzeScene(lineText);
        setStatus('🎬 सीन ' + (s + 1) + '/' + timeline.length + ' (' + ((s + 1) * secPerScene) + 's/' + totalSeconds + 's)...');

        speakClearVoice(lineText, voiceLang, voiceGender);
        if (audioEngine) {
          await audioEngine.playSceneMusicAndVoice(lineText, voiceLang, voiceGender, sarvamKey, secPerScene, sc.isNight);
        }

        var scene3D = new THREE.Scene();
        var skyHex = sc.world === 'room' ? 0x1e293b : (sc.isNight ? 0x0f172a : (sc.isSunset ? 0xf97316 : 0x38bdf8));
        scene3D.background = new THREE.Color(skyHex);
        scene3D.fog = new THREE.FogExp2(skyHex, sc.isNight ? 0.022 : 0.01);

        var camera = new THREE.PerspectiveCamera(48, glCanvas.width / glCanvas.height, 0.1, 100);

        // Bright Studio 3-Point Lighting so characters always pop clearly
        var hemiLight = new THREE.HemisphereLight(0xffffff, 0x334155, 1.45);
        var dirLight = new THREE.DirectionalLight(0xfffbeb, 1.85);
        dirLight.position.set(4, 10, 7);
        var frontFill = new THREE.DirectionalLight(0x93c5fd, 0.85);
        frontFill.position.set(-4, 4, 8);
        scene3D.add(hemiLight, dirLight, frontFill);

        var groundMap = {
          road_bike: 0x334155, road_car: 0x334155, room: 0x57534e,
          water: 0x0284c7, fort: 0x92400e, city: 0x475569,
          graveyard: 0x374151, forest: 0x065f46, village: 0x16a34a
        };
        var ground = new THREE.Mesh(new THREE.PlaneGeometry(45, 90), new THREE.MeshStandardMaterial({ color: groundMap[sc.world] || 0x16a34a }));
        ground.rotation.x = -Math.PI / 2;
        scene3D.add(ground);

        var movingProps = [];
        if (sc.world === 'room') {
          var backWall = new THREE.Mesh(new THREE.BoxGeometry(10, 6, 0.3), new THREE.MeshStandardMaterial({ color: 0x475569 }));
          backWall.position.set(0, 3, -3.5);
          var door = new THREE.Mesh(new THREE.BoxGeometry(1.6, 3.2, 0.2), new THREE.MeshStandardMaterial({ color: 0x78350f }));
          door.position.set(1.8, 1.6, -3.3);
          scene3D.add(backWall, door);
        } else if (sc.world === 'fort') {
          var fortWall = new THREE.Mesh(new THREE.BoxGeometry(14, 5, 1.2), new THREE.MeshStandardMaterial({ color: 0xb45309 }));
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
              propMesh = new THREE.Mesh(new THREE.BoxGeometry(1.8, bh, 1.8), new THREE.MeshStandardMaterial({ color: 0x64748b }));
              propMesh.position.set((t % 2 === 0 ? -3.8 : 3.8), bh / 2, -t * 4.2);
            } else if (sc.world === 'graveyard') {
              propMesh = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.3, 0.25), new THREE.MeshStandardMaterial({ color: 0x94a3b8 }));
              propMesh.position.set((t % 2 === 0 ? -3.2 : 3.2), 0.65, -t * 3.5);
            } else {
              propMesh = new THREE.Mesh(new THREE.ConeGeometry(0.9, 3.6, 8), new THREE.MeshStandardMaterial({ color: sc.isNight ? 0x065f46 : 0x15803d }));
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
          var heroObj = (heroGLTF && heroGLTF.scene) ? heroGLTF.scene.clone() : make3DCharacter(THREE, 0x2563eb, 0x1e3a8a);
          heroObj.scale.set(1.25, 1.25, 1.25);
          heroObj.rotation.y = Math.PI;
          heroObj.position.set(-0.45, 0, 0.4);
          scene3D.add(heroObj);
          if (heroGLTF && heroGLTF.animations && heroGLTF.animations.length > 0) {
            var m1 = new THREE.AnimationMixer(heroObj);
            var clip1 = heroGLTF.animations[3] || heroGLTF.animations[1] || heroGLTF.animations[0];
            m1.clipAction(clip1).play();
            mixers.push(m1);
          }
        }

        if (sc.hasFemale || sc.hasGroup) {
          var c2Src = (char2GLTF && char2GLTF.scene) ? char2GLTF : heroGLTF;
          var char2 = (c2Src && c2Src.scene) ? c2Src.scene.clone() : make3DCharacter(THREE, 0xec4899, 0x831843);
          if (c2Src === char2GLTF) {
            char2.scale.set(0.45, 0.45, 0.45);
            char2.rotation.y = 0;
          } else {
            char2.scale.set(1.2, 1.2, 1.2);
            char2.rotation.y = Math.PI;
          }
          char2.position.set(0.8, 0, 0.45);
          scene3D.add(char2);
          if (c2Src && c2Src.animations && c2Src.animations.length > 0) {
            var m2 = new THREE.AnimationMixer(char2);
            m2.clipAction(c2Src.animations[0]).play();
            mixers.push(m2);
          }
        }

        if (sc.hasGhost) {
          ghostObj = build3DGhost(THREE);
          ghostObj.position.set(1.2, 0.3, -0.8);
          scene3D.add(ghostObj);
        }

        if (sc.hasAnimal) {
          animalObj = buildClean3DAnimal(THREE, sc.isTiger);
          animalObj.position.set(-1.1, 0, 0.9);
          scene3D.add(animalObj);
        }

        if (sc.hasHorse && horseGLTF && horseGLTF.scene) {
          horseObj = horseGLTF.scene.clone();
          horseObj.scale.set(0.011, 0.011, 0.011);
          horseObj.position.set(1.0, 0, 0.5);
          scene3D.add(horseObj);
          if (horseGLTF.animations && horseGLTF.animations.length > 0) {
            var m4 = new THREE.AnimationMixer(horseObj);
            m4.clipAction(horseGLTF.animations[0]).play();
            mixers.push(m4);
          }
        }

        if (sc.hasBirds && birdGLTF && birdGLTF.scene) {
          birdObj = birdGLTF.scene.clone();
          birdObj.scale.set(0.016, 0.016, 0.016);
          birdObj.position.set(0, 2.9, -0.8);
          scene3D.add(birdObj);
          if (birdGLTF.animations && birdGLTF.animations.length > 0) {
            var m5 = new THREE.AnimationMixer(birdObj);
            m5.clipAction(birdGLTF.animations[0]).play();
            mixers.push(m5);
          }
        }

        var totalFrames = secPerScene * fps;
        for (var f = 0; f < totalFrames; f++) {
          if (cancelRender) break;
          mixers.forEach(function(mx) { mx.update(0.04); });

          // Pro 3-Angle Cinema Camera System
          var p = f / totalFrames;
          if (item.shot === 0) {
            // Angle 1: Smooth Hero Tracking Dolly-In
            camera.position.set(Math.sin(p * Math.PI) * 1.1, 2.1, 5.8 - p * 1.1);
            camera.lookAt(0, 1.25, 0.2);
          } else if (item.shot === 1) {
            // Angle 2: Dramatic Right-to-Left Side Pan
            camera.position.set(2.4 - p * 4.8, 2.3, 4.9);
            camera.lookAt(0, 1.3, 0.2);
          } else {
            // Angle 3: Low-Angle Epic Hero Close-Up
            camera.position.set(-1.3 + p * 2.6, 1.55, 4.3);
            camera.lookAt(0, 1.45, 0.2);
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

          if (ghostObj) ghostObj.position.y = 0.4 + Math.sin(f * 0.12) * 0.25;
          if (animalObj) {
            animalObj.position.x = -1.1 + Math.sin(f * 0.07) * 0.75;
            animalObj.userData.legs.forEach(function(l, li) {
              l.rotation.x = Math.sin(f * 0.4 + li) * 0.5;
            });
          }
          if (horseObj) horseObj.position.x = 1.0 - Math.sin(f * 0.05) * 0.7;
          if (birdObj) {
            birdObj.position.x = Math.sin(f * 0.05) * 2.0;
            birdObj.position.y = 2.9 + Math.cos(f * 0.07) * 0.3;
          }

          renderer.render(scene3D, camera);

          subCtx.clearRect(0, 0, subCanvas.width, subCanvas.height);
          var grad = subCtx.createLinearGradient(0, subCanvas.height * 0.68, 0, subCanvas.height);
          grad.addColorStop(0, 'rgba(0,0,0,0)');
          grad.addColorStop(1, 'rgba(0,0,0,0.92)');
          subCtx.fillStyle = grad;
          subCtx.fillRect(0, subCanvas.height * 0.68, subCanvas.width, subCanvas.height * 0.32);

          var fs = ratio === '9:16' ? 24 : 22;
          subCtx.font = 'bold ' + fs + 'px sans-serif';
          subCtx.textAlign = 'center';
          subCtx.lineWidth = 5;
          subCtx.strokeStyle = '#000000';
          subCtx.fillStyle = '#fde047';
          wrapLines(subCtx, lineText, subCanvas.width / 2, subCanvas.height * 0.83, subCanvas.width * 0.86, fs + 9);

          recCtx.drawImage(glCanvas, 0, 0, recCanvas.width, recCanvas.height);
          recCtx.drawImage(subCanvas, 0, 0, recCanvas.width, recCanvas.height);

          await new Promise(function(res) { setTimeout(res, 40); });
        }
      }

      if (recorder && recorder.state !== 'inactive') {
        recorder.stop();
      }
    } finally {
      genBtn.disabled = false;
      stopBtn.style.display = 'none';
    }
  };

  saveBtn.onclick = function() {
    if (!finalBlob) {
      setStatus('⚠️ आधी वरील निळे बटण दाबून व्हिडिओ पूर्ण तयार होऊ द्या!');
      return;
    }
    setStatus('⏳ व्हिडिओ फोनच्या गॅलरीमध्ये सेव्ह होत आहे...');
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

  const sendModelsToWebView = async () => {
    try {
      const items = [
        { key: 'hero', mod: require('./assets/models/hero.glb') },
        { key: 'char2', mod: require('./assets/models/char2.glb') },
        { key: 'horse', mod: require('./assets/models/horse.glb') },
        { key: 'bird', mod: require('./assets/models/bird.glb') },
      ];
      for (const it of items) {
        const asset = Asset.fromModule(it.mod);
        await asset.downloadAsync();
        if (asset.localUri) {
          const b64 = await FileSystem.readAsStringAsync(asset.localUri, {
            encoding: FileSystem.EncodingType.Base64,
          });
          if (webRef.current && b64) {
            webRef.current.injectJavaScript(
              `window.receiveOfflineModel && window.receiveOfflineModel("${it.key}", "${b64}"); true;`
            );
          }
        }
      }
    } catch (e) {}
  };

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
        const fileUri = FileSystem.documentDirectory + 'YASH_3D_Cinema_' + Date.now() + '.webm';
        await FileSystem.writeAsStringAsync(fileUri, data.base64, {
          encoding: FileSystem.EncodingType.Base64,
        });

        try {
          const perm = await MediaLibrary.requestPermissionsAsync();
          if (perm.status === 'granted') {
            await MediaLibrary.saveToLibraryAsync(fileUri);
            Alert.alert('✅ सेव्ह झाले!', 'तुमचा 3D व्हिडिओ फोनच्या Gallery / Movies फोल्डरमध्ये सेव्ह झाला आहे!');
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
      <StatusBar barStyle="light-content" backgroundColor="#020617" />
      <WebView
        ref={webRef}
        source={{ html: HTML_PAGE }}
        injectedJavaScript={ENGINE_JS}
        onLoadEnd={sendModelsToWebView}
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
