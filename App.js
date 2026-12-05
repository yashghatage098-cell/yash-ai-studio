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
  body { margin: 0; padding: 14px; background: #020617; color: #f8fafc; }
  .header { text-align: center; padding: 8px 0 12px; border-bottom: 1px solid #1e293b; margin-bottom: 12px; }
  .header h1 { margin: 0; font-size: 19px; color: #38bdf8; }
  .header p { margin: 4px 0 0; font-size: 11px; color: #94a3b8; }
  .card { background: #0f172a; border: 1px solid #1e293b; border-radius: 14px; padding: 14px; margin-bottom: 12px; }
  label { display: block; font-size: 12px; color: #cbd5e1; margin-bottom: 6px; font-weight: 600; }
  textarea, input { width: 100%; background: #1e293b; color: #fff; border: 1px solid #334155; border-radius: 10px; padding: 10px; font-size: 13px; }
  textarea { height: 115px; font-size: 14px; line-height: 1.4; }
  .row { display: flex; gap: 10px; margin-top: 10px; }
  .col { flex: 1; }
  select { width: 100%; padding: 10px; background: #1e293b; color: #fff; border: 1px solid #334155; border-radius: 10px; font-size: 13px; }
  .btn { width: 100%; padding: 14px; border: none; border-radius: 10px; font-size: 15px; font-weight: bold; margin-top: 10px; }
  .btn-primary { background: linear-gradient(135deg, #0284c7, #2563eb); color: #fff; }
  .btn-danger { background: #dc2626; color: #fff; display: none; }
  .btn-success { background: #16a34a; color: #fff; }
  .status { margin-top: 10px; font-size: 13px; color: #fbbf24; text-align: center; font-weight: bold; }
  .stage { position: relative; width: 100%; display: flex; justify-content: center; margin-top: 10px; }
  .canvas-box { position: relative; border-radius: 12px; overflow: hidden; border: 2px solid #38bdf8; background: #0f172a; }
  canvas { display: block; max-width: 100%; height: auto; }
  #subCanvas { position: absolute; top: 0; left: 0; width: 100%; height: 100%; pointer-events: none; }
  .scene-item { background: #1e293b; padding: 8px 10px; border-radius: 8px; font-size: 12px; border-left: 3px solid #38bdf8; margin-top: 8px; }
</style>
</head>
<body>
  <div class="header">
    <h1>🎬 YASH AI Story & 3D Cinema Studio</h1>
    <p>2D Folklore Storybook Art + 3D Toon Cinema • Dynamic Music + Voice</p>
  </div>
  <div class="card">
    <label>१. तुमची कोणतीही स्टोरी इथे पेस्ट करा (मराठी / हिंदी / English):</label>
    <textarea id="storyInput" placeholder="विक्रम-वेताळ, ऐतिहासिक, हॉरर, कॉमेडी किंवा मोटिव्हेशनल स्टोरी इथे पेस्ट करा..."></textarea>

    <div style="margin-top: 10px;">
      <label>🎨 व्हिडिओ स्टाईल मोड निवडा:</label>
      <select id="studioModeSelect">
        <option value="storybook" selected>✨ 2D Folklore Storybook Art (Pro Ink + Motion)</option>
        <option value="3d_toon">🎬 3D Toon Cinema</option>
      </select>
    </div>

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
      <label>६. Sarvam AI Voice Key (ऐच्छिक — खऱ्या मानवी आवाजासाठी):</label>
      <input id="sarvamKey" type="password" placeholder="रिकामे ठेवले तरी इनबिल्ट व्हॉइस + म्युझिक चालेल" />
    </div>

    <button class="btn btn-primary" id="genBtn">🎬 व्हिडिओ तयार करा (8s सीन + व्हॉइस + म्युझिक)</button>
    <button class="btn btn-danger" id="stopBtn">⏹️ थांबवा / रिसेट करा</button>
    <div class="status" id="statusText">✅ स्टुडिओ रेडी! कोणतीही स्टोरी पेस्ट करून वरचे निळे बटण दाबा.</div>
  </div>

  <div class="card">
    <label>📺 लाईव्ह व्हिडिओ प्रिव्ह्यू:</label>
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
  if (window.__yashFreshStudio) return;
  window.__yashFreshStudio = true;

  var finalBlob = null;
  var cancelRender = false;
  var renderer = null;

  var genBtn = document.getElementById('genBtn');
  var stopBtn = document.getElementById('stopBtn');
  var saveBtn = document.getElementById('saveBtn');
  var statusText = document.getElementById('statusText');

  function setStatus(m) { statusText.innerText = m; }

  // 1. Smart Priority Story Parser (Marathi / Hindi / English)
  function analyzeAnyStoryLine(text) {
    var t = " " + text.toLowerCase().replace(/[.,!?।]/g, " ") + " ";

    var hasBike = /(bike|motorcycle|scooty|बाईक|दुचाकी|मोटरसायकल|स्कूटी)/.test(t);
    var hasCar = /(car|jeep|police|bus|truck|ambulance|गाडी|कार|पोलीस|जीप|बस|ट्रक)/.test(t);
    var hasPolice = /(police|siren|पोलीस|पुलिस)/.test(t);

    var world = 'village';
    if (hasBike) world = 'road_bike';
    else if (hasCar) world = 'road_car';
    else if (/(space|moon|planet|rocket|astronaut|अंतराळ|ग्रह|रॉकेट|चांद|अंतरिक्ष)/.test(t)) world = 'space';
    else if (/(snow|ice|winter|himalaya|बर्फ|हिमालय|थंडी)/.test(t)) world = 'snow';
    else if (/(temple|mandir|मंदिर|देवळात|पूजा)/.test(t)) world = 'temple';
    else if (/(fort|king|war|sword|shivaji|maharaj|vikram|battle|किल्ला|गड|राजा|महाराज|विक्रम|युद्ध|मावळे|राजवाडा|महल)/.test(t)) world = 'fort';
    else if (/(sea|ocean|beach|boat|river|lake|ship|समुद्र|नदी|किनारा|बोट|तलाव|जहाज)/.test(t)) world = 'water';
    else if (/(grave|smashan|cave|cemetery|स्मशान|श्मशान|गुहा|कब्र)/.test(t)) world = 'graveyard';
    else if (/(inside room|bedroom|kitchen|door|bed|school|office|hospital|खोली|खोलीत|दार|दरवाजा|शाळा|ऑफिस|दवाखाना)/.test(t)) world = 'room';
    else if (/(forest|jungle|mountain|tree|wild|जंगल|जंगलातील|डोंगर|वन)/.test(t)) world = 'forest';
    else if (/(city|building|market|station|mall|शहर|इमारत|बाजार|बिल्डिंग)/.test(t)) world = 'city';

    var heroRole = 'hero';
    if (/(king|maharaj|raja|prince|vikram|राजा|महाराज|विक्रम|राजकुमार)/.test(t)) heroRole = 'king';
    else if (hasPolice) heroRole = 'police';
    else if (/(old man|grandpa|grandfather|grandma|grandmother|आज्जी|आजी|आजोबा|म्हातारा|म्हातारी|वृद्ध|दादाजी|दादी)/.test(t)) heroRole = 'elder';
    else if (/(sage|sadhu|monk|guru|baba|साधू|ऋषी|गुरुजी|बाबा|संन्यासी)/.test(t)) heroRole = 'sage';
    else if (/(boy|child|kid|son|student|मुलगा|बाळ|विद्यार्थी|लड़का|बच्चा)/.test(t)) heroRole = 'kid';
    else if (/(thief|criminal|demon|villain|चोर|गुन्हेगार|राक्षस|डाकू)/.test(t)) heroRole = 'villain';

    var secondRole = null;
    if (/\s(girl|woman|she|her|mother|sister|wife|queen|मुलगी|मुलीने|स्त्री|बायको|आई|बहीण|राणी|लड़की|औरत)\s/.test(t)) secondRole = 'female';
    else if (/\s(old man|grandpa|grandma|आज्जी|आजी|आजोबा|म्हातारा|म्हातारी)\s/.test(t)) secondRole = 'elder';
    else if (/\s(sage|sadhu|guru|साधू|ऋषी|गुरुजी)\s/.test(t)) secondRole = 'sage';
    else if (/\s(thief|enemy|villain|चोर|शत्रू|दुश्मन)\s/.test(t)) secondRole = 'villain';
    else if (/\s(people|crowd|friend|friends|brother|two|men|army|soldier|soldiers|मित्र|भाऊ|दोघे|मावळे|लोक|सैनिक|दोस्त)\s/.test(t)) secondRole = 'hero';

    var animalType = null;
    if (/(tiger|lion|वाघ|वाघाने|सिंह|शेर)/.test(t)) animalType = 'tiger';
    else if (/(dog|wolf|fox|कुत्रा|कुत्र्याने|लांडगा|कुत्ता|भेड़िया)/.test(t)) animalType = 'dog';

    var horseType = null;
    if (/(white horse|पांढरा घोडा|पांढऱ्या घोड्या|सफेद घोड़ा)/.test(t)) horseType = 'white_horse';
    else if (/(horse|घोडा|घोड्यावरून|घोड़ा|अश्व)/.test(t)) horseType = 'horse';

    var emotion = 'neutral';
    if (/(scared|fear|afraid|terrified|trembling|घाबरला|घाबरली|भीती|थथर|डर गया)/.test(t)) emotion = 'scared';
    else if (/(cry|crying|tears|weep|sad|रडू|रडत|अश्रू|दुःखी|रोने)/.test(t)) emotion = 'crying';
    else if (/(angry|furious|shout|rage|रागाने|संताप|ओरडला|गुस्सा)/.test(t)) emotion = 'angry';
    else if (/(happy|laugh|smile|joy|आनंद|हसू|खुश|हंसने)/.test(t)) emotion = 'happy';

    return {
      world: world,
      heroRole: heroRole,
      secondRole: secondRole,
      animalType: animalType,
      horseType: horseType,
      isNight: /(night|dark|midnight|ghost|moon|scary|horror|vetal|amavasya|रात्र|रात्री|अंधार|काळोख|काळोख्या|अमावस्या|अमावस्येच्या|भूत|वेताळ|रात|भयानक)/.test(t),
      hasWell: /(well|vihir|विहीर|विहिरी|विहिरीच्या|विहिरीजवळ|कुआं)/.test(t),
      hasFog: /(fog|mist|smoke|धुके|धुकं|दाट धुके|कोहरा)/.test(t),
      hasWhiteSaree: /(white saree|saree|पांढऱ्या साडी|पांढरी साडी|साडीतील|सफेद साड़ी)/.test(t),
      isBackView: /(back|turned away|पाठमोरी|मागे वळून|पीठ)/.test(t),
      hasCycle: /(cycle|bicycle|सायकल|सायकलवरून|सायकलीवर|साइकिल)/.test(t),
      hasBall: /(ball|football|cricket|चेंडू|बॉल|गेंद)/.test(t),
      hasRain: /(rain|storm|thunder|lightning|पाऊस|पावसात|वादळ|वीज|बारिश)/.test(t),
      hasTreasure: /(treasure|gold|money|coins|खजिना|सोने|सोन्याचे|पैसे|नाणी|खजाना)/.test(t),
      emotion: emotion,
      isSunset: /(evening|sunset|dusk|morning|sunrise|संध्याकाळ|सूर्यास्त|सकाळ|शाम|सुबह)/.test(t),
      hasGhost: /(ghost|demon|shadow|spirit|witch|vetal|भूत|भुताने|वेताळ|सावली|आत्मा|चुड़ैल)/.test(t),
      hasPolice: hasPolice,
      hasFire: /(fire|torch|flame|आग|मशाल|शेकोटी|अग्नि)/.test(t),
      isFallen: /(fell|fall|crash|accident|पडला|पडली|कोसळला|घसरला|गिर गया)/.test(t),
      mood: /(ghost|night|dark|scary|horror|vetal|भूत|वेताळ|रात्र|अंधार|भयानक|रात)/.test(t) ? 'horror'
          : (/(run|fast|attack|fight|bark|police|war|sword|धावत|वेगाने|भुंकत|हल्ला|युद्ध|ब्रेक|भाग)/.test(t) ? 'action'
          : (/(sad|cry|help|hurt|poor|fell|रड|मदत|दुःख|जखमी|पडला|गरीब)/.test(t) ? 'sad' : 'happy'))
    };
  }

  // 2. Pro 3D Builders (for 3D Toon Cinema Mode)
  function make3DHuman(THREE, role) {
    var g = new THREE.Group();
    var palettes = {
      hero:    { shirt: 0x1d4ed8, pants: 0x1e293b, skin: 0xe0a978, scale: 1.0, crown: false, isFem: false },
      female:  { shirt: 0xdb2777, pants: 0x701a75, skin: 0xf1c29b, scale: 0.94, crown: false, isFem: true },
      kid:     { shirt: 0x059669, pants: 0x064e3b, skin: 0xe0a978, scale: 0.72, crown: false, isFem: false },
      king:    { shirt: 0xea580c, pants: 0x7c2d12, skin: 0xe0a978, scale: 1.06, crown: true, isFem: false },
      police:  { shirt: 0xb45309, pants: 0x78350f, skin: 0xe0a978, scale: 1.02, crown: false, isFem: false },
      villain: { shirt: 0x18181b, pants: 0x09090b, skin: 0xa1a1aa, scale: 1.05, crown: false, isFem: false }
    };
    var cfg = palettes[role] || palettes.hero;
    var skin = new THREE.MeshStandardMaterial({ color: cfg.skin, roughness: 0.55 });
    var shirt = new THREE.MeshStandardMaterial({ color: cfg.shirt, roughness: 0.5 });
    var pants = new THREE.MeshStandardMaterial({ color: cfg.pants, roughness: 0.6 });
    var hairMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.8 });
    var shoeMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.35 });
    var whiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    var pupilMat = new THREE.MeshBasicMaterial({ color: role === 'villain' ? 0xef4444 : 0x090d16 });

    var torso = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.23, 0.86, 22), shirt);
    torso.position.y = 1.4;
    var shoulderCap = new THREE.Mesh(new THREE.SphereGeometry(0.315, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.5), shirt);
    shoulderCap.scale.set(1.15, 0.55, 0.85);
    shoulderCap.position.y = 1.78;
    var collar = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.03, 8, 18), whiteMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 1.84;

    if (cfg.isFem) {
      var skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.44, 0.52, 20), shirt);
      skirt.position.y = 0.88;
      g.add(skirt);
    }

    var belt = new THREE.Mesh(new THREE.CylinderGeometry(0.265, 0.265, 0.09, 20), shoeMat);
    belt.position.y = 0.98;
    var buckle = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.09, 0.05), new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.8 }));
    buckle.position.set(0, 0.98, 0.25);

    var headGroup = new THREE.Group();
    headGroup.position.y = 2.13;
    var head = new THREE.Mesh(new THREE.SphereGeometry(0.27, 24, 24), skin);
    var hair = new THREE.Mesh(new THREE.SphereGeometry(0.285, 22, 18, 0, Math.PI * 2, 0, Math.PI * 0.48), hairMat);
    hair.rotation.x = -0.28;
    hair.position.set(0, 0.055, -0.025);
    var quiff = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.2, 10), hairMat);
    quiff.rotation.x = 0.55;
    quiff.position.set(0, 0.31, 0.12);
    headGroup.add(head, hair, quiff);

    var eyeWhiteL = new THREE.Mesh(new THREE.SphereGeometry(0.038, 12, 12), whiteMat);
    eyeWhiteL.scale.set(1.15, 0.78, 0.6);
    eyeWhiteL.position.set(-0.09, 0.03, 0.252);
    var pupilL = new THREE.Mesh(new THREE.SphereGeometry(0.021, 10, 10), pupilMat);
    pupilL.position.set(-0.09, 0.03, 0.272);

    var eyeWhiteR = new THREE.Mesh(new THREE.SphereGeometry(0.038, 12, 12), whiteMat);
    eyeWhiteR.scale.set(1.15, 0.78, 0.6);
    eyeWhiteR.position.set(0.09, 0.03, 0.252);
    var pupilR = new THREE.Mesh(new THREE.SphereGeometry(0.021, 10, 10), pupilMat);
    pupilR.position.set(0.09, 0.03, 0.272);

    var nose = new THREE.Mesh(new THREE.ConeGeometry(0.034, 0.085, 10), skin);
    nose.rotation.x = Math.PI / 2;
    nose.position.set(0, -0.02, 0.28);
    var mouth = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.024, 0.02), new THREE.MeshBasicMaterial({ color: 0x991b1b }));
    mouth.position.set(0, -0.1, 0.25);
    headGroup.add(eyeWhiteL, pupilL, eyeWhiteR, pupilR, nose, mouth);

    if (cfg.crown) {
      var crown = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.24, 14), new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.75 }));
      crown.position.y = 0.31;
      headGroup.add(crown);
    }

    var armL = new THREE.Group();
    var armLMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.068, 0.7, 14), shirt);
    armLMesh.position.y = -0.34;
    var handL = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 12), skin);
    handL.position.y = -0.7;
    armL.add(armLMesh, handL);
    armL.position.set(-0.39, 1.76, 0);

    var armR = new THREE.Group();
    var armRMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.068, 0.7, 14), shirt);
    armRMesh.position.y = -0.34;
    var handR = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 12), skin);
    handR.position.y = -0.7;
    armR.add(armRMesh, handR);
    armR.position.set(0.39, 1.76, 0);

    var legL = new THREE.Group();
    var legLMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.088, 0.84, 14), pants);
    legLMesh.position.y = -0.42;
    var shoeL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.13, 0.34), shoeMat);
    shoeL.position.set(0, -0.86, 0.06);
    legL.add(legLMesh, shoeL);
    legL.position.set(-0.14, 0.94, 0);

    var legR = new THREE.Group();
    var legRMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.088, 0.84, 14), pants);
    legRMesh.position.y = -0.42;
    var shoeR = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.13, 0.34), shoeMat);
    shoeR.position.set(0, -0.86, 0.06);
    legR.add(legRMesh, shoeR);
    legR.position.set(0.14, 0.94, 0);

    g.add(torso, shoulderCap, collar, belt, buckle, headGroup, armL, armR, legL, legR);
    g.scale.set(cfg.scale, cfg.scale, cfg.scale);
    g.userData = { armL: armL, armR: armR, legL: legL, legR: legR, mouth: mouth };
    return g;
  }

  function make3DAnimal(THREE, type) {
    var g = new THREE.Group();
    var colorHex = type === 'tiger' ? 0xea580c : (type === 'horse' ? 0x78350f : (type === 'white_horse' ? 0xf1f5f9 : 0x334155));
    var scaleMult = (type === 'horse' || type === 'white_horse') ? 1.45 : (type === 'tiger' ? 1.15 : 0.92);
    var mat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.55 });
    var darkMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.6 });
    var body = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.46, 1.08), mat);
    body.position.y = 0.62;
    var head = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.34, 0.46), mat);
    head.position.set(0, 0.98, 0.68);
    var tail = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.025, 0.55, 8), mat);
    tail.rotation.x = 0.6;
    tail.position.set(0, 0.82, -0.65);
    g.add(body, head, tail);
    var legs = [];
    [[-0.16, 0.26, 0.38], [0.16, 0.26, 0.38], [-0.16, 0.26, -0.38], [0.16, 0.26, -0.38]].forEach(function(p) {
      var l = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.055, 0.54, 8), mat);
      l.position.set(p[0], p[1], p[2]);
      g.add(l);
      legs.push(l);
    });
    g.scale.set(scaleMult, scaleMult, scaleMult);
    g.userData = { legs: legs, tail: tail };
    return g;
  }

  function make3DBike(THREE) {
    var bike = new THREE.Group();
    var bodyMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, metalness: 0.65, roughness: 0.25 });
    var wheelMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.8 });
    var chassis = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.36, 1.45), bodyMat);
    chassis.position.y = 0.68;
    var wFront = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.11, 12, 24), wheelMat);
    wFront.rotation.y = Math.PI / 2;
    wFront.position.set(0, 0.42, 0.85);
    var wBack = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.11, 12, 24), wheelMat);
    wBack.rotation.y = Math.PI / 2;
    wBack.position.set(0, 0.42, -0.85);
    var rider = make3DHuman(THREE, 'hero');
    rider.scale.set(0.84, 0.84, 0.84);
    rider.position.set(0, 0.24, -0.25);
    rider.userData.legL.rotation.x = -0.85;
    rider.userData.legR.rotation.x = -0.85;
    rider.userData.armL.rotation.x = -0.95;
    rider.userData.armR.rotation.x = -0.95;
    bike.add(chassis, wFront, wBack, rider);
    bike.userData = { wFront: wFront, wBack: wBack };
    return bike;
  }

  function make3DCar(THREE, isPolice) {
    var car = new THREE.Group();
    var bodyMat = new THREE.MeshStandardMaterial({ color: isPolice ? 0xf8fafc : 0x0284c7, metalness: 0.6 });
    var lower = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.6, 3.4), bodyMat);
    lower.position.y = 0.62;
    var wheels = [];
    [[-0.88, 0.38, 1.1], [0.88, 0.38, 1.1], [-0.88, 0.38, -1.1], [0.88, 0.38, -1.1]].forEach(function(pos) {
      var w = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.25, 18), new THREE.MeshStandardMaterial({ color: 0x090d16 }));
      w.rotation.z = Math.PI / 2;
      w.position.set(pos[0], pos[1], pos[2]);
      car.add(w);
      wheels.push(w);
    });
    car.add(lower);
    car.userData = { wheels: wheels };
    return car;
  }

  function make3DGhost(THREE) {
    var g = new THREE.Group();
    var body = new THREE.Mesh(new THREE.ConeGeometry(0.58, 1.95, 24), new THREE.MeshStandardMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.72 }));
    body.position.y = 1.4;
    g.add(body);
    return g;
  }

  // 3. Ultra-Detailed 2D Indian Folklore Illustration Engine (Story-Accurate + Natural Characters)
  function drawFolkloreIllustration(ctx, w, h, scInfo, p, shot) {
    ctx.save();
    var zoom = 1.0 + (shot === 0 ? p * 0.09 : (shot === 1 ? (1 - p) * 0.09 : 0.06));
    var panX = shot === 1 ? (p - 0.5) * 20 : (shot === 2 ? (0.5 - p) * 20 : 0);
    ctx.translate(w / 2 + panX, h / 2);
    ctx.scale(zoom, zoom);
    ctx.translate(-w / 2, -h / 2);

    // 1. Sky / Atmosphere (Amavasya Dark Night vs Moonlit Night vs Golden Day)
    var bgGrad = ctx.createLinearGradient(0, 0, 0, h);
    if (scInfo.world === 'room' || scInfo.world === 'fort' || scInfo.world === 'temple') {
      bgGrad.addColorStop(0, '#ead4b0');
      bgGrad.addColorStop(1, '#c29f6d');
    } else if (scInfo.isNight) {
      bgGrad.addColorStop(0, '#040711');
      bgGrad.addColorStop(0.55, '#0f172a');
      bgGrad.addColorStop(1, '#1e293b');
    } else if (scInfo.isSunset) {
      bgGrad.addColorStop(0, '#7c2d12');
      bgGrad.addColorStop(0.5, '#ea580c');
      bgGrad.addColorStop(1, '#fde047');
    } else {
      bgGrad.addColorStop(0, '#fef3c7');
      bgGrad.addColorStop(0.6, '#fde68a');
      bgGrad.addColorStop(1, '#f59e0b');
    }
    ctx.fillStyle = bgGrad;
    ctx.fillRect(-30, -30, w + 60, h + 60);

    ctx.strokeStyle = '#090d16';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // 2. Background Architecture or Nature
    if (scInfo.world === 'room' || scInfo.world === 'fort' || scInfo.world === 'temple') {
      ctx.fillStyle = '#991b1b';
      ctx.lineWidth = 4;
      ctx.fillRect(-20, h * 0.05, w + 40, h * 0.045);
      ctx.strokeRect(-20, h * 0.05, w + 40, h * 0.045);

      [w * 0.17, w * 0.83].forEach(function(wx) {
        ctx.fillStyle = scInfo.isNight ? '#0f172a' : '#78350f';
        ctx.beginPath();
        ctx.arc(wx, h * 0.36, w * 0.14, Math.PI, 0);
        ctx.lineTo(wx + w * 0.14, h * 0.58);
        ctx.lineTo(wx - w * 0.14, h * 0.58);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      });

      ctx.fillStyle = '#78350f';
      ctx.fillRect(w * 0.36, h * 0.24, w * 0.28, h * 0.36);
      ctx.strokeRect(w * 0.36, h * 0.24, w * 0.28, h * 0.36);

      [w * 0.09, w * 0.91].forEach(function(lx) {
        ctx.fillStyle = '#d97706';
        ctx.fillRect(lx - 4, h * 0.46, 8, h * 0.12);
        ctx.strokeRect(lx - 4, h * 0.46, 8, h * 0.12);
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.ellipse(lx, h * 0.43 - Math.sin(p * 24) * 2, 6, 13, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
    } else {
      // Distant Hills
      ctx.fillStyle = scInfo.isNight ? '#0b1120' : '#d97706';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(-20, h * 0.62);
      ctx.quadraticCurveTo(w * 0.25, h * 0.36, w * 0.52, h * 0.54);
      ctx.quadraticCurveTo(w * 0.78, h * 0.34, w + 20, h * 0.62);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Moon / Sun (Dimmer eerie moon on dark night, bright sun by day)
      ctx.fillStyle = scInfo.isNight ? 'rgba(226,232,240,0.12)' : 'rgba(254,243,199,0.35)';
      ctx.beginPath();
      ctx.arc(w * 0.74, h * 0.19, w * 0.19, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = scInfo.isNight ? '#cbd5e1' : '#fef9c3';
      ctx.beginPath();
      ctx.arc(w * 0.74, h * 0.19, w * 0.13, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 3.5;
      ctx.stroke();

      // Folklore Banyan / Village Trees
      [w * 0.12, w * 0.88].forEach(function(tx) {
        ctx.fillStyle = '#3b1704';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(tx - 13, h * 0.62);
        ctx.lineTo(tx - 7, h * 0.27);
        ctx.lineTo(tx + 7, h * 0.27);
        ctx.lineTo(tx + 13, h * 0.62);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = scInfo.isNight ? '#052e16' : '#15803d';
        ctx.beginPath();
        ctx.arc(tx, h * 0.23, 40, 0, Math.PI * 2);
        ctx.arc(tx - 24, h * 0.29, 30, 0, Math.PI * 2);
        ctx.arc(tx + 24, h * 0.29, 30, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
    }

    // 3. Ground (Only draw road dashes if world is road_bike or road_car!)
    var isRoad = (scInfo.world === 'road_bike' || scInfo.world === 'road_car');
    ctx.fillStyle = isRoad ? '#1e293b' : (scInfo.world === 'room' ? '#a47e53' : (scInfo.isNight ? '#091510' : '#166534'));
    ctx.lineWidth = 4;
    ctx.fillRect(-30, h * 0.62, w + 60, h * 0.42);
    ctx.strokeRect(-30, h * 0.62, w + 60, h * 0.42);

    if (isRoad) {
      ctx.fillStyle = '#f8fafc';
      var dashOffset = (p * 180) % 45;
      for (var d = 0; d < 5; d++) {
        ctx.fillRect(w * 0.5 - 4, h * 0.64 + d * 45 + dashOffset - 45, 8, 22);
      }
    }

    // 4. Stone Village Well (विहीर) if story mentions well/vihir!
    if (scInfo.hasWell) {
      var wxPos = scInfo.secondRole ? w * 0.66 : w * 0.5;
      var wyPos = h * 0.62;
      ctx.lineWidth = 3.5;

      // Wooden Pulley Frame
      ctx.fillStyle = '#451a03';
      ctx.fillRect(wxPos - 46, wyPos - 68, 8, 72);
      ctx.strokeRect(wxPos - 46, wyPos - 68, 8, 72);
      ctx.fillRect(wxPos + 38, wyPos - 68, 8, 72);
      ctx.strokeRect(wxPos + 38, wyPos - 68, 8, 72);
      ctx.fillRect(wxPos - 52, wyPos - 72, 104, 9);
      ctx.strokeRect(wxPos - 52, wyPos - 72, 104, 9);

      // Stone Brick Well Wall
      ctx.fillStyle = scInfo.isNight ? '#334155' : '#64748b';
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(wxPos - 56, wyPos - 14, 112, 54, 8) : ctx.fillRect(wxPos - 56, wyPos - 14, 112, 54);
      ctx.fill();
      ctx.stroke();

      // Stone Brick Lines
      ctx.beginPath();
      ctx.moveTo(wxPos - 56, wyPos + 4);
      ctx.lineTo(wxPos + 56, wyPos + 4);
      ctx.moveTo(wxPos - 56, wyPos + 22);
      ctx.lineTo(wxPos + 56, wyPos + 22);
      ctx.moveTo(wxPos - 18, wyPos - 14);
      ctx.lineTo(wxPos - 18, wyPos + 4);
      ctx.moveTo(wxPos + 18, wyPos + 4);
      ctx.lineTo(wxPos + 18, wyPos + 22);
      ctx.stroke();
    }

    // 5. Mega Pro Hand-Drawn Indian Character Function (All Roles + Emotions + Props)
    function drawProCharacter(cx, cy, role, walkPhase, isTalking, isWhiteSaree, isBack, emo) {
      ctx.save();
      var scaleChar = role === 'kid' ? 0.78 : (role === 'elder' ? 0.94 : 1.0);
      ctx.translate(cx, cy + 85);
      ctx.scale(scaleChar, scaleChar);
      ctx.translate(-cx, -(cy + 85));

      ctx.lineWidth = 3.5;
      var isFem = (role === 'female' || isWhiteSaree);
      var isKing = (role === 'king');
      var isPolice = (role === 'police');
      var isElder = (role === 'elder');
      var isSage = (role === 'sage');
      var isVillain = (role === 'villain');

      var skinCol = isFem ? '#f1c29b' : (isVillain ? '#cbd5e1' : '#dca372');
      var outfitCol = isWhiteSaree ? '#f8fafc'
                    : (isKing ? '#1e3a8a'
                    : (isPolice ? '#b45309'
                    : (isSage ? '#ea580c'
                    : (isElder ? '#e2e8f0'
                    : (isFem ? '#be185d'
                    : (isVillain ? '#18181b' : '#1d4ed8'))))));
      var legSwing = Math.sin(walkPhase) * 6;

      // Neck
      ctx.fillStyle = skinCol;
      ctx.fillRect(cx - 8, cy - 42, 16, 16);
      ctx.strokeRect(cx - 8, cy - 42, 16, 16);

      // Lower Body (Saree / Dhoti / Khaki / Pants)
      if (isFem || isSage) {
        ctx.fillStyle = outfitCol;
        ctx.beginPath();
        ctx.moveTo(cx - 26, cy + 22);
        ctx.lineTo(cx + 26, cy + 22);
        ctx.lineTo(cx + 36, cy + 88);
        ctx.lineTo(cx - 36, cy + 88);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(cx - 8, cy + 26);
        ctx.lineTo(cx - 12, cy + 88);
        ctx.moveTo(cx + 6, cy + 26);
        ctx.lineTo(cx + 8, cy + 88);
        ctx.stroke();
      } else {
        ctx.fillStyle = (isKing || isElder) ? '#f8fafc' : (isPolice ? '#92400e' : '#0f172a');
        ctx.fillRect(cx - 20, cy + 32 + legSwing, 15, 52);
        ctx.strokeRect(cx - 20, cy + 32 + legSwing, 15, 52);
        ctx.fillRect(cx + 5, cy + 32 - legSwing, 15, 52);
        ctx.strokeRect(cx + 5, cy + 32 - legSwing, 15, 52);

        ctx.fillStyle = '#78350f';
        ctx.beginPath();
        ctx.ellipse(cx - 12, cy + 86 + legSwing, 12, 5, 0, 0, Math.PI * 2);
        ctx.ellipse(cx + 12, cy + 86 - legSwing, 12, 5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Upper Torso
      ctx.fillStyle = outfitCol;
      ctx.beginPath();
      ctx.moveTo(cx - 26, cy - 30);
      ctx.quadraticCurveTo(cx, cy - 34, cx + 26, cy - 30);
      ctx.lineTo(cx + 30, cy + 36);
      ctx.lineTo(cx - 30, cy + 36);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Sash / Police Belt / Rudraksha Mala
      if (isPolice) {
        ctx.fillStyle = '#451a03';
        ctx.fillRect(cx - 29, cy + 16, 58, 8);
        ctx.strokeRect(cx - 29, cy + 16, 58, 8);
      } else if (isFem) {
        ctx.strokeStyle = isWhiteSaree ? '#cbd5e1' : '#facc15';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(cx - 24, cy - 28);
        ctx.quadraticCurveTo(cx + 4, cy + 6, cx + 28, cy + 34);
        ctx.stroke();
        ctx.strokeStyle = '#090d16';
        ctx.lineWidth = 3.5;
      } else if (!isVillain) {
        ctx.strokeStyle = isSage ? '#78350f' : '#facc15';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(cx - 22, cy - 26);
        ctx.lineTo(cx + 24, cy + 32);
        ctx.stroke();
        ctx.strokeStyle = '#090d16';
        ctx.lineWidth = 3.5;
      }

      // Arms & Hands
      var armSwing = Math.cos(walkPhase) * 7;
      ctx.strokeStyle = isFem ? skinCol : outfitCol;
      ctx.lineWidth = 11;
      ctx.beginPath();
      ctx.moveTo(cx - 28, cy - 22);
      ctx.quadraticCurveTo(cx - 42, cy + 4, cx - 34, cy + 24 + armSwing);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx + 28, cy - 22);
      ctx.quadraticCurveTo(cx + 42, cy + 4, cx + 34, cy + 24 - armSwing);
      ctx.stroke();

      ctx.strokeStyle = '#090d16';
      ctx.lineWidth = 3;
      ctx.fillStyle = skinCol;
      ctx.beginPath();
      ctx.arc(cx - 34, cy + 26 + armSwing, 7.5, 0, Math.PI * 2);
      ctx.arc(cx + 34, cy + 26 - armSwing, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Role Props: Elder Walking Stick OR Thief Money Sack!
      if (isElder) {
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(cx + 34, cy + 26 - armSwing);
        ctx.lineTo(cx + 40, cy + 90);
        ctx.stroke();
        ctx.strokeStyle = '#090d16';
        ctx.lineWidth = 3.5;
      } else if (isVillain) {
        ctx.fillStyle = '#a16207';
        ctx.beginPath();
        ctx.arc(cx - 44, cy + 8, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Head
      ctx.fillStyle = skinCol;
      ctx.beginPath();
      ctx.ellipse(cx, cy - 64, 24, 29, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      if (isBack && isFem) {
        ctx.fillStyle = '#090d16';
        ctx.beginPath();
        ctx.ellipse(cx, cy - 64, 25, 30, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(cx - 24, cy - 62);
        ctx.quadraticCurveTo(cx - 32, cy - 10, cx - 18, cy + 32);
        ctx.lineTo(cx + 18, cy + 32);
        ctx.quadraticCurveTo(cx + 32, cy - 10, cx + 24, cy - 62);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else {
        // Ears
        ctx.fillStyle = skinCol;
        ctx.beginPath();
        ctx.arc(cx - 24, cy - 62, 5.5, 0, Math.PI * 2);
        ctx.arc(cx + 24, cy - 62, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Hair / Turban / Police Cap / Sage Jata / Elder White Hair
        ctx.fillStyle = isElder ? '#f1f5f9' : (isPolice ? '#92400e' : (isKing ? '#1d4ed8' : '#090d16'));
        ctx.beginPath();
        ctx.ellipse(cx, cy - 78, 25, 16, 0, Math.PI, 0);
        ctx.fill();
        ctx.stroke();

        if (isKing) {
          ctx.fillStyle = '#f59e0b';
          ctx.beginPath();
          ctx.moveTo(cx - 20, cy - 88);
          ctx.lineTo(cx, cy - 108);
          ctx.lineTo(cx + 20, cy - 88);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else if (isPolice) {
          ctx.fillStyle = '#451a03';
          ctx.fillRect(cx - 24, cy - 84, 48, 6);
        } else if (isSage) {
          // Sage Top Bun (Jata) & Long White/Grey Beard
          ctx.fillStyle = '#090d16';
          ctx.beginPath();
          ctx.arc(cx, cy - 96, 11, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#e2e8f0';
          ctx.beginPath();
          ctx.moveTo(cx - 18, cy - 52);
          ctx.lineTo(cx, cy - 22);
          ctx.lineTo(cx + 18, cy - 52);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else if (isFem) {
          ctx.fillStyle = isElder ? '#f1f5f9' : '#090d16';
          ctx.beginPath();
          ctx.arc(cx + 22, cy - 50, 9, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }

        // Bindi / Tilak
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(cx, cy - 74, 3, 0, Math.PI * 2);
        ctx.fill();

        // Eyebrows based on Emotion (Angry slanted vs Scared raised vs Normal)
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        if (emo === 'angry') {
          ctx.moveTo(cx - 15, cy - 73);
          ctx.lineTo(cx - 4, cy - 69);
          ctx.moveTo(cx + 15, cy - 73);
          ctx.lineTo(cx + 4, cy - 69);
        } else if (emo === 'scared' || emo === 'crying') {
          ctx.moveTo(cx - 15, cy - 69);
          ctx.lineTo(cx - 4, cy - 74);
          ctx.moveTo(cx + 15, cy - 69);
          ctx.lineTo(cx + 4, cy - 74);
        } else {
          ctx.moveTo(cx - 15, cy - 70);
          ctx.quadraticCurveTo(cx - 9, cy - 73, cx - 4, cy - 70);
          ctx.moveTo(cx + 4, cy - 70);
          ctx.quadraticCurveTo(cx + 9, cy - 73, cx + 15, cy - 70);
        }
        ctx.stroke();

        // Eyes
        ctx.fillStyle = '#ffffff';
        var eyeR = emo === 'scared' ? 5.2 : 3.8;
        ctx.beginPath();
        ctx.ellipse(cx - 9, cy - 64, 5.2, eyeR, 0, 0, Math.PI * 2);
        ctx.ellipse(cx + 9, cy - 64, 5.2, eyeR, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = isVillain ? '#ef4444' : '#090d16';
        ctx.beginPath();
        ctx.arc(cx - 9, cy - 64, 2.3, 0, Math.PI * 2);
        ctx.arc(cx + 9, cy - 64, 2.3, 0, Math.PI * 2);
        ctx.fill();

        // Tears if Crying OR Sweat Drop if Scared!
        if (emo === 'crying') {
          ctx.fillStyle = '#38bdf8';
          ctx.beginPath();
          ctx.arc(cx - 12, cy - 56 + (walkPhase % 6), 2.5, 0, Math.PI * 2);
          ctx.arc(cx + 12, cy - 56 + (walkPhase % 6), 2.5, 0, Math.PI * 2);
          ctx.fill();
        } else if (emo === 'scared') {
          ctx.fillStyle = '#38bdf8';
          ctx.beginPath();
          ctx.ellipse(cx - 20, cy - 72, 2.5, 4.5, 0, 0, Math.PI * 2);
          ctx.fill();
        }

        // Nose
        ctx.beginPath();
        ctx.moveTo(cx, cy - 63);
        ctx.lineTo(cx - 2.5, cy - 55);
        ctx.lineTo(cx + 2, cy - 54);
        ctx.stroke();

        // Mustache for Men (except Kid/Sage)
        if (!isFem && role !== 'kid' && !isSage) {
          ctx.beginPath();
          ctx.moveTo(cx - 12, cy - 49);
          ctx.quadraticCurveTo(cx, cy - 53, cx + 12, cy - 49);
          ctx.stroke();
        }

        // Mouth (Smiling vs Talking vs Scared O-mouth)
        var mouthOpen = isTalking ? Math.abs(Math.sin(p * 40)) * 4 : (emo === 'scared' ? 3.5 : 0.8);
        ctx.fillStyle = isFem ? '#be123c' : '#991b1b';
        ctx.beginPath();
        ctx.ellipse(cx, cy - 44, emo === 'happy' ? 8 : 6, 1.8 + mouthOpen, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      ctx.restore();
    }

    // 6. Position Characters Naturally Based on Scene (e.g., White Saree Woman sitting/standing near Well!)
    if (scInfo.hasWhiteSaree && scInfo.hasWell) {
      // Hero watching from left, Mysterious White Saree Woman at the Well on right!
      drawProCharacter(w * 0.28, h * 0.56 + Math.sin(p * 14) * 2, scInfo.heroRole, p * 12, true, false, false, scInfo.emotion);
      drawProCharacter(w * 0.66, h * 0.50 + Math.sin(p * 10) * 2, 'female', 0, false, true, scInfo.isBackView, scInfo.emotion);
    } else {
      var heroX = scInfo.secondRole ? w * 0.35 : w * 0.5;
      var heroY = (scInfo.world === 'road_bike' || scInfo.hasCycle) ? h * 0.50 : h * 0.55 + Math.sin(p * 18) * 3;
      drawProCharacter(heroX, heroY, scInfo.heroRole, p * 20, true, false, false, scInfo.emotion);

      if (scInfo.secondRole) {
        drawProCharacter(w * 0.68, h * 0.55 + Math.cos(p * 18) * 3, scInfo.secondRole, p * 20 + 2, false, scInfo.hasWhiteSaree, scInfo.isBackView, scInfo.emotion);
      }
    }

    // 6B. Hand-Drawn Bicycle (सायकल) when story mentions cycle/सायकल!
    if (scInfo.hasCycle) {
      ctx.save();
      var cxBike = scInfo.secondRole ? w * 0.35 : w * 0.5;
      var cyBike = h * 0.50 + 50;
      if (scInfo.isFallen) {
        ctx.translate(cxBike, cyBike + 18);
        ctx.rotate(0.65);
        ctx.translate(-cxBike, -(cyBike + 18));
      }

      // Front & Rear Spoke Wheels with Rotating Spokes
      [cxBike - 36, cxBike + 36].forEach(function(wx) {
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = '#090d16';
        ctx.fillStyle = '#e2e8f0';
        ctx.beginPath();
        ctx.arc(wx, cyBike + 22, 20, 0, Math.PI * 2);
        ctx.stroke();

        // Rotating Spokes
        ctx.lineWidth = 1.8;
        for (var sp = 0; sp < 4; sp++) {
          var ang = p * 18 + (sp * Math.PI) / 4;
          ctx.beginPath();
          ctx.moveTo(wx - Math.cos(ang) * 19, cyBike + 22 - Math.sin(ang) * 19);
          ctx.lineTo(wx + Math.cos(ang) * 19, cyBike + 22 + Math.sin(ang) * 19);
          ctx.stroke();
        }
      });

      // Triangle Bicycle Frame + Handlebar + Seat
      ctx.strokeStyle = '#0284c7';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(cxBike - 36, cyBike + 22); // Rear axle
      ctx.lineTo(cxBike - 4, cyBike + 22);  // Pedal crank
      ctx.lineTo(cxBike + 24, cyBike - 2);  // Front fork top
      ctx.lineTo(cxBike - 14, cyBike - 2);  // Seat post top
      ctx.closePath();
      ctx.stroke();

      // Front Fork & Handlebar
      ctx.beginPath();
      ctx.moveTo(cxBike + 24, cyBike - 12);
      ctx.lineTo(cxBike + 36, cyBike + 22);
      ctx.moveTo(cxBike + 18, cyBike - 14);
      ctx.lineTo(cxBike + 30, cyBike - 14);
      ctx.stroke();

      // Black Seat
      ctx.fillStyle = '#090d16';
      ctx.fillRect(cxBike - 22, cyBike - 8, 16, 6);
      ctx.restore();
    }

    // 6C. Bouncing Colorful Ball (चेंडू) when story mentions ball/चेंडू!
    if (scInfo.hasBall) {
      var bxBall = w * 0.72;
      var byBall = h * 0.68 - Math.abs(Math.sin(p * 16)) * 34;
      ctx.lineWidth = 3;
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(bxBall, byBall, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(bxBall - 4, byBall - 4, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    // 7. Motorcycle with Headlight Cone
    if (scInfo.world === 'road_bike') {
      ctx.save();
      var bx = scInfo.secondRole ? w * 0.35 : w * 0.5, by = h * 0.50 + 48;
      if (scInfo.isFallen) {
        ctx.translate(bx, by + 20);
        ctx.rotate(0.65);
        ctx.translate(-bx, -(by + 20));
      }
      ctx.fillStyle = 'rgba(254, 240, 138, 0.28)';
      ctx.beginPath();
      ctx.moveTo(bx + 48, by - 8);
      ctx.lineTo(bx + 165, by - 38);
      ctx.lineTo(bx + 165, by + 36);
      ctx.closePath();
      ctx.fill();

      ctx.lineWidth = 3.5;
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(bx - 48, by - 6, 96, 26, 10) : ctx.fillRect(bx - 48, by - 6, 96, 26);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(bx + 48, by - 6, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      [bx - 38, bx + 38].forEach(function(wx) {
        ctx.fillStyle = '#090d16';
        ctx.beginPath();
        ctx.arc(wx, by + 26, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#94a3b8';
        ctx.beginPath();
        ctx.arc(wx, by + 26, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
      ctx.restore();
    }

    // 8. Animated Dog / Tiger
    if (scInfo.animalType) {
      var dx = w * 0.20 + Math.sin(p * 14) * 14;
      var dy = h * 0.65;
      ctx.lineWidth = 3.5;
      ctx.fillStyle = scInfo.animalType === 'tiger' ? '#ea580c' : '#334155';
      var lOff = Math.sin(p * 28) * 6;
      ctx.fillRect(dx - 22, dy + 10, 8, 22 + lOff);
      ctx.strokeRect(dx - 22, dy + 10, 8, 22 + lOff);
      ctx.fillRect(dx + 14, dy + 10, 8, 22 - lOff);
      ctx.strokeRect(dx + 14, dy + 10, 8, 22 - lOff);
      ctx.fillRect(dx - 28, dy - 14, 56, 26);
      ctx.strokeRect(dx - 28, dy - 14, 56, 26);
      ctx.beginPath();
      ctx.arc(dx + 28, dy - 16, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // 9. Ghost / Spirit
    if (scInfo.hasGhost && !scInfo.hasWhiteSaree) {
      var gx = w * 0.78, gy = h * 0.42 + Math.sin(p * 14) * 10;
      ctx.lineWidth = 3.5;
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath();
      ctx.arc(gx, gy, 26, Math.PI, 0);
      ctx.lineTo(gx + 26, gy + 30);
      ctx.lineTo(gx, gy + 22);
      ctx.lineTo(gx - 26, gy + 30);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(gx - 8, gy - 4, 4, 0, Math.PI * 2);
      ctx.arc(gx + 8, gy - 4, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    // 9B. Car / Police Jeep with Flashing Siren (कार / पोलीस गाडी)
    if (scInfo.world === 'road_car') {
      var carX = w * 0.5, carY = h * 0.62;
      ctx.lineWidth = 3.5;
      ctx.fillStyle = scInfo.hasPolice ? '#f8fafc' : '#0284c7';
      ctx.fillRect(carX - 56, carY - 26, 112, 26);
      ctx.strokeRect(carX - 56, carY - 26, 112, 26);
      ctx.fillRect(carX - 34, carY - 46, 68, 20);
      ctx.strokeRect(carX - 34, carY - 46, 68, 20);
      if (scInfo.hasPolice) {
        ctx.fillStyle = Math.sin(p * 35) > 0 ? '#ef4444' : '#3b82f6';
        ctx.fillRect(carX - 10, carY - 54, 20, 8);
        ctx.strokeRect(carX - 10, carY - 54, 20, 8);
      }
      [carX - 36, carX + 36].forEach(function(wx) {
        ctx.fillStyle = '#090d16';
        ctx.beginPath();
        ctx.arc(wx, carY + 2, 14, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    // 9C. Running Horse (घोडा / पांढरा घोडा)
    if (scInfo.horseType) {
      var hx = w * 0.24 + Math.sin(p * 14) * 14, hy = h * 0.60;
      ctx.lineWidth = 3.5;
      ctx.fillStyle = scInfo.horseType === 'white_horse' ? '#f8fafc' : '#78350f';
      var hLeg = Math.sin(p * 26) * 7;
      ctx.fillRect(hx - 24, hy + 14, 8, 28 + hLeg);
      ctx.strokeRect(hx - 24, hy + 14, 8, 28 + hLeg);
      ctx.fillRect(hx + 16, hy + 14, 8, 28 - hLeg);
      ctx.strokeRect(hx + 16, hy + 14, 8, 28 - hLeg);
      ctx.fillRect(hx - 30, hy - 14, 62, 30);
      ctx.strokeRect(hx - 30, hy - 14, 62, 30);
      ctx.beginPath();
      ctx.moveTo(hx + 22, hy - 14);
      ctx.lineTo(hx + 42, hy - 38);
      ctx.lineTo(hx + 52, hy - 26);
      ctx.lineTo(hx + 32, hy);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // 9D. Gold Treasure Chest (खजिना / सोने)
    if (scInfo.hasTreasure) {
      var txBox = w * 0.76, tyBox = h * 0.64;
      ctx.lineWidth = 3.5;
      ctx.fillStyle = '#92400e';
      ctx.fillRect(txBox - 24, tyBox - 14, 48, 26);
      ctx.strokeRect(txBox - 24, tyBox - 14, 48, 26);
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(txBox - 10, tyBox - 14, 7, Math.PI, 0);
      ctx.arc(txBox + 2, tyBox - 14, 8, Math.PI, 0);
      ctx.arc(txBox + 14, tyBox - 14, 6, Math.PI, 0);
      ctx.fill();
      ctx.stroke();
    }

    // 9E. Animated Rain Streaks (पाऊस / वादळ)
    if (scInfo.hasRain) {
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.65)';
      ctx.lineWidth = 2;
      for (var rn = 0; rn < 26; rn++) {
        var rx = ((rn * 37 + p * 140) % (w + 40)) - 20;
        var ry = ((rn * 53 + p * 680) % h);
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 6, ry + 18);
        ctx.stroke();
      }
      ctx.strokeStyle = '#090d16';
    }

    // 10. Drifting White Fog / Mist Layers (दाट धुके) when story mentions fog/mist/amavasya!
    if (scInfo.hasFog || (scInfo.isNight && scInfo.hasWell)) {
      for (var fg = 0; fg < 4; fg++) {
        var fogX = ((w * 0.25 * fg + p * 110) % (w + 180)) - 90;
        var fogY = h * (0.58 + fg * 0.06);
        var fogGrad = ctx.createRadialGradient(fogX, fogY, 10, fogX, fogY, 115);
        fogGrad.addColorStop(0, 'rgba(226, 232, 240, 0.34)');
        fogGrad.addColorStop(1, 'rgba(226, 232, 240, 0)');
        ctx.fillStyle = fogGrad;
        ctx.beginPath();
        ctx.arc(fogX, fogY, 115, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  }

  function buildTimeline(rawLines, secPerScene, targetSec) {
    var list = rawLines.map(function(txt, idx) {
      return { text: txt, shot: idx % 3 };
    });
    if (!targetSec || targetSec <= 0) return list.slice(0, 25);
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

  function createMusicAndVoiceEngine() {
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
            horror: { notes: [98.0, 103.8, 92.5, 87.3, 98.0, 82.4], wave: 'sawtooth', vol: 0.055, sub: true },
            action: { notes: [146.8, 174.6, 196.0, 220.0, 196.0, 261.6, 220.0, 293.7], wave: 'triangle', vol: 0.085, sub: true },
            sad:    { notes: [220.0, 196.0, 174.6, 164.8], wave: 'sine', vol: 0.09, sub: false },
            happy:  { notes: [261.6, 329.6, 392.0, 329.6, 392.0, 523.2], wave: 'triangle', vol: 0.075, sub: false }
          }[mood || 'happy'];

          var step = durationSec / cfg.notes.length;
          cfg.notes.forEach(function(fq, idx) {
            var osc = ctx.createOscillator();
            var harm = ctx.createOscillator();
            var g = ctx.createGain();
            osc.type = cfg.wave;
            harm.type = 'sine';
            osc.frequency.setValueAtTime(fq, now + idx * step);
            harm.frequency.setValueAtTime(cfg.sub ? fq * 0.5 : fq * 1.5, now + idx * step);
            g.gain.setValueAtTime(0.001, now + idx * step);
            g.gain.linearRampToValueAtTime(cfg.vol, now + idx * step + 0.12);
            g.gain.exponentialRampToValueAtTime(0.002, now + (idx + 1) * step);
            osc.connect(g);
            harm.connect(g);
            g.connect(ctx.destination);
            g.connect(dest);
            osc.start(now + idx * step);
            harm.start(now + idx * step);
            osc.stop(now + (idx + 1) * step);
            harm.stop(now + (idx + 1) * step);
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
    setStatus('⏹️ थांबवले! आता नवीन व्हिडिओ बनवू शकता.');
  };

  genBtn.onclick = async function() {
    var story = document.getElementById('storyInput').value.trim();
    if (!story) { setStatus('⚠️ कृपया आधी स्टोरी पेस्ट करा!'); return; }

    cancelRender = false;
    genBtn.disabled = true;
    stopBtn.style.display = 'block';

    var recorder = null;
    try {
      var studioMode = document.getElementById('studioModeSelect').value;
      var ratio = document.getElementById('ratioSelect').value;
      var voiceCfg = document.getElementById('voiceSelect').value.split('|');
      var voiceLang = voiceCfg[0];
      var voiceGender = voiceCfg[1];
      var secPerScene = parseInt(document.getElementById('secSelect').value, 10) || 8;
      var targetSec = parseInt(document.getElementById('targetMinSelect').value, 10) || 64;
      var sarvamKey = document.getElementById('sarvamKey').value.trim();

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

      var recCanvas = document.createElement('canvas');
      recCanvas.width = glCanvas.width;
      recCanvas.height = glCanvas.height;
      var recCtx = recCanvas.getContext('2d');

      if (studioMode === '3d_toon' && typeof THREE !== 'undefined') {
        if (!renderer) {
          renderer = new THREE.WebGLRenderer({ canvas: glCanvas, antialias: true, preserveDrawingBuffer: true });
        }
        renderer.setSize(glCanvas.width, glCanvas.height, false);
        glCanvas.style.display = 'block';
        subCanvas.style.position = 'absolute';
      } else {
        glCanvas.style.display = 'none';
        subCanvas.style.position = 'relative';
      }

      var raw = story.split(/[.!?।\\n]+/).map(function(s){ return s.trim(); }).filter(function(s){ return s.length > 2; });
      var baseLines = raw.length ? raw : [story];
      var timeline = buildTimeline(baseLines, secPerScene, targetSec);
      var totalSeconds = timeline.length * secPerScene;

      var scenesBox = document.getElementById('scenesBox');
      scenesBox.innerHTML = '';
      for (var k = 0; k < timeline.length; k++) {
        var info = analyzeAnyStoryLine(timeline[k].text);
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
            setStatus('✅ ' + totalSeconds + ' सेकंदांचा व्हिडिओ रेडी! खालील हिरवे सेव्ह बटण दाबा.');
          }
        };
        recorder.start(500);
      } catch (e) { recorder = null; }

      var fps = 24;
      for (var s = 0; s < timeline.length; s++) {
        if (cancelRender) break;
        var item = timeline[s];
        var lineText = item.text;
        var sc = analyzeAnyStoryLine(lineText);
        setStatus('🎬 सीन ' + (s + 1) + '/' + timeline.length + ' (' + ((s + 1) * secPerScene) + 's/' + totalSeconds + 's)...');

        speakClearVoice(lineText, voiceLang, voiceGender);
        if (audioEngine) {
          await audioEngine.playSceneMusicAndVoice(lineText, voiceLang, voiceGender, sarvamKey, secPerScene, sc.mood);
        }

        var scene3D = null, camera = null, movingProps = [];
        var bikeObj = null, carObj = null, heroObj = null, char2 = null, ghostObj = null, animalObj = null;

        if (studioMode === '3d_toon' && typeof THREE !== 'undefined') {
          scene3D = new THREE.Scene();
          var skyMap = {
            space: 0x020617, snow: 0xbae6fd, temple: 0xfde68a,
            room: 0x334155, fort: 0xfdba74, city: 0x60a5fa,
            water: 0x0284c7, graveyard: 0x0f172a, forest: 0x1e293b, village: 0x38bdf8
          };
          var skyHex = sc.isNight ? 0x090d16 : (sc.isSunset ? 0xf97316 : (skyMap[sc.world] || 0x38bdf8));
          scene3D.background = new THREE.Color(skyHex);
          scene3D.fog = new THREE.FogExp2(skyHex, 0.008);

          camera = new THREE.PerspectiveCamera(46, glCanvas.width / glCanvas.height, 0.1, 100);
          renderer.shadowMap.enabled = true;
          renderer.shadowMap.type = THREE.PCFSoftShadowMap;

          var hemiLight = new THREE.HemisphereLight(0xe0f2fe, 0x334155, 0.85);
          var dirLight = new THREE.DirectionalLight(0xfffbeb, 1.05);
          dirLight.position.set(5, 12, 7);
          dirLight.castShadow = true;
          var rimLight = new THREE.DirectionalLight(0x93c5fd, 0.35);
          rimLight.position.set(-5, 5, -6);
          scene3D.add(hemiLight, dirLight, rimLight);

          if (sc.isNight) {
            var moon = new THREE.Mesh(new THREE.SphereGeometry(2.2, 24, 24), new THREE.MeshBasicMaterial({ color: 0xf1f5f9 }));
            moon.position.set(2.5, 6.2, -18);
            scene3D.add(moon);
          }

          var groundMap = {
            space: 0x1e1b4b, snow: 0xf8fafc, temple: 0xf59e0b,
            road_bike: 0x475569, road_car: 0x475569, room: 0x78716c,
            water: 0x0ea5e9, fort: 0xb45309, city: 0x64748b,
            graveyard: 0x374151, forest: 0x15803d, village: 0x22c55e
          };
          var ground = new THREE.Mesh(new THREE.PlaneGeometry(50, 100), new THREE.MeshStandardMaterial({ color: groundMap[sc.world] || 0x22c55e }));
          ground.rotation.x = -Math.PI / 2;
          ground.receiveShadow = true;
          scene3D.add(ground);

          if (sc.world !== 'room') {
            for (var m = 0; m < 5; m++) {
              var mtn = new THREE.Mesh(new THREE.ConeGeometry(6 + m, 9 + (m % 3) * 3, 6), new THREE.MeshStandardMaterial({ color: sc.isNight ? 0x1e293b : 0x475569, roughness: 0.9 }));
              mtn.position.set(-14 + m * 7, 4.5, -28);
              scene3D.add(mtn);
            }
          }

          if (sc.world === 'room') {
            var backWall = new THREE.Mesh(new THREE.BoxGeometry(12, 6, 0.3), new THREE.MeshStandardMaterial({ color: 0x64748b }));
            backWall.position.set(0, 3, -5.0);
            var door = new THREE.Mesh(new THREE.BoxGeometry(1.7, 3.4, 0.25), new THREE.MeshStandardMaterial({ color: 0x92400e }));
            door.position.set(2.0, 1.7, -4.8);
            scene3D.add(backWall, door);
          } else if (sc.world === 'fort' || sc.world === 'temple') {
            var fortWall = new THREE.Mesh(new THREE.BoxGeometry(16, 5, 1.2), new THREE.MeshStandardMaterial({ color: sc.world === 'temple' ? 0xf59e0b : 0xd97706 }));
            fortWall.position.set(0, 2.5, -6.0);
            scene3D.add(fortWall);
          } else {
            for (var t = 0; t < 16; t++) {
              var propMesh = new THREE.Group();
              var trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.25, 1.8, 10), new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9 }));
              trunk.position.y = 0.9;
              var leaf1 = new THREE.Mesh(new THREE.ConeGeometry(1.15, 2.2, 10), new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.7 }));
              leaf1.position.y = 2.4;
              var leaf2 = new THREE.Mesh(new THREE.ConeGeometry(0.85, 1.8, 10), new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.7 }));
              leaf2.position.y = 3.4;
              propMesh.add(trunk, leaf1, leaf2);
              propMesh.position.set((t % 2 === 0 ? -3.2 : 3.2), 0, -t * 3.6);
              scene3D.add(propMesh);
              movingProps.push(propMesh);
            }
          }

          if (sc.world === 'road_bike') { bikeObj = make3DBike(THREE); scene3D.add(bikeObj); }
          else if (sc.world === 'road_car') { carObj = make3DCar(THREE, sc.hasPolice); scene3D.add(carObj); }
          else { heroObj = make3DHuman(THREE, sc.heroRole); heroObj.position.set(sc.secondRole ? -0.55 : 0, 0, 0.5); scene3D.add(heroObj); }

          if (sc.secondRole) { char2 = make3DHuman(THREE, sc.secondRole); char2.position.set(0.65, 0, 0.5); scene3D.add(char2); }
          if (sc.hasGhost) { ghostObj = make3DGhost(THREE); ghostObj.position.set(1.05, 0.3, -0.4); scene3D.add(ghostObj); }
          if (sc.animalType) { animalObj = make3DAnimal(THREE, sc.animalType); animalObj.position.set(-0.95, 0, 1.1); scene3D.add(animalObj); }

          scene3D.traverse(function(obj) {
            if (obj.isMesh && obj.geometry && obj.geometry.type !== 'PlaneGeometry') {
              var edges = new THREE.EdgesGeometry(obj.geometry, 28);
              obj.add(new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color: 0x090d16 })));
            }
          });
        }

        var totalFrames = secPerScene * fps;
        for (var f = 0; f < totalFrames; f++) {
          if (cancelRender) break;
          var p = f / totalFrames;

          if (studioMode === '3d_toon' && scene3D) {
            // 3 Cinema Camera Angles (Smooth Push-In, Side Orbit, Hero Close-Up)
            if (item.shot === 0) {
              camera.position.set(Math.sin(p * Math.PI) * 0.75, 1.75, 4.45 - p * 0.65);
              camera.lookAt(0, 1.35, 0.4);
            } else if (item.shot === 1) {
              camera.position.set(1.55 - p * 3.1, 1.85, 4.15);
              camera.lookAt(0, 1.38, 0.4);
            } else {
              camera.position.set(-0.95 + p * 1.9, 1.55, 3.75);
              camera.lookAt(0, 1.45, 0.4);
            }

            if (heroObj) {
              if (heroObj.userData.mouth) heroObj.userData.mouth.scale.y = 0.6 + Math.abs(Math.sin(f * 0.45)) * 1.8;
              heroObj.position.y = Math.abs(Math.sin(f * 0.16)) * 0.07;
              heroObj.userData.legL.rotation.x = Math.sin(f * 0.16) * 0.4;
              heroObj.userData.legR.rotation.x = -Math.sin(f * 0.16) * 0.4;
              heroObj.userData.armL.rotation.x = -Math.sin(f * 0.16) * 0.35;
              heroObj.userData.armR.rotation.x = Math.sin(f * 0.16) * 0.35;
            }
            if (char2) {
              char2.position.y = Math.abs(Math.cos(f * 0.16)) * 0.07;
              char2.userData.legL.rotation.x = -Math.sin(f * 0.16) * 0.4;
              char2.userData.legR.rotation.x = Math.sin(f * 0.16) * 0.4;
            }
            if (sc.world === 'road_bike' || sc.world === 'road_car') {
              movingProps.forEach(function(tr) {
                tr.position.z += 0.38;
                if (tr.position.z > 6) tr.position.z = -48;
              });
              if (bikeObj) {
                if (sc.isFallen) { bikeObj.rotation.z = 1.15; bikeObj.position.y = 0.25; } else { bikeObj.rotation.z = 0; }
                bikeObj.position.y = Math.sin(f * 0.4) * 0.03;
                bikeObj.userData.wFront.rotation.x += 0.35;
                bikeObj.userData.wBack.rotation.x += 0.35;
              }
              if (carObj) {
                carObj.position.y = Math.sin(f * 0.35) * 0.02;
                carObj.userData.wheels.forEach(function(w) { w.rotation.x += 0.35; });
              }
            }
            if (ghostObj) ghostObj.position.y = 0.45 + Math.sin(f * 0.12) * 0.25;
            if (animalObj) {
              if (animalObj.userData.tail) animalObj.userData.tail.rotation.z = Math.sin(f * 0.45) * 0.5;
              animalObj.position.x = -0.95 + Math.sin(f * 0.07) * 0.65;
              animalObj.userData.legs.forEach(function(l, li) { l.rotation.x = Math.sin(f * 0.4 + li) * 0.5; });
            }
            renderer.render(scene3D, camera);
            recCtx.drawImage(glCanvas, 0, 0, recCanvas.width, recCanvas.height);
            subCtx.clearRect(0, 0, subCanvas.width, subCanvas.height);
          } else {
            drawFolkloreIllustration(recCtx, recCanvas.width, recCanvas.height, sc, p, item.shot);
            subCtx.drawImage(recCanvas, 0, 0, subCanvas.width, subCanvas.height);
          }

          // Cinematic Subtitles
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
        const fileUri = FileSystem.documentDirectory + 'YASH_Story_Cinema_' + Date.now() + '.webm';
        await FileSystem.writeAsStringAsync(fileUri, data.base64, {
          encoding: FileSystem.EncodingType.Base64,
        });

        try {
          const perm = await MediaLibrary.requestPermissionsAsync();
          if (perm.status === 'granted') {
            await MediaLibrary.saveToLibraryAsync(fileUri);
            Alert.alert('✅ सेव्ह झाले!', 'तुमचा व्हिडिओ फोनच्या Gallery / Movies फोल्डरमध्ये सेव्ह झाला आहे!');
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
