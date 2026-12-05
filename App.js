import React, { useRef, useEffect } from 'react';
import { StyleSheet, SafeAreaView, StatusBar, Platform, Alert } from 'react-native';
import { WebView } from 'react-native-webview';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as MediaLibrary from 'expo-media-library';

const HTML_PAGE = `<!DOCTYPE html>
<html lang="en">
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
  textarea { width: 100%; height: 125px; background: #292524; color: #fff; border: 1px solid #44403c; border-radius: 10px; padding: 10px; font-size: 13px; line-height: 1.45; }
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
    <h1>🎬 YASH 3D Stone Age Visual Studio</h1>
    <p>Clean 3D Pixar-Style Video • No Subtitles • No Voice • Ready for External Audio</p>
  </div>
  <div class="card">
    <label>1. Paste your English Stone Age Story / Scene Script:</label>
    <textarea id="storyInput" placeholder="Example:
Thousands of years ago, cavemen ate raw fruits and leaves in the dense jungle.
One rainy day, ripe fruits and honeycomb fell into a deep rock pit.
Sun and rain fermented the fruits into a sweet bubbling juice.
The tribe drank the sweet juice around a campfire and danced with joy.
Later, hunters chased a giant T-Rex dinosaur with stone spears."></textarea>

    <div class="row">
      <div class="col">
        <label>2. Aspect Ratio:</label>
        <select id="ratioSelect">
          <option value="9:16">📱 Shorts / Reels (9:16)</option>
          <option value="16:9">🖥️ YouTube Long (16:9)</option>
        </select>
      </div>
      <div class="col">
        <label>3. Seconds / Scene:</label>
        <select id="secSelect">
          <option value="6">6 Seconds / Scene</option>
          <option value="8" selected>8 Seconds / Scene</option>
          <option value="10">10 Seconds / Scene</option>
        </select>
      </div>
    </div>

    <div style="margin-top: 10px;">
      <label>4. Total Video Length Mode:</label>
      <select id="targetMinSelect">
        <option value="0" selected>📄 Exact Script Lines Only (Recommended)</option>
        <option value="64">⏱️ Minimum 1 Minute (64s+)</option>
        <option value="96">⏱️ Minimum 1.5 Minutes (96s+)</option>
      </select>
    </div>

    <button class="btn btn-primary" id="genBtn" type="button">🎬 Generate Clean 3D Video (No Text / No Audio)</button>
    <button class="btn btn-danger" id="stopBtn" type="button">⏹️ Stop / Reset</button>
    <div class="status" id="statusText">✅ Clean 3D Stone Age Engine Ready!</div>
  </div>

  <div class="card">
    <label>📺 Live Clean Video Preview:</label>
    <div class="stage">
      <div class="canvas-box">
        <canvas id="outCanvas" width="360" height="640"></canvas>
      </div>
    </div>
    <button class="btn btn-success" id="saveBtn" type="button">⬇️ Download / Save Clean Video to Gallery</button>
    <div id="scenesBox"></div>
  </div>

<script>
  var finalBlob = null;
  var cancelRender = false;

  function setStatus(m) {
    var el = document.getElementById('statusText');
    if (el) el.innerText = m;
  }

  // English-First Stone Age Scene & Action Analyzer
  function analyzeEnglishStoneAgeLine(text) {
    var t = " " + text.toLowerCase().replace(/[^a-z0-9\s-]/g, " ") + " ";

    var hasDino = /(dino|dinosaur|t-rex|trex|brontosaurus|monster|giant beast|reptile)/.test(t);
    var hasMammoth = /(mammoth|elephant|tusk|tusks)/.test(t);
    var hasTiger = /(tiger|saber|lion|wolf|predator|wild animal|beast)/.test(t);
    var hasHunt = /(hunt|hunting|hunter|hunters|spear|spears|attack|fight|chase|chasing|run|running)/.test(t);
    var hasPitFerment = /(pit|hole|hollow|ferment|fermented|fermentation|bubble|bubbling|honeycomb|honey|rotting)/.test(t);
    var hasDrinkDance = /(juice|drink|drank|drinking|taste|wine|alcohol|intoxicated|dizzy|dance|dancing|celebrate|joy|laugh)/.test(t);
    var hasPotatoTable = /(potato|potatoes|cook|cooked|cooking|bake|baked|steam|steaming|stone table|altar|discover|discovery|meal)/.test(t);
    var hasFruits = /(fruit|fruits|berry|berries|leaves|grapes|grain|eat|eating|ate|gather|gathering|tree)/.test(t);
    var hasCave = /(cave|caves|shelter|den|cliff|tribe|clan|family|village)/.test(t);
    var isRedMoon = /(red moon|blood moon|crimson moon)/.test(t);
    var isNight = /(night|dark|darkness|midnight|moon|shadow|ghost|spirit|scary|horror)/.test(t) || isRedMoon;
    var hasFire = /(fire|campfire|torch|torches|flame|flames|smoke|spark)/.test(t);
    var hasRiver = /(river|water|lake|stream|waterfall|fishing|fish)/.test(t);
    var hasVolcano = /(volcano|lava|eruption|ash|mountain)/.test(t);

    var sceneType = 'potato_feast';
    if (hasDino) sceneType = 'dino_battle';
    else if (hasMammoth) sceneType = 'mammoth_hunt';
    else if (hasTiger || hasHunt) sceneType = 'hunting';
    else if (hasPitFerment) sceneType = 'pit_ferment';
    else if (hasDrinkDance) sceneType = 'feast_drink';
    else if (hasPotatoTable) sceneType = 'potato_feast';
    else if (hasFruits) sceneType = 'gather_fruits';
    else if (isNight) sceneType = 'night_mystery';
    else if (hasCave) sceneType = 'cave_tribe';

    return {
      sceneType: sceneType,
      hasDino: hasDino,
      hasMammoth: hasMammoth,
      hasTiger: hasTiger,
      hasRain: /(rain|rainy|monsoon|storm|thunder|wet|pouring)/.test(t),
      hasSun: /(sun|sunlight|sunny|heat|hot|warm)/.test(t),
      hasRiver: hasRiver,
      hasVolcano: hasVolcano,
      isNight: isNight,
      isRedMoon: isRedMoon,
      hasFire: hasFire,
      hasShadow: /(shadow|ghost|spirit|red eyes|creature)/.test(t),
      isDizzy: /(intoxicated|dizzy|wine|alcohol|drunk)/.test(t)
    };
  }

  function drawPixar3DCaveman(ctx, cx, cy, variant, f, propType, pose) {
    ctx.save();
    var sc = variant === 'curly' ? 0.86 : (variant === 'bun' ? 0.96 : 1.08);
    ctx.translate(cx, cy + 75);
    ctx.scale(sc, sc);
    ctx.translate(-cx, -(cy + 75));

    // Ground Contact Shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.32)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 82, 28, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    var speed = (pose === 'run' || pose === 'dance') ? 0.34 : 0.15;
    var bob = Math.abs(Math.sin(f * speed + (variant === 'curly' ? 1.5 : 0))) * (pose === 'dance' ? 10 : 4);
    cy -= bob;

    if (pose === 'dizzy') {
      ctx.translate(cx, cy + 40);
      ctx.rotate(Math.sin(f * 0.18) * 0.14);
      ctx.translate(-cx, -(cy + 40));
    }

    var skinGrad = ctx.createRadialGradient(cx - 8, cy - 64, 5, cx, cy - 58, 32);
    skinGrad.addColorStop(0, '#f3c19d');
    skinGrad.addColorStop(0.7, '#d99668');
    skinGrad.addColorStop(1, '#9c5d36');

    var furColor = variant === 'curly' ? ['#7c4a27', '#3e2210'] : (variant === 'bun' ? ['#c26828', '#6e320b'] : ['#d9a86c', '#8c612c']);
    var furGrad = ctx.createLinearGradient(cx - 28, cy - 25, cx + 28, cy + 40);
    furGrad.addColorStop(0, furColor[0]);
    furGrad.addColorStop(1, furColor[1]);

    // Legs
    var legSwing = (pose === 'run' || pose === 'dance') ? Math.sin(f * 0.35) * 12 : 0;
    ctx.fillStyle = '#c98557';
    ctx.fillRect(cx - 20, cy + 32 + legSwing * 0.4, 14, 48);
    ctx.fillRect(cx + 6, cy + 32 - legSwing * 0.4, 14, 48);

    // Fur Tunic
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

    // Arms
    var armLift = (pose === 'dance' || pose === 'dizzy' || propType === 'bowl' || propType === 'fruit') ? -24 : Math.sin(f * 0.14) * 5;
    ctx.strokeStyle = '#d49063';
    ctx.lineWidth = 13;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 28, cy - 18);
    ctx.quadraticCurveTo(cx - 44, cy + 4, cx - 32, cy + 20 + armLift * 0.4);
    ctx.moveTo(cx + 28, cy - 18);
    ctx.quadraticCurveTo(cx + 44, cy - 2, cx + 34, cy + 16 + armLift);
    ctx.stroke();

    // Hand Prop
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

    // Hair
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

    var lookOff = Math.sin(f * 0.08) * 1.5;
    ctx.fillStyle = '#3f2e21';
    ctx.beginPath();
    ctx.arc(cx - 8 + lookOff, cy - 64, 3.5, 0, Math.PI * 2);
    ctx.arc(cx + 8 + lookOff, cy - 64, 3.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cx - 9 + lookOff, cy - 66, 1.4, 0, Math.PI * 2);
    ctx.arc(cx + 7 + lookOff, cy - 66, 1.4, 0, Math.PI * 2);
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
    var isHappy = (variant === 'curly' || pose === 'dance' || pose === 'dizzy');
    var mOpen = isHappy ? 4.5 + Math.sin(f * 0.2) * 1.5 : 2;
    ctx.fillStyle = isHappy ? '#ffffff' : '#7f1d1d';
    ctx.beginPath();
    ctx.ellipse(cx, cy - 39, isHappy ? 11 : 7, 2.2 + mOpen, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function renderClean3DScene(ctx, w, h, sc, p, f, shot) {
    ctx.save();
    var zoom = 1.0 + (shot === 0 ? p * 0.08 : (shot === 1 ? (1 - p) * 0.08 : 0.05));
    var panX = shot === 1 ? (p - 0.5) * 18 : (shot === 2 ? (0.5 - p) * 18 : 0);
    ctx.translate(w / 2 + panX, h / 2);
    ctx.scale(zoom, zoom);
    ctx.translate(-w / 2, -h / 2);

    // 1. Sky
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

    // Distant Hills & Volcano
    ctx.fillStyle = sc.isNight ? '#0f172a' : '#273a29';
    ctx.beginPath();
    ctx.moveTo(-20, h * 0.60);
    ctx.lineTo(w * 0.25, h * 0.36);
    ctx.lineTo(w * 0.55, h * 0.48);
    ctx.lineTo(w * 0.82, h * 0.32);
    ctx.lineTo(w + 20, h * 0.60);
    ctx.closePath();
    ctx.fill();

    if (sc.hasVolcano) {
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.moveTo(w * 0.78, h * 0.35);
      ctx.lineTo(w * 0.82, h * 0.32);
      ctx.lineTo(w * 0.86, h * 0.35);
      ctx.closePath();
      ctx.fill();
    }

    // Moon / Sun
    if (sc.isNight || sc.isRedMoon) {
      ctx.fillStyle = sc.isRedMoon ? '#dc2626' : '#e2e8f0';
      ctx.beginPath();
      ctx.arc(w * 0.78, h * 0.16, 32, 0, Math.PI * 2);
      ctx.fill();
    } else if (sc.hasSun || sc.sceneType === 'pit_ferment') {
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(w * 0.20, h * 0.15, 30, 0, Math.PI * 2);
      ctx.fill();
    }

    // Proper Jungle Trees with Trunks + Layered Canopies (No floating green balls!)
    [w * 0.12, w * 0.88].forEach(function(tx, idx) {
      ctx.fillStyle = '#3e2210';
      ctx.fillRect(tx - 12, h * 0.22, 24, h * 0.40);
      var cCol = idx === 0 ? '#15803d' : '#7c2d12';
      [[0, 0, 56], [-28, 16, 42], [28, 16, 42]].forEach(function(lf) {
        var g = ctx.createRadialGradient(tx + lf[0] - 8, h * 0.22 + lf[1] - 8, 6, tx + lf[0], h * 0.22 + lf[1], lf[2]);
        g.addColorStop(0, sc.isNight ? '#1e293b' : '#65a30d');
        g.addColorStop(1, sc.isNight ? '#0f172a' : cCol);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(tx + lf[0], h * 0.22 + lf[1], lf[2], 0, Math.PI * 2);
        ctx.fill();
      });
    });

    // Ground
    var gnd = ctx.createLinearGradient(0, h * 0.58, 0, h);
    gnd.addColorStop(0, sc.isNight ? '#1c251c' : '#4d5d3b');
    gnd.addColorStop(1, '#292524');
    ctx.fillStyle = gnd;
    ctx.fillRect(-30, h * 0.58, w + 60, h * 0.45);

    if (sc.hasRiver) {
      ctx.fillStyle = '#0284c7';
      ctx.beginPath();
      ctx.moveTo(-20, h * 0.78);
      ctx.quadraticCurveTo(w * 0.5, h * 0.72, w + 20, h * 0.80);
      ctx.lineTo(w + 20, h * 0.92);
      ctx.quadraticCurveTo(w * 0.5, h * 0.84, -20, h * 0.90);
      ctx.closePath();
      ctx.fill();
    }

    // 2. Scene Composition
    if (sc.sceneType === 'pit_ferment') {
      drawPixar3DCaveman(ctx, w * 0.24, h * 0.54, 'tall', f, null, 'stand');
      drawPixar3DCaveman(ctx, w * 0.78, h * 0.56, 'curly', f, null, 'stand');

      var px = w * 0.52, py = h * 0.70;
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
      ctx.fillStyle = 'rgba(254, 240, 138, 0.85)';
      for (var b = 0; b < 7; b++) {
        var by = py - 16 - ((f * 2.2 + b * 15) % 65);
        ctx.beginPath();
        ctx.arc(px - 30 + b * 10, by, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (sc.sceneType === 'gather_fruits') {
      ctx.fillStyle = '#451a03';
      ctx.fillRect(w * 0.48, h * 0.26, 22, h * 0.36);
      ctx.fillStyle = '#15803d';
      ctx.beginPath();
      ctx.arc(w * 0.50, h * 0.26, 76, 0, Math.PI * 2);
      ctx.fill();
      for (var tf = 0; tf < 8; tf++) {
        ctx.fillStyle = tf % 2 === 0 ? '#ef4444' : '#facc15';
        ctx.beginPath();
        ctx.arc(w * 0.42 + (tf % 4) * 24, h * 0.22 + Math.floor(tf / 4) * 24, 9, 0, Math.PI * 2);
        ctx.fill();
      }
      drawPixar3DCaveman(ctx, w * 0.26, h * 0.55, 'tall', f, 'fruit', 'stand');
      drawPixar3DCaveman(ctx, w * 0.72, h * 0.57, 'curly', f, 'fruit', 'dance');
    } else if (sc.sceneType === 'feast_drink') {
      var poseMode = sc.isDizzy ? 'dizzy' : 'dance';
      drawPixar3DCaveman(ctx, w * 0.23, h * 0.54, 'tall', f, 'bowl', poseMode);
      drawPixar3DCaveman(ctx, w * 0.52, h * 0.57, 'curly', f, 'bowl', poseMode);
      drawPixar3DCaveman(ctx, w * 0.80, h * 0.55, 'bun', f, 'bowl', poseMode);

      var fx = w * 0.52, fy = h * 0.74;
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
    } else if (sc.sceneType === 'hunting' || sc.sceneType === 'dino_battle' || sc.sceneType === 'mammoth_hunt') {
      drawPixar3DCaveman(ctx, w * 0.24, h * 0.55, 'tall', f, 'spear', 'run');
      drawPixar3DCaveman(ctx, w * 0.44, h * 0.57, 'bun', f, 'spear', 'run');

      if (sc.hasDino) {
        var dx = w * 0.76 - p * 30, dy = h * 0.56;
        ctx.fillStyle = '#15803d';
        ctx.beginPath();
        ctx.ellipse(dx, dy, 54, 36, -0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(dx - 58, dy - 52, 52, 28);
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.arc(dx - 26, dy - 42, 4.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (sc.hasMammoth) {
        var mx = w * 0.76 - p * 25, my = h * 0.58;
        ctx.fillStyle = '#57534e';
        ctx.beginPath();
        ctx.ellipse(mx, my, 52, 38, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#fef9c3';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(mx - 38, my + 8);
        ctx.quadraticCurveTo(mx - 72, my + 16, mx - 66, my - 12);
        ctx.stroke();
      } else {
        var txA = w * 0.76 - p * 25, tyA = h * 0.64;
        ctx.fillStyle = '#ea580c';
        ctx.fillRect(txA - 28, tyA - 16, 56, 26);
        ctx.beginPath();
        ctx.arc(txA - 30, tyA - 16, 16, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (sc.sceneType === 'night_mystery') {
      drawPixar3DCaveman(ctx, w * 0.30, h * 0.55, 'tall', f, 'torch', 'stand');
      if (sc.hasShadow) {
        var sx = w * 0.68 - p * 35, sy = h * 0.50 + Math.sin(f * 0.2) * 10;
        ctx.fillStyle = 'rgba(9, 13, 22, 0.92)';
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
      // Default Iconic Scene: Stone Cave + 3 Cavemen around Stone Food Table!
      ctx.fillStyle = '#44403c';
      ctx.beginPath();
      ctx.arc(w * 0.82, h * 0.60, 82, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#0c0a09';
      ctx.beginPath();
      ctx.arc(w * 0.82, h * 0.60, 45, Math.PI, 0);
      ctx.fill();

      drawPixar3DCaveman(ctx, w * 0.23, h * 0.54, 'tall', f, null, 'stand');
      drawPixar3DCaveman(ctx, w * 0.52, h * 0.57, 'curly', f, null, 'stand');
      drawPixar3DCaveman(ctx, w * 0.80, h * 0.55, 'bun', f, null, 'stand');

      var tx = w * 0.52, ty = h * 0.68;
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

      for (var s = 0; s < 6; s++) {
        var sy = ty - 42 - ((f * 1.8 + s * 18) % 75);
        var sx = tx - 25 + s * 10 + Math.sin(f * 0.1 + s) * 8;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
        ctx.beginPath();
        ctx.arc(sx, sy, 11 + (s % 3) * 3, 0, Math.PI * 2);
        ctx.fill();
      }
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
    if (!targetSec || targetSec <= 0) return list.slice(0, 30);
    var needed = Math.ceil(targetSec / secPerScene);
    var out = [];
    for (var i = 0; i < needed; i++) {
      out.push({ text: rawLines[i % rawLines.length], shot: i % 3 });
    }
    return out;
  }

  function stopStoneAgeVideo() {
    cancelRender = true;
    document.getElementById('genBtn').disabled = false;
    document.getElementById('stopBtn').style.display = 'none';
    setStatus('⏹️ Stopped!');
  }

  async function startStoneAgeVideo() {
    var story = document.getElementById('storyInput').value.trim();
    if (!story) { setStatus('⚠️ Please paste your English script first!'); return; }

    cancelRender = false;
    document.getElementById('genBtn').disabled = true;
    document.getElementById('stopBtn').style.display = 'block';
    setStatus('⏳ Rendering Clean 3D Video...');

    var recorder = null;
    try {
      var ratio = document.getElementById('ratioSelect').value;
      var secPerScene = parseInt(document.getElementById('secSelect').value, 10) || 8;
      var rawTarget = parseInt(document.getElementById('targetMinSelect').value, 10);
      var targetSec = isNaN(rawTarget) ? 0 : rawTarget;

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
        var info = analyzeEnglishStoneAgeLine(timeline[k].text);
        var d = document.createElement('div');
        d.className = 'scene-item';
        d.innerText = '🎬 Scene ' + (k + 1) + ' (' + secPerScene + 's) [' + info.sceneType.toUpperCase() + ']: ' + timeline[k].text;
        scenesBox.appendChild(d);
      }

      var chunks = [];
      try {
        var vStream = outCanvas.captureStream(24);
        recorder = new MediaRecorder(vStream);
        recorder.ondataavailable = function(e) { if (e.data && e.data.size > 0) chunks.push(e.data); };
        recorder.onstop = function() {
          if (!cancelRender && chunks.length > 0) {
            finalBlob = new Blob(chunks, { type: 'video/webm' });
            setStatus('✅ Clean ' + totalSeconds + 's 3D Video Ready! Tap Download below.');
          }
        };
        recorder.start(500);
      } catch (e) { recorder = null; }

      var fps = 24;
      for (var s = 0; s < timeline.length; s++) {
        if (cancelRender) break;
        var item = timeline[s];
        var sc = analyzeEnglishStoneAgeLine(item.text);

        setStatus('🎬 Rendering Scene ' + (s + 1) + '/' + timeline.length + ' [' + sc.sceneType.toUpperCase() + ']...');

        var totalFrames = secPerScene * fps;
        for (var f = 0; f < totalFrames; f++) {
          if (cancelRender) break;
          var p = f / totalFrames;

          // Pure Clean 3D Visuals — Zero Subtitles / Zero Text Overlay!
          renderClean3DScene(outCtx, outCanvas.width, outCanvas.height, sc, p, f, item.shot);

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
      setStatus('⚠️ Please generate the video first!');
      return;
    }
    setStatus('⏳ Saving clean video to gallery...');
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
  setStatus('✅ Clean 3D Stone Age Engine Ready!');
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
      if (data.type === 'SAVE_VIDEO' && data.base64) {
        const fileUri = FileSystem.documentDirectory + 'YASH_3D_Clean_StoneAge_' + Date.now() + '.webm';
        await FileSystem.writeAsStringAsync(fileUri, data.base64, {
          encoding: FileSystem.EncodingType.Base64,
        });

        try {
          const perm = await MediaLibrary.requestPermissionsAsync();
          if (perm.status === 'granted') {
            await MediaLibrary.saveToLibraryAsync(fileUri);
            Alert.alert('✅ Saved!', 'Clean 3D Stone Age video saved to your Gallery / Movies folder!');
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
