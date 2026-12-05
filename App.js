import React, { useRef, useEffect } from 'react';
import { StyleSheet, SafeAreaView, StatusBar, Platform, Alert } from 'react-native';
import { WebView } from 'react-native-webview';
import * as FileSystem from 'expo-file-system/legacy';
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
    <h1>🎬 YASH 3D Stone Age Cinema Studio Pro</h1>
    <p>Fluid Character Motion • Flying Spears • Stealth Rocks • Snow & Stars • Gallery Save</p>
  </div>
  <div class="card">
    <div style="background:#292524; border:1px solid #d97706; border-radius:10px; padding:10px; margin-bottom:10px;">
      <label style="color:#fbbf24;">✨ Quick Auto-Story (Enter ANY Topic in Marathi / Hindi / English):</label>
      <input id="topicInput" type="text" placeholder="e.g. Stone age farming innovation / लांडग्याची मैत्री / Ocean Voyage..." style="width:100%; box-sizing:border-box; margin-top:6px; padding:11px; border-radius:8px; border:1px solid #57534e; background:#1c1917; color:#fff; font-size:13px;" />
      <button id="autoStoryBtn" type="button" onclick="if(window.yashAutoStory) window.yashAutoStory();" style="width:100%; margin-top:8px; padding:11px; border:none; border-radius:8px; background:#f59e0b; color:#000; font-weight:bold; font-size:14px; cursor:pointer;">🪄 Auto-Write Story & Generate Video</button>
      <details style="margin-top:6px;">
        <summary style="font-size:11px; color:#a8a29e;">🔑 Optional: Add Free Gemini API Key for Unlimited Cloud AI Stories</summary>
        <input id="apiKeyInput" type="password" placeholder="Paste AIzaSy... Gemini API Key here" style="width:100%; margin-top:5px; padding:7px; border-radius:6px; border:1px solid #44403c; background:#1c1917; color:#fff; font-size:11px;" />
      </details>
    </div>
    <label>1. Or Edit / Paste English Stone Age Scene Script:</label>
    <textarea id="storyInput" placeholder="Example:
Hungry Stone Age tribe sitting inside a dark cave during a cold winter night.
A brave Stone Age hunter sharpening a sharp flint stone spear near a glowing campfire.
Early morning golden sunrise in the misty forest as hunters walk quietly with wooden spears.
The Stone Age hunters hiding behind rocks and signaling silently in the dense forest.
Hunters running fast and throwing stone spears together in an intense action attack.
Happy Stone Age tribe carrying food back to their village under the sunset sky."></textarea>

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

    <div class="row">
      <div class="col">
        <label>4. Video Length Mode:</label>
        <select id="targetMinSelect">
          <option value="0" selected>📄 Exact Script Lines</option>
          <option value="64">⏱️ Min 1 Min (64s+)</option>
          <option value="96">⏱️ Min 1.5 Min (96s+)</option>
        </select>
      </div>
      <div class="col">
        <label>5. Color Grading Mood:</label>
        <select id="moodSelect">
          <option value="pixar" selected>🎨 Vibrant Pixar</option>
          <option value="golden">🌅 Golden Cinema</option>
          <option value="mystery">🌑 Dark Mystery</option>
        </select>
      </div>
    </div>

    <button class="btn btn-primary" id="genBtn" type="button">🎬 Generate Clean 3D Cinema Video</button>
    <button class="btn btn-danger" id="stopBtn" type="button">⏹️ Stop / Reset</button>
    <div class="status" id="statusText">✅ Pro 3D Cinema Engine Ready!</div>
  </div>

  <div class="card">
    <label>📺 Live Clean Video Preview:</label>
    <div class="stage">
      <div class="canvas-box">
        <canvas id="outCanvas" width="360" height="640"></canvas>
      </div>
    </div>
    <button class="btn btn-success" id="saveBtn" type="button">⬇️ Save Video to Phone Gallery / Downloads</button>
    <div id="scenesBox"></div>
  </div>

<script>
  var finalBlob = null;
  var cancelRender = false;

  function setStatus(m) {
    var el = document.getElementById('statusText');
    if (el) el.innerText = m;
  }

  // Priority-Based Context-Accurate Stone Age Story Analyzer
  function analyzeEnglishStoneAgeLine(text) {
    var t = " " + text.toLowerCase().replace(/[^a-z0-9\s-]/g, " ") + " ";

    var hasWolfFeed = /(feeding|feed|offering meat|taming|friendly wolf|pet wolf|loyal wolf|guarding|companion)/.test(t);
    var hasWolfPup = /(wolf pup|pup|limping|wounded wolf|injured wolf|out of the dark bushes)/.test(t);
    var hasWolfPack = /(pack of wild|gray wolves|wolves watching|watching the prehistoric tribe)/.test(t);
    var hasFireMeat = /(eating roasted meat|roasted meat|sitting near the campfire eating|cooking meat)/.test(t);

    var hasRaft = /(raft|crossing river|cross the river|logs tied|paddle|paddling|wooden boat)/.test(t);
    var hasPottery = /(pottery|clay pot|clay pots|shaping clay|molding clay|mud pot|earthenware)/.test(t);
    var hasHealing = /(herbal|healing|injured|wounded hunter|medicine|herbs|treating|bandage|pain)/.test(t);
    var hasStormShelter = /(blizzard|hiding in cave|safe inside cave|storm outside|sheltering in cave)/.test(t);
    var hasCaveArt = /(painting|paintings|cave wall|artist|charcoal|ochre|handprint|handprints|drawing on wall|wall art)/.test(t);
    var hasHeroCliff = /(heroic|standing proudly|mountain cliff|modernizing world)/.test(t);
    var hasAncientTown = /(busy ancient town|mud houses|thriving markets|ancient town)/.test(t);
    var hasWheeledCart = /(wooden cart|wheeled cart|wheeled carts|traders traveling|loaded with heavy)/.test(t);
    var hasWheelAxle = /(wooden wheels attached|wooden axle|carving a thick round wooden disc|hole in the center)/.test(t);
    var hasRollingLogs = /(on top of round wooden logs|over the rolling wooden logs|pushing them forward)/.test(t);
    var hasChopTree = /(cutting a thick fallen tree|fallen tree trunk|sharp stone axes)/.test(t);
    var hasDrawCircles = /(drawing round circles|circles in the dirt|thinker sitting)/.test(t);
    var hasRollHill = /(boulders roll down|round log roll|roll smoothly down a grassy hill)/.test(t);
    var hasCarryBack = /(carry heavy stones|wood on their backs|tired humans carry)/.test(t);

    var hasWildfire = /(wildfire|burning in the misty jungle|forest fire|animals run away)/.test(t);
    var hasBranchFire = /(wooden branch|burning branch|holding a dry wooden)/.test(t);
    var hasSharpen = /(sharpen|sharpening|crafting spear|making spear|stone tool|grinding)/.test(t);
    var hasStealthHide = /(hiding|hide|behind rock|behind rocks|sneak|sneaking|signaling|ambush|crouch)/.test(t);
    var hasThrowAttack = /(throw|throwing|hurling|intense action|attack|charging)/.test(t);
    var hasCarryFood = /(carrying food|carry food|carrying meat|heavy hunted food|returning|back to their village|bringing food)/.test(t);
    var hasCaveSit = /(inside a dark cave|inside cave|hungry stone age tribe|sitting inside|cave shelter|winter night|outside a rocky cave)/.test(t);

    var hasDino = /(dino|dinosaur|t-rex|trex|brontosaurus|monster|giant beast|reptile)/.test(t);
    var hasMammoth = /(mammoth|elephant|tusk|tusks)/.test(t);
    var hasTiger = /(tiger|saber|lion|predator|wild animal|beast)/.test(t);
    var hasFireSparks = /(rubbing stones|create fire|making fire|ignite|sparks)/.test(t) && !hasSharpen;
    var hasFishing = /(fish|fishing|catch fish|catching fish|salmon|net)/.test(t);
    var hasHutBuild = /(build hut|building hut|building shelter|stone hut|huts|build)/.test(t);
    var hasRain = /(rain|rainy|monsoon|storm|thunder|lightning|pouring|wet)/.test(t);
    var hasHarvest = /(harvest|golden field|gathering grain|farmers|crop|crops|reap)/.test(t);
    var hasPlanting = /(plant|planting|dig|digging|sticks|muddy|field|farming|sow|sowing)/.test(t);
    var hasSprout = /(sprout|sprouting|growing|wheat|plants|tiny green|seedlings)/.test(t);
    var hasSeedsBerries = /(seed|seeds|berry|berries|dropping|sweet wild)/.test(t);
    var hasDryValley = /(dry|thirsty|barren|desert|searching for wild food)/.test(t);
    var hasPitFerment = /(pit|hole|hollow|ferment|fermented|fermentation|bubble|bubbling|honeycomb|honey)/.test(t);
    var hasDrinkDance = /(juice|drink|drank|drinking|taste|wine|alcohol|intoxicated|dizzy|dance|dancing|cheering|celebrate|celebrating)/.test(t);
    var hasPotatoTable = /(potato|potatoes|cook|cooked|cooking|bake|baked|steam|steaming|stone table|altar|meal)/.test(t);
    var hasFruits = /(fruit|fruits|leaves|grapes|eat|eating|ate|gather|gathering)/.test(t);
    var hasHuntWalk = /(hunt|hunting|hunter|hunters|spear|spears|walk|walking|chase|chasing)/.test(t);
    var hasCave = /(cave|caves|den|cliff|tribe|clan|family|village)/.test(t);

    var isSunrise = /(sunrise|dawn|morning|bright golden)/.test(t);
    var isSunset = /(sunset|dusk|evening|orange sky)/.test(t);
    var isRedMoon = /(red moon|blood moon|crimson moon)/.test(t);
    var isStarry = /(starry|stars|twinkling)/.test(t);
    var isWinter = /(winter|cold|snow|snowfall|freezing|shivering)/.test(t);
    var isNight = /(night|midnight|moon|shadow|ghost|spirit|scary|horror)/.test(t) || isRedMoon || isStarry;

    var hasBikeRace = /(bike|racing|race|motorcycle|cycle|riding|speed|fast cart)/.test(t);
    var hasIslandLanding = /(landing their wooden|new island beach|island beach|beach and lighting)/.test(t);
    var hasOceanHorizon = /(tropical island|appearing on the horizon|sandy beach looking out|vast blue ocean)/.test(t);
    var hasRaftBuild = /(tying multiple wooden logs|make a large ocean raft|build a raft|building a raft)/.test(t);
    var hasOceanSail = /(wooden boats|sailing across|ocean waves|ocean raft)/.test(t);
    var sceneType = 'cave_tribe';
    if (hasBikeRace) sceneType = 'stone_bike_race';
    else if (hasIslandLanding) sceneType = 'island_landing';
    else if (hasRaftBuild) sceneType = 'raft_building';
    else if (hasOceanHorizon) sceneType = 'ocean_beach_view';
    else if (hasOceanSail) sceneType = 'raft_crossing';
    else if (hasWolfFeed) sceneType = 'wolf_feed';
    else if (hasWolfPup) sceneType = 'wolf_pup_limp';
    else if (hasWolfPack) sceneType = 'wolf_pack_watch';
    else if (hasFireMeat) sceneType = 'fire_roasted_meat';
    else if (hasHeroCliff) sceneType = 'hero_cliff';
    else if (hasAncientTown) sceneType = 'ancient_town';
    else if (hasWheeledCart) sceneType = 'wheeled_cart';
    else if (hasWheelAxle) sceneType = 'wheel_craft';
    else if (hasRollingLogs) sceneType = 'rolling_logs';
    else if (hasChopTree) sceneType = 'chop_tree';
    else if (hasDrawCircles) sceneType = 'draw_circles';
    else if (hasRollHill) sceneType = 'roll_hill';
    else if (hasCarryBack) sceneType = 'carry_back';
    else if (hasWildfire) sceneType = 'wildfire_escape';
    else if (hasBranchFire) sceneType = 'branch_torch_walk';
    else if (hasSharpen) sceneType = 'sharpen_spear';
    else if (hasStealthHide) sceneType = 'stealth_hide';
    else if (hasThrowAttack) sceneType = 'throw_attack';
    else if (hasCarryFood) sceneType = 'carry_food';
    else if (hasCaveSit) sceneType = 'cave_winter_sit';
    else if (hasDino) sceneType = 'dino_battle';
    else if (hasMammoth) sceneType = 'mammoth_hunt';
    else if (hasFireSparks) sceneType = 'fire_sparks';
    else if (hasFishing) sceneType = 'river_fishing';
    else if (hasHutBuild) sceneType = 'hut_building';
    else if (hasHarvest) sceneType = 'golden_harvest';
    else if (hasPlanting) sceneType = 'farming_plant';
    else if (hasSprout) sceneType = 'wheat_sprout';
    else if (hasRain) sceneType = 'rain_storm';
    else if (hasSeedsBerries) sceneType = 'river_berries';
    else if (hasDryValley) sceneType = 'dry_valley';
    else if (hasPitFerment) sceneType = 'pit_ferment';
    else if (hasDrinkDance) sceneType = 'feast_drink';
    else if (hasTiger || hasHuntWalk) sceneType = 'hunting';
    else if (hasPotatoTable) sceneType = 'potato_feast';
    else if (hasFruits) sceneType = 'gather_fruits';
    else if (isNight) sceneType = 'night_mystery';
    else if (hasCave) sceneType = 'cave_tribe';

    var emotion = 'neutral';
    if (/(surprised|amazed|wonder|curious|closely|shocked|awe|watching)/.test(t)) emotion = 'surprised';
    else if (/(scared|fear|afraid|terrified|trembling|nervous|shivering|cold|hungry|wounded|limping)/.test(t)) emotion = 'scared';
    else if (/(tired|tiredly|exhausted|sad|heavy)/.test(t)) emotion = 'tired';
    else if (/(angry|furious|roar|rage|attack|fight|defend|intense)/.test(t)) emotion = 'angry';
    else if (/(happy|happily|joy|laugh|smile|celebrate|celebrating|cheering|dance|dancing|sweet|warm|proudly|heroic|friendly|loyal)/.test(t)) emotion = 'happy';

    return {
      sceneType: sceneType,
      hasDino: hasDino,
      hasMammoth: hasMammoth,
      hasTiger: hasTiger,
      hasWoman: /(woman|female|girl|mother|wife|she|her|tribe|family|village|town)/.test(t),
      hasRiver: /(river|stream|water|fertile|camp|fish|fishing)/.test(t),
      hasRain: hasRain,
      hasWinter: isWinter,
      isStarry: isStarry,
      hasThunder: /(thunder|lightning|storm)/.test(t),
      hasMist: /(mist|misty|fog|dense|forest|jungle|woods)/.test(t),
      hasSun: /(sun|sunlight|sunny|heat|hot|warm|golden|sunrise|sunset|sunbeams|bright)/.test(t) || isSunrise || isSunset,
      isSunrise: isSunrise,
      isSunset: isSunset,
      isNight: isNight,
      isRedMoon: isRedMoon,
      hasFire: /(fire|campfire|torch|torches|flame|glowing campfire)/.test(t) || hasSharpen || hasDrawCircles || hasFireMeat || hasWolfFeed,
      hasShadow: /(shadow|ghost|spirit|red eyes|creature)/.test(t),
      isDizzy: /(intoxicated|dizzy|wine|alcohol|drunk)/.test(t),
      isWalking: /(walk|walking|run|running|chase|chasing|searching|carrying|traveling|moving|limping)/.test(t),
      isRunning: /(running fast|run|charging|throw|throwing)/.test(t),
      hasCartInScene: /(first wooden wheeled cart|wooden cart|wheeled cart)/.test(t),
      emotion: emotion
    };
  }

  function drawGrayWolf(ctx, wx, wy, f, scale, isPup, isLimping, isHappy) {
    ctx.save();
    ctx.translate(wx, wy);
    var sc = (scale || 1) * (isPup ? 0.68 : 1.05);
    ctx.scale(sc, sc);

    ctx.fillStyle = 'rgba(0,0,0,0.38)';
    ctx.beginPath();
    ctx.ellipse(0, 32, 42, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    var stride = isLimping ? Math.abs(Math.sin(f * 0.22)) * 10 : Math.sin(f * 0.32) * 8;
    var wGrad = ctx.createLinearGradient(-35, -30, 35, 25);
    wGrad.addColorStop(0, '#94a3b8');
    wGrad.addColorStop(0.55, '#475569');
    wGrad.addColorStop(1, '#1e293b');

    // Wagging or Low Tail
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(30, -4);
    var wag = isHappy ? Math.sin(f * 0.5) * 14 : -8;
    ctx.quadraticCurveTo(50, -18 + wag, 56, -4 + wag);
    ctx.stroke();

    // 4 Legs
    ctx.fillStyle = '#334155';
    [[-22, stride], [-9, -stride], [14, stride], [25, -stride]].forEach(function(lg) {
      ctx.fillRect(lg[0] - 4.5, 4 + lg[1] * 0.45, 9, 26);
    });

    // Wolf Body & Ruff
    ctx.fillStyle = wGrad;
    ctx.beginPath();
    ctx.ellipse(2, -4, 34, 17, isLimping ? 0.12 : 0, 0, Math.PI * 2);
    ctx.fill();

    // Wolf Head, Snout & Pointed Ears
    ctx.fillStyle = wGrad;
    ctx.beginPath();
    ctx.arc(-30, -15, 16, 0, Math.PI * 2);
    ctx.ellipse(-44, -12, 11, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Pointed Ears
    ctx.beginPath();
    ctx.moveTo(-36, -26); ctx.lineTo(-32, -40); ctx.lineTo(-26, -27);
    ctx.moveTo(-26, -26); ctx.lineTo(-21, -39); ctx.lineTo(-17, -25);
    ctx.fill();

    // Black Nose & Glowing Amber Eyes
    ctx.fillStyle = '#090d16';
    ctx.beginPath();
    ctx.arc(-53, -13, 3.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = isHappy ? '#ffffff' : '#facc15';
    ctx.beginPath();
    ctx.arc(-35, -18, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#090d16';
    ctx.beginPath();
    ctx.arc(-35, -18, 1.6, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawWoodenWheel(ctx, wx, wy, radius, angle) {
    ctx.save();
    ctx.translate(wx, wy);
    ctx.rotate(angle);

    var wGrad = ctx.createRadialGradient(-radius * 0.2, -radius * 0.2, 4, 0, 0, radius);
    wGrad.addColorStop(0, '#b45309');
    wGrad.addColorStop(0.75, '#78350f');
    wGrad.addColorStop(1, '#451a03');
    ctx.fillStyle = wGrad;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#292524';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 2.5;
    for (var sp = 0; sp < 4; sp++) {
      var a = (sp * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * -radius, Math.sin(a) * -radius);
      ctx.lineTo(Math.cos(a) * radius, Math.sin(a) * radius);
      ctx.stroke();
    }

    ctx.fillStyle = '#1c1917';
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d97706';
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.14, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawWoodenCart(ctx, cx, cy, f, hasCargo) {
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.38)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 36, 68, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(cx - 48, cy + 4);
    ctx.lineTo(cx - 95, cy - 8 + Math.sin(f * 0.25) * 4);
    ctx.stroke();

    ctx.fillStyle = '#92400e';
    ctx.fillRect(cx - 52, cy - 12, 104, 18);
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(cx - 52, cy - 12, 104, 18);

    if (hasCargo) {
      ctx.fillStyle = '#78716c';
      ctx.beginPath();
      ctx.arc(cx - 24, cy - 22, 16, 0, Math.PI * 2);
      ctx.arc(cx - 4, cy - 24, 18, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.ellipse(cx + 24, cy - 22, 22, 14, 0.2, 0, Math.PI * 2);
      ctx.fill();
    }

    var spin = f * 0.14;
    drawWoodenWheel(ctx, cx - 30, cy + 14, 22, spin);
    drawWoodenWheel(ctx, cx + 30, cy + 14, 22, spin);

    ctx.restore();
  }

  function drawDetailedAnimal(ctx, type, x, y, f, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale || 1, scale || 1);

    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(0, 34, 48, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    var stride = Math.sin(f * 0.35) * 9;

    if (type === 'dino') {
      var dGrad = ctx.createLinearGradient(-40, -60, 40, 30);
      dGrad.addColorStop(0, '#4d7c0f');
      dGrad.addColorStop(0.5, '#15803d');
      dGrad.addColorStop(1, '#052e16');

      ctx.fillStyle = dGrad;
      ctx.beginPath();
      ctx.moveTo(22, -4);
      ctx.quadraticCurveTo(75, -12, 105, -28 + Math.sin(f * 0.25) * 8);
      ctx.quadraticCurveTo(72, 12, 24, 16);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#14532d';
      ctx.beginPath();
      ctx.ellipse(-10 + stride * 0.5, 16, 12, 22, -0.2, 0, Math.PI * 2);
      ctx.ellipse(14 - stride * 0.5, 16, 12, 22, 0.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = dGrad;
      ctx.beginPath();
      ctx.ellipse(4, -6, 36, 26, -0.35, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#a3e635';
      for (var sp = 0; sp < 5; sp++) {
        ctx.beginPath();
        ctx.moveTo(-14 + sp * 11, -30 + sp * 3);
        ctx.lineTo(-9 + sp * 11, -40 + sp * 3);
        ctx.lineTo(-4 + sp * 11, -28 + sp * 3);
        ctx.fill();
      }

      ctx.fillStyle = dGrad;
      ctx.fillRect(-58, -56, 54, 24);
      var jawOpen = Math.abs(Math.sin(f * 0.28)) * 9;
      ctx.fillStyle = '#166534';
      ctx.fillRect(-54, -30 + jawOpen, 46, 11);

      ctx.fillStyle = '#ffffff';
      for (var tth = 0; tth < 5; tth++) {
        ctx.beginPath();
        ctx.moveTo(-52 + tth * 9, -32);
        ctx.lineTo(-48 + tth * 9, -24);
        ctx.lineTo(-44 + tth * 9, -32);
        ctx.fill();
      }

      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(-22, -45, 5, 0, Math.PI * 2);
      ctx.fill();
    } else if (type === 'mammoth') {
      var mGrad = ctx.createRadialGradient(-10, -25, 10, 0, -10, 58);
      mGrad.addColorStop(0, '#78350f');
      mGrad.addColorStop(1, '#292524');

      ctx.fillStyle = '#292524';
      [-28, -12, 14, 30].forEach(function(lx, i) {
        var off = (i % 2 === 0 ? stride : -stride) * 0.5;
        ctx.fillRect(lx - 7, 6 + off, 14, 28);
      });

      ctx.fillStyle = mGrad;
      ctx.beginPath();
      ctx.ellipse(6, -12, 48, 34, 0, 0, Math.PI * 2);
      ctx.arc(-34, -22, 26, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = 13;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-52, -14);
      ctx.quadraticCurveTo(-72, 8, -58, 28 + Math.sin(f * 0.2) * 5);
      ctx.stroke();

      ctx.strokeStyle = '#fef9c3';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(-46, -4);
      ctx.quadraticCurveTo(-82, 12, -78, -22);
      ctx.stroke();
    } else {
      var tGrad = ctx.createLinearGradient(-35, -30, 35, 20);
      tGrad.addColorStop(0, '#f97316');
      tGrad.addColorStop(0.6, '#c2410c');
      tGrad.addColorStop(1, '#7c2d12');

      ctx.strokeStyle = '#c2410c';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(32, -8);
      ctx.quadraticCurveTo(54, -24 + Math.sin(f * 0.3) * 8, 58, -6);
      ctx.stroke();

      ctx.fillStyle = '#9a3412';
      [[-24, stride], [-10, -stride], [14, stride], [26, -stride]].forEach(function(lg) {
        ctx.fillRect(lg[0] - 5, 4 + lg[1] * 0.5, 10, 28);
      });

      ctx.fillStyle = tGrad;
      ctx.beginPath();
      ctx.ellipse(2, -4, 36, 18, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = tGrad;
      ctx.beginPath();
      ctx.arc(-34, -14, 17, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(-40, -17, 3.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(-45, -6);
      ctx.lineTo(-43, 6);
      ctx.lineTo(-40, -6);
      ctx.fill();
    }

    ctx.restore();
  }

  // Movie-Grade Pixar/Croods Character Renderer with 3D Jaw, Brow Ridge, Shaggy Hair & Reaction Beats
  function drawPixar3DCaveman(ctx, cx, cy, variant, f, propType, pose, emo, lookTarget) {
    ctx.save();
    var baseZoom = 1.18;
    var sc = (variant === 'curly' ? 0.88 : (variant === 'woman' ? 0.96 : (variant === 'bun' ? 0.98 : 1.08))) * baseZoom;
    ctx.translate(cx, cy + 75);
    ctx.scale(sc, sc);
    ctx.translate(-cx, -(cy + 75));

    // Dynamic Reaction Beat: Mid-scene dramatic pause + brow/eye reaction!
    var reactPhase = Math.sin(f * 0.09);
    var activeEmo = (reactPhase > 0.65 && emo === 'neutral') ? 'surprised' : emo;

    // Ground Contact Shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 84, 32, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    var isFast = (pose === 'run' || pose === 'dance' || pose === 'throw' || pose === 'chop');
    var speed = isFast ? 0.38 : (pose === 'walk' || pose === 'push' || pose === 'farm' || pose === 'sharpen' ? 0.24 : 0.12);
    var bob = Math.abs(Math.sin(f * speed + (variant === 'curly' ? 1.5 : 0))) * (pose === 'dance' ? 11 : (isFast ? 7 : 3));
    cy -= bob;

    if (pose === 'shiver') cx += Math.sin(f * 1.4) * 2.5;
    if (pose === 'sit' || pose === 'kneel' || pose === 'sharpen' || pose === 'crouch' || pose === 'draw' || pose === 'feed_low') cy += 22;

    var bodyTilt = 0;
    if (pose === 'run' || pose === 'push' || pose === 'feed_low') bodyTilt = 0.24;
    else if (pose === 'carry_heavy') bodyTilt = 0.28;
    else if (pose === 'crouch' || pose === 'sharpen' || pose === 'draw') bodyTilt = 0.14;
    else if (pose === 'hero') bodyTilt = -0.06;
    else bodyTilt = Math.sin(f * 0.08) * 0.03;

    ctx.translate(cx, cy + 30);
    ctx.rotate(bodyTilt);
    ctx.translate(-cx, -(cy + 30));

    if (pose === 'carry_heavy') {
      ctx.fillStyle = '#57534e';
      ctx.beginPath();
      ctx.ellipse(cx - 24, cy - 12, 22, 18, -0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#78350f';
      ctx.fillRect(cx - 42, cy - 30, 36, 9);
    }

    // 3D Subsurface Warm Skin Gradient
    var skinGrad = ctx.createRadialGradient(cx - 10, cy - 68, 4, cx, cy - 58, 36);
    skinGrad.addColorStop(0, variant === 'woman' ? '#ffe4c8' : '#fad2ad');
    skinGrad.addColorStop(0.6, variant === 'woman' ? '#e5a97c' : '#d68d5c');
    skinGrad.addColorStop(1, '#7c3f1d');

    var furColor = variant === 'woman' ? ['#b45309', '#5c2408'] : (variant === 'curly' ? ['#7c4421', '#331708'] : (variant === 'bun' ? ['#d97724', '#5e2506'] : ['#e0ad6e', '#6e4516']));
    var furGrad = ctx.createLinearGradient(cx - 32, cy - 30, cx + 32, cy + 44);
    furGrad.addColorStop(0, furColor[0]);
    furGrad.addColorStop(1, furColor[1]);

    // Muscular Legs + Knee Shading + Leather Wraps
    var legSwing = (pose === 'run' || pose === 'dance') ? Math.sin(f * 0.38) * 14 : (pose === 'walk' || pose === 'push' || pose === 'carry_heavy' || pose === 'tired' ? Math.sin(f * 0.22) * 10 : 0);
    ctx.fillStyle = '#bd7446';
    if (pose === 'sit' || pose === 'kneel' || pose === 'sharpen' || pose === 'crouch' || pose === 'draw' || pose === 'feed_low') {
      ctx.fillRect(cx - 26, cy + 36, 22, 16);
      ctx.fillRect(cx + 4, cy + 36, 22, 16);
    } else {
      ctx.fillRect(cx - 22 + legSwing * 0.4, cy + 32, 16, 48);
      ctx.fillRect(cx + 6 - legSwing * 0.4, cy + 32, 16, 48);
      ctx.fillStyle = '#451a03';
      ctx.fillRect(cx - 23 + legSwing * 0.4, cy + 68, 18, 7);
      ctx.fillRect(cx + 5 - legSwing * 0.4, cy + 68, 18, 7);
    }

    // Muscular V-Taper Torso & Broad Shoulders (Male) / Fitted Tunic (Female)
    var breath = Math.sin(f * 0.14) * 1.8;
    var isMale = variant !== 'woman';
    if (isMale) {
      ctx.fillStyle = skinGrad;
      ctx.beginPath();
      ctx.moveTo(cx - 38 - breath, cy - 32);
      ctx.quadraticCurveTo(cx, cy - 42, cx + 38 + breath, cy - 32);
      ctx.lineTo(cx + 26, cy + 16);
      ctx.lineTo(cx - 26, cy + 16);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = 'rgba(124, 63, 29, 0.42)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(cx - 12, cy - 14, 12, 0.2, Math.PI - 0.2);
      ctx.moveTo(cx + 2, cy - 14);
      ctx.arc(cx + 12, cy - 14, 12, 0.2, Math.PI - 0.2);
      ctx.stroke();

      ctx.fillStyle = '#e09668';
      ctx.beginPath();
      ctx.arc(cx - 34, cy - 22, 13, 0, Math.PI * 2);
      ctx.arc(cx + 34, cy - 22, 13, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = furGrad;
    ctx.beginPath();
    if (isMale) {
      ctx.moveTo(cx - 34 - breath, cy - 30);
      ctx.lineTo(cx - 12, cy - 30);
      ctx.lineTo(cx + 28, cy + 4);
      ctx.lineTo(cx + 32, cy + 42);
      ctx.lineTo(cx + 18, cy + 34);
      ctx.lineTo(cx + 5, cy + 45);
      ctx.lineTo(cx - 9, cy + 35);
      ctx.lineTo(cx - 22, cy + 44);
      ctx.lineTo(cx - 32, cy + 38);
    } else {
      ctx.moveTo(cx - 28 - breath, cy - 30);
      ctx.lineTo(cx + 24 + breath, cy - 16);
      ctx.lineTo(cx + 34, cy + 42);
      ctx.lineTo(cx - 34, cy + 42);
    }
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = 'rgba(254, 240, 138, 0.45)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Fur Spots & Braided Rope Belt with Knot
    ctx.fillStyle = 'rgba(28, 25, 23, 0.35)';
    [[-14, -8], [8, 6], [-12, 18], [14, 22]].forEach(function(sp) {
      ctx.beginPath();
      ctx.arc(cx + sp[0], cy + sp[1], 4.2, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx - 30, cy + 12);
    ctx.quadraticCurveTo(cx, cy + 18, cx + 30, cy + 12);
    ctx.stroke();

    // Expressive Arms & Hands
    var armLift = 0;
    if (pose === 'dance' || propType === 'bowl' || propType === 'fruit' || propType === 'wheat' || propType === 'meat') armLift = -24;
    else if (pose === 'feed_low') armLift = 16 + Math.sin(f * 0.25) * 4;
    else if (pose === 'throw' || pose === 'chop') armLift = -38 + Math.sin(f * 0.48) * 26;
    else if (pose === 'push' || pose === 'pull_cart') armLift = -14 + Math.sin(f * 0.25) * 6;
    else if (pose === 'signal') armLift = -28 + Math.sin(f * 0.3) * 10;
    else if (pose === 'farm' || pose === 'sharpen' || pose === 'draw' || propType === 'flint') armLift = Math.sin(f * 0.42) * 12;
    else armLift = Math.sin(f * 0.16) * 6;

    ctx.strokeStyle = variant === 'woman' ? '#e5a97c' : '#d48d5e';
    ctx.lineWidth = variant === 'woman' ? 11 : 18;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 28, cy - 18);
    ctx.quadraticCurveTo(cx - 44, cy + 4, (propType === 'flint' || pose === 'sharpen') ? cx - 6 : cx - 32, cy + 20 + armLift * 0.4);
    ctx.moveTo(cx + 28, cy - 18);
    ctx.quadraticCurveTo(cx + 46, cy - 2, (propType === 'flint' || pose === 'sharpen') ? cx + 8 : cx + 36, cy + 16 + armLift);
    ctx.stroke();

    var hx = cx + 36, hy = cy + 16 + armLift;
    if (pose === 'sharpen') {
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(cx - 38, cy + 24);
      ctx.lineTo(cx + 46, cy + 10);
      ctx.stroke();
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.moveTo(cx + 44, cy + 4);
      ctx.lineTo(cx + 62, cy + 8);
      ctx.lineTo(cx + 44, cy + 15);
      ctx.closePath();
      ctx.fill();
    } else if (propType === 'flint') {
      ctx.fillStyle = '#57534e';
      ctx.beginPath();
      ctx.arc(cx - 6, cy + 20, 9, 0, Math.PI * 2);
      ctx.arc(cx + 8, cy + 18 + armLift * 0.5, 9, 0, Math.PI * 2);
      ctx.fill();
      for (var spk = 0; spk < 7; spk++) {
        ctx.fillStyle = spk % 2 === 0 ? '#fde047' : '#f97316';
        var sx = cx + Math.cos(f * 0.5 + spk) * (10 + (f * 3 + spk * 5) % 24);
        var sy = cy + 18 + Math.sin(f * 0.5 + spk) * (10 + (f * 3 + spk * 5) % 24);
        ctx.beginPath();
        ctx.arc(sx, sy, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (propType === 'spear' || propType === 'stick') {
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 5;
      ctx.beginPath();
      if (pose === 'throw') {
        ctx.moveTo(hx - 35, hy - 6);
        ctx.lineTo(hx + 52, hy - 14);
      } else if (pose === 'draw') {
        ctx.moveTo(hx - 10, hy - 18);
        ctx.lineTo(hx + 22, hy + 42);
      } else {
        ctx.moveTo(hx - 20, hy + 32);
        ctx.lineTo(hx + 42, hy - 46);
      }
      ctx.stroke();
      if (propType === 'spear') {
        ctx.fillStyle = '#e2e8f0';
        ctx.beginPath();
        if (pose === 'throw') {
          ctx.moveTo(hx + 50, hy - 20);
          ctx.lineTo(hx + 72, hy - 15);
          ctx.lineTo(hx + 50, hy - 8);
        } else {
          ctx.moveTo(hx + 36, hy - 52);
          ctx.lineTo(hx + 56, hy - 60);
          ctx.lineTo(hx + 47, hy - 39);
        }
        ctx.closePath();
        ctx.fill();
      }
    } else if (propType === 'meat') {
      ctx.fillStyle = '#991b1b';
      ctx.beginPath();
      ctx.ellipse(hx, hy - 4, 16, 10, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef9c3';
      ctx.fillRect(hx - 22, hy - 7, 44, 5);
    } else if (propType === 'axe') {
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(hx, hy + 20);
      ctx.lineTo(hx + 24, hy - 34);
      ctx.stroke();
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(hx + 12, hy - 40, 24, 14);
    } else if (propType === 'wheat') {
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.ellipse(hx + 4, hy - 14, 14, 26, 0.3, 0, Math.PI * 2);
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

    // Expressive Head Tilt & Reaction Look
    var headTilt = Math.sin(f * 0.11 + (variant === 'woman' ? 1 : 0)) * 0.07;
    ctx.translate(cx, cy - 42);
    ctx.rotate(headTilt);
    ctx.translate(-cx, -(cy - 42));

    ctx.fillStyle = variant === 'woman' ? '#e5a97c' : '#c47b4d';
    ctx.beginPath();
    ctx.arc(cx - 26, cy - 60, 6.5, 0, Math.PI * 2);
    ctx.arc(cx + 26, cy - 60, 6.5, 0, Math.PI * 2);
    ctx.fill();

    // Sculpted Pixar Head + Strong Croods Chin/Jawline
    ctx.fillStyle = skinGrad;
    ctx.beginPath();
    ctx.ellipse(cx, cy - 62, 26, 28, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(cx - 21, cy - 52, 42, 22, 11) : ctx.fillRect(cx - 21, cy - 52, 42, 22);
    ctx.fill();

    // Soft Cheek & Chin Highlight
    ctx.fillStyle = 'rgba(244, 63, 94, 0.24)';
    ctx.beginPath();
    ctx.ellipse(cx - 15, cy - 52, 6, 3.5, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 15, cy - 52, 6, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Textured Shaggy Hair Strands
    ctx.fillStyle = '#1c1917';
    if (variant === 'woman') {
      ctx.beginPath();
      ctx.arc(cx, cy - 72, 28, Math.PI * 0.9, Math.PI * 2.1);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(cx + 28, cy - 58, 10, 22, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f43f5e';
      ctx.beginPath();
      ctx.arc(cx + 20, cy - 82, 6, 0, Math.PI * 2);
      ctx.fill();
    } else if (variant === 'tall') {
      ctx.beginPath();
      ctx.moveTo(cx - 31, cy - 56);
      ctx.quadraticCurveTo(cx - 34, cy - 98, cx, cy - 96);
      ctx.quadraticCurveTo(cx + 34, cy - 98, cx + 31, cy - 56);
      ctx.lineTo(cx + 24, cy - 74);
      ctx.lineTo(cx + 12, cy - 68);
      ctx.lineTo(cx, cy - 75);
      ctx.lineTo(cx - 12, cy - 68);
      ctx.lineTo(cx - 24, cy - 74);
      ctx.closePath();
      ctx.fill();
    } else if (variant === 'curly') {
      for (var c = 0; c < 11; c++) {
        var ang = Math.PI + (c / 10) * Math.PI;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(ang) * 24, cy - 66 + Math.sin(ang) * 24, 9.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      ctx.beginPath();
      ctx.arc(cx, cy - 74, 27, Math.PI, 0);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx, cy - 103, 11.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Thick Expressive Eyebrows + Brow Shadow
    ctx.strokeStyle = '#1c1917';
    ctx.lineWidth = 4.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    if (activeEmo === 'surprised') {
      ctx.moveTo(cx - 17, cy - 78);
      ctx.quadraticCurveTo(cx - 9, cy - 85, cx - 3, cy - 78);
      ctx.moveTo(cx + 3, cy - 78);
      ctx.quadraticCurveTo(cx + 9, cy - 85, cx + 17, cy - 78);
    } else if (activeEmo === 'scared' || activeEmo === 'tired') {
      ctx.moveTo(cx - 17, cy - 71);
      ctx.lineTo(cx - 4, cy - 77);
      ctx.moveTo(cx + 17, cy - 71);
      ctx.lineTo(cx + 4, cy - 77);
    } else if (activeEmo === 'angry') {
      ctx.moveTo(cx - 17, cy - 77);
      ctx.lineTo(cx - 4, cy - 71);
      ctx.moveTo(cx + 17, cy - 77);
      ctx.lineTo(cx + 4, cy - 71);
    } else {
      ctx.moveTo(cx - 17, cy - 74);
      ctx.quadraticCurveTo(cx - 9, cy - 78, cx - 4, cy - 74);
      ctx.moveTo(cx + 4, cy - 74);
      ctx.quadraticCurveTo(cx + 9, cy - 78, cx + 17, cy - 74);
    }
    ctx.stroke();

    // Big Expressive Movie Eyes with Blinking & Gaze Tracking
    var isBlinking = (f % 72 === 0 || f % 72 === 1);
    if (isBlinking || activeEmo === 'tired') {
      ctx.strokeStyle = '#1c1917';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.arc(cx - 9, cy - 63, 5.8, 0.1, Math.PI - 0.1);
      ctx.arc(cx + 9, cy - 63, 5.8, 0.1, Math.PI - 0.1);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      var eyeH = (activeEmo === 'surprised' || activeEmo === 'scared') ? 9.5 : 7.8;
      ctx.ellipse(cx - 9, cy - 64, 7.2, eyeH, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 9, cy - 64, 7.2, eyeH, 0, 0, Math.PI * 2);
      ctx.fill();

      var lookX = lookTarget === 'down' ? 1.8 : (lookTarget === 'right' ? 2.8 : Math.sin(f * 0.08) * 1.8);
      var lookY = lookTarget === 'down' ? 2.8 : 0;
      ctx.fillStyle = '#3f2e21';
      ctx.beginPath();
      ctx.arc(cx - 9 + lookX, cy - 64 + lookY, 3.8, 0, Math.PI * 2);
      ctx.arc(cx + 9 + lookX, cy - 64 + lookY, 3.8, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(cx - 10.5 + lookX, cy - 66.5 + lookY, 1.7, 0, Math.PI * 2);
      ctx.arc(cx + 7.5 + lookX, cy - 66.5 + lookY, 1.7, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3D Sculpted Bulbous Pixar Nose with Specular Shine
    var noseGrad = ctx.createRadialGradient(cx - 3, cy - 57, 2, cx, cy - 54, 12);
    noseGrad.addColorStop(0, '#ffe4c8');
    noseGrad.addColorStop(0.65, '#e09668');
    noseGrad.addColorStop(1, '#9c5228');
    ctx.fillStyle = noseGrad;
    ctx.beginPath();
    ctx.ellipse(cx, cy - 54, variant === 'woman' ? 8 : 10.5, 7.8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Thick Handlebar Mustache for Tall Caveman
    if (variant === 'tall') {
      ctx.fillStyle = '#1c1917';
      ctx.beginPath();
      ctx.moveTo(cx, cy - 47);
      ctx.quadraticCurveTo(cx - 15, cy - 51, cx - 24, cy - 40);
      ctx.quadraticCurveTo(cx - 11, cy - 38, cx, cy - 44);
      ctx.quadraticCurveTo(cx + 11, cy - 38, cx + 24, cy - 40);
      ctx.quadraticCurveTo(cx + 15, cy - 51, cx, cy - 47);
      ctx.fill();
    }

    // Expressive Movie Mouth
    if (activeEmo === 'surprised' || activeEmo === 'scared') {
      ctx.fillStyle = '#7f1d1d';
      ctx.beginPath();
      ctx.ellipse(cx, cy - 37, 7, 8, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (activeEmo === 'happy' || variant === 'curly' || pose === 'dance') {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(cx, cy - 40, 12, 0, Math.PI);
      ctx.fill();
    } else if (pose === 'talk' || pose === 'draw' || pose === 'sit') {
      var talkH = 2.5 + Math.abs(Math.sin(f * 0.36 + (variant === 'woman' ? 1.2 : 0))) * 4.5;
      ctx.fillStyle = '#7f1d1d';
      ctx.beginPath();
      ctx.ellipse(cx, cy - 36, 7.5, talkH, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.strokeStyle = '#7f1d1d';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(cx, cy - 35, 6.5, Math.PI + 0.3, -0.3);
      ctx.stroke();
    }

    ctx.restore();
  }

  function renderClean3DScene(ctx, w, h, sc, p, f, shot) {
    ctx.save();
    var isCloseUp = (shot === 2 && (sc.emotion === 'surprised' || sc.emotion === 'scared' || sc.emotion === 'happy') && sc.sceneType !== 'wheeled_cart');
    var shakeX = (sc.sceneType === 'throw_attack' || sc.hasDino || sc.sceneType === 'roll_hill') ? Math.sin(f * 0.9) * 3 : 0;
    var zoom = isCloseUp ? (1.24 + p * 0.08) : (1.0 + (shot === 0 ? p * 0.08 : (1 - p) * 0.08));
    var panX = (isCloseUp ? w * 0.14 : (shot === 1 ? (p - 0.5) * 18 : 0)) + shakeX;
    var panY = isCloseUp ? h * 0.08 : 0;

    ctx.translate(w / 2 + panX, h / 2 + panY);
    ctx.scale(zoom, zoom);
    ctx.translate(-w / 2, -h / 2);

    var sky = ctx.createLinearGradient(0, 0, 0, h);
    if (sc.isRedMoon) {
      sky.addColorStop(0, '#090306');
      sky.addColorStop(0.55, '#450a0a');
      sky.addColorStop(1, '#1c1917');
    } else if (sc.isNight || sc.hasWinter) {
      sky.addColorStop(0, '#060913');
      sky.addColorStop(0.6, '#1e293b');
      sky.addColorStop(1, '#1c1917');
    } else if (sc.isSunset || sc.isSunrise) {
      sky.addColorStop(0, '#7c2d12');
      sky.addColorStop(0.45, '#ea580c');
      sky.addColorStop(0.75, '#facc15');
      sky.addColorStop(1, '#292524');
    } else if (sc.hasRain) {
      sky.addColorStop(0, '#1e293b');
      sky.addColorStop(0.55, '#475569');
      sky.addColorStop(1, '#334155');
    } else if (sc.sceneType === 'dry_valley' || sc.sceneType === 'carry_back') {
      sky.addColorStop(0, '#92400e');
      sky.addColorStop(0.55, '#d97706');
      sky.addColorStop(1, '#78350f');
    } else {
      sky.addColorStop(0, '#14532d');
      sky.addColorStop(0.55, '#3f6212');
      sky.addColorStop(1, '#292524');
    }
    ctx.fillStyle = sky;
    ctx.fillRect(-30, -30, w + 60, h + 60);

    if (sc.isStarry || sc.isNight) {
      for (var st = 0; st < 28; st++) {
        var stx = (st * 73) % w;
        var sty = (st * 41) % (h * 0.45);
        var alpha = 0.35 + Math.abs(Math.sin(f * 0.1 + st)) * 0.65;
        ctx.fillStyle = 'rgba(255, 255, 255, ' + alpha + ')';
        ctx.beginPath();
        ctx.arc(stx, sty, (st % 2) + 1.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (!sc.isNight && !sc.hasRain) {
      ctx.save();
      ctx.fillStyle = 'rgba(254, 240, 138, 0.08)';
      for (var grRay = 0; grRay < 4; grRay++) {
        ctx.beginPath();
        ctx.moveTo(w * 0.45, 0);
        ctx.lineTo(w * (0.1 + grRay * 0.25), h);
        ctx.lineTo(w * (0.22 + grRay * 0.25), h);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    if (sc.isNight || sc.isRedMoon) {
      ctx.fillStyle = sc.isRedMoon ? '#dc2626' : '#e2e8f0';
      ctx.beginPath();
      ctx.arc(w * 0.78, h * 0.16, 30, 0, Math.PI * 2);
      ctx.fill();
    } else if (sc.hasSun || sc.isSunrise || sc.isSunset || sc.sceneType === 'pit_ferment') {
      var sunY = (sc.isSunset || sc.isSunrise) ? h * 0.34 : h * 0.16;
      var sGlow = ctx.createRadialGradient(w * 0.5, sunY, 10, w * 0.5, sunY, 115);
      sGlow.addColorStop(0, 'rgba(254, 240, 138, 0.95)');
      sGlow.addColorStop(0.4, 'rgba(251, 146, 60, 0.45)');
      sGlow.addColorStop(1, 'rgba(251, 146, 60, 0)');
      ctx.fillStyle = sGlow;
      ctx.beginPath();
      ctx.arc(w * 0.5, sunY, 115, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = sc.isNight ? '#0f172a' : (sc.sceneType === 'dry_valley' ? '#78350f' : '#1e3a2f');
    ctx.beginPath();
    ctx.moveTo(-20, h * 0.60);
    ctx.lineTo(w * 0.18, h * 0.34);
    ctx.lineTo(w * 0.42, h * 0.46);
    ctx.lineTo(w * 0.68, h * 0.30);
    ctx.lineTo(w * 0.88, h * 0.44);
    ctx.lineTo(w + 20, h * 0.60);
    ctx.closePath();
    ctx.fill();

    if (sc.sceneType !== 'dry_valley' && sc.sceneType !== 'cave_winter_sit' && sc.sceneType !== 'roll_hill' && sc.sceneType !== 'hero_cliff') {
      [w * 0.10, w * 0.90].forEach(function(tx, idx) {
        ctx.fillStyle = '#3e2210';
        ctx.fillRect(tx - 12, h * 0.22, 24, h * 0.40);
        var cCol = idx === 0 ? '#15803d' : '#7c2d12';
        [[0, 0, 56], [-28, 16, 42], [28, 16, 42]].forEach(function(lf) {
          var g = ctx.createRadialGradient(tx + lf[0] - 8, h * 0.22 + lf[1] - 8, 6, tx + lf[0], h * 0.22 + lf[1], lf[2]);
          g.addColorStop(0, sc.isNight ? '#1e293b' : '#84cc16');
          g.addColorStop(1, sc.isNight ? '#0f172a' : cCol);
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(tx + lf[0], h * 0.22 + lf[1], lf[2], 0, Math.PI * 2);
          ctx.fill();
        });
      });
    }

    var gnd = ctx.createLinearGradient(0, h * 0.58, 0, h);
    if (sc.sceneType === 'dry_valley' || sc.sceneType === 'carry_back') {
      gnd.addColorStop(0, '#a16207');
      gnd.addColorStop(1, '#451a03');
    } else if (sc.hasWinter) {
      gnd.addColorStop(0, '#cbd5e1');
      gnd.addColorStop(1, '#475569');
    } else {
      gnd.addColorStop(0, sc.isNight ? '#1c251c' : '#4d5d3b');
      gnd.addColorStop(1, '#1c1917');
    }
    ctx.fillStyle = gnd;
    ctx.fillRect(-30, h * 0.58, w + 60, h * 0.45);

    if (sc.hasRiver) {
      var rGrad = ctx.createLinearGradient(0, h * 0.72, 0, h * 0.90);
      rGrad.addColorStop(0, '#0284c7');
      rGrad.addColorStop(1, '#1e3a8a');
      ctx.fillStyle = rGrad;
      ctx.beginPath();
      ctx.moveTo(-20, h * 0.76);
      ctx.quadraticCurveTo(w * 0.5, h * 0.70, w + 20, h * 0.78);
      ctx.lineTo(w + 20, h * 0.90);
      ctx.quadraticCurveTo(w * 0.5, h * 0.82, -20, h * 0.88);
      ctx.closePath();
      ctx.fill();
    }

    // ==========================================
    // ALL STORY SCENES (WOLF DOMESTICATION + WHEEL + FARMING + FIRE + DINOSAURS)
    // ==========================================
    if (sc.sceneType === 'stone_bike_race') {
      // Stone Age Wooden Bike / Cart Racing with Spinning Wheels & Speed Dust!
      var r1X = w * 0.25 + ((f * 7 + p * 180) % (w * 0.55));
      var r2X = w * 0.18 + ((f * 8.2 + p * 210) % (w * 0.62));

      // Speed Dust Clouds behind Racers
      ctx.fillStyle = 'rgba(214, 211, 209, 0.45)';
      ctx.beginPath();
      ctx.arc(r1X - 45, h * 0.72, 14 + Math.sin(f * 0.5) * 4, 0, Math.PI * 2);
      ctx.arc(r2X - 45, h * 0.76, 16 + Math.cos(f * 0.5) * 4, 0, Math.PI * 2);
      ctx.fill();

      // Racer 1 Wooden Stone-Bike + Caveman
      drawWoodenWheel(ctx, r1X - 24, h * 0.68, 18, f * 0.35);
      drawWoodenWheel(ctx, r1X + 24, h * 0.68, 18, f * 0.35);
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(r1X - 24, h * 0.68); ctx.lineTo(r1X, h * 0.56); ctx.lineTo(r1X + 24, h * 0.68); ctx.stroke();
      drawPixar3DCaveman(ctx, r1X, h * 0.44, 'tall', f, null, 'push', 'happy', 'right');

      // Racer 2 Wooden Stone-Bike + Caveman
      drawWoodenWheel(ctx, r2X - 24, h * 0.73, 18, f * 0.40);
      drawWoodenWheel(ctx, r2X + 24, h * 0.73, 18, f * 0.40);
      ctx.beginPath(); ctx.moveTo(r2X - 24, h * 0.73); ctx.lineTo(r2X, h * 0.61); ctx.lineTo(r2X + 24, h * 0.73); ctx.stroke();
      drawPixar3DCaveman(ctx, r2X, h * 0.49, 'curly', f, null, 'push', 'surprised', 'right');
    } else if (sc.sceneType === 'ocean_beach_view') {
      var oSea = ctx.createLinearGradient(0, h * 0.48, 0, h * 0.76);
      oSea.addColorStop(0, '#0369a1');
      oSea.addColorStop(1, '#0284c7');
      ctx.fillStyle = oSea;
      ctx.fillRect(-30, h * 0.48, w + 60, h * 0.30);

      ctx.fillStyle = '#15803d';
      ctx.beginPath();
      ctx.arc(w * 0.74, h * 0.50, 52, Math.PI, 0);
      ctx.fill();

      var sand = ctx.createLinearGradient(0, h * 0.72, 0, h);
      sand.addColorStop(0, '#fcd34d');
      sand.addColorStop(1, '#b45309');
      ctx.fillStyle = sand;
      ctx.fillRect(-30, h * 0.72, w + 60, h * 0.32);

      ctx.strokeStyle = 'rgba(255,255,255,0.65)';
      ctx.lineWidth = 3;
      for (var wv = 0; wv < 4; wv++) {
        var wy = h * (0.54 + wv * 0.05) + Math.sin(f * 0.15 + wv) * 3;
        ctx.beginPath();
        ctx.moveTo(0, wy);
        ctx.quadraticCurveTo(w * 0.5, wy - 6, w, wy);
        ctx.stroke();
      }

      drawPixar3DCaveman(ctx, w * 0.26, h * 0.55, 'tall', f, 'spear', 'stand', 'surprised', 'right');
      drawPixar3DCaveman(ctx, w * 0.48, h * 0.57, 'woman', f, null, 'signal', 'happy', 'right');
    } else if (sc.sceneType === 'raft_building') {
      var sandB = ctx.createLinearGradient(0, h * 0.62, 0, h);
      sandB.addColorStop(0, '#f59e0b');
      sandB.addColorStop(1, '#78350f');
      ctx.fillStyle = sandB;
      ctx.fillRect(-30, h * 0.62, w + 60, h * 0.42);

      ctx.fillStyle = '#78350f';
      ctx.fillRect(w * 0.32, h * 0.72, w * 0.38, 18);
      ctx.strokeStyle = '#65a30d';
      ctx.lineWidth = 4;
      [0.38, 0.50, 0.62].forEach(function(vx) {
        ctx.beginPath();
        ctx.moveTo(w * vx, h * 0.70);
        ctx.lineTo(w * vx, h * 0.80);
        ctx.stroke();
      });

      drawPixar3DCaveman(ctx, w * 0.28, h * 0.54, 'tall', f, 'axe', 'farm', 'happy', 'right');
      drawPixar3DCaveman(ctx, w * 0.72, h * 0.55, 'curly', f, null, 'draw', 'happy', 'down');
    } else if (sc.sceneType === 'island_landing') {
      var oSeaL = ctx.createLinearGradient(0, h * 0.48, 0, h * 0.70);
      oSeaL.addColorStop(0, '#0284c7');
      oSeaL.addColorStop(1, '#38bdf8');
      ctx.fillStyle = oSeaL;
      ctx.fillRect(-30, h * 0.48, w + 60, h * 0.24);

      var sandL = ctx.createLinearGradient(0, h * 0.66, 0, h);
      sandL.addColorStop(0, '#fde047');
      sandL.addColorStop(1, '#b45309');
      ctx.fillStyle = sandL;
      ctx.fillRect(-30, h * 0.66, w + 60, h * 0.38);

      ctx.fillStyle = '#78350f';
      ctx.beginPath();
      ctx.ellipse(w * 0.78, h * 0.68, 46, 14, -0.15, 0, Math.PI * 2);
      ctx.fill();

      drawPixar3DCaveman(ctx, w * 0.26, h * 0.54, 'tall', f, 'spear', 'dance', 'happy', 'right');
      drawPixar3DCaveman(ctx, w * 0.64, h * 0.55, 'woman', f, null, 'dance', 'happy', 'right');
    } else if (sc.sceneType === 'raft_crossing') {
      var rFull = ctx.createLinearGradient(0, h * 0.56, 0, h);
      rFull.addColorStop(0, '#0284c7');
      rFull.addColorStop(1, '#1e3a8a');
      ctx.fillStyle = rFull;
      ctx.fillRect(-30, h * 0.56, w + 60, h * 0.48);

      ctx.strokeStyle = 'rgba(255,255,255,0.35)';
      ctx.lineWidth = 2.5;
      for (var wlp = 0; wlp < 7; wlp++) {
        var wlx = ((wlp * 85 - f * 3 + w * 2) % w);
        ctx.beginPath();
        ctx.moveTo(wlx, h * 0.64 + (wlp % 3) * 32);
        ctx.lineTo(wlx + 36, h * 0.64 + (wlp % 3) * 32);
        ctx.stroke();
      }

      var raftX = w * 0.36 + p * 65;
      var raftBob = Math.sin(f * 0.22) * 4;
      ctx.fillStyle = '#78350f';
      ctx.fillRect(raftX - 65, h * 0.68 + raftBob, 130, 16);
      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = 2;
      ctx.strokeRect(raftX - 65, h * 0.68 + raftBob, 130, 16);

      drawPixar3DCaveman(ctx, raftX - 24, h * 0.52 + raftBob, 'tall', f, 'stick', 'farm', 'happy', 'right');
      drawPixar3DCaveman(ctx, raftX + 28, h * 0.54 + raftBob, 'woman', f, null, 'stand', 'surprised', 'right');
    } else if (sc.sceneType === 'pottery_craft') {
      drawPixar3DCaveman(ctx, w * 0.34, h * 0.54, 'woman', f, null, 'draw', 'happy', 'down');
      drawPixar3DCaveman(ctx, w * 0.72, h * 0.55, 'curly', f, null, 'sit', 'talk', 'down');

      [w * 0.50, w * 0.58].forEach(function(pxPot, idxPot) {
        ctx.fillStyle = '#b45309';
        ctx.beginPath();
        ctx.ellipse(pxPot, h * 0.72, 16 + idxPot * 4, 18 + idxPot * 3, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#451a03';
        ctx.beginPath();
        ctx.ellipse(pxPot, h * 0.72 - (16 + idxPot * 3), 10, 4, 0, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (sc.sceneType === 'herbal_healing') {
      drawPixar3DCaveman(ctx, w * 0.36, h * 0.56, 'tall', f, null, 'sit', 'tired', 'right');
      drawPixar3DCaveman(ctx, w * 0.62, h * 0.54, 'woman', f, 'fruit', 'feed_low', 'happy', 'down');

      ctx.fillStyle = '#22c55e';
      ctx.beginPath();
      ctx.ellipse(w * 0.48, h * 0.70, 14, 7, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(134, 239, 172, 0.65)';
      ctx.beginPath();
      ctx.arc(w * 0.46, h * 0.62 - (f % 25), 3.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (sc.sceneType === 'storm_shelter') {
      ctx.fillStyle = '#292524';
      ctx.beginPath();
      ctx.arc(w * 0.50, h * 0.64, w * 0.46, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#1c1917';
      ctx.beginPath();
      ctx.arc(w * 0.50, h * 0.64, w * 0.37, Math.PI, 0);
      ctx.fill();

      drawPixar3DCaveman(ctx, w * 0.28, h * 0.54, 'tall', f, null, 'sit', 'talk', 'right');
      drawPixar3DCaveman(ctx, w * 0.52, h * 0.56, 'curly', f, null, 'sit', 'happy', 'down');
      drawPixar3DCaveman(ctx, w * 0.74, h * 0.55, 'woman', f, null, 'sit', 'talk', 'right');

      var sfx = w * 0.50, sfy = h * 0.74;
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.moveTo(sfx - 22, sfy);
      ctx.quadraticCurveTo(sfx, sfy - 52 - Math.sin(f * 0.4) * 10, sfx + 22, sfy);
      ctx.fill();
    } else if (sc.sceneType === 'cave_art') {
      ctx.fillStyle = '#44403c';
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(w * 0.34, h * 0.24, w * 0.56, h * 0.46, 28) : ctx.fillRect(w * 0.34, h * 0.24, w * 0.56, h * 0.46);
      ctx.fill();
      ctx.strokeStyle = '#78716c';
      ctx.lineWidth = 4;
      ctx.stroke();

      ctx.strokeStyle = '#f59e0b';
      ctx.fillStyle = '#ea580c';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.ellipse(w * 0.62, h * 0.42, 34, 20, -0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(w * 0.50, h * 0.54); ctx.lineTo(w * 0.50, h * 0.64);
      ctx.moveTo(w * 0.72, h * 0.54); ctx.lineTo(w * 0.72, h * 0.64);
      ctx.moveTo(w * 0.42, h * 0.38); ctx.quadraticCurveTo(w * 0.36, h * 0.48, w * 0.40, h * 0.56);
      ctx.stroke();

      [0, 1, 2].forEach(function(hp) {
        ctx.fillStyle = 'rgba(251, 191, 36, 0.85)';
        ctx.beginPath();
        ctx.arc(w * (0.48 + hp * 0.12), h * 0.31, 6, 0, Math.PI * 2);
        ctx.fill();
      });

      drawPixar3DCaveman(ctx, w * 0.28, h * 0.54, 'tall', f, 'stick', 'draw', 'happy', 'right');
      drawPixar3DCaveman(ctx, w * 0.82, h * 0.55, 'woman', f, 'torch', 'stand', 'surprised', 'down');
    } else if (sc.sceneType === 'wolf_pack_watch') {
      // Pack of Wild Gray Wolves Watching Tribe from Dark Misty Forest!
      drawPixar3DCaveman(ctx, w * 0.24, h * 0.54, 'tall', f, 'spear', 'stand', 'scared', 'right');
      drawPixar3DCaveman(ctx, w * 0.42, h * 0.56, 'woman', f, null, 'stand', 'scared', 'right');

      drawGrayWolf(ctx, w * 0.72, h * 0.60, f, 0.95, false, false, false);
      drawGrayWolf(ctx, w * 0.84, h * 0.66, f, 1.05, false, false, false);
    } else if (sc.sceneType === 'fire_roasted_meat') {
      // Brave Hunter Sitting by Campfire Eating Roasted Meat!
      drawPixar3DCaveman(ctx, w * 0.34, h * 0.54, 'tall', f, 'meat', 'sit', 'happy', 'down');
      drawPixar3DCaveman(ctx, w * 0.72, h * 0.56, 'curly', f, 'meat', 'sit', 'happy', 'down');
    } else if (sc.sceneType === 'wolf_pup_limp') {
      // Wounded Hungry Wolf Pup Limping Out of Dark Bushes Toward Warm Fire!
      drawPixar3DCaveman(ctx, w * 0.28, h * 0.54, 'tall', f, null, 'stand', 'surprised', 'right');
      drawGrayWolf(ctx, w * 0.76 - p * 55, h * 0.66, f, 1.0, true, true, false);
    } else if (sc.sceneType === 'wolf_feed') {
      // Hunter Kneeling & Feeding Roasted Meat to Loyal Friendly Wolf Pup!
      drawPixar3DCaveman(ctx, w * 0.36, h * 0.54, 'tall', f, 'meat', 'feed_low', 'happy', 'right');
      drawGrayWolf(ctx, w * 0.64, h * 0.66, f, 1.05, true, false, true);
    } else if (sc.sceneType === 'carry_back') {
      drawPixar3DCaveman(ctx, w * 0.26 + p * 45, h * 0.55, 'tall', f, null, 'carry_heavy', 'tired', 'right');
      drawPixar3DCaveman(ctx, w * 0.54 + p * 45, h * 0.56, 'bun', f, null, 'carry_heavy', 'tired', 'right');
    } else if (sc.sceneType === 'roll_hill') {
      ctx.fillStyle = '#365314';
      ctx.beginPath();
      ctx.moveTo(-20, h * 0.25);
      ctx.lineTo(w * 0.78, h * 0.76);
      ctx.lineTo(-20, h * 0.76);
      ctx.closePath();
      ctx.fill();

      var rollProg = (p * 1.4) % 1.0;
      var bx = w * 0.12 + rollProg * (w * 0.62);
      var by = h * 0.34 + rollProg * (h * 0.38);
      drawWoodenWheel(ctx, bx, by, 26, f * 0.28);

      drawPixar3DCaveman(ctx, w * 0.80, h * 0.55, 'tall', f, null, 'stand', 'surprised', 'down');
    } else if (sc.sceneType === 'draw_circles') {
      drawPixar3DCaveman(ctx, w * 0.34, h * 0.54, 'tall', f, 'stick', 'draw', 'surprised', 'down');

      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(w * 0.56, h * 0.74, 34, 14, 0, 0, Math.PI * 2);
      ctx.ellipse(w * 0.56, h * 0.74, 18, 7, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (sc.sceneType === 'chop_tree') {
      ctx.fillStyle = '#451a03';
      ctx.fillRect(w * 0.26, h * 0.64, w * 0.48, 28);
      drawWoodenWheel(ctx, w * 0.74, h * 0.68, 20, 0.2);

      drawPixar3DCaveman(ctx, w * 0.34, h * 0.53, 'tall', f, 'axe', 'chop', 'happy', 'down');
      drawPixar3DCaveman(ctx, w * 0.62, h * 0.54, 'bun', f, 'axe', 'chop', 'happy', 'down');
    } else if (sc.sceneType === 'rolling_logs') {
      var pushX = p * 55;
      for (var lgI = 0; lgI < 4; lgI++) {
        drawWoodenWheel(ctx, w * 0.42 + lgI * 28 + (pushX % 28), h * 0.72, 11, f * 0.25);
      }
      ctx.fillStyle = '#78716c';
      ctx.beginPath();
      ctx.ellipse(w * 0.54 + pushX, h * 0.58, 46, 26, 0, 0, Math.PI * 2);
      ctx.fill();

      drawPixar3DCaveman(ctx, w * 0.32 + pushX, h * 0.54, 'tall', f, null, 'push', 'happy', 'right');
    } else if (sc.sceneType === 'wheel_craft') {
      drawWoodenWheel(ctx, w * 0.44, h * 0.64, 28, f * 0.08);
      drawWoodenWheel(ctx, w * 0.66, h * 0.64, 28, f * 0.08);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(w * 0.44, h * 0.61, w * 0.22, 7);

      drawPixar3DCaveman(ctx, w * 0.26, h * 0.54, 'tall', f, 'axe', 'sharpen', 'happy', 'right');
      drawPixar3DCaveman(ctx, w * 0.80, h * 0.55, 'curly', f, null, 'stand', 'surprised', 'down');
    } else if (sc.sceneType === 'wheeled_cart') {
      var cartX = w * 0.42 + p * 65;
      drawPixar3DCaveman(ctx, cartX - 75, h * 0.54, 'tall', f, null, 'pull_cart', 'happy', 'right');
      drawWoodenCart(ctx, cartX + 20, h * 0.62, f, true);
    } else if (sc.sceneType === 'ancient_town') {
      [w * 0.22, w * 0.76].forEach(function(hxPos) {
        ctx.fillStyle = '#92400e';
        ctx.fillRect(hxPos - 42, h * 0.42, 84, 48);
        ctx.fillStyle = '#b45309';
        ctx.beginPath();
        ctx.moveTo(hxPos - 50, h * 0.42);
        ctx.lineTo(hxPos, h * 0.28);
        ctx.lineTo(hxPos + 50, h * 0.42);
        ctx.closePath();
        ctx.fill();
      });
      drawWoodenCart(ctx, w * 0.48 + p * 35, h * 0.64, f, true);
      drawPixar3DCaveman(ctx, w * 0.28, h * 0.55, 'woman', f, 'fruit', 'walk', 'happy', 'right');
      drawPixar3DCaveman(ctx, w * 0.74, h * 0.55, 'curly', f, null, 'dance', 'happy', 'right');
    } else if (sc.sceneType === 'hero_cliff') {
      ctx.fillStyle = '#44403c';
      ctx.beginPath();
      ctx.moveTo(-20, h * 0.52);
      ctx.lineTo(w * 0.52, h * 0.52);
      ctx.lineTo(w * 0.68, h);
      ctx.lineTo(-20, h);
      ctx.closePath();
      ctx.fill();

      drawPixar3DCaveman(ctx, w * 0.36, h * 0.42, 'tall', f, 'spear', 'hero', 'happy', 'right');
    } else if (sc.sceneType === 'wildfire_escape') {
      for (var wf = 0; wf < 5; wf++) {
        var wfx = w * (0.14 + wf * 0.18), wfy = h * 0.60;
        ctx.fillStyle = '#f97316';
        ctx.beginPath();
        ctx.moveTo(wfx - 28, wfy);
        ctx.quadraticCurveTo(wfx, wfy - 95 - Math.sin(f * 0.45 + wf) * 18, wfx + 28, wfy);
        ctx.fill();
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.moveTo(wfx - 14, wfy);
        ctx.quadraticCurveTo(wfx, wfy - 55 - Math.cos(f * 0.45 + wf) * 12, wfx + 14, wfy);
        ctx.fill();
      }
      drawDetailedAnimal(ctx, 'tiger', w * 0.30 + p * 60, h * 0.64, f, 0.95);
      drawDetailedAnimal(ctx, 'mammoth', w * 0.68 + p * 50, h * 0.62, f, 0.95);
    } else if (sc.sceneType === 'branch_torch_walk') {
      drawPixar3DCaveman(ctx, w * 0.35 + p * 40, h * 0.55, 'tall', f, 'torch', 'walk', 'surprised', 'right');
    } else if (sc.sceneType === 'cave_winter_sit') {
      ctx.fillStyle = '#292524';
      ctx.beginPath();
      ctx.arc(w * 0.50, h * 0.64, w * 0.46, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#090d16';
      ctx.beginPath();
      ctx.arc(w * 0.50, h * 0.64, w * 0.36, Math.PI, 0);
      ctx.fill();

      drawPixar3DCaveman(ctx, w * 0.30, h * 0.54, 'tall', f, null, 'shiver', 'scared', 'down');
      drawPixar3DCaveman(ctx, w * 0.50, h * 0.56, 'curly', f, null, 'shiver', 'scared', 'down');
      drawPixar3DCaveman(ctx, w * 0.70, h * 0.55, 'woman', f, null, 'shiver', 'scared', 'down');
    } else if (sc.sceneType === 'sharpen_spear') {
      drawPixar3DCaveman(ctx, w * 0.34, h * 0.54, 'tall', f, 'spear', 'sharpen', 'happy', 'down');
      drawPixar3DCaveman(ctx, w * 0.72, h * 0.56, 'curly', f, null, 'sit', 'surprised', 'down');
    } else if (sc.sceneType === 'stealth_hide') {
      drawPixar3DCaveman(ctx, w * 0.30, h * 0.56, 'tall', f, 'spear', 'crouch', 'angry', 'right');
      drawPixar3DCaveman(ctx, w * 0.58, h * 0.57, 'bun', f, 'spear', 'signal', 'surprised', 'right');

      ctx.fillStyle = '#57534e';
      ctx.beginPath();
      ctx.arc(w * 0.30, h * 0.74, 46, Math.PI, 0);
      ctx.arc(w * 0.58, h * 0.74, 42, Math.PI, 0);
      ctx.fill();
    } else if (sc.sceneType === 'throw_attack') {
      drawPixar3DCaveman(ctx, w * 0.24 + p * 25, h * 0.55, 'tall', f, 'spear', 'throw', 'angry', 'right');
      drawPixar3DCaveman(ctx, w * 0.44 + p * 25, h * 0.57, 'bun', f, 'spear', 'throw', 'angry', 'right');

      var spFlyX = w * 0.52 + ((f * 14) % (w * 0.45));
      var spFlyY = h * 0.44 - Math.sin(((f * 14) % 200) / 200 * Math.PI) * 28;
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(spFlyX - 35, spFlyY);
      ctx.lineTo(spFlyX + 35, spFlyY - 4);
      ctx.stroke();
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.moveTo(spFlyX + 35, spFlyY - 9);
      ctx.lineTo(spFlyX + 52, spFlyY - 4);
      ctx.lineTo(spFlyX + 35, spFlyY + 2);
      ctx.fill();

      drawDetailedAnimal(ctx, sc.hasDino ? 'dino' : 'mammoth', w * 0.80, h * 0.62, f, 1.15);
    } else if (sc.sceneType === 'carry_food') {
      drawPixar3DCaveman(ctx, w * 0.24 + p * 35, h * 0.54, 'tall', f, 'meat', 'walk', 'happy', 'right');
      drawPixar3DCaveman(ctx, w * 0.48 + p * 35, h * 0.56, 'woman', f, 'fruit', 'walk', 'happy', 'right');
      drawPixar3DCaveman(ctx, w * 0.70 + p * 35, h * 0.55, 'curly', f, 'wheat', 'walk', 'happy', 'right');
    } else if (sc.sceneType === 'fire_sparks') {
      drawPixar3DCaveman(ctx, w * 0.42, h * 0.54, 'tall', f, 'flint', 'kneel', sc.emotion, 'down');
      drawPixar3DCaveman(ctx, w * 0.70, h * 0.55, 'curly', f, null, 'stand', 'surprised', 'down');
      ctx.fillStyle = '#78350f';
      ctx.fillRect(w * 0.34, h * 0.74, 58, 10);
    } else if (sc.sceneType === 'river_fishing') {
      drawPixar3DCaveman(ctx, w * 0.32, h * 0.54, 'tall', f, 'spear', 'farm', 'happy', 'down');
      drawPixar3DCaveman(ctx, w * 0.68, h * 0.56, 'bun', f, 'spear', 'stand', 'surprised', 'down');
      var fxFish = w * 0.50, fyFish = h * 0.78 - Math.abs(Math.sin(f * 0.18)) * 34;
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.ellipse(fxFish, fyFish, 14, 7, -0.3, 0, Math.PI * 2);
      ctx.fill();
    } else if (sc.sceneType === 'hut_building') {
      ctx.fillStyle = '#92400e';
      ctx.beginPath();
      ctx.moveTo(w * 0.58, h * 0.64);
      ctx.lineTo(w * 0.74, h * 0.38);
      ctx.lineTo(w * 0.90, h * 0.64);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#1c1917';
      ctx.beginPath();
      ctx.arc(w * 0.74, h * 0.64, 22, Math.PI, 0);
      ctx.fill();

      drawPixar3DCaveman(ctx, w * 0.28, h * 0.54, 'tall', f, 'axe', 'farm', 'happy', 'right');
      drawPixar3DCaveman(ctx, w * 0.48, h * 0.56, 'woman', f, 'stick', 'stand', 'happy', 'right');
    } else if (sc.sceneType === 'dry_valley') {
      drawPixar3DCaveman(ctx, w * 0.34, h * 0.55, 'tall', f, 'spear', 'tired', 'tired', 'down');
      drawPixar3DCaveman(ctx, w * 0.64, h * 0.57, 'bun', f, 'spear', 'tired', 'tired', 'down');
    } else if (sc.sceneType === 'river_berries') {
      drawPixar3DCaveman(ctx, w * 0.42, h * 0.54, 'woman', f, 'fruit', 'sit', 'happy', 'down');
      ctx.fillStyle = '#15803d';
      ctx.beginPath();
      ctx.arc(w * 0.24, h * 0.64, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      for (var sd = 0; sd < 8; sd++) {
        ctx.beginPath();
        ctx.ellipse(w * 0.54 + sd * 14, h * 0.68 + (sd % 2) * 8, 4.5, 2.5, 0.3, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (sc.sceneType === 'rain_storm') {
      drawPixar3DCaveman(ctx, w * 0.34, h * 0.55, 'tall', f, 'spear', 'stand', 'scared', 'right');
      drawPixar3DCaveman(ctx, w * 0.64, h * 0.56, 'woman', f, null, 'stand', 'scared', 'right');
    } else if (sc.sceneType === 'wheat_sprout') {
      drawPixar3DCaveman(ctx, w * 0.28, h * 0.54, 'tall', f, null, 'stand', 'surprised', 'down');
      drawPixar3DCaveman(ctx, w * 0.72, h * 0.55, 'woman', f, null, 'stand', 'surprised', 'down');
      var growH = 28 + p * 45;
      for (var wh = 0; wh < 7; wh++) {
        var wx = w * 0.42 + wh * 18, wy = h * 0.70;
        ctx.strokeStyle = '#65a30d';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(wx, wy);
        ctx.quadraticCurveTo(wx + Math.sin(f * 0.1 + wh) * 5, wy - growH * 0.5, wx, wy - growH);
        ctx.stroke();
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.ellipse(wx, wy - growH - 6, 4.5, 11, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (sc.sceneType === 'farming_plant') {
      drawPixar3DCaveman(ctx, w * 0.26, h * 0.54, 'tall', f, 'stick', 'farm', 'happy', 'down');
      drawPixar3DCaveman(ctx, w * 0.52, h * 0.56, 'woman', f, 'stick', 'farm', 'happy', 'down');
      drawPixar3DCaveman(ctx, w * 0.78, h * 0.55, 'curly', f, 'stick', 'farm', 'happy', 'down');
    } else if (sc.sceneType === 'golden_harvest') {
      for (var gf = 0; gf < 16; gf++) {
        var gx = w * 0.12 + gf * 28, gy = h * 0.70;
        ctx.strokeStyle = '#eab308';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(gx, gy);
        ctx.lineTo(gx + Math.sin(f * 0.1 + gf) * 4, gy - 55);
        ctx.stroke();
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.ellipse(gx, gy - 60, 5, 13, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      drawPixar3DCaveman(ctx, w * 0.30, h * 0.54, 'tall', f, 'wheat', 'dance', 'happy', 'right');
      drawPixar3DCaveman(ctx, w * 0.68, h * 0.55, 'woman', f, 'wheat', 'dance', 'happy', 'right');
    } else if (sc.sceneType === 'pit_ferment') {
      drawPixar3DCaveman(ctx, w * 0.24, h * 0.54, 'tall', f, null, 'stand', sc.emotion, 'down');
      drawPixar3DCaveman(ctx, w * 0.78, h * 0.56, 'curly', f, null, 'stand', 'happy', 'down');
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
    } else if (sc.sceneType === 'feast_drink') {
      var poseMode = sc.isDizzy ? 'dizzy' : 'dance';
      drawPixar3DCaveman(ctx, w * 0.22, h * 0.54, 'tall', f, 'bowl', poseMode, 'happy', 'right');
      drawPixar3DCaveman(ctx, w * 0.48, h * 0.57, 'curly', f, 'bowl', poseMode, 'happy', 'right');
      if (sc.hasCartInScene) {
        drawWoodenCart(ctx, w * 0.76, h * 0.64, 0, true);
      } else {
        drawPixar3DCaveman(ctx, w * 0.78, h * 0.55, 'woman', f, 'bowl', poseMode, 'happy', 'right');
      }
    } else if (sc.sceneType === 'hunting' || sc.sceneType === 'dino_battle' || sc.sceneType === 'mammoth_hunt') {
      var walkMove = sc.isRunning ? 'run' : (sc.isWalking ? 'walk' : 'stand');
      var xShift = sc.isWalking ? p * 35 : 0;
      drawPixar3DCaveman(ctx, w * 0.24 + xShift, h * 0.55, 'tall', f, 'spear', walkMove, sc.emotion, 'right');
      drawPixar3DCaveman(ctx, w * 0.44 + xShift, h * 0.57, 'bun', f, 'spear', walkMove, sc.emotion, 'right');
      if (sc.hasDino) drawDetailedAnimal(ctx, 'dino', w * 0.78 - p * 35, h * 0.62, f, 1.15);
      else if (sc.hasMammoth) drawDetailedAnimal(ctx, 'mammoth', w * 0.78 - p * 25, h * 0.62, f, 1.15);
      else if (sc.hasTiger) drawDetailedAnimal(ctx, 'tiger', w * 0.78 - p * 30, h * 0.64, f, 1.15);
    } else if (sc.sceneType === 'night_mystery') {
      drawPixar3DCaveman(ctx, w * 0.30, h * 0.55, 'tall', f, 'torch', 'stand', sc.emotion, 'right');
    } else {
      ctx.fillStyle = '#44403c';
      ctx.beginPath();
      ctx.arc(w * 0.82, h * 0.60, 82, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#0c0a09';
      ctx.beginPath();
      ctx.arc(w * 0.82, h * 0.60, 45, Math.PI, 0);
      ctx.fill();

      drawPixar3DCaveman(ctx, w * 0.23, h * 0.54, 'tall', f, null, 'stand', sc.emotion, 'down');
      drawPixar3DCaveman(ctx, w * 0.52, h * 0.57, 'curly', f, null, 'stand', 'happy', 'down');
      drawPixar3DCaveman(ctx, w * 0.80, h * 0.55, 'woman', f, null, 'stand', 'happy', 'down');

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
    }

    if (sc.hasFire && sc.sceneType !== 'fire_sparks') {
      var cfx = w * 0.52, cfy = h * 0.74;
      ctx.fillStyle = '#78350f';
      ctx.fillRect(cfx - 32, cfy, 64, 10);
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.moveTo(cfx - 24, cfy);
      ctx.quadraticCurveTo(cfx, cfy - 58 - Math.sin(f * 0.4) * 12, cfx + 24, cfy);
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.moveTo(cfx - 12, cfy);
      ctx.quadraticCurveTo(cfx, cfy - 34 - Math.cos(f * 0.4) * 8, cfx + 12, cfy);
      ctx.fill();
    }

    if (sc.hasWinter) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      for (var sn = 0; sn < 32; sn++) {
        var snx = (sn * 47 + Math.sin(f * 0.05 + sn) * 20) % w;
        var sny = (sn * 53 + f * 3.5) % h;
        ctx.beginPath();
        ctx.arc(snx, sny, (sn % 2) + 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (!sc.isNight && !sc.hasRain && !sc.hasWinter) {
      ctx.strokeStyle = '#1c1917';
      ctx.lineWidth = 2.5;
      for (var bd = 0; bd < 3; bd++) {
        var bx = ((w * 0.2 + bd * 140 + f * (1.8 + bd * 0.4)) % (w + 80)) - 40;
        var by = h * 0.14 + bd * 26 + Math.sin(f * 0.15 + bd) * 6;
        var flap = Math.sin(f * 0.35 + bd) * 8;
        ctx.beginPath();
        ctx.moveTo(bx - 14, by - flap);
        ctx.quadraticCurveTo(bx - 5, by - 5, bx, by);
        ctx.quadraticCurveTo(bx + 5, by - 5, bx + 14, by - flap);
        ctx.stroke();
      }
    }

    if (sc.sceneType !== 'dry_valley' && !sc.hasWinter && sc.sceneType !== 'hero_cliff') {
      ctx.strokeStyle = sc.isNight ? '#052e16' : '#365314';
      ctx.lineWidth = 3;
      for (var gr = 0; gr < w; gr += 26) {
        var sway = Math.sin(f * 0.1 + gr * 0.05) * 6;
        ctx.beginPath();
        ctx.moveTo(gr, h + 10);
        ctx.quadraticCurveTo(gr + sway, h - 18, gr + sway * 1.5, h - 32 - (gr % 14));
        ctx.stroke();
      }
    }

    if (sc.hasRain) {
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.72)';
      ctx.lineWidth = 2.5;
      for (var rn = 0; rn < 28; rn++) {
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
        (function(idx, itemObj) {
          var d = document.createElement('div');
          d.className = 'scene-item';

          var titleSpan = document.createElement('div');
          function refreshLabel() {
            var inf = analyzeEnglishStoneAgeLine(itemObj.text);
            titleSpan.innerText = '🎬 Scene ' + (idx + 1) + ' (' + secPerScene + 's) [' + inf.sceneType.toUpperCase() + ']: ' + itemObj.text;
          }
          refreshLabel();

          var btnRow = document.createElement('div');
          btnRow.style.cssText = 'display:flex; gap:8px; margin-top:6px;';

          var prevB = document.createElement('button');
          prevB.type = 'button';
          prevB.innerText = '▶️ Preview Scene';
          prevB.style.cssText = 'flex:1; padding:6px; border:none; border-radius:6px; background:#d97706; color:#fff; font-size:11px; font-weight:bold;';
          prevB.onclick = async function() {
            if (!document.getElementById('genBtn').disabled) {
              var inf = analyzeEnglishStoneAgeLine(itemObj.text);
              setStatus('▶️ Previewing Scene ' + (idx + 1) + ' [' + inf.sceneType.toUpperCase() + ']...');
              for (var pf = 0; pf < 48; pf++) {
                renderClean3DScene(outCtx, outCanvas.width, outCanvas.height, inf, pf / 48, pf, itemObj.shot);
                await new Promise(function(r) { setTimeout(r, 35); });
              }
              setStatus('✅ Scene ' + (idx + 1) + ' Preview Done!');
            }
          };

          var editB = document.createElement('button');
          editB.type = 'button';
          editB.innerText = '✏️ Edit Line';
          editB.style.cssText = 'flex:1; padding:6px; border:none; border-radius:6px; background:#44403c; color:#fff; font-size:11px; font-weight:bold;';
          editB.onclick = function() {
            var updated = window.prompt('Edit Scene ' + (idx + 1) + ' English Prompt:', itemObj.text);
            if (updated && updated.trim()) {
              itemObj.text = updated.trim();
              refreshLabel();
              prevB.click();
            }
          };

          btnRow.appendChild(prevB);
          btnRow.appendChild(editB);
          d.appendChild(titleSpan);
          d.appendChild(btnRow);
          scenesBox.appendChild(d);
        })(k, timeline[k]);
      }

      var chunks = [];
      var recMime = '';
      try {
        var vStream = outCanvas.captureStream(24);
        var mimes = ['video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp8', 'video/webm'];
        for (var m = 0; m < mimes.length; m++) {
          if (window.MediaRecorder && MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(mimes[m])) {
            recMime = mimes[m];
            break;
          }
        }
        recorder = recMime ? new MediaRecorder(vStream, { mimeType: recMime, videoBitsPerSecond: 1600000 }) : new MediaRecorder(vStream);
        recorder.ondataavailable = function(e) { if (e.data && e.data.size > 0) chunks.push(e.data); };
        recorder.onstop = function() {
          if (!cancelRender && chunks.length > 0) {
            var outType = recMime.indexOf('mp4') !== -1 ? 'video/mp4' : 'video/webm';
            finalBlob = new Blob(chunks, { type: outType });
            setStatus('✅ Clean ' + totalSeconds + 's Video Ready (' + (finalBlob.size / (1024 * 1024)).toFixed(1) + ' MB)! Tap Save below.');
          }
        };
        recorder.start(250);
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
    var ext = (finalBlob.type && finalBlob.type.indexOf('mp4') !== -1) ? 'mp4' : 'webm';
    setStatus('⏳ Saving ' + ext.toUpperCase() + ' (' + (finalBlob.size / (1024 * 1024)).toFixed(1) + ' MB) to Phone...');
    var reader = new FileReader();
    reader.onloadend = function() {
      try {
        var b64 = reader.result.split(',')[1];
        if (window.ReactNativeWebView) {
          window.ReactNativeWebView.postMessage(JSON.stringify({
            type: 'SAVE_VIDEO',
            ext: ext,
            base64: b64
          }));
          setStatus('✅ Choose folder or Share to Gallery / CapCut!');
        }
      } catch (err) {
        setStatus('❌ Save error: ' + err.message);
      }
    };
    reader.readAsDataURL(finalBlob);
  }

  // Load saved API key if present
  try {
    var savedK = localStorage.getItem('yash_gemini_key');
    if (savedK) document.getElementById('apiKeyInput').value = savedK;
  } catch (e) {}

  function buildOfflineTopicScript(topic) {
    var raw = (topic || "Stone Age Adventure").trim();
    var tp = raw.toLowerCase();
    var lines = [];

    if (/(bike|racing|race|motorcycle|cycle|car|speed|गाडी|रेस|बाईक)/.test(tp)) {
      lines = [
        "Ancient Stone Age inventors carving round wooden wheels and wooden frames outside a rocky cave at sunrise.",
        "Two muscular Stone Age racers building fast wooden stone-bikes with strong wooden axles in the valley.",
        "Excited prehistoric tribe gathering along the dusty valley track cheering for the big wooden bike race.",
        "Two brave cavemen riding fast wooden stone-bikes racing side by side kicking up clouds of dust.",
        "Steep rocky mountain hill as the wooden bike racers speed down fast over rough stones.",
        "Heavy rain storm pouring down as the determined Stone Age racers keep riding across the muddy river.",
        "A close neck-and-neck sprint toward the village campfire at golden sunset as the crowd cheers.",
        "Happy Stone Age racing champion celebrating and dancing around the campfire under a starry night sky."
      ];
    } else if (/(horror|ghost|bhoot|scary|haunted|mystery|spirit|भूत|रहस्य|भीती)/.test(tp)) {
      lines = [
        "Dark midnight forest under a glowing red blood moon as cold mist covers the ancient Stone Age valley.",
        "Scared Stone Age tribe sitting inside a dark rocky cave shivering near a dying campfire.",
        "A brave muscular hunter holding a burning wooden torch walking cautiously into the dark misty woods.",
        "Mysterious glowing red eyes and dark shadows watching from behind ancient trees at night.",
        "A pack of wild gray wolves howling under the blood moon near the foggy mountain cliff.",
        "Ancient Stone Age artist discovering strange glowing handprints painted inside a hidden dark cave.",
        "The brave hunter lighting a huge bright campfire that chases the dark shadows away into the night.",
        "Golden sunrise breaking over the peaceful valley as the relieved tribe celebrates together."
      ];
    } else if (/(king|war|battle|fight|sword|army|raja|युद्ध|लढाई|राजा)/.test(tp)) {
      lines = [
        "Early morning golden sunrise as a heroic muscular Stone Age leader stands proudly on a high mountain cliff.",
        "Brave warriors sharpening sharp flint stone spears and wooden axes around a blazing campfire.",
        "Prehistoric scouts hiding behind giant rocks signaling silently in the dense misty forest.",
        "Two rival Stone Age tribes charging forward together in an intense battle across the rocky valley.",
        "Brave hunters throwing stone spears and defending their village huts with fierce courage.",
        "Prehistoric women applying green medicinal herbs to heal wounded warriors near the river.",
        "Peaceful sunset gathering as the victorious leader raises his spear high above the valley.",
        "Grand tribal feast with roasted meat and dancing around the campfire under a starry night sky."
      ];
    } else if (/(cricket|football|ball|game|play|sport|match|खेळ|मॅच)/.test(tp)) {
      lines = [
        "Sunny morning in the green Stone Age valley as young cavemen shape a round ball from tree vines and leather.",
        "Muscular Stone Age players carving flat wooden bats outside their cave at golden sunrise.",
        "Excited prehistoric tribe gathering on the grassy meadow to watch the first Stone Age ball game.",
        "A brave caveman running fast and swinging a heavy wooden bat to hit the flying ball high.",
        "Happy Stone Age players chasing the rolling ball across the field and cheering loudly.",
        "A sudden rain shower cooling down the players as they laugh and splash near the blue river.",
        "Prehistoric women bringing sweet wild fruits and clay bowls of refreshing berry juice at sunset.",
        "Happy Stone Age champions dancing and celebrating together around the campfire at night."
      ];
    } else if (/(wolf|dog|landga|कुत्रा|लांडगा|मैत्री)/.test(tp)) {
      lines = [
        "Cold winter night in the ancient Stone Age valley with a glowing campfire outside a rocky cave.",
        "A pack of wild gray wolves watching the prehistoric tribe from the dark misty forest.",
        "A brave muscular Stone Age hunter sitting near the campfire eating roasted meat.",
        "A hungry wounded wolf pup limping slowly out of the dark bushes toward the warm fire.",
        "The kind hunter kneeling down and feeding roasted meat to the friendly wolf pup.",
        "Early morning golden sunrise in the forest as the loyal wolf walks beside the hunter.",
        "A fierce saber tiger attacking in the misty jungle as the brave wolf defends the hunter.",
        "Happy Stone Age tribe celebrating and dancing around the campfire under a starry night sky."
      ];
    } else if (/(ocean|sea|island|boat|raft|समुद्र|बेट|नाव|तराफा)/.test(tp)) {
      lines = [
        "Ancient Stone Age tribe standing on a sandy beach looking out at a vast blue ocean under a golden sky.",
        "Prehistoric builders tying multiple wooden logs together with strong vines to make a large ocean raft.",
        "Brave muscular Stone Age explorers paddling across the deep blue ocean waves.",
        "Sailing across the calm ocean waves under a bright starry night sky.",
        "A mysterious green tropical island appearing on the horizon at golden sunrise across the ocean.",
        "Happy Stone Age explorers landing their wooden boats on the new island beach and lighting a campfire.",
        "Prehistoric tribe gathering sweet tropical fruits and catching fish near the island river.",
        "Heroic prehistoric navigator standing proudly on a coastal cliff looking over the ocean at sunrise."
      ];
    } else if (/(wheel|cart|chak|चाक|गाडी)/.test(tp)) {
      lines = [
        "Ancient Stone Age village in a rocky valley where tired humans carry heavy stones and wood on their backs.",
        "A steep rocky mountain during a heavy rain storm as giant round boulders roll down fast.",
        "A surprised prehistoric man watching a heavy round log roll smoothly down a grassy hill.",
        "Stone Age thinker sitting near a glowing campfire drawing round circles in the dirt with a stick.",
        "Prehistoric men cutting a thick fallen tree trunk using sharp stone axes in the sunlit forest.",
        "Two Stone Age workers placing heavy rocks on top of round wooden logs and pushing them forward.",
        "A Stone Age craftsman carving a thick round wooden disc with a hole in the center using flint tools.",
        "A prehistoric wooden cart loaded with heavy stones and crops moving easily across the valley."
      ];
    } else if (/(farm|farming|crop|wheat|seed|harvest|agricult|शेती|पीक|धान्य)/.test(tp)) {
      lines = [
        "Ancient Stone Age tribe walking through a dry barren valley searching for wild food.",
        "A prehistoric woman sitting near a sparkling river eating sweet berries and dropping tiny seeds on wet soil.",
        "Dark rain clouds gathering over the green valley as heavy rain pours down on the muddy ground.",
        "Early morning golden sunlight shining on tiny green wheat sprouts growing out of the wet earth.",
        "Surprised Stone Age man and woman looking closely at the growing green plants with wonder.",
        "Three prehistoric farmers using wooden digging sticks to plant more seeds in the fertile field.",
        "Golden sunset over a lush field of tall ripe yellow wheat swaying gently in the warm breeze.",
        "Happy Stone Age tribe harvesting golden wheat crops and celebrating with a grand feast around the campfire."
      ];
    } else if (/(dino|trex|monster|डायनासोर|शिकार|hunt)/.test(tp)) {
      lines = [
        "Hungry Stone Age tribe sitting inside a dark cave during a cold winter night.",
        "A brave muscular Stone Age hunter sharpening a sharp flint stone spear near a glowing campfire.",
        "Early morning golden sunrise in the misty forest as hunters walk quietly with wooden spears.",
        "A giant terrifying dinosaur roaring loudly in the dense prehistoric jungle.",
        "The Stone Age hunters hiding behind rocks and signaling silently in the dense forest.",
        "Hunters running fast and throwing stone spears together in an intense action attack.",
        "Happy Stone Age tribe carrying food back to their village under the sunset sky.",
        "Prehistoric tribe celebrating and dancing around a bright campfire under the starry night sky."
      ];
    } else if (/(fire|aag|आग|अग्नी)/.test(tp)) {
      lines = [
        "Cold winter night in a dark rocky cave as the Stone Age tribe shivers around unlit wood.",
        "Heavy thunder storm outside while the scared tribe shelters inside the dark cave.",
        "A brave muscular Stone Age thinker rubbing two flint stones together creating bright glowing sparks.",
        "Dry leaves catching a warm golden flame as the first campfire lights up the dark cave.",
        "Prehistoric hunters cooking roasted meat and potatoes over the glowing campfire.",
        "A brave hunter holding a burning wooden torch walking through the dark misty forest at night.",
        "Ancient Stone Age artist painting colorful animals on the cave wall by warm torchlight.",
        "Happy tribe dancing and cheering around the blazing campfire under the starry night sky."
      ];
    } else {
      // Dynamic custom topic weaver so ANY brand-new topic generates a fresh unique sequence!
      var seedHash = raw.length * 7 + raw.charCodeAt(0);
      var pool = [
        "Golden sunrise over the ancient Stone Age valley as the tribe begins a new adventure about " + raw + ".",
        "A brave muscular Stone Age thinker drawing plans in the dirt with a stick near a glowing campfire.",
        "Prehistoric builders cutting fallen tree trunks with sharp stone axes and shaping wooden tools.",
        "Two Stone Age explorers crossing a wide flowing blue river on a wooden log raft.",
        "A sudden heavy rain storm with thunder as the tribe shelters inside a rocky cave painting on the wall.",
        "Brave hunters walking through the misty green jungle with flint spears watching a giant mammoth.",
        "Prehistoric women shaping clay pots and gathering sweet wild berries near the sparkling river.",
        "Happy Stone Age tribe celebrating their great achievement of " + raw + " around the campfire at sunset.",
        "Heroic prehistoric leader standing proudly on a mountain cliff looking over the golden valley at sunrise."
      ];
      for (var idxP = 0; idxP < 8; idxP++) {
        lines.push(pool[(idxP + seedHash) % pool.length]);
      }
    }
    return lines.join(String.fromCharCode(10));
  }

  window.yashAutoStory = async function() {
    try {
      var tEl = document.getElementById('topicInput');
      var topic = tEl ? tEl.value.trim() : '';
      if (!topic) {
        setStatus('⚠️ Type any topic first (e.g. Stone age hunting, Wolf, Ocean, Wheel)!');
        return;
      }
      var kEl = document.getElementById('apiKeyInput');
      var apiKey = kEl ? kEl.value.trim() : '';
      if (apiKey) {
        try { localStorage.setItem('yash_gemini_key', apiKey); } catch (e) {}
      }

      var btn = document.getElementById('autoStoryBtn');
      if (btn) btn.disabled = true;
      setStatus('🪄 Writing 8-Scene Script for "' + topic + '"...');

      var generatedScript = '';
      if (apiKey) {
        try {
          var promptText = 'Write an 8-sentence visual Stone Age animated story script in simple English about: "' + topic + '". Rules: Exactly 8 short descriptive sentences, each ending with a period, no numbering, no bullet points, no intro text.';
          var resp = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=' + encodeURIComponent(apiKey), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ contents: [{ parts: [{ text: promptText }] }] })
          });
          var json = await resp.json();
          if (json && json.candidates && json.candidates[0] && json.candidates[0].content && json.candidates[0].content.parts[0]) {
            generatedScript = json.candidates[0].content.parts[0].text.trim();
          }
        } catch (err) {}
      }

      if (!generatedScript) {
        generatedScript = buildOfflineTopicScript(topic);
      }

      var scriptBox = document.getElementById('storyInput') || document.getElementById('scriptInput') || document.querySelector('textarea');
      if (scriptBox) {
        scriptBox.value = generatedScript;
      }
      if (btn) btn.disabled = false;
      setStatus('✅ Script Written! Starting Video Render...');
      startStoneAgeVideo();
    } catch (e) {
      setStatus('❌ Error: ' + e.message);
      var btn2 = document.getElementById('autoStoryBtn');
      if (btn2) btn2.disabled = false;
    }
  };
  var autoWriteAndGenerate = window.yashAutoStory;
  document.getElementById('autoStoryBtn').addEventListener('click', autoWriteAndGenerate);
  document.getElementById('genBtn').addEventListener('click', startStoneAgeVideo);
  document.getElementById('stopBtn').addEventListener('click', stopStoneAgeVideo);
  document.getElementById('saveBtn').addEventListener('click', saveStoneAgeVideo);
  setStatus('✅ Pro 3D Cinema Engine Ready!');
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
        const ext = data.ext || 'mp4';
        const mime = ext === 'mp4' ? 'video/mp4' : 'video/webm';
        const fileName = 'YASH_3D_StoneAge_' + Date.now() + '.' + ext;
        const fileUri = FileSystem.cacheDirectory + fileName;

        await FileSystem.writeAsStringAsync(fileUri, data.base64, {
          encoding: FileSystem.EncodingType.Base64,
        });

        let savedGallery = false;
        try {
          const perm = await MediaLibrary.requestPermissionsAsync();
          if (perm.status === 'granted') {
            const asset = await MediaLibrary.createAssetAsync(fileUri);
            await MediaLibrary.createAlbumAsync('YASH StoneAge Videos', asset, false);
            savedGallery = true;
          }
        } catch (err) {}

        if (!savedGallery && Platform.OS === 'android' && FileSystem.StorageAccessFramework) {
          try {
            const dirPerm = await FileSystem.StorageAccessFramework.requestDirectoryPermissionsAsync();
            if (dirPerm.granted) {
              const safUri = await FileSystem.StorageAccessFramework.createFileAsync(
                dirPerm.directoryUri,
                fileName,
                mime
              );
              await FileSystem.writeAsStringAsync(safUri, data.base64, {
                encoding: FileSystem.EncodingType.Base64,
              });
              savedGallery = true;
              Alert.alert('✅ Saved!', 'Video saved directly to your chosen folder (' + fileName + ')!');
            }
          } catch (safErr) {}
        }

        if (savedGallery) {
          Alert.alert('✅ Saved to Gallery!', 'Your video is saved inside "YASH StoneAge Videos" album in Gallery!');
        } else if (await Sharing.isAvailableAsync()) {
          await Sharing.shareAsync(fileUri, {
            mimeType: mime,
            dialogTitle: 'Save Stone Age Video to Files / CapCut',
          });
        }
      }
    } catch (e) {
      Alert.alert('Save Error', e.message || 'Could not save video');
    }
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
