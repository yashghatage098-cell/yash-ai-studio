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
<style>
  * { box-sizing: border-box; font-family: sans-serif; }
  body { margin: 0; padding: 14px; background: #0c0a09; color: #fafaf9; }
  .header { text-align: center; padding: 8px 0 12px; border-bottom: 1px solid #292524; margin-bottom: 12px; }
  .header h1 { margin: 0; font-size: 18px; color: #f59e0b; }
  .header p { margin: 4px 0 0; font-size: 11px; color: #a8a29e; }
  .card { background: #1c1917; border: 1px solid #292524; border-radius: 14px; padding: 14px; margin-bottom: 12px; }
  label { display: block; font-size: 12px; color: #d6d3d1; margin-bottom: 6px; font-weight: 600; }
  textarea, input { width: 100%; background: #292524; color: #fff; border: 1px solid #44403c; border-radius: 10px; padding: 10px; font-size: 13px; }
  textarea { height: 110px; font-size: 14px; line-height: 1.4; }
  .row { display: flex; gap: 10px; margin-top: 10px; }
  .col { flex: 1; }
  select { width: 100%; padding: 10px; background: #292524; color: #fff; border: 1px solid #44403c; border-radius: 10px; font-size: 13px; }
  .btn { width: 100%; padding: 14px; border: none; border-radius: 10px; font-size: 15px; font-weight: bold; margin-top: 10px; }
  .btn-primary { background: linear-gradient(135deg, #d97706, #b45309); color: #fff; }
  .btn-danger { background: #dc2626; color: #fff; display: none; }
  .btn-success { background: #16a34a; color: #fff; }
  .status { margin-top: 10px; font-size: 13px; color: #fbbf24; text-align: center; font-weight: bold; }
  .stage { position: relative; width: 100%; display: flex; justify-content: center; margin-top: 10px; }
  .canvas-box { position: relative; border-radius: 12px; overflow: hidden; border: 2px solid #f59e0b; background: #1c1917; }
  canvas { display: block; max-width: 100%; height: auto; }
  .scene-item { background: #292524; padding: 8px 10px; border-radius: 8px; font-size: 12px; border-left: 3px solid #f59e0b; margin-top: 8px; }
</style>
</head>
<body>
  <div class="header">
    <h1>🎬 YASH 3D Stone Age Cinema Studio</h1>
    <p>3D Pixar-Style आदिमानव • दगडी चबुतरा • वाफाळणारे अन्न • डायनासोर</p>
  </div>
  <div class="card">
    <label>१. तुमची अश्मयुगाची / डायनासोरची स्टोरी इथे पेस्ट करा:</label>
    <textarea id="storyInput" placeholder="उदा. हजारो वर्षांपूर्वी अश्मयुगाच्या काळात आदिमानवांनी दगडावर वाफाळणारे बटाटे आणि फळे शिजवण्याची कला शोधली."></textarea>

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
      <input id="sarvamKey" type="password" placeholder="रिकामे ठेवले तरी इनबिल्ट व्हॉइस + म्युझिक चालेल" />
    </div>

    <button class="btn btn-primary" id="genBtn" type="button">🎬 3D अश्मयुग व्हिडिओ तयार करा (Zero Limit)</button>
    <button class="btn btn-danger" id="stopBtn" type="button">⏹️ थांबवा / रिसेट करा</button>
    <div class="status" id="statusText">⏳ इंजिन लोड होत आहे...</div>
  </div>

  <div class="card">
    <label>📺 लाईव्ह 3D व्हिडिओ प्रिव्ह्यू:</label>
    <div class="stage">
      <div class="canvas-box">
        <canvas id="outCanvas" width="360" height="640"></canvas>
      </div>
    </div>
    <button class="btn btn-success" id="saveBtn" type="button">⬇️ व्हिडिओ गॅलरीमध्ये डाउनलोड / सेव्ह करा</button>
    <div id="scenesBox"></div>
  </div>

<script>
  var finalBlob = null;
  var cancelRender = false;

  function setStatus(m) {
    var el = document.getElementById('statusText');
    if (el) el.innerText = m;
  }

  function analyzeStoneAgeLine(text) {
    var t = " " + text.toLowerCase().replace(/[.,!?।()]/g, " ") + " ";

    var hasDino = /(dino|dinosaur|trex|monster|beast|डायनासोर|डायनोसॉर|राक्षस|महाकाय)/.test(t);
    var hasTiger = /(tiger|lion|wolf|animal|animals|वाघ|सिंह|लांडगा|प्राणी|जानवर)/.test(t);
    var hasHunt = /(hunt|spear|attack|fight|run|chase|शिकार|भाला|हल्ला|धाव|पाठलाग)/.test(t);
    var hasPitFerment = /(pit|hole|ferment|rain|sun|monsoon|खड्डा|खड्ड्यात|खड्ड्यातील|किण्वन|आंबवून|पाऊस|पावसामुळे|पावसाळ्यात|ऊन)/.test(t);
    var hasDrinkDance = /(juice|drink|taste|wine|intoxication|dance|happy|celebrate|रस|प्यायला|पिऊन|चव|नशा|नाच|आनंद|आवडला|खुश)/.test(t);
    var hasFruits = /(fruit|fruits|berry|leaves|grapes|grain|honey|eat|food|potato|फळे|कच्ची फळे|पालेभाज्या|द्राक्षे|मध|धान्य|खाऊन|अन्न|बटाटे)/.test(t);
    var hasCave = /(cave|shelter|tribe|clan|live|गुहा|गुहेत|टोळी|राहत|वस्ती)/.test(t);
    var isRedMoon = /(red moon|blood moon|लाल चंद्र|रक्तचंद्र)/.test(t);
    var isNight = /(night|dark|midnight|moon|amavasya|shadow|ghost|रात्र|रात्री|अंधार|काळोख|अमावस्या|चंद्र|सावली|भूत)/.test(t) || isRedMoon;
    var hasFire = /(fire|campfire|torch|cook|आग|शेकोटी|मशाल|शिजव)/.test(t) || hasDrinkDance;

    var sceneType = 'tribe_food';
    if (hasDino) sceneType = 'dino_battle';
    else if (hasTiger || hasHunt) sceneType = 'hunting';
    else if (hasPitFerment) sceneType = 'pit_ferment';
    else if (hasDrinkDance) sceneType = 'feast_drink';
    else if (hasFruits) sceneType = 'gather_fruits';
    else if (isNight) sceneType = 'night_mystery';
    else if (hasCave) sceneType = 'cave_tribe';

    return {
      sceneType: sceneType,
      hasDino: hasDino,
      hasTiger: hasTiger,
      hasRain: /(rain|monsoon|storm|पाऊस|पावसामुळे|पावसाळ्यात|वादळ)/.test(t),
      hasSun: /(sun|heat|hot|ऊन|उन्हामुळे|सूर्य)/.test(t),
      isNight: isNight,
      isRedMoon: isRedMoon,
      hasFire: hasFire,
      hasShadow: /(shadow|ghost|spirit|red eyes|सावली|भूत|आत्मा|लाल डोळे)/.test(t),
      mood: (hasDino || isNight) ? 'horror' : ((hasTiger || hasHunt) ? 'action' : 'happy')
    };
  }

  function drawPixar3DCaveman(ctx, cx, cy, variant, f, isTalking, propType, pose) {
    ctx.save();
    var sc = variant === 'curly' ? 0.86 : (variant === 'bun' ? 0.96 : 1.08);
    ctx.translate(cx, cy + 75);
    ctx.scale(sc, sc);
    ctx.translate(-cx, -(cy + 75));

    var speed = (pose === 'run' || pose === 'dance') ? 0.34 : 0.16;
    var bob = Math.abs(Math.sin(f * speed + (variant === 'curly' ? 1.5 : 0))) * (pose === 'dance' ? 10 : 5);
    cy -= bob;

    var skinGrad = ctx.createRadialGradient(cx - 8, cy - 64, 5, cx, cy - 58, 32);
    skinGrad.addColorStop(0, '#f3c19d');
    skinGrad.addColorStop(0.7, '#d99668');
    skinGrad.addColorStop(1, '#9c5d36');

    var furColor = variant === 'curly' ? ['#7c4a27', '#3e2210'] : (variant === 'bun' ? ['#c26828', '#6e320b'] : ['#d9a86c', '#8c612c']);
    var furGrad = ctx.createLinearGradient(cx - 28, cy - 25, cx + 28, cy + 40);
    furGrad.addColorStop(0, furColor[0]);
    furGrad.addColorStop(1, furColor[1]);

    // Animated Running / Dancing / Standing Legs
    var legSwing = (pose === 'run' || pose === 'dance') ? Math.sin(f * 0.35) * 12 : 0;
    ctx.fillStyle = '#c98557';
    ctx.fillRect(cx - 20, cy + 32 + legSwing * 0.4, 14, 48);
    ctx.fillRect(cx + 6, cy + 32 - legSwing * 0.4, 14, 48);

    // Fur Tunic Body
    ctx.fillStyle = furGrad;
    ctx.beginPath();
    ctx.moveTo(cx - 28, cy - 28);
    ctx.quadraticCurveTo(cx, cy - 34, cx + 26, cy - 22);
    ctx.lineTo(cx + 32, cy + 42);
    ctx.lineTo(cx + 16, cy + 34);
    ctx.lineTo(cx, cy + 44);
    ctx.lineTo(cx - 16, cy + 34);
    ctx.lineTo(cx - 32, cy + 42);
    ctx.closePath();
    ctx.fill();

    // Fur Spots & Rope Belt
    ctx.fillStyle = 'rgba(28, 25, 23, 0.35)';
    [[-12, -6], [10, 4], [-10, 18], [12, 22]].forEach(function(sp) {
      ctx.beginPath();
      ctx.arc(cx + sp[0], cy + sp[1], 4, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx - 28, cy + 12);
    ctx.quadraticCurveTo(cx, cy + 16, cx + 28, cy + 12);
    ctx.stroke();

    // Arms (Raised if dancing/holding prop!)
    var armLift = (pose === 'dance' || propType === 'bowl' || propType === 'fruit') ? -24 : Math.sin(f * 0.14) * 5;
    ctx.strokeStyle = '#d49063';
    ctx.lineWidth = 13;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 28, cy - 18);
    ctx.quadraticCurveTo(cx - 44, cy + 4, cx - 32, cy + 20 + armLift * 0.4);
    ctx.moveTo(cx + 28, cy - 18);
    ctx.quadraticCurveTo(cx + 44, cy - 2, cx + 34, cy + 16 + armLift);
    ctx.stroke();

    // Prop in Right Hand (Spear / Bowl / Fruit / Torch)
    var hx = cx + 34, hy = cy + 16 + armLift;
    if (propType === 'spear') {
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(hx - 24, hy + 28);
      ctx.lineTo(hx + 45, hy - 48);
      ctx.stroke();
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath();
      ctx.moveTo(hx + 40, hy - 54);
      ctx.lineTo(hx + 58, hy - 62);
      ctx.lineTo(hx + 50, hy - 42);
      ctx.closePath();
      ctx.fill();
    } else if (propType === 'bowl') {
      ctx.fillStyle = '#78350f';
      ctx.beginPath();
      ctx.arc(hx, hy - 2, 13, 0, Math.PI);
      ctx.fill();
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(hx - 11, hy - 4, 22, 4);
    } else if (propType === 'fruit') {
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(hx, hy - 4, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(hx - 2, hy - 16, 6, 4);
    } else if (propType === 'torch') {
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(hx, hy + 18);
      ctx.lineTo(hx + 4, hy - 28);
      ctx.stroke();
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.arc(hx + 4, hy - 36 - Math.sin(f * 0.4) * 3, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(hx + 4, hy - 36, 6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Head
    ctx.fillStyle = skinGrad;
    ctx.beginPath();
    ctx.ellipse(cx, cy - 60, 26, 30, 0, 0, Math.PI * 2);
    ctx.fill();

    // Hair per Variant
    ctx.fillStyle = '#1c1917';
    if (variant === 'tall') {
      ctx.beginPath();
      ctx.moveTo(cx - 28, cy - 62);
      ctx.quadraticCurveTo(cx - 30, cy - 95, cx, cy - 94);
      ctx.quadraticCurveTo(cx + 30, cy - 95, cx + 28, cy - 62);
      ctx.lineTo(cx + 22, cy - 72);
      ctx.lineTo(cx + 8, cy - 68);
      ctx.lineTo(cx - 8, cy - 72);
      ctx.lineTo(cx - 22, cy - 66);
      ctx.closePath();
      ctx.fill();
    } else if (variant === 'curly') {
      for (var c = 0; c < 11; c++) {
        var ang = Math.PI + (c / 10) * Math.PI;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(ang) * 24, cy - 66 + Math.sin(ang) * 24, 9, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      ctx.beginPath();
      ctx.arc(cx, cy - 74, 27, Math.PI, 0);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx, cy - 102, 11, 0, Math.PI * 2);
      ctx.fill();
    }

    // Eyes
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(cx - 9, cy - 64, 6.5, 7.5, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 9, cy - 64, 6.5, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#3f2e21';
    ctx.beginPath();
    ctx.arc(cx - 8, cy - 64, 3.5, 0, Math.PI * 2);
    ctx.arc(cx + 8, cy - 64, 3.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cx - 9, cy - 66, 1.4, 0, Math.PI * 2);
    ctx.arc(cx + 7, cy - 66, 1.4, 0, Math.PI * 2);
    ctx.fill();

    // Big Pixar Nose
    var noseGrad = ctx.createRadialGradient(cx - 2, cy - 56, 2, cx, cy - 54, 11);
    noseGrad.addColorStop(0, '#f5c7a3');
    noseGrad.addColorStop(1, '#b56e43');
    ctx.fillStyle = noseGrad;
    ctx.beginPath();
    ctx.ellipse(cx, cy - 54, 9.5, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Mustache
    if (variant === 'tall') {
      ctx.fillStyle = '#1c1917';
      ctx.beginPath();
      ctx.moveTo(cx, cy - 47);
      ctx.quadraticCurveTo(cx - 14, cy - 50, cx - 22, cy - 41);
      ctx.quadraticCurveTo(cx - 10, cy - 39, cx, cy - 44);
      ctx.quadraticCurveTo(cx + 10, cy - 39, cx + 22, cy - 41);
      ctx.quadraticCurveTo(cx + 14, cy - 50, cx, cy - 47);
      ctx.fill();
    }

    // Mouth
    var mOpen = isTalking ? Math.abs(Math.sin(f * 0.35)) * 5 : (variant === 'curly' || pose === 'dance' ? 5 : 2);
    ctx.fillStyle = (variant === 'curly' || pose === 'dance') ? '#ffffff' : '#7f1d1d';
    ctx.beginPath();
    ctx.ellipse(cx, cy - 39, (variant === 'curly' || pose === 'dance') ? 11 : 7, 2.5 + mOpen, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function render3DShadedScene(ctx, w, h, sc, p, f, shot) {
    ctx.save();
    var zoom = 1.0 + (shot === 0 ? p * 0.09 : (shot === 1 ? (1 - p) * 0.09 : 0.06));
    var panX = shot === 1 ? (p - 0.5) * 20 : (shot === 2 ? (0.5 - p) * 20 : 0);
    ctx.translate(w / 2 + panX, h / 2);
    ctx.scale(zoom, zoom);
    ctx.translate(-w / 2, -h / 2);

    // 1. Dynamic Sky per Scene Context
    var sky = ctx.createLinearGradient(0, 0, 0, h);
    if (sc.isRedMoon) {
      sky.addColorStop(0, '#090306');
      sky.addColorStop(0.55, '#450a0a');
      sky.addColorStop(1, '#1c1917');
    } else if (sc.isNight) {
      sky.addColorStop(0, '#090d16');
      sky.addColorStop(0.6, '#1e293b');
      sky.addColorStop(1, '#1c1917');
    } else if (sc.hasRain) {
      sky.addColorStop(0, '#334155');
      sky.addColorStop(0.55, '#64748b');
      sky.addColorStop(1, '#475569');
    } else {
      sky.addColorStop(0, '#1e3a2f');
      sky.addColorStop(0.55, '#365314');
      sky.addColorStop(1, '#292524');
    }
    ctx.fillStyle = sky;
    ctx.fillRect(-30, -30, w + 60, h + 60);

    // Moon / Red Moon / Sun
    if (sc.isNight || sc.isRedMoon) {
      ctx.fillStyle = sc.isRedMoon ? '#dc2626' : '#e2e8f0';
      ctx.beginPath();
      ctx.arc(w * 0.78, h * 0.18, 36, 0, Math.PI * 2);
      ctx.fill();
    } else if (sc.hasSun || sc.sceneType === 'pit_ferment') {
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(w * 0.22, h * 0.16, 34, 0, Math.PI * 2);
      ctx.fill();
    }

    // Jungle Foliage Canopy
    [
      [w * 0.15, h * 0.22, 85, '#14532d'],
      [w * 0.45, h * 0.16, 95, '#3f6212'],
      [w * 0.82, h * 0.20, 90, '#7c2d12'],
      [w * 0.65, h * 0.26, 75, '#166534']
    ].forEach(function(tr) {
      var g = ctx.createRadialGradient(tr[0] - 15, tr[1] - 15, 10, tr[0], tr[1], tr[2]);
      g.addColorStop(0, sc.isNight ? '#1e293b' : '#65a30d');
      g.addColorStop(1, sc.isNight ? '#0f172a' : tr[3]);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(tr[0], tr[1], tr[2], 0, Math.PI * 2);
      ctx.fill();
    });

    // Ground
    var gnd = ctx.createLinearGradient(0, h * 0.58, 0, h);
    gnd.addColorStop(0, sc.isNight ? '#1c251c' : '#4d5d3b');
    gnd.addColorStop(1, '#292524');
    ctx.fillStyle = gnd;
    ctx.fillRect(-30, h * 0.58, w + 60, h * 0.45);

    // 2. Scene-Specific Composition based on User Script!
    if (sc.sceneType === 'pit_ferment') {
      // Scene: Sun + Rain + Earth Pit with Fermenting Fruits & Bubbles!
      drawPixar3DCaveman(ctx, w * 0.24, h * 0.52, 'tall', f, true, null, 'stand');
      drawPixar3DCaveman(ctx, w * 0.78, h * 0.54, 'curly', f, false, null, 'stand');

      var px = w * 0.52, py = h * 0.68;
      ctx.fillStyle = '#292524';
      ctx.beginPath();
      ctx.ellipse(px, py, 74, 28, 0, 0, Math.PI * 2);
      ctx.fill();

      var cols = ['#ef4444', '#f59e0b', '#84cc16', '#a855f7', '#eab308'];
      for (var fi = 0; fi < 9; fi++) {
        ctx.fillStyle = cols[fi % cols.length];
        ctx.beginPath();
        ctx.arc(px - 40 + fi * 10, py - 4 + (fi % 2) * 7, 10, 0, Math.PI * 2);
        ctx.fill();
      }
      // Rising Fermentation Bubbles
      ctx.fillStyle = 'rgba(254, 240, 138, 0.8)';
      for (var b = 0; b < 7; b++) {
        var by = py - 16 - ((f * 2.2 + b * 15) % 65);
        ctx.beginPath();
        ctx.arc(px - 30 + b * 10, by, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (sc.sceneType === 'gather_fruits') {
      // Scene: Fruit Tree & Cavemen Eating Fresh Fruits
      ctx.fillStyle = '#451a03';
      ctx.fillRect(w * 0.48, h * 0.26, 22, h * 0.36);
      ctx.fillStyle = '#15803d';
      ctx.beginPath();
      ctx.arc(w * 0.50, h * 0.26, 78, 0, Math.PI * 2);
      ctx.fill();
      for (var tf = 0; tf < 8; tf++) {
        ctx.fillStyle = tf % 2 === 0 ? '#ef4444' : '#facc15';
        ctx.beginPath();
        ctx.arc(w * 0.42 + (tf % 4) * 24, h * 0.22 + Math.floor(tf / 4) * 24, 9, 0, Math.PI * 2);
        ctx.fill();
      }
      drawPixar3DCaveman(ctx, w * 0.26, h * 0.53, 'tall', f, true, 'fruit', 'stand');
      drawPixar3DCaveman(ctx, w * 0.72, h * 0.55, 'curly', f, false, 'fruit', 'dance');
    } else if (sc.sceneType === 'feast_drink') {
      // Scene: Campfire + Drinking Fermented Juice from Coconut Bowls + Dancing!
      drawPixar3DCaveman(ctx, w * 0.23, h * 0.52, 'tall', f, true, 'bowl', 'dance');
      drawPixar3DCaveman(ctx, w * 0.52, h * 0.55, 'curly', f, false, 'bowl', 'dance');
      drawPixar3DCaveman(ctx, w * 0.80, h * 0.53, 'bun', f, false, 'bowl', 'dance');

      var fx = w * 0.52, fy = h * 0.72;
      ctx.fillStyle = '#78350f';
      ctx.fillRect(fx - 34, fy, 68, 12);
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.moveTo(fx - 26, fy);
      ctx.quadraticCurveTo(fx, fy - 62 - Math.sin(f * 0.4) * 12, fx + 26, fy);
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.moveTo(fx - 14, fy);
      ctx.quadraticCurveTo(fx, fy - 38 - Math.cos(f * 0.4) * 8, fx + 14, fy);
      ctx.fill();
    } else if (sc.sceneType === 'hunting' || sc.sceneType === 'dino_battle') {
      // Scene: Running Cavemen with Spears vs T-Rex Dinosaur or Saber-Tooth Tiger!
      drawPixar3DCaveman(ctx, w * 0.24, h * 0.53, 'tall', f, true, 'spear', 'run');
      drawPixar3DCaveman(ctx, w * 0.44, h * 0.55, 'bun', f, false, 'spear', 'run');

      if (sc.hasDino) {
        var dx = w * 0.76 - p * 30, dy = h * 0.54;
        ctx.fillStyle = '#15803d';
        ctx.beginPath();
        ctx.ellipse(dx, dy, 54, 36, -0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(dx - 58, dy - 52, 52, 28);
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.arc(dx - 26, dy - 42, 4.5, 0, Math.PI * 2);
        ctx.fill();
      } else {
        var txA = w * 0.76 - p * 25, tyA = h * 0.62;
        ctx.fillStyle = '#ea580c';
        ctx.fillRect(txA - 28, tyA - 16, 56, 26);
        ctx.beginPath();
        ctx.arc(txA - 30, tyA - 16, 16, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (sc.sceneType === 'night_mystery') {
      // Scene: Night Torch + Floating Red-Eyed Shadow Spirit!
      drawPixar3DCaveman(ctx, w * 0.30, h * 0.53, 'tall', f, true, 'torch', 'stand');
      if (sc.hasShadow) {
        var sx = w * 0.68 - p * 35, sy = h * 0.48 + Math.sin(f * 0.2) * 10;
        ctx.fillStyle = 'rgba(9, 13, 22, 0.9)';
        ctx.beginPath();
        ctx.arc(sx, sy - 35, 24, 0, Math.PI * 2);
        ctx.moveTo(sx - 26, sy - 18);
        ctx.lineTo(sx - 22, sy + 68);
        ctx.lineTo(sx + 22, sy + 68);
        ctx.lineTo(sx + 26, sy - 18);
        ctx.fill();
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(sx - 8, sy - 38, 4.5, 0, Math.PI * 2);
        ctx.arc(sx + 8, sy - 38, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // Default Rich Scene: Stone Cave + 3 Cavemen around Stone Food Table!
      ctx.fillStyle = '#44403c';
      ctx.beginPath();
      ctx.arc(w * 0.82, h * 0.60, 82, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#0c0a09';
      ctx.beginPath();
      ctx.arc(w * 0.82, h * 0.60, 45, Math.PI, 0);
      ctx.fill();

      drawPixar3DCaveman(ctx, w * 0.23, h * 0.52, 'tall', f, true, null, 'stand');
      drawPixar3DCaveman(ctx, w * 0.52, h * 0.55, 'curly', f, false, null, 'stand');
      drawPixar3DCaveman(ctx, w * 0.80, h * 0.53, 'bun', f, false, null, 'stand');

      var tx = w * 0.52, ty = h * 0.66;
      [
        [tx - 48, ty + 24, 96, 20, '#57534e'],
        [tx - 54, ty + 8, 108, 18, '#78716c'],
        [tx - 64, ty - 8, 128, 18, '#a8a29e']
      ].forEach(function(st) {
        ctx.fillStyle = st[4];
        ctx.fillRect(st[0], st[1], st[2], st[3]);
      });
      [
        [-34, -14], [-16, -15], [2, -14], [20, -15], [36, -13],
        [-22, -25], [-4, -27], [14, -25], [-8, -36], [8, -35]
      ].forEach(function(pt) {
        var pGrad = ctx.createRadialGradient(tx + pt[0] - 3, ty + pt[1] - 3, 2, tx + pt[0], ty + pt[1], 13);
        pGrad.addColorStop(0, '#fde047');
        pGrad.addColorStop(0.6, '#d97706');
        pGrad.addColorStop(1, '#78350f');
        ctx.fillStyle = pGrad;
        ctx.beginPath();
        ctx.ellipse(tx + pt[0], ty + pt[1], 13, 10, 0.2, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    if (sc.hasRain) {
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.72)';
      ctx.lineWidth = 2.5;
      for (var rn = 0; rn < 26; rn++) {
        var rx = ((rn * 41 + f * 4) % w);
        var ry = ((rn * 59 + f * 18) % h);
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 5, ry + 16);
        ctx.stroke();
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
    try {
      if (window.ReactNativeWebView) {
        window.ReactNativeWebView.postMessage(JSON.stringify({
          type: 'SPEAK',
          text: text,
          lang: lang,
          pitch: gender === 'female' ? 1.18 : 0.90
        }));
      }
    } catch (e) {}
  }

  function createTribalMusicEngine() {
    try {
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
          } catch (e) {}
        }
      };
    } catch (e) {
      return null;
    }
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

  function stopStoneAgeVideo() {
    cancelRender = true;
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) {}
    try {
      if (window.ReactNativeWebView) {
        window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'STOP_SPEAK' }));
      }
    } catch (e) {}
    document.getElementById('genBtn').disabled = false;
    document.getElementById('stopBtn').style.display = 'none';
    setStatus('⏹️ थांबवले!');
  }

  async function startStoneAgeVideo() {
    var story = document.getElementById('storyInput').value.trim();
    if (!story) { setStatus('⚠️ कृपया आधी स्टोरी पेस्ट करा!'); return; }

    cancelRender = false;
    document.getElementById('genBtn').disabled = true;
    document.getElementById('stopBtn').style.display = 'block';
    setStatus('⏳ 3D Pixar-Style सीन सुरू होत आहे...');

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
      if (ratio === '9:16') { outCanvas.width = 480; outCanvas.height = 854; }
      else { outCanvas.width = 854; outCanvas.height = 480; }

      var raw = story.split(/[.!?।]+/).map(function(s){ return s.trim(); }).filter(function(s){ return s.length > 2; });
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

        setStatus('🎬 3D सीन ' + (s + 1) + '/' + timeline.length + ' (' + ((s + 1) * secPerScene) + 's/' + totalSeconds + 's)...');
        speakClearVoice(lineText, voiceLang, voiceGender);
        if (audioEngine) {
          audioEngine.playSceneMusicAndVoice(lineText, voiceLang, voiceGender, sarvamKey, secPerScene, sc.mood);
        }

        var totalFrames = secPerScene * fps;
        for (var f = 0; f < totalFrames; f++) {
          if (cancelRender) break;
          var p = f / totalFrames;

          render3DShadedScene(outCtx, outCanvas.width, outCanvas.height, sc, p, f, item.shot);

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
    } catch (err) {
      setStatus('❌ Error: ' + (err && err.message ? err.message : err));
    } finally {
      document.getElementById('genBtn').disabled = false;
      document.getElementById('stopBtn').style.display = 'none';
    }
  }

  function saveStoneAgeVideo() {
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
  }

  document.getElementById('genBtn').addEventListener('click', startStoneAgeVideo);
  document.getElementById('stopBtn').addEventListener('click', stopStoneAgeVideo);
  document.getElementById('saveBtn').addEventListener('click', saveStoneAgeVideo);
  setStatus('✅ 3D Pixar-Style Stone Age Engine रेडी! (JS Active)');
</script>
</body>
</html>`;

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
