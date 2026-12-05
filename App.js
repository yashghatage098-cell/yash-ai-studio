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
    <h1>🦖 YASH Stone Age & Dinosaur Studio</h1>
    <p>अश्मयुग • आदिमानव • दगडी गुहा • डायनासोर • व्हॉइस + म्युझिक</p>
  </div>
  <div class="card">
    <label>१. तुमची अश्मयुगाची / डायनासोरची स्टोरी इथे पेस्ट करा:</label>
    <textarea id="storyInput" placeholder="उदा. हजारो वर्षांपूर्वी अश्मयुगाच्या काळात घनदाट जंगलातील एका खोल गुहेत आदिमानवांची टोळी राहत होती..."></textarea>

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
      <input id="sarvamKey" type="password" placeholder="रिकामे ठेवले तरी इनबिल्ट व्हॉइस + आदिवासी ड्रम म्युझिक चालेल" />
    </div>

    <button class="btn btn-primary" id="genBtn">🦖 अश्मयुग व्हिडिओ तयार करा (8s सीन + व्हॉइस + म्युझिक)</button>
    <button class="btn btn-danger" id="stopBtn">⏹️ थांबवा / रिसेट करा</button>
    <div class="status" id="statusText">✅ Stone Age स्टुडिओ रेडी! आदिमानव किंवा डायनासोरची स्टोरी पेस्ट करा.</div>
  </div>

  <div class="card">
    <label>📺 लाईव्ह अश्मयुग व्हिडिओ प्रिव्ह्यू:</label>
    <div class="stage">
      <div class="canvas-box">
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
  if (window.__yashStoneAgeStudio) return;
  window.__yashStoneAgeStudio = true;

  var finalBlob = null;
  var cancelRender = false;

  var genBtn = document.getElementById('genBtn');
  var stopBtn = document.getElementById('stopBtn');
  var saveBtn = document.getElementById('saveBtn');
  var statusText = document.getElementById('statusText');

  function setStatus(m) { statusText.innerText = m; }

  // 1. Context-Aware Stone Age Story NLP Parser (Detects Every Prop & Action)
  function analyzeStoneAgeLine(text) {
    var t = " " + text.toLowerCase().replace(/[.,!?।()]/g, " ") + " ";

    var hasCave = /(cave|shelter|den|rock|guha|गुहा|गुहेत|गुहेबाहेर|कंदरा|पत्थर)/.test(t);
    var hasVolcano = /(volcano|lava|eruption|mountain|ज्वालामुखी|लावा|डोंगर|पहाड़)/.test(t);
    var hasFire = /(fire|campfire|torch|flame|smoke|आग|शेकोटी|मशाल|अग्नि|धूर)/.test(t);
    var hasDino = /(dino|dinosaur|trex|t-rex|monster|giant|beast|डायनासोर|डायनोसॉर|राक्षस|महाकाय)/.test(t);
    var hasMammoth = /(mammoth|elephant|tusk|मॅमथ|हत्ती|हाथी)/.test(t);
    var hasTiger = /(tiger|lion|wolf|animal|animals|hunt|वाघ|सिंह|लांडगा|प्राणी|शिकार|जानवर)/.test(t);
    var hasRiver = /(river|water|lake|stream|waterfall|नदी|पाणी|तलाव|धबधबा)/.test(t);
    var hasRain = /(rain|rainy|monsoon|storm|पाऊस|पावसामुळे|पावसाळ्यात|वादळ|बारिश)/.test(t);
    var hasSun = /(sun|sunlight|heat|hot|ऊन|उन्हामुळे|सूर्य|धूप)/.test(t);
    var hasFruits = /(fruit|fruits|berry|berries|leaves|food|फळे|फळांमधून|फळांमध्ये|कच्ची फळे|पालेभाज्या|अन्न|फल)/.test(t);
    var hasPit = /(pit|hole|hollow|ground|खड्डा|खड्ड्यात|खड्ड्यातील|गड्ढा)/.test(t);
    var hasDrink = /(juice|drink|taste|fermentation|wine|रस|प्यायला|चव|किण्वन|पिऊन)/.test(t);
    var isRedMoon = /(red moon|blood moon|लाल चंद्र|रक्तचंद्र)/.test(t);
    var isNight = /(night|dark|midnight|moon|amavasya|रात्र|रात्री|अंधार|काळोख|अमावस्या|अमावस्येच्या|चंद्र|रात)/.test(t) || isRedMoon;
    var hasShadow = /(shadow|ghost|spirit|red eyes|witch|सावली|भूत|आत्मा|लाल डोळे|चेटकीण|परछाई)/.test(t);

    var hasTribe = /(tribe|group|clan|people|hunters|टोळी|आदिमानव|समूह|शिकारी|कबीला)/.test(t);
    var hasWoman = /(woman|girl|mother|wife|स्त्री|मुलगी|आई|बायको|महिला)/.test(t);
    var hasKid = /(child|kid|boy|son|मुलगा|बाळ|मूल|बच्चा)/.test(t);
    var hasElder = /(chief|elder|old|wise|प्रमुख|वृद्ध|आजोबा|म्हातारा)/.test(t);

    var emotion = 'neutral';
    if (/(scared|fear|afraid|silent|quiet|शांत|घाबर|भीती|डर)/.test(t)) emotion = 'scared';
    else if (/(attack|fight|roar|angry|hunt|हल्ला|गर्जना|रागाने|शिकार)/.test(t)) emotion = 'angry';
    else if (/(happy|dance|celebrate|joy|sweet|आनंद|नाच|खुश|गोड)/.test(t)) emotion = 'happy';

    return {
      hasCave: hasCave,
      hasVolcano: hasVolcano,
      hasFire: hasFire,
      hasDino: hasDino,
      hasMammoth: hasMammoth,
      hasTiger: hasTiger,
      hasRiver: hasRiver,
      hasRain: hasRain,
      hasSun: hasSun,
      hasFruits: hasFruits,
      hasPit: hasPit,
      hasDrink: hasDrink,
      isNight: isNight,
      isRedMoon: isRedMoon,
      hasShadow: hasShadow,
      hasTribe: hasTribe,
      hasWoman: hasWoman,
      hasKid: hasKid,
      hasElder: hasElder,
      emotion: emotion,
      mood: (hasDino || isNight || hasShadow) ? 'horror' : (hasTiger ? 'action' : 'happy')
    };
  }

  // 2. Hand-Drawn Stone Age & Dinosaur Illustration Engine
  function drawStoneAgeScene(ctx, w, h, sc, p, shot) {
    ctx.save();
    var zoom = 1.0 + (shot === 0 ? p * 0.09 : (shot === 1 ? (1 - p) * 0.09 : 0.06));
    var panX = shot === 1 ? (p - 0.5) * 20 : (shot === 2 ? (0.5 - p) * 20 : 0);
    ctx.translate(w / 2 + panX, h / 2);
    ctx.scale(zoom, zoom);
    ctx.translate(-w / 2, -h / 2);

    // 1. Prehistoric Sky (Blood Red Moon Night / Dark Jungle Night / Amber Prehistoric Day)
    var bgGrad = ctx.createLinearGradient(0, 0, 0, h);
    if (sc.isRedMoon) {
      bgGrad.addColorStop(0, '#090306');
      bgGrad.addColorStop(0.55, '#450a0a');
      bgGrad.addColorStop(1, '#1c1917');
    } else if (sc.isNight) {
      bgGrad.addColorStop(0, '#050811');
      bgGrad.addColorStop(0.55, '#111827');
      bgGrad.addColorStop(1, '#1c1917');
    } else {
      bgGrad.addColorStop(0, '#fef3c7');
      bgGrad.addColorStop(0.55, '#fdba74');
      bgGrad.addColorStop(1, '#d97706');
    }
    ctx.fillStyle = bgGrad;
    ctx.fillRect(-30, -30, w + 60, h + 60);

    ctx.strokeStyle = '#090d16';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // 2. Moon / Red Moon / Prehistoric Sun
    var moonX = w * 0.74, moonY = h * 0.20;
    ctx.fillStyle = sc.isRedMoon ? 'rgba(239, 68, 68, 0.24)' : (sc.isNight ? 'rgba(226, 232, 240, 0.14)' : 'rgba(254, 243, 199, 0.35)');
    ctx.beginPath();
    ctx.arc(moonX, moonY, w * 0.21, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = sc.isRedMoon ? '#dc2626' : (sc.isNight ? '#e2e8f0' : '#fef08a');
    ctx.beginPath();
    ctx.arc(moonX, moonY, w * 0.14, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.stroke();

    // 3. Prehistoric Rocky Mountains & Volcanoes
    ctx.fillStyle = sc.isNight ? '#1c1917' : '#78350f';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(-20, h * 0.62);
    ctx.lineTo(w * 0.22, h * 0.34);
    ctx.lineTo(w * 0.48, h * 0.52);
    ctx.lineTo(w * 0.76, h * 0.32);
    ctx.lineTo(w + 20, h * 0.62);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing Lava Crater if Volcano
    if (sc.hasVolcano) {
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.moveTo(w * 0.72, h * 0.35);
      ctx.lineTo(w * 0.76, h * 0.32);
      ctx.lineTo(w * 0.80, h * 0.35);
      ctx.closePath();
      ctx.fill();
    }

    // 4. Prehistoric Jungle Trees / Ferns
    [w * 0.10, w * 0.90].forEach(function(tx) {
      ctx.fillStyle = '#451a03';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(tx - 12, h * 0.62);
      ctx.lineTo(tx - 6, h * 0.28);
      ctx.lineTo(tx + 6, h * 0.28);
      ctx.lineTo(tx + 12, h * 0.62);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = sc.isNight ? '#052e16' : '#15803d';
      ctx.beginPath();
      ctx.arc(tx, h * 0.24, 36, 0, Math.PI * 2);
      ctx.arc(tx - 22, h * 0.30, 26, 0, Math.PI * 2);
      ctx.arc(tx + 22, h * 0.30, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    // 5. Earth / Jungle Floor & Prehistoric River
    ctx.fillStyle = sc.isNight ? '#141914' : '#3f6212';
    ctx.lineWidth = 4;
    ctx.fillRect(-30, h * 0.62, w + 60, h * 0.42);
    ctx.strokeRect(-30, h * 0.62, w + 60, h * 0.42);

    if (sc.hasRiver) {
      ctx.fillStyle = sc.isNight ? '#1e3a8a' : '#0284c7';
      ctx.beginPath();
      ctx.moveTo(-20, h * 0.74);
      ctx.quadraticCurveTo(w * 0.5, h * 0.68, w + 20, h * 0.76);
      ctx.lineTo(w + 20, h * 0.88);
      ctx.quadraticCurveTo(w * 0.5, h * 0.80, -20, h * 0.86);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // 6. Stone Age Rock Cave (दगडी गुहा)
    if (sc.hasCave) {
      var caveX = w * 0.74, caveY = h * 0.62;
      ctx.lineWidth = 4;
      ctx.fillStyle = sc.isNight ? '#292524' : '#57534e';
      ctx.beginPath();
      ctx.moveTo(caveX - 88, caveY);
      ctx.quadraticCurveTo(caveX - 75, caveY - 125, caveX, caveY - 130);
      ctx.quadraticCurveTo(caveX + 85, caveY - 120, caveX + 95, caveY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Dark Cave Entrance
      ctx.fillStyle = '#090d16';
      ctx.beginPath();
      ctx.arc(caveX, caveY, 48, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // 7. Ultra-Detailed Caveman / Cavewoman Character (Muscular Anatomy, Headband, Bone Necklace, Torch Glow)
    function drawCaveman(cx, cy, role, walkPhase, isTalking, weapon, emo) {
      ctx.save();
      var baseScale = (w > h ? 1.24 : 1.08);
      var scRole = (role === 'kid' ? 0.76 : 1.0) * baseScale;
      ctx.translate(cx, cy + 85);
      ctx.scale(scRole, scRole);
      ctx.translate(-cx, -(cy + 85));

      ctx.lineWidth = 3.5;
      var skinCol = role === 'woman' ? '#e0a370' : '#c67d47';
      var legSwing = Math.sin(walkPhase) * 6;

      // Neck
      ctx.fillStyle = skinCol;
      ctx.fillRect(cx - 8, cy - 42, 16, 15);
      ctx.strokeRect(cx - 8, cy - 42, 16, 15);

      // Muscular Tapered Legs + Leather Ankle Wraps
      ctx.fillStyle = skinCol;
      ctx.beginPath();
      ctx.moveTo(cx - 20, cy + 32 + legSwing);
      ctx.lineTo(cx - 6, cy + 32 + legSwing);
      ctx.lineTo(cx - 9, cy + 84 + legSwing);
      ctx.lineTo(cx - 18, cy + 84 + legSwing);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(cx + 6, cy + 32 - legSwing);
      ctx.lineTo(cx + 20, cy + 32 - legSwing);
      ctx.lineTo(cx + 18, cy + 84 - legSwing);
      ctx.lineTo(cx + 9, cy + 84 - legSwing);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Leather Sandals
      ctx.fillStyle = '#451a03';
      ctx.beginPath();
      ctx.ellipse(cx - 13, cy + 86 + legSwing, 11, 5, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 13, cy + 86 - legSwing, 11, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Broad-Shouldered Leopard Pelt Tunic (वाघाच्या कातडीचे कपडे)
      ctx.fillStyle = '#ea580c';
      ctx.beginPath();
      ctx.moveTo(cx - 28, cy - 30);
      ctx.quadraticCurveTo(cx, cy - 34, cx + 26, cy - 24);
      ctx.lineTo(cx + 30, cy + 38);
      ctx.lineTo(cx + 15, cy + 31);
      ctx.lineTo(cx, cy + 40);
      ctx.lineTo(cx - 15, cy + 31);
      ctx.lineTo(cx - 30, cy + 38);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Dark Leopard Spots
      ctx.fillStyle = '#451a03';
      [[-12, -8], [9, 2], [-13, 16], [11, 20], [0, 9]].forEach(function(sp) {
        ctx.beginPath();
        ctx.arc(cx + sp[0], cy + sp[1], 3.3, 0, Math.PI * 2);
        ctx.fill();
      });

      // Tribal Bone / Tooth Necklace
      ctx.strokeStyle = '#fef9c3';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy - 28, 13, 0.2, Math.PI - 0.2);
      ctx.stroke();
      ctx.strokeStyle = '#090d16';
      ctx.lineWidth = 3.5;

      // Muscular Bent Arms + Hands
      var armSwing = Math.cos(walkPhase) * 6;
      ctx.strokeStyle = skinCol;
      ctx.lineWidth = 11;
      ctx.beginPath();
      ctx.moveTo(cx - 27, cy - 22);
      ctx.quadraticCurveTo(cx - 42, cy + 2, cx - 33, cy + 22 + armSwing);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx + 27, cy - 22);
      ctx.quadraticCurveTo(cx + 42, cy + 2, cx + 33, cy + 22 - armSwing);
      ctx.stroke();

      ctx.strokeStyle = '#090d16';
      ctx.lineWidth = 3;
      ctx.fillStyle = skinCol;
      ctx.beginPath();
      ctx.arc(cx - 33, cy + 24 + armSwing, 7, 0, Math.PI * 2);
      ctx.arc(cx + 33, cy + 24 - armSwing, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Weapon: Stone Spear OR Glowing Torch
      if (weapon === 'spear') {
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.moveTo(cx + 33, cy + 76);
        ctx.lineTo(cx + 33, cy - 84);
        ctx.stroke();
        ctx.strokeStyle = '#090d16';
        ctx.lineWidth = 3;
        ctx.fillStyle = '#cbd5e1';
        ctx.beginPath();
        ctx.moveTo(cx + 25, cy - 84);
        ctx.lineTo(cx + 33, cy - 108);
        ctx.lineTo(cx + 41, cy - 84);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (weapon === 'torch') {
        var txFlame = cx + 38, tyFlame = cy - 34 - Math.sin(p * 26) * 3;
        // Warm Fire Light Aura
        var fGlow = ctx.createRadialGradient(txFlame, tyFlame, 4, txFlame, tyFlame, 55);
        fGlow.addColorStop(0, 'rgba(251, 146, 60, 0.45)');
        fGlow.addColorStop(1, 'rgba(251, 146, 60, 0)');
        ctx.fillStyle = fGlow;
        ctx.beginPath();
        ctx.arc(txFlame, tyFlame, 55, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(cx + 33, cy + 28);
        ctx.lineTo(txFlame, cy - 26);
        ctx.stroke();
        ctx.strokeStyle = '#090d16';
        ctx.lineWidth = 3;

        ctx.fillStyle = '#f97316';
        ctx.beginPath();
        ctx.arc(txFlame, tyFlame, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(txFlame, tyFlame, 5.5, 0, Math.PI * 2);
        ctx.fill();
      }

      } else if (weapon === 'bowl' || weapon === 'fruit') {
        // Holding Coconut/Stone Bowl of Juice OR Fresh Fruit!
        ctx.fillStyle = weapon === 'bowl' ? '#78350f' : '#ef4444';
        ctx.beginPath();
        if (weapon === 'bowl') {
          ctx.arc(cx + 33, cy + 20 + armSwing, 11, 0, Math.PI);
        } else {
          ctx.arc(cx + 33, cy + 18 + armSwing, 9, 0, Math.PI * 2);
        }
        ctx.fill();
        ctx.stroke();
      }

      // Ears & Natural Oval Head
      ctx.fillStyle = skinCol;
      ctx.beginPath();
      ctx.arc(cx - 23, cy - 61, 5.5, 0, Math.PI * 2);
      ctx.arc(cx + 23, cy - 61, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(cx, cy - 63, 23, 28, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Spiky Wild Prehistoric Hair (Not round Mickey ears!)
      ctx.fillStyle = role === 'elder' ? '#e2e8f0' : '#090d16';
      ctx.beginPath();
      ctx.moveTo(cx - 24, cy - 68);
      ctx.lineTo(cx - 28, cy - 86);
      ctx.lineTo(cx - 14, cy - 82);
      ctx.lineTo(cx - 6, cy - 96);
      ctx.lineTo(cx + 6, cy - 84);
      ctx.lineTo(cx + 18, cy - 94);
      ctx.lineTo(cx + 26, cy - 72);
      ctx.quadraticCurveTo(cx, cy - 78, cx - 24, cy - 68);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Leather Forehead Band
      ctx.fillStyle = '#92400e';
      ctx.fillRect(cx - 23, cy - 76, 46, 5);
      ctx.strokeRect(cx - 23, cy - 76, 46, 5);

      // Rugged Beard for Caveman
      if (role !== 'woman' && role !== 'kid') {
        ctx.fillStyle = role === 'elder' ? '#e2e8f0' : '#1c1917';
        ctx.beginPath();
        ctx.moveTo(cx - 20, cy - 56);
        ctx.quadraticCurveTo(cx, cy - 30, cx + 20, cy - 56);
        ctx.quadraticCurveTo(cx, cy - 48, cx - 20, cy - 56);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      // Expressive Eyebrows & Almond Eyes
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(cx - 15, cy - 68);
      ctx.lineTo(cx - 4, cy - 66);
      ctx.moveTo(cx + 15, cy - 68);
      ctx.lineTo(cx + 4, cy - 66);
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(cx - 9, cy - 62, 5, 3.8, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 9, cy - 62, 5, 3.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#090d16';
      ctx.beginPath();
      ctx.arc(cx - 9, cy - 62, 2.3, 0, Math.PI * 2);
      ctx.arc(cx + 9, cy - 62, 2.3, 0, Math.PI * 2);
      ctx.fill();

      // Nose & Talking Mouth
      ctx.beginPath();
      ctx.moveTo(cx, cy - 61);
      ctx.lineTo(cx - 2.5, cy - 53);
      ctx.lineTo(cx + 2, cy - 52);
      ctx.stroke();

      var mOpen = isTalking ? Math.abs(Math.sin(p * 38)) * 3.8 : 1;
      ctx.fillStyle = '#991b1b';
      ctx.beginPath();
      ctx.ellipse(cx, cy - 45, 5.5, 1.8 + mOpen, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.restore();
    }

    // 8. Render Tribe / Cavemen + Floating Red-Eyed Shadow Spirit
    if (sc.hasTribe) {
      drawCaveman(w * 0.24, h * 0.56 + Math.sin(p * 14) * 2, 'man', p * 12, true, 'spear', sc.emotion);
      drawCaveman(w * 0.46, h * 0.57 + Math.cos(p * 14) * 2, 'woman', p * 10, false, 'torch', sc.emotion);
      drawCaveman(w * 0.66, h * 0.58 + Math.sin(p * 14) * 2, 'kid', p * 14, false, null, sc.emotion);
    } else {
      var hx = (sc.hasDino || sc.hasMammoth || sc.hasTiger || sc.hasShadow) ? w * 0.32 : w * 0.42;
      var wpn = sc.hasDrink ? 'bowl' : (sc.hasFruits ? 'fruit' : (sc.isNight || sc.hasFire ? 'torch' : 'spear'));
      drawCaveman(hx, h * 0.56 + Math.sin(p * 16) * 3, sc.hasElder ? 'elder' : 'man', p * 18, true, wpn, sc.emotion);
      if (sc.hasWoman || sc.hasKid) {
        drawCaveman(w * 0.58, h * 0.57, sc.hasKid ? 'kid' : 'woman', p * 16, false, null, sc.emotion);
      }
    }

    // 8B. Floating Shadow Spirit with Glowing Red Eyes (ती सावली हवेत तरंगत जवळ आली + लाल डोळे!)
    if (sc.hasShadow) {
      var sx = w * 0.64 - p * 35;
      var sy = h * 0.46 + Math.sin(p * 16) * 10;
      ctx.save();
      ctx.globalAlpha = 0.88;

      // Dark Ethereal Shadow Aura
      var sGrad = ctx.createRadialGradient(sx, sy, 10, sx, sy, 75);
      sGrad.addColorStop(0, 'rgba(9, 13, 22, 0.92)');
      sGrad.addColorStop(1, 'rgba(9, 13, 22, 0)');
      ctx.fillStyle = sGrad;
      ctx.beginPath();
      ctx.arc(sx, sy, 75, 0, Math.PI * 2);
      ctx.fill();

      // Flowing Shadow Silhouette
      ctx.fillStyle = '#090d16';
      ctx.beginPath();
      ctx.arc(sx, sy - 38, 22, 0, Math.PI * 2);
      ctx.moveTo(sx - 24, sy - 20);
      ctx.quadraticCurveTo(sx - 38, sy + 30, sx - 20, sy + 72);
      ctx.lineTo(sx, sy + 58);
      ctx.lineTo(sx + 20, sy + 72);
      ctx.quadraticCurveTo(sx + 38, sy + 30, sx + 24, sy - 20);
      ctx.closePath();
      ctx.fill();

      // Two Glowing Red Eyes in the Dark!
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.ellipse(sx - 8, sy - 40, 4.5, 2.8, 0.2, 0, Math.PI * 2);
      ctx.ellipse(sx + 8, sy - 40, 4.5, 2.8, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 9. Giant T-Rex Dinosaur (डायनासोर)
    if (sc.hasDino) {
      var dx = w * 0.68, dy = h * 0.52 + Math.sin(p * 14) * 5;
      ctx.lineWidth = 4;
      ctx.fillStyle = '#15803d';

      // Long Tail
      ctx.beginPath();
      ctx.moveTo(dx + 24, dy + 10);
      ctx.quadraticCurveTo(dx + 75, dy + 2, dx + 95, dy - 18 + Math.sin(p * 16) * 8);
      ctx.lineTo(dx + 28, dy + 28);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Heavy Dino Legs
      var dLeg = Math.sin(p * 18) * 6;
      ctx.fillRect(dx - 12, dy + 24 + dLeg, 16, 44);
      ctx.strokeRect(dx - 12, dy + 24 + dLeg, 16, 44);
      ctx.fillRect(dx + 12, dy + 24 - dLeg, 16, 44);
      ctx.strokeRect(dx + 12, dy + 24 - dLeg, 16, 44);

      // Dino Torso & Neck
      ctx.beginPath();
      ctx.ellipse(dx + 6, dy + 8, 34, 26, -0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Giant T-Rex Head & Roaring Jaw with Sharp Teeth
      ctx.fillRect(dx - 44, dy - 46, 48, 24);
      ctx.strokeRect(dx - 44, dy - 46, 48, 24);
      ctx.fillRect(dx - 40, dy - 18 + Math.abs(Math.sin(p * 20)) * 6, 40, 11);
      ctx.strokeRect(dx - 40, dy - 18 + Math.abs(Math.sin(p * 20)) * 6, 40, 11);

      // Fierce Yellow Eye
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(dx - 14, dy - 36, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // 10. Prehistoric Woolly Mammoth (मॅमथ / हत्ती)
    if (sc.hasMammoth) {
      var mx = w * 0.70, my = h * 0.56;
      ctx.lineWidth = 4;
      ctx.fillStyle = '#57534e';
      ctx.fillRect(mx - 28, my + 16, 14, 38);
      ctx.strokeRect(mx - 28, my + 16, 14, 38);
      ctx.fillRect(mx + 14, my + 16, 14, 38);
      ctx.strokeRect(mx + 14, my + 16, 14, 38);
      ctx.beginPath();
      ctx.ellipse(mx, my, 42, 30, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Trunk & Curved Ivory Tusks
      ctx.strokeStyle = '#57534e';
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.moveTo(mx - 36, my - 4);
      ctx.quadraticCurveTo(mx - 58, my + 18, mx - 46, my + 38);
      ctx.stroke();
      ctx.strokeStyle = '#fef9c3';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(mx - 32, my + 8);
      ctx.quadraticCurveTo(mx - 62, my + 16, mx - 58, my - 8);
      ctx.stroke();
      ctx.strokeStyle = '#090d16';
    }

    // 11. Prehistoric Saber-Tooth Tiger / Jungle Animal
    if (sc.hasTiger && !sc.hasDino) {
      var txPos = w * 0.72 + Math.sin(p * 12) * 12, tyPos = h * 0.64;
      ctx.lineWidth = 3.5;
      ctx.fillStyle = '#ea580c';
      ctx.fillRect(txPos - 24, tyPos - 14, 52, 24);
      ctx.strokeRect(txPos - 24, tyPos - 14, 52, 24);
      ctx.beginPath();
      ctx.arc(txPos - 26, tyPos - 14, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Saber teeth
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(txPos - 34, tyPos - 6);
      ctx.lineTo(txPos - 32, tyPos + 5);
      ctx.lineTo(txPos - 29, tyPos - 6);
      ctx.fill();
    }

    // 11B. Stone Pit & Fermenting Colorful Fruits (खड्डा आणि फळे / किण्वन)
    if (sc.hasPit || sc.hasFruits) {
      var px = w * 0.68, py = h * 0.72;
      ctx.lineWidth = 3.5;
      // Dark Earth Pit Oval
      ctx.fillStyle = '#292524';
      ctx.beginPath();
      ctx.ellipse(px, py, 56, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Colorful Fruits (Apples, Mangoes, Berries) inside Pit or on Ground
      var fruitCols = ['#ef4444', '#f59e0b', '#84cc16', '#ec4899', '#eab308'];
      for (var fi = 0; fi < 7; fi++) {
        ctx.fillStyle = fruitCols[fi % fruitCols.length];
        var fxItem = px - 30 + fi * 10;
        var fyItem = py - 4 + (fi % 2) * 6;
        ctx.beginPath();
        ctx.arc(fxItem, fyItem, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Rising Fermentation Bubbles if Juice/Fermentation!
      if (sc.hasDrink) {
        ctx.fillStyle = 'rgba(254, 240, 138, 0.75)';
        for (var b = 0; b < 5; b++) {
          var byBub = py - 14 - ((p * 70 + b * 14) % 45);
          ctx.beginPath();
          ctx.arc(px - 20 + b * 10, byBub, 3.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // 11C. Prehistoric Sun & Rain Streaks (ऊन आणि पाऊस)
    if (sc.hasSun) {
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(w * 0.22, h * 0.18, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    if (sc.hasRain) {
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.75)';
      ctx.lineWidth = 2.5;
      for (var rn = 0; rn < 28; rn++) {
        var rx = ((rn * 39 + p * 120) % (w + 40)) - 20;
        var ry = ((rn * 57 + p * 650) % h);
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 6, ry + 18);
        ctx.stroke();
      }
      ctx.strokeStyle = '#090d16';
    }

    // 12. Crackling Stone-Circle Campfire (शेकोटी)
    if (sc.hasFire) {
      var fx = sc.hasCave ? w * 0.56 : w * 0.84;
      var fy = h * 0.72;
      ctx.lineWidth = 3.5;
      ctx.fillStyle = '#78350f';
      ctx.fillRect(fx - 22, fy - 4, 44, 8);
      ctx.strokeRect(fx - 22, fy - 4, 44, 8);

      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.moveTo(fx - 18, fy - 4);
      ctx.quadraticCurveTo(fx, fy - 48 - Math.sin(p * 26) * 9, fx + 18, fy - 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.moveTo(fx - 9, fy - 4);
      ctx.quadraticCurveTo(fx, fy - 30 - Math.cos(p * 26) * 7, fx + 9, fy - 4);
      ctx.closePath();
      ctx.fill();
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
    setStatus('⏹️ थांबवले! आता नवीन Stone Age व्हिडिओ बनवू शकता.');
  };

  genBtn.onclick = async function() {
    var story = document.getElementById('storyInput').value.trim();
    if (!story) { setStatus('⚠️ कृपया आधी स्टोरी पेस्ट करा!'); return; }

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

      var subCanvas = document.getElementById('subCanvas');
      var subCtx = subCanvas.getContext('2d');
      if (ratio === '9:16') { subCanvas.width = 480; subCanvas.height = 854; }
      else { subCanvas.width = 854; subCanvas.height = 480; }

      var raw = story.split(/[.!?।\\n]+/).map(function(s){ return s.trim(); }).filter(function(s){ return s.length > 2; });
      var baseLines = raw.length ? raw : [story];
      var storyIsNight = /(night|dark|midnight|moon|amavasya|red moon|रात्र|रात्री|अंधार|काळोख|अमावस्या|अमावस्येच्या|लाल चंद्र|रात)/i.test(story);
      var timeline = buildTimeline(baseLines, secPerScene, targetSec);
      var totalSeconds = timeline.length * secPerScene;

      var scenesBox = document.getElementById('scenesBox');
      scenesBox.innerHTML = '';
      for (var k = 0; k < timeline.length; k++) {
        var d = document.createElement('div');
        d.className = 'scene-item';
        d.innerText = '🦖 सीन ' + (k + 1) + ' (' + secPerScene + 's): ' + timeline[k].text;
        scenesBox.appendChild(d);
      }

      var audioEngine = createTribalMusicEngine();
      var chunks = [];
      try {
        var vStream = subCanvas.captureStream(24);
        if (audioEngine && audioEngine.dest) {
          audioEngine.dest.stream.getAudioTracks().forEach(function(tr) { vStream.addTrack(tr); });
        }
        recorder = new MediaRecorder(vStream);
        recorder.ondataavailable = function(e) { if (e.data && e.data.size > 0) chunks.push(e.data); };
        recorder.onstop = function() {
          if (!cancelRender && chunks.length > 0) {
            finalBlob = new Blob(chunks, { type: 'video/webm' });
            setStatus('✅ ' + totalSeconds + ' सेकंदांचा अश्मयुग व्हिडिओ रेडी! खालील हिरवे बटण दाबा.');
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
        if (storyIsNight) sc.isNight = true;

        setStatus('🦖 सीन ' + (s + 1) + '/' + timeline.length + ' (' + ((s + 1) * secPerScene) + 's/' + totalSeconds + 's)...');
        speakClearVoice(lineText, voiceLang, voiceGender);
        if (audioEngine) {
          await audioEngine.playSceneMusicAndVoice(lineText, voiceLang, voiceGender, sarvamKey, secPerScene, sc.mood);
        }

        var totalFrames = secPerScene * fps;
        for (var f = 0; f < totalFrames; f++) {
          if (cancelRender) break;
          var p = f / totalFrames;

          drawStoneAgeScene(subCtx, subCanvas.width, subCanvas.height, sc, p, item.shot);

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
        const fileUri = FileSystem.documentDirectory + 'YASH_StoneAge_Story_' + Date.now() + '.webm';
        await FileSystem.writeAsStringAsync(fileUri, data.base64, {
          encoding: FileSystem.EncodingType.Base64,
        });

        try {
          const perm = await MediaLibrary.requestPermissionsAsync();
          if (perm.status === 'granted') {
            await MediaLibrary.saveToLibraryAsync(fileUri);
            Alert.alert('✅ सेव्ह झाले!', 'तुमचा अश्मयुग व्हिडिओ फोनच्या Gallery / Movies फोल्डरमध्ये सेव्ह झाला आहे!');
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
