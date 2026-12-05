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
  textarea { height: 120px; font-size: 14px; line-height: 1.4; }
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
    <h1>🎬 YASH Universal 3D AI Studio</h1>
    <p>Any Story • Any Topic • Dynamic 3D Worlds + Weather + Voice + Music</p>
  </div>
  <div class="card">
    <label>१. तुमची कोणतीही स्टोरी इथे पेस्ट करा (हॉरर / ऐतिहासिक / कॉमेडी / मोटिव्हेशनल / किड्स / क्राइम):</label>
    <textarea id="storyInput" placeholder="कोणत्याही विषयावरची स्टोरी मराठी, हिंदी किंवा English मध्ये इथे पेस्ट करा... अ‍ॅप प्रत्येक ओळीप्रमाणे आपोआप 3D सीन, पाऊस, रात्र, गाड्या, प्राणी आणि कॅरेक्टर्स तयार करेल!"></textarea>

    <div style="margin-top: 10px;">
      <label>🎨 व्हिडिओ स्टाईल मोड निवडा:</label>
      <select id="studioModeSelect">
        <option value="storybook" selected>✨ AI Illustrated Storybook (व्हायरल स्टोरी आर्ट + कॅमेरा मोशन)</option>
        <option value="3d_toon">🎬 3D Toon Cinema (3D कॅरेक्टर्स + कार्टून आउटलाईन)</option>
      </select>
    </div>
    <div style="margin-top: 10px;">
      <label>🎨 व्हिडिओ स्टाईल मोड निवडा:</label>
      <select id="studioModeSelect">
        <option value="storybook" selected>✨ AI Illustrated Storybook (व्हायरल स्टोरी आर्ट + कॅमेरा मोशन)</option>
        <option value="3d_toon">🎬 3D Toon Cinema (3D कॅरेक्टर्स + कार्टून आउटलाईन)</option>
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
        <label>३. आवाज (Marathi / Hindi / Eng):</label>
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
      <label>६. Sarvam AI Voice Key (ऐच्छिक — अजून नॅचरल AI आवाजासाठी):</label>
      <input id="sarvamKey" type="password" placeholder="रिकामे ठेवले तरी इनबिल्ट व्हॉइस + बॅकग्राउंड म्युझिक चालेल" />
    </div>

    <button class="btn btn-primary" id="genBtn">🎬 या स्टोरीचा 3D व्हिडिओ बनवा</button>
    <button class="btn btn-danger" id="stopBtn">⏹️ थांबवा / रिसेट करा</button>
    <div class="status" id="statusText">✅ Universal 3D Engine रेडी! कोणतीही स्टोरी टाका.</div>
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
  if (window.__universal3DStudio) return;
  window.__universal3DStudio = true;

  var finalBlob = null;
  var cancelRender = false;
  var renderer = null;

  var genBtn = document.getElementById('genBtn');
  var stopBtn = document.getElementById('stopBtn');
  var saveBtn = document.getElementById('saveBtn');
  var statusText = document.getElementById('statusText');

  function setStatus(m) { statusText.innerText = m; }

  // Universal Multi-Role 3D Character Builder (Hero, Kid, King, Police, Villain, Woman)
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

    // Torso with rounded shoulders, collar & belt buckle
    var torso = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.23, 0.86, 22), shirt);
    var pocket = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.12, 0.03), new THREE.MeshStandardMaterial({ color: 0x0f172a }));
    pocket.position.set(0.13, 1.56, 0.265);
    g.add(pocket);
    [1.62, 1.42, 1.22].forEach(function(by) {
      var btn = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), whiteMat);
      btn.position.set(0, by, 0.285);
      g.add(btn);
    });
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

    var neck = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.11, 0.16, 12), skin);
    neck.position.y = 1.88;

    // Expressive Head (Hair raised above forehead so eyes & eyebrows are 100% visible!)
    var headGroup = new THREE.Group();
    headGroup.position.y = 2.13;
    var head = new THREE.Mesh(new THREE.SphereGeometry(0.27, 24, 24), skin);
    var hair = new THREE.Mesh(new THREE.SphereGeometry(0.285, 22, 18, 0, Math.PI * 2, 0, Math.PI * 0.48), hairMat);
    hair.rotation.x = -0.28;
    hair.position.set(0, 0.055, -0.025);
    var quiff = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.2, 10), hairMat);
    quiff.rotation.x = 0.55;
    quiff.position.set(0, 0.31, 0.12);
    headGroup.add(quiff);

    if (cfg.isFem) {
      var ponytail = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.04, 0.48, 12), hairMat);
      ponytail.rotation.x = 0.35;
      ponytail.position.set(0, -0.02, -0.32);
      headGroup.add(ponytail);
    }

    var earL = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 10), skin);
    earL.position.set(-0.27, 0, 0);
    var earR = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 10), skin);
    earR.position.set(0.27, 0, 0);

    // Natural 3D Eyes (Sleek Oval Sclera + Iris + Pupils)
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

    var browL = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.018, 0.02), hairMat);
    browL.position.set(-0.095, 0.09, 0.255);
    var browR = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.018, 0.02), hairMat);
    browR.position.set(0.095, 0.09, 0.255);

    var nose = new THREE.Mesh(new THREE.ConeGeometry(0.034, 0.085, 10), skin);
    nose.rotation.x = Math.PI / 2;
    nose.position.set(0, -0.02, 0.28);

    var mouth = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.024, 0.02), new THREE.MeshBasicMaterial({ color: 0x991b1b }));
    mouth.position.set(0, -0.1, 0.25);

    headGroup.add(head, hair, earL, earR, eyeWhiteL, pupilL, eyeWhiteR, pupilR, browL, browR, nose, mouth);

    if (cfg.crown) {
      var crown = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.24, 14), new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.75, roughness: 0.25 }));
      crown.position.y = 0.31;
      headGroup.add(crown);
    }

    // Articulated Arms with Shoulder Joints & Hands
    var armL = new THREE.Group();
    var shL = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 12), shirt);
    var armLMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.068, 0.7, 14), shirt);
    armLMesh.position.y = -0.34;
    var handL = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 12), skin);
    handL.position.y = -0.7;
    armL.add(shL, armLMesh, handL);
    armL.position.set(-0.39, 1.76, 0);

    var armR = new THREE.Group();
    var shR = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 12), shirt);
    var armRMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.068, 0.7, 14), shirt);
    armRMesh.position.y = -0.34;
    var handR = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 12), skin);
    handR.position.y = -0.7;
    armR.add(shR, armRMesh, handR);
    armR.position.set(0.39, 1.76, 0);

    // Legs with Sneakers/Shoes
    var legL = new THREE.Group();
    var legLMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.088, 0.84, 14), pants);
    legLMesh.position.y = -0.42;
    var shoeL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.13, 0.34), shoeMat);
    shoeL.position.set(0, -0.86, 0.06);
    var soleL = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.035, 0.35), whiteMat);
    soleL.position.set(0, -0.92, 0.06);
    legL.add(legLMesh, shoeL, soleL);
    legL.position.set(-0.14, 0.94, 0);

    var legR = new THREE.Group();
    var legRMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.088, 0.84, 14), pants);
    legRMesh.position.y = -0.42;
    var shoeR = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.13, 0.34), shoeMat);
    shoeR.position.set(0, -0.86, 0.06);
    var soleR = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.035, 0.35), whiteMat);
    soleR.position.set(0, -0.92, 0.06);
    legR.add(legRMesh, shoeR, soleR);
    legR.position.set(0.14, 0.94, 0);

    g.add(torso, shoulderCap, collar, belt, buckle, neck, headGroup, armL, armR, legL, legR);
    g.traverse(function(c) { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } });
    g.scale.set(cfg.scale, cfg.scale, cfg.scale);
    g.userData = { armL: armL, armR: armR, legL: legL, legR: legR, mouth: mouth, headGroup: headGroup };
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
    var neck = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.36, 0.32), mat);
    neck.rotation.x = -0.45;
    neck.position.set(0, 0.84, 0.48);
    var head = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.34, 0.46), mat);
    head.position.set(0, 0.98, 0.68);
    var snout = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.24), darkMat);
    snout.position.set(0, 0.92, 0.95);

    var earL = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.22, 6), darkMat);
    earL.position.set(-0.13, 1.22, 0.6);
    var earR = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.22, 6), darkMat);
    earR.position.set(0.13, 1.22, 0.6);

    var tail = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.025, 0.55, 8), mat);
    tail.rotation.x = 0.6;
    tail.position.set(0, 0.82, -0.65);

    var eyeMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    var e1 = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), eyeMat);
    e1.position.set(-0.12, 1.04, 0.9);
    var e2 = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), eyeMat);
    e2.position.set(0.12, 1.04, 0.9);
    g.add(body, neck, head, snout, earL, earR, tail, e1, e2);

    var legs = [];
    [[-0.16, 0.26, 0.38], [0.16, 0.26, 0.38], [-0.16, 0.26, -0.38], [0.16, 0.26, -0.38]].forEach(function(p) {
      var l = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.055, 0.54, 8), mat);
      l.position.set(p[0], p[1], p[2]);
      g.add(l);
      legs.push(l);
    });
    g.traverse(function(c) { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } });
    g.scale.set(scaleMult, scaleMult, scaleMult);
    g.userData = { legs: legs, tail: tail };
    return g;
  }

  function make3DBike(THREE) {
    var bike = new THREE.Group();
    var bodyMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, metalness: 0.65, roughness: 0.25 });
    var chromeMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.85, roughness: 0.2 });
    var wheelMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.8 });

    var chassis = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.36, 1.45), bodyMat);
    chassis.position.y = 0.68;
    var fuelTank = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.26, 0.55), bodyMat);
    fuelTank.position.set(0, 0.92, 0.22);
    var seat = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.14, 0.65), wheelMat);
    seat.position.set(0, 0.88, -0.35);

    var handle = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.88, 10), chromeMat);
    handle.rotation.z = Math.PI / 2;
    handle.position.set(0, 1.16, 0.55);

    var exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.95, 10), chromeMat);
    exhaust.rotation.x = Math.PI / 2;
    exhaust.position.set(0.24, 0.42, -0.35);

    var wFront = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.11, 12, 24), wheelMat);
    wFront.rotation.y = Math.PI / 2;
    wFront.position.set(0, 0.42, 0.85);
    var wBack = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.11, 12, 24), wheelMat);
    wBack.rotation.y = Math.PI / 2;
    wBack.position.set(0, 0.42, -0.85);

    var lamp = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 12), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
    lamp.position.set(0, 0.98, 0.82);

    // Seated Rider (Not standing!)
    var rider = make3DHuman(THREE, 'hero');
    rider.scale.set(0.84, 0.84, 0.84);
    rider.position.set(0, 0.24, -0.25);
    rider.userData.legL.rotation.x = -0.85;
    rider.userData.legR.rotation.x = -0.85;
    rider.userData.armL.rotation.x = -0.95;
    rider.userData.armR.rotation.x = -0.95;

    bike.add(chassis, fuelTank, seat, handle, exhaust, wFront, wBack, lamp, rider);
    bike.traverse(function(c) { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } });
    bike.userData = { wFront: wFront, wBack: wBack };
    return bike;
  }

  function make3DCar(THREE, isPolice) {
    var car = new THREE.Group();
    var bodyMat = new THREE.MeshStandardMaterial({ color: isPolice ? 0xf8fafc : 0x0284c7, metalness: 0.6, roughness: 0.2 });
    var glassMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.1 });

    var lower = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.6, 3.4), bodyMat);
    lower.position.y = 0.62;
    var cabin = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.55, 1.85), glassMat);
    cabin.position.set(0, 1.18, -0.15);
    car.add(lower, cabin);

    var wMat = new THREE.MeshStandardMaterial({ color: 0x090d16 });
    var wheels = [];
    [[-0.88, 0.38, 1.1], [0.88, 0.38, 1.1], [-0.88, 0.38, -1.1], [0.88, 0.38, -1.1]].forEach(function(pos) {
      var w = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.25, 18), wMat);
      w.rotation.z = Math.PI / 2;
      w.position.set(pos[0], pos[1], pos[2]);
      car.add(w);
      wheels.push(w);
    });

    var sirenR = null, sirenB = null;
    if (isPolice) {
      sirenR = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.16, 0.22), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
      sirenR.position.set(-0.24, 1.52, -0.15);
      sirenB = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.16, 0.22), new THREE.MeshBasicMaterial({ color: 0x3b82f6 }));
      sirenB.position.set(0.24, 1.52, -0.15);
      car.add(sirenR, sirenB);
    }
    car.userData = { wheels: wheels, sirenR: sirenR, sirenB: sirenB };
    return car;
  }

  function make3DGhost(THREE) {
    var g = new THREE.Group();
    var body = new THREE.Mesh(
      new THREE.ConeGeometry(0.58, 1.95, 24),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.72 })
    );
    body.position.y = 1.4;
    g.add(body);

    var eyeMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    var e1 = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 10), eyeMat);
    e1.position.set(-0.16, 1.82, 0.35);
    var e2 = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 10), eyeMat);
    e2.position.set(0.16, 1.82, 0.35);
    g.add(e1, e2);
    return g;
  }

  function make3DTreasureOrFire(THREE, isTreasure) {
    var g = new THREE.Group();
    if (isTreasure) {
      var box = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.7, 0.75), new THREE.MeshStandardMaterial({ color: 0x92400e }));
      box.position.y = 0.35;
      var gold = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.25, 0.6), new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.8 }));
      gold.position.y = 0.72;
      g.add(box, gold);
    } else {
      var flame = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.2, 12), new THREE.MeshBasicMaterial({ color: 0xf97316 }));
      flame.position.y = 0.6;
      g.add(flame);
    }
    return g;
  }

  // Smart Priority Story Parser (Zero False Substring Matches + Accurate Action Detection)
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
    else if (/(fort|king|war|sword|shivaji|maharaj|battle|किल्ला|गड|राजा|महाराज|युद्ध|मावळे|राजवाडा|महल)/.test(t)) world = 'fort';
    else if (/(sea|ocean|beach|boat|river|lake|ship|समुद्र|नदी|किनारा|बोट|तलाव|जहाज)/.test(t)) world = 'water';
    else if (/(grave|smashan|cave|cemetery|स्मशान|श्मशान|गुहा|कब्र)/.test(t)) world = 'graveyard';
    else if (/(inside room|bedroom|kitchen|door|bed|school|office|hospital|खोली|खोलीत|दार|दरवाजा|शाळा|ऑफिस|दवाखाना)/.test(t)) world = 'room';
    else if (/(forest|jungle|mountain|tree|wild|जंगल|जंगलातील|डोंगर|वन)/.test(t)) world = 'forest';
    else if (/(city|building|market|station|mall|शहर|इमारत|बाजार|बिल्डिंग)/.test(t)) world = 'city';

    var heroRole = 'hero';
    if (/(king|maharaj|raja|prince|राजा|महाराज|राजकुमार)/.test(t)) heroRole = 'king';
    else if (hasPolice) heroRole = 'police';
    else if (/(boy|child|kid|son|student|मुलगा|बाळ|विद्यार्थी|लड़का|बच्चा)/.test(t)) heroRole = 'kid';
    else if (/(thief|criminal|demon|villain|चोर|गुन्हेगार|राक्षस|डाकू)/.test(t)) heroRole = 'villain';

    // Strict word-boundary check so 'झाडामागून' or 'बाईकसमोर' NEVER falsely triggers a girl!
    var secondRole = null;
    if (/\s(girl|woman|she|her|mother|sister|wife|queen|मुलगी|मुलीने|स्त्री|बायको|आई|बहीण|राणी|लड़की|औरत)\s/.test(t)) secondRole = 'female';
    else if (/\s(thief|enemy|villain|चोर|शत्रू|दुश्मन)\s/.test(t)) secondRole = 'villain';
    else if (/\s(people|crowd|friend|friends|brother|two|men|army|soldier|soldiers|मित्र|भाऊ|दोघे|मावळे|लोक|सैनिक|दोस्त)\s/.test(t)) secondRole = 'hero';

    var animalType = null;
    if (/(tiger|lion|वाघ|वाघाने|सिंह|शेर)/.test(t)) animalType = 'tiger';
    else if (/(dog|wolf|fox|कुत्रा|कुत्र्याने|लांडगा|कुत्ता|भेड़िया)/.test(t)) animalType = 'dog';

    var horseType = null;
    if (/(white horse|पांढरा घोडा|पांढऱ्या घोड्या|सफेद घोड़ा)/.test(t)) horseType = 'white_horse';
    else if (/(horse|घोडा|घोड्यावरून|घोड़ा|अश्व)/.test(t)) horseType = 'horse';

    return {
      world: world,
      heroRole: heroRole,
      secondRole: secondRole,
      animalType: animalType,
      horseType: horseType,
      hasTrees: /(tree|trees|forest|jungle|झाड|झाडे|झाडामागून|जंगल|वन)/.test(t),
      isNight: /(night|dark|midnight|ghost|moon|scary|horror|रात्र|रात्री|अंधार|भूत|रात|भयानक)/.test(t),
      isSunset: /(evening|sunset|dusk|morning|sunrise|संध्याकाळ|सूर्यास्त|सकाळ|शाम|सुबह)/.test(t),
      isRain: /(rain|storm|monsoon|thunder|पाऊस|वादळ|वर्षा|बारिश|तूफान)/.test(t),
      hasGhost: /(ghost|demon|shadow|spirit|witch|भूत|भुताने|सावली|आत्मा|चुड़ैल)/.test(t),
      hasBirds: /(bird|crow|eagle|sky|पक्षी|कावळा|गरुड|आकाश|चिड़िया)/.test(t),
      hasPolice: hasPolice,
      isFallen: /(fell|fall|crash|accident|पडला|पडली|कोसळला|घसरला|गिर गया)/.test(t),
      mood: /(ghost|night|dark|scary|horror|भूत|रात्र|अंधार|भयानक|रात)/.test(t) ? 'horror'
          : (/(run|fast|attack|fight|bark|police|war|sword|धावत|वेगाने|भुंकत|हल्ला|युद्ध|ब्रेक|भाग)/.test(t) ? 'action'
          : (/(sad|cry|help|hurt|poor|fell|रड|मदत|दुःख|जखमी|पडला|गरीब)/.test(t) ? 'sad' : 'happy')),
      hasTreasure: /(treasure|खजिना|खजाना)/.test(t),
      hasFire: /(fire|torch|flame|आग|मशाल|शेकोटी|अग्नि)/.test(t)
    };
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

          // Situation-Based Dynamic Music Scales & Tempo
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
    setStatus('⏹️ थांबवले! आता कोणतीही नवीन स्टोरी टाकून व्हिडिओ बनवा.');
  };

  genBtn.onclick = async function() {
    var story = document.getElementById('storyInput').value.trim();
    if (!story) { setStatus('⚠️ कृपया आधी तुमची स्टोरी बॉक्समध्ये पेस्ट करा!'); return; }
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

      if (!renderer) {
        renderer = new THREE.WebGLRenderer({ canvas: glCanvas, antialias: true, preserveDrawingBuffer: true });
      }
      renderer.setSize(glCanvas.width, glCanvas.height, false);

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
            setStatus('✅ ' + totalSeconds + ' सेकंदांचा 3D व्हिडिओ रेडी! खालील हिरवे सेव्ह बटण दाबा.');
          }
        };
        recorder.start(500);
      } catch (e) { recorder = null; }

      var studioMode = document.getElementById('studioModeSelect').value;

      function buildScenePrompt(lineTxt, scInfo) {
        var worldTag = {
          fort: "ancient Indian palace courtyard with oil lamps",
          forest: "mystical Indian forest at night with full moon",
          room: "traditional Indian wooden room with lantern",
          temple: "ancient Indian stone temple with glowing diyas",
          graveyard: "midnight forest path with glowing campfire and full moon",
          road_bike: "Indian highway road with trees and mountains",
          road_car: "city street with headlights and buildings"
        }[scInfo.world] || "classic Indian folklore village illustration";
        return encodeURIComponent("2D hand-drawn Indian folklore storybook illustration, bold black ink outlines, flat cel-shaded colors, " + worldTag + ", no text");
      }

      function loadStoryArt(promptEncoded, w, h) {
        return new Promise(function(resolve) {
          var img = new Image();
          img.crossOrigin = "anonymous";
          var done = false;
          img.onload = function() { if (!done) { done = true; resolve(img); } };
          img.onerror = function() { if (!done) { done = true; resolve(null); } };
          img.src = "https://image.pollinations.ai/prompt/" + promptEncoded + "?width=" + w + "&height=" + h + "&nologo=true&seed=" + Math.floor(Math.random() * 99999);
          // Fast 2.5s timeout so app NEVER freezes waiting for external server!
          setTimeout(function() { if (!done) { done = true; resolve(null); } }, 2500);
        });
      }

      // Rich Hand-Drawn 2D Indian Folklore Illustration Engine (oddlittleepics / Amar Chitra Katha Ink Style)
      function drawFallbackStoryArt(ctx, w, h, scInfo, p) {
        ctx.save();
        var zoom = 1.0 + p * 0.08;
        ctx.translate(w / 2, h / 2);
        ctx.scale(zoom, zoom);
        ctx.translate(-w / 2, -h / 2);

        // 1. Atmospheric Sky / Interior Wall
        var bgGrad = ctx.createLinearGradient(0, 0, 0, h);
        if (scInfo.world === 'room') {
          bgGrad.addColorStop(0, '#e7d5b8');
          bgGrad.addColorStop(1, '#c8ad7f');
        } else if (scInfo.isNight) {
          bgGrad.addColorStop(0, '#090d16');
          bgGrad.addColorStop(0.55, '#1e293b');
          bgGrad.addColorStop(1, '#0f172a');
        } else {
          bgGrad.addColorStop(0, '#fde68a');
          bgGrad.addColorStop(0.6, '#fcd34d');
          bgGrad.addColorStop(1, '#f59e0b');
        }
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, w, h);

        ctx.strokeStyle = '#090d16';
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        // 2. Background Scenery (Room Arches & Diya Lamps OR Moonlit Forest / Hills)
        if (scInfo.world === 'room' || scInfo.world === 'fort' || scInfo.world === 'temple') {
          // Red top arch beam
          ctx.fillStyle = '#b91c1c';
          ctx.lineWidth = 5;
          ctx.fillRect(-10, h * 0.06, w + 20, h * 0.045);
          ctx.strokeRect(-10, h * 0.06, w + 20, h * 0.045);

          // Twin Arched Windows
          [w * 0.16, w * 0.84].forEach(function(wx) {
            ctx.fillStyle = scInfo.isNight ? '#1e293b' : '#92400e';
            ctx.beginPath();
            ctx.arc(wx, h * 0.36, w * 0.14, Math.PI, 0);
            ctx.lineTo(wx + w * 0.14, h * 0.56);
            ctx.lineTo(wx - w * 0.14, h * 0.56);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          });

          // Center Wooden Door / Frame
          ctx.fillStyle = '#78350f';
          ctx.fillRect(w * 0.36, h * 0.25, w * 0.28, h * 0.34);
          ctx.strokeRect(w * 0.36, h * 0.25, w * 0.28, h * 0.34);

          // Glowing Traditional Oil Lamps (Samai / Diya) on both sides
          [w * 0.09, w * 0.91].forEach(function(lx) {
            ctx.fillStyle = '#d97706';
            ctx.fillRect(lx - 4, h * 0.45, 8, h * 0.11);
            ctx.strokeRect(lx - 4, h * 0.45, 8, h * 0.11);
            ctx.beginPath();
            ctx.moveTo(lx - 16, h * 0.45);
            ctx.lineTo(lx + 16, h * 0.45);
            ctx.lineTo(lx, h * 0.49);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            // Flame
            ctx.fillStyle = '#fef08a';
            ctx.beginPath();
            ctx.ellipse(lx, h * 0.42 - Math.sin(p * 20) * 2, 7, 14, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          });
        } else {
          // Big Glowing Full Moon or Sun
          ctx.fillStyle = scInfo.isNight ? '#e2e8f0' : '#fef3c7';
          ctx.beginPath();
          ctx.arc(w * 0.72, h * 0.22, w * 0.17, 0, Math.PI * 2);
          ctx.fill();
          ctx.lineWidth = 4;
          ctx.stroke();

          // Stylized Silhouette Trees with Ink Outlines
          [w * 0.14, w * 0.86].forEach(function(tx) {
            ctx.fillStyle = scInfo.isNight ? '#0f172a' : '#14532d';
            ctx.fillRect(tx - 12, h * 0.22, 24, h * 0.46);
            ctx.strokeRect(tx - 12, h * 0.22, 24, h * 0.46);
            for (var b = 0; b < 4; b++) {
              ctx.beginPath();
              ctx.arc(tx + (b % 2 === 0 ? -24 : 24), h * (0.2 + b * 0.05), 34, 0, Math.PI * 2);
              ctx.fill();
              ctx.stroke();
            }
          });
        }

        // 3. Ground / Road
        ctx.fillStyle = (scInfo.world === 'road_bike' || scInfo.world === 'road_car') ? '#334155' : (scInfo.world === 'room' ? '#b08968' : (scInfo.isNight ? '#1e293b' : '#15803d'));
        ctx.lineWidth = 5;
        ctx.fillRect(-10, h * 0.62, w + 20, h * 0.4);
        ctx.strokeRect(-10, h * 0.62, w + 20, h * 0.4);

        // 4. Hand-Drawn Illustrated Hero / King / Rider in Center
        var cx = w * 0.5;
        var cy = h * 0.56 + Math.sin(p * 16) * 4;
        ctx.lineWidth = 4.5;

        // Legs & Dhoti / Pants
        ctx.fillStyle = scInfo.heroRole === 'king' ? '#f8fafc' : '#1e293b';
        ctx.fillRect(cx - 26, cy + 36, 20, 56);
        ctx.strokeRect(cx - 26, cy + 36, 20, 56);
        ctx.fillRect(cx + 6, cy + 36, 20, 56);
        ctx.strokeRect(cx + 6, cy + 36, 20, 56);

        // Royal Kurta / Shirt
        ctx.fillStyle = scInfo.heroRole === 'king' ? '#1e3a8a' : '#2563eb';
        ctx.beginPath();
        ctx.roundRect ? ctx.roundRect(cx - 38, cy - 34, 76, 76, 14) : ctx.fillRect(cx - 38, cy - 34, 76, 76);
        ctx.fill();
        ctx.stroke();

        // Gold Sash / Belt
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(cx - 32, cy - 28);
        ctx.lineTo(cx + 32, cy + 32);
        ctx.stroke();
        ctx.strokeStyle = '#090d16';
        ctx.lineWidth = 4.5;

        // Expressive Arms
        ctx.fillStyle = '#e0a978';
        ctx.beginPath();
        ctx.arc(cx - 46, cy + 4, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx + 46, cy + 4, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Character Head, Hair, Turban/Tilak, Mustache & Eyes
        ctx.fillStyle = '#e0a978';
        ctx.beginPath();
        ctx.arc(cx, cy - 64, 32, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Hair / Royal Turban
        ctx.fillStyle = scInfo.heroRole === 'king' ? '#1d4ed8' : '#090d16';
        ctx.beginPath();
        ctx.arc(cx, cy - 72, 33, Math.PI, 0);
        ctx.fill();
        ctx.stroke();

        // Tilak on forehead
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(cx, cy - 72, 4, 0, Math.PI * 2);
        ctx.fill();

        // Expressive Cartoon Eyes & Brows
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(cx - 11, cy - 62, 6, 0, Math.PI * 2);
        ctx.arc(cx + 11, cy - 62, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#090d16';
        ctx.beginPath();
        ctx.arc(cx - 11, cy - 62, 2.8, 0, Math.PI * 2);
        ctx.arc(cx + 11, cy - 62, 2.8, 0, Math.PI * 2);
        ctx.fill();

        // Handlebar Mustache & Smile
        ctx.beginPath();
        ctx.moveTo(cx - 16, cy - 48);
        ctx.quadraticCurveTo(cx, cy - 54, cx + 16, cy - 48);
        ctx.stroke();

        // 5. Scene-Specific Props (Bike, Dog, Ghost/Vetal, or Campfire!)
        if (scInfo.world === 'road_bike') {
          ctx.fillStyle = '#dc2626';
          ctx.fillRect(cx - 55, cy + 52, 110, 26);
          ctx.strokeRect(cx - 55, cy + 52, 110, 26);
          ctx.fillStyle = '#090d16';
          ctx.beginPath();
          ctx.arc(cx - 42, cy + 84, 22, 0, Math.PI * 2);
          ctx.arc(cx + 42, cy + 84, 22, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        if (scInfo.animalType) {
          var dx = w * 0.22 + Math.sin(p * 12) * 14;
          var dy = h * 0.66;
          ctx.fillStyle = scInfo.animalType === 'tiger' ? '#ea580c' : '#334155';
          ctx.fillRect(dx - 28, dy - 18, 56, 30);
          ctx.strokeRect(dx - 28, dy - 18, 56, 30);
          ctx.beginPath();
          ctx.arc(dx + 28, dy - 18, 16, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#fef08a';
          ctx.beginPath();
          ctx.arc(dx + 34, dy - 21, 3.5, 0, Math.PI * 2);
          ctx.fill();
        }
        if (scInfo.hasGhost) {
          var gx = w * 0.78;
          var gy = h * 0.44 + Math.sin(p * 14) * 10;
          ctx.fillStyle = '#cbd5e1';
          ctx.beginPath();
          ctx.arc(gx, gy, 28, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#ef4444';
          ctx.beginPath();
          ctx.arc(gx - 9, gy - 4, 4.5, 0, Math.PI * 2);
          ctx.arc(gx + 9, gy - 4, 4.5, 0, Math.PI * 2);
          ctx.fill();
        }
        if (scInfo.isNight || scInfo.hasFire) {
          var fx = w * 0.84, fy = h * 0.72;
          ctx.fillStyle = '#f97316';
          ctx.beginPath();
          ctx.moveTo(fx - 18, fy);
          ctx.quadraticCurveTo(fx, fy - 42 - Math.sin(p * 24) * 8, fx + 18, fy);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }

        ctx.restore();
      }

      var fps = 24;
      for (var s = 0; s < timeline.length; s++) {
        if (cancelRender) break;
        var item = timeline[s];
        var lineText = item.text;
        var sc = analyzeAnyStoryLine(lineText);

        var storyImg = null;
        if (studioMode === 'storybook') {
          setStatus('🎨 सीन ' + (s + 1) + '/' + timeline.length + ' साठी AI स्टोरीबुक आर्ट तयार होत आहे...');
          storyImg = await loadStoryArt(buildScenePrompt(lineText, sc), glCanvas.width, glCanvas.height);
        }

        setStatus('🎬 सीन ' + (s + 1) + '/' + timeline.length + ' (' + ((s + 1) * secPerScene) + 's/' + totalSeconds + 's)...');

        speakClearVoice(lineText, voiceLang, voiceGender);
        if (audioEngine) {
          await audioEngine.playSceneMusicAndVoice(lineText, voiceLang, voiceGender, sarvamKey, secPerScene, sc.mood);
        }

        var scene3D = null, camera = null;
        var movingProps = [], rainDrops = [];
        var bikeObj = null, carObj = null, heroObj = null, char2 = null, ghostObj = null, animalObj = null, horseObj = null, birdObj = null, propItem = null;

        if (studioMode === '3d_toon') {
          scene3D = new THREE.Scene();
          var skyMap = {
            space: 0x020617, snow: 0xbae6fd, temple: 0xfde68a,
            room: 0x334155, fort: 0xfdba74, city: 0x60a5fa,
            water: 0x0284c7, graveyard: 0x0f172a, forest: 0x1e293b, village: 0x38bdf8
          };
          var skyHex = sc.isNight ? 0x090d16 : (sc.isSunset ? 0xf97316 : (skyMap[sc.world] || 0x38bdf8));
          scene3D.background = new THREE.Color(skyHex);
          scene3D.fog = new THREE.FogExp2(skyHex, 0.008);

          camera = new THREE.PerspectiveCamera(48, glCanvas.width / glCanvas.height, 0.1, 100);

          renderer.shadowMap.enabled = true;
          renderer.shadowMap.type = THREE.PCFSoftShadowMap;
          var hemiLight = new THREE.HemisphereLight(0xe0f2fe, 0x334155, 0.8);
          var dirLight = new THREE.DirectionalLight(0xfffbeb, 1.05);
          dirLight.position.set(5, 12, 7);
          dirLight.castShadow = true;
          var rimLight = new THREE.DirectionalLight(0x93c5fd, 0.35);
          rimLight.position.set(-5, 5, -6);
          scene3D.add(hemiLight, dirLight, rimLight);

          // Big Glowing Full Moon for Night Scenes
          if (sc.isNight) {
            var moon = new THREE.Mesh(new THREE.SphereGeometry(2.4, 24, 24), new THREE.MeshBasicMaterial({ color: 0xf1f5f9 }));
            moon.position.set(2.5, 6.5, -18);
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
            var flagPole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 3.2, 8), new THREE.MeshStandardMaterial({ color: 0xfacc15 }));
            flagPole.position.set(0, 6.2, -6.0);
            var bhagwa = new THREE.Mesh(new THREE.ConeGeometry(0.7, 1.4, 4), new THREE.MeshBasicMaterial({ color: 0xf97316 }));
            bhagwa.rotation.z = -Math.PI / 2;
            bhagwa.position.set(0.7, 7.2, -6.0);
            scene3D.add(fortWall, flagPole, bhagwa);
          } else {
            for (var t = 0; t < 16; t++) {
              var propMesh;
              if (sc.world === 'city') {
                var bh = 3 + (t % 4) * 1.4;
                propMesh = new THREE.Mesh(new THREE.BoxGeometry(1.8, bh, 1.8), new THREE.MeshStandardMaterial({ color: 0x94a3b8 }));
                propMesh.position.set((t % 2 === 0 ? -3.8 : 3.8), bh / 2, -t * 4.2);
              } else if (sc.world === 'graveyard') {
                propMesh = new THREE.Mesh(new THREE.BoxGeometry(0.65, 1.4, 0.25), new THREE.MeshStandardMaterial({ color: 0xcbd5e1 }));
                propMesh.position.set((t % 2 === 0 ? -3.2 : 3.2), 0.7, -t * 3.5);
              } else {
                propMesh = new THREE.Group();
                var trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.25, 1.8, 10), new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9 }));
                trunk.position.y = 0.9;
                var leaf1 = new THREE.Mesh(new THREE.ConeGeometry(1.15, 2.2, 10), new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.7 }));
                leaf1.position.y = 2.4;
                var leaf2 = new THREE.Mesh(new THREE.ConeGeometry(0.85, 1.8, 10), new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.7 }));
                leaf2.position.y = 3.4;
                propMesh.add(trunk, leaf1, leaf2);
                propMesh.position.set((t % 2 === 0 ? -3.2 : 3.2), 0, -t * 3.6);
              }
              scene3D.add(propMesh);
              movingProps.push(propMesh);
            }
          }

          if (sc.world === 'road_bike') {
            bikeObj = make3DBike(THREE);
            scene3D.add(bikeObj);
          } else if (sc.world === 'road_car') {
            carObj = make3DCar(THREE, sc.hasPolice);
            scene3D.add(carObj);
          } else {
            heroObj = make3DHuman(THREE, sc.heroRole);
            heroObj.position.set(sc.secondRole ? -0.55 : 0, 0, 0.5);
            scene3D.add(heroObj);
          }

          if (sc.secondRole) {
            char2 = make3DHuman(THREE, sc.secondRole);
            char2.position.set(0.65, 0, 0.5);
            scene3D.add(char2);
          }
          if (sc.hasGhost) {
            ghostObj = make3DGhost(THREE);
            ghostObj.position.set(1.05, 0.3, -0.4);
            scene3D.add(ghostObj);
          }
          if (sc.animalType) {
            animalObj = make3DAnimal(THREE, sc.animalType);
            animalObj.position.set(-0.95, 0, 1.1);
            scene3D.add(animalObj);
          }
          if (sc.horseType) {
            horseObj = make3DAnimal(THREE, sc.horseType);
            horseObj.position.set(1.05, 0, 0.6);
            scene3D.add(horseObj);
          }
          if (sc.hasFire || sc.isNight) {
            propItem = make3DTreasureOrFire(THREE, false);
            propItem.position.set(1.35, 0, 1.3);
            scene3D.add(propItem);
          }

          // Add Crisp Black Cartoon Ink Outline to all 3D meshes!
          scene3D.traverse(function(obj) {
            if (obj.isMesh && obj.geometry && obj.geometry.type !== 'PlaneGeometry') {
              var edges = new THREE.EdgesGeometry(obj.geometry, 28);
              var line = new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color: 0x090d16 }));
              obj.add(line);
            }
          });
        }

        var gl2d = glCanvas.getContext('2d');
        var totalFrames = secPerScene * fps;
        for (var f = 0; f < totalFrames; f++) {
          if (cancelRender) break;
          var p = f / totalFrames;

          if (studioMode === 'storybook') {
            var drawCtx = recCtx;
            var cw = recCanvas.width, ch = recCanvas.height;
            if (storyImg) {
              // Smooth Ken-Burns Cinema Pan & Zoom
              var zoom = 1.0 + (item.shot === 0 ? p * 0.14 : (item.shot === 1 ? (1 - p) * 0.14 : 0.08));
              var panX = item.shot === 1 ? (p - 0.5) * 35 : (item.shot === 2 ? (0.5 - p) * 35 : 0);
              var sw = cw * zoom, sh = ch * zoom;
              drawCtx.drawImage(storyImg, (cw - sw) / 2 + panX, (ch - sh) / 2, sw, sh);
            } else {
              drawFallbackStoryArt(drawCtx, cw, ch, sc, p);
            }
            // Mirror live preview onto visible canvas
            glCanvas.style.display = 'none';
            subCanvas.style.position = 'relative';
          } else {
            glCanvas.style.display = 'block';
            subCanvas.style.position = 'absolute';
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
          }

          // Render Subtitles & Composite Frame
          subCtx.clearRect(0, 0, subCanvas.width, subCanvas.height);
          if (studioMode === 'storybook') {
            subCtx.drawImage(recCanvas, 0, 0, subCanvas.width, subCanvas.height);
          }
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

          if (studioMode === 'storybook') {
            recCtx.drawImage(subCanvas, 0, 0, recCanvas.width, recCanvas.height);
          } else {
            recCtx.drawImage(subCanvas, 0, 0, recCanvas.width, recCanvas.height);
          }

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
      if (data.type === 'FETCH_ART' && data.url) {
        try {
          const resp = await fetch(data.url);
          const blob = await resp.blob();
          const reader = new FileReader();
          reader.onloadend = () => {
            const b64 = reader.result;
            if (webRef.current) {
              webRef.current.injectJavaScript(`window.__onArtReady("${data.reqId}", ${JSON.stringify(b64)}); true;`);
            }
          };
          reader.readAsDataURL(blob);
        } catch (err) {
          if (webRef.current) {
            webRef.current.injectJavaScript(`window.__onArtReady("${data.reqId}", null); true;`);
          }
        }
      } else if (data.type === 'STOP_SPEAK') {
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
        const fileUri = FileSystem.documentDirectory + 'YASH_Universal_3D_' + Date.now() + '.webm';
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
