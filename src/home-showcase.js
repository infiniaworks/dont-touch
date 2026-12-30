/* Don't Touch — Interactive Homepage Pip Dressing Room & 4-Player Versus Live Preview */
(function () {
  const { WARDROBE_ITEMS = [], DEFAULT_EQUIPPED, getItem, getItemsBySlot } = window.DT_Wardrobe || {};
  if (!WARDROBE_ITEMS.length) return;

  function drawRoundedRect(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.lineTo(x + w - rr, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
    ctx.lineTo(x + w, y + h - rr);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    ctx.lineTo(x + rr, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
    ctx.lineTo(x, y + rr);
    ctx.quadraticCurveTo(x, y, x + rr, y);
    ctx.closePath();
  }

  function drawStar(ctx, cx, cy, spikes, outerR, innerR, rotOffset) {
    let rot = (Math.PI / 2) * 3 + (rotOffset || 0);
    const step = Math.PI / spikes;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
    for (let i = 0; i < spikes; i += 1) {
      rot += step;
      ctx.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR);
      rot += step;
      ctx.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
    }
    ctx.closePath();
  }

  // ---- 1. LIVE INTERACTIVE PIP TRY-ON STUDIO ----
  const pipCanvas = document.getElementById('homePipCanvas');
  const tabsWrap = document.getElementById('homeClosetTabs');
  const gridWrap = document.getElementById('homeClosetGrid');
  const lookNameEl = document.getElementById('homePipLookName');
  const randBtn = document.getElementById('homePipRandomBtn');
  const resetBtn = document.getElementById('homePipResetBtn');

  if (pipCanvas && tabsWrap && gridWrap) {
    const ctx = pipCanvas.getContext('2d');
    const equipped = { ...(DEFAULT_EQUIPPED || { color: 'col_pink', hat: 'hat_none', outfit: 'outfit_none', eyes: 'eyes_classic' }) };
    let activeSlot = 'color';
    let t = 0;
    let squish = 0;
    let blinkTimer = 2.6;
    const hearts = [];

    function renderBackCape(r) {
      const outfit = equipped.outfit;
      if (outfit !== 'outfit_cape' && outfit !== 'outfit_royal' && outfit !== 'outfit_ny2027_cape' && outfit !== 'outfit_fairy_wings' && outfit !== 'outfit_angel_wings' && outfit !== 'outfit_starlight_cape' && outfit !== 'outfit_seraph_wings') return;
      ctx.save();
      if (outfit === 'outfit_seraph_wings') {
        const flap = Math.sin(t * 5.0) * 0.14;
        [-1, 1].forEach((side) => {
          ctx.save(); ctx.scale(side, 1); ctx.rotate(flap);
          const lg = ctx.createLinearGradient(r * 0.25, r * 0.1, r * 1.65, r * 1.05);
          lg.addColorStop(0, '#fff7e0'); lg.addColorStop(0.6, '#ffe099'); lg.addColorStop(1, '#ff9ec2');
          ctx.fillStyle = lg; ctx.strokeStyle = '#d98f1e'; ctx.lineWidth = 1.25;
          ctx.beginPath();
          ctx.moveTo(r * 0.36, r * 0.26); ctx.quadraticCurveTo(r * 1.38, r * 0.22, r * 1.62, r * 0.72);
          ctx.quadraticCurveTo(r * 1.32, r * 0.88, r * 1.08, r * 0.78); ctx.quadraticCurveTo(r * 0.82, r * 1.04, r * 0.34, r * 0.68);
          ctx.closePath(); ctx.fill(); ctx.stroke();
          const ug = ctx.createLinearGradient(r * 0.25, -r * 1.1, r * 2.2, r * 0.4);
          ug.addColorStop(0, '#ffffff'); ug.addColorStop(0.45, '#fff3b8'); ug.addColorStop(0.85, '#ffcb47'); ug.addColorStop(1, '#ff98b8');
          ctx.fillStyle = ug; ctx.strokeStyle = '#c97e12'; ctx.lineWidth = 1.35;
          ctx.beginPath();
          ctx.moveTo(r * 0.35, -r * 0.02); ctx.quadraticCurveTo(r * 1.28, -r * 1.38, r * 2.22, -r * 0.78);
          ctx.quadraticCurveTo(r * 2.08, -r * 0.34, r * 1.84, -r * 0.14); ctx.quadraticCurveTo(r * 1.98, r * 0.12, r * 1.64, r * 0.30);
          ctx.quadraticCurveTo(r * 1.24, r * 0.56, r * 0.38, r * 0.38); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)'; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.moveTo(r * 0.72, -r * 0.24); ctx.quadraticCurveTo(r * 1.38, -r * 0.64, r * 1.84, -r * 0.38); ctx.stroke();
          ctx.restore();
        });
      } else if (outfit === 'outfit_starlight_cape') {
        const flutter = Math.sin(t * 4.0) * 2.8;
        const cg = ctx.createLinearGradient(0, -r * 0.3, 0, r * 1.3);
        cg.addColorStop(0, '#5a36b8'); cg.addColorStop(0.55, '#26246e'); cg.addColorStop(1, '#12123b');
        ctx.fillStyle = cg; ctx.strokeStyle = '#99e9ff'; ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-r * 0.78, -r * 0.18);
        ctx.quadraticCurveTo(-r * 1.56 - flutter * 0.5, r * 0.52, -r * 1.46 - flutter, r * 1.28);
        ctx.quadraticCurveTo(-r * 0.5, r * 1.12, 0, r * 1.32);
        ctx.quadraticCurveTo(r * 0.5, r * 1.12, r * 1.46 + flutter, r * 1.28);
        ctx.quadraticCurveTo(r * 1.56 + flutter * 0.5, r * 0.52, r * 0.78, -r * 0.18);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fff9c4';
        drawStar(ctx, -r * 1.08 - flutter * 0.4, r * 0.66, 4, 3.6, 1.4, 0.2); ctx.fill();
        drawStar(ctx, r * 1.10 + flutter * 0.4, r * 0.58, 4, 3.8, 1.5, 0.4); ctx.fill();
        ctx.fillStyle = '#99f0ff';
        drawStar(ctx, -r * 0.90, r * 1.02, 4, 2.8, 1.1, 0); ctx.fill();
        drawStar(ctx, r * 0.92, r * 1.00, 4, 2.8, 1.1, 0.5); ctx.fill();
      } else if (outfit === 'outfit_fairy_wings') {
        const flap = Math.sin(t * 8.2) * 0.16;
        [-1, 1].forEach((side) => {
          ctx.save();
          ctx.scale(side, 1);
          ctx.rotate(flap);
          const lowGrad = ctx.createLinearGradient(0, 0, r * 1.4, r * 1.1);
          lowGrad.addColorStop(0, 'rgba(195, 240, 255, 0.92)');
          lowGrad.addColorStop(0.55, 'rgba(225, 195, 255, 0.85)');
          lowGrad.addColorStop(1, 'rgba(255, 192, 232, 0.78)');
          ctx.fillStyle = lowGrad;
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.96)';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(r * 0.45, r * 0.1);
          ctx.bezierCurveTo(r * 1.65, r * 0.1, r * 1.65, r * 1.05, r * 0.65, r * 0.82);
          ctx.closePath(); ctx.fill(); ctx.stroke();
          const upGrad = ctx.createLinearGradient(0, -r * 0.8, r * 1.85, r * 0.15);
          upGrad.addColorStop(0, 'rgba(255, 255, 255, 0.94)');
          upGrad.addColorStop(0.45, 'rgba(166, 238, 255, 0.88)');
          upGrad.addColorStop(1, 'rgba(255, 168, 224, 0.86)');
          ctx.fillStyle = upGrad;
          ctx.beginPath();
          ctx.moveTo(r * 0.45, -r * 0.05);
          ctx.bezierCurveTo(r * 1.25, -r * 1.25, r * 2.15, -r * 0.65, r * 1.62, r * 0.25);
          ctx.quadraticCurveTo(r * 1.05, r * 0.42, r * 0.45, r * 0.1);
          ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
          ctx.beginPath(); ctx.arc(r * 1.25, -r * 0.42, 2.0, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(r * 1.48, -r * 0.16, 1.35, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(r * 1.12, r * 0.52, 1.45, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        });
      } else if (outfit === 'outfit_angel_wings') {
        const flap = Math.sin(t * 4.5) * 0.12;
        [-1, 1].forEach((side) => {
          ctx.save();
          ctx.scale(side, 1);
          ctx.rotate(flap);
          const wGrad = ctx.createLinearGradient(r * 0.3, -r * 0.9, r * 1.9, r * 0.6);
          wGrad.addColorStop(0, '#ffffff');
          wGrad.addColorStop(0.68, '#fff8e8');
          wGrad.addColorStop(1, '#ffe2b8');
          ctx.fillStyle = wGrad;
          ctx.strokeStyle = '#ffd57a';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(r * 0.4, r * 0.05);
          ctx.quadraticCurveTo(r * 1.25, -r * 1.18, r * 2.05, -r * 0.68);
          ctx.quadraticCurveTo(r * 1.92, -r * 0.30, r * 1.72, -r * 0.12);
          ctx.quadraticCurveTo(r * 1.88, r * 0.12, r * 1.56, r * 0.30);
          ctx.quadraticCurveTo(r * 1.62, r * 0.56, r * 1.26, r * 0.60);
          ctx.quadraticCurveTo(r * 0.90, r * 0.78, r * 0.42, r * 0.46);
          ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.strokeStyle = 'rgba(255, 210, 128, 0.72)';
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(r * 0.75, -r * 0.16);
          ctx.quadraticCurveTo(r * 1.32, -r * 0.46, r * 1.72, -r * 0.25);
          ctx.moveTo(r * 0.72, r * 0.12);
          ctx.quadraticCurveTo(r * 1.22, r * 0.04, r * 1.50, r * 0.22);
          ctx.stroke();
          ctx.restore();
        });
      } else if (outfit === 'outfit_ny2027_cape') {
        const flutter = Math.sin(t * 4.4) * 2.8;
        ctx.fillStyle = '#262b6b';
        ctx.strokeStyle = '#ffda6b';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-r * 0.74, -r * 0.16);
        ctx.quadraticCurveTo(-r * 1.48 - flutter * 0.5, r * 0.55, -r * 1.38 - flutter, r * 1.24);
        ctx.quadraticCurveTo(-r * 0.5, r * 1.08, 0, r * 1.28);
        ctx.quadraticCurveTo(r * 0.5, r * 1.08, r * 1.38 + flutter, r * 1.24);
        ctx.quadraticCurveTo(r * 1.48 + flutter * 0.5, r * 0.55, r * 0.74, -r * 0.16);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffe46b';
        drawStar(ctx, -r * 1.02 - flutter * 0.4, r * 0.78, 4, 3.8, 1.5, 0.2); ctx.fill();
        drawStar(ctx, r * 1.04 + flutter * 0.4, r * 0.72, 4, 4.0, 1.6, 0.5); ctx.fill();
        ctx.fillStyle = '#ff85b3';
        drawStar(ctx, -r * 0.88, r * 1.04, 4, 2.8, 1.1, 0); ctx.fill();
        drawStar(ctx, r * 0.86, r * 1.02, 4, 2.8, 1.1, 0.4); ctx.fill();
      } else if (outfit === 'outfit_cape') {
        const flutter = Math.sin(t * 4.2) * 2.6;
        ctx.fillStyle = '#e03e52';
        ctx.strokeStyle = '#8c1d30';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-r * 0.72, -r * 0.15);
        ctx.quadraticCurveTo(-r * 1.42 - flutter * 0.5, r * 0.55, -r * 1.32 - flutter, r * 1.18);
        ctx.quadraticCurveTo(-r * 0.5, r * 1.04, 0, r * 1.24);
        ctx.quadraticCurveTo(r * 0.5, r * 1.04, r * 1.32 + flutter, r * 1.18);
        ctx.quadraticCurveTo(r * 1.42 + flutter * 0.5, r * 0.55, r * 0.72, -r * 0.15);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.strokeStyle = 'rgba(255, 224, 118, 0.78)';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(-r * 0.78, r * 0.25);
        ctx.quadraticCurveTo(-r * 1.1, r * 0.75, -r * 1.04 - flutter * 0.6, r * 1.08);
        ctx.moveTo(r * 0.78, r * 0.25);
        ctx.quadraticCurveTo(r * 1.1, r * 0.75, r * 1.04 + flutter * 0.6, r * 1.08);
        ctx.stroke();
      } else {
        const flutter = Math.sin(t * 3.0) * 1.8;
        ctx.fillStyle = '#6c3bb8';
        ctx.strokeStyle = '#3b1c70';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(-r * 0.76, -r * 0.18);
        ctx.quadraticCurveTo(-r * 1.46, r * 0.56, -r * 1.34 - flutter, r * 1.22);
        ctx.quadraticCurveTo(0, r * 1.32, r * 1.34 + flutter, r * 1.22);
        ctx.quadraticCurveTo(r * 1.46, r * 0.56, r * 0.76, -r * 0.18);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }

    function renderCostume(r, blinking) {
      const { hat, outfit, eyes } = equipped;
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      if (eyes === 'eyes_shades') {
        ctx.fillStyle = '#201630';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.0;
        drawRoundedRect(ctx, -12.5, -4.8, 10.5, 7.2, 2.6); ctx.fill(); ctx.stroke();
        drawRoundedRect(ctx, 2, -4.8, 10.5, 7.2, 2.6); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#201630';
        ctx.fillRect(-2, -2.5, 4, 2.2);
        ctx.fillStyle = 'rgba(255,255,255,0.65)';
        ctx.fillRect(-10.5, -3.2, 3.2, 1.9); ctx.fillRect(4, -3.2, 3.2, 1.9);
      } else if (eyes === 'eyes_heart') {
        // Plump kawaii Bezier hearts — vibrant cherry-ruby red with crisp soft white rim (NO black outline!)
        ctx.fillStyle = '#ff245e';
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
        ctx.lineWidth = 0.85;
        [-5.9, 5.9].forEach((cx) => {
          const cy = -0.9;
          const s = 4.9;
          ctx.beginPath();
          ctx.moveTo(cx, cy + s * 0.88);
          ctx.bezierCurveTo(cx - s * 1.18, cy + s * 0.12, cx - s * 1.18, cy - s * 0.88, cx, cy - s * 0.26);
          ctx.bezierCurveTo(cx + s * 1.18, cy - s * 0.88, cx + s * 1.18, cy + s * 0.12, cx, cy + s * 0.88);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
          ctx.beginPath();
          ctx.arc(cx - s * 0.34, cy - s * 0.18, s * 0.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ff245e';
        });
      } else if (eyes === 'eyes_halo') {
        const skinCol = getItem(equipped.color);
        const rimCol = (skinCol && skinCol.dark) ? skinCol.dark : '#ff6d9a';
        [-6.2, 6.2].forEach((sx) => {
          const ey = -1.5;
          drawStar(ctx, sx, ey, 4, 5.4, 2.25, 0.15);
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.96)';
          ctx.lineWidth = 2.15;
          ctx.stroke();
          const hg = ctx.createLinearGradient(sx - 4, ey - 5, sx + 4, ey + 5);
          hg.addColorStop(0.0, '#ffeaff');
          hg.addColorStop(0.48, '#c47cff');
          hg.addColorStop(1.0, '#7a3eff');
          ctx.fillStyle = hg;
          ctx.fill();
          ctx.strokeStyle = rimCol;
          ctx.lineWidth = 1.0;
          ctx.stroke();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath(); ctx.arc(sx - 0.75, ey - 0.95, 1.05, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(sx + 0.95, ey + 0.85, 0.52, 0, Math.PI * 2); ctx.fill();
        });
      } else if (eyes === 'eyes_ny2027_star') {
        [-6.2, 6.2].forEach((sx) => {
          const ey = -1.6;
          drawStar(ctx, sx, ey, 5, 5.1, 2.35, -0.2);
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.94)';
          ctx.lineWidth = 2.1;
          ctx.stroke();
          const stGrad = ctx.createLinearGradient(sx - 3, ey - 5, sx + 3, ey + 5);
          stGrad.addColorStop(0.0, '#fff9bd');
          stGrad.addColorStop(0.45, '#ffd942');
          stGrad.addColorStop(1.0, '#ffae1a');
          ctx.fillStyle = stGrad;
          ctx.fill();
          ctx.strokeStyle = '#d47f0e';
          ctx.lineWidth = 0.95;
          ctx.stroke();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath(); ctx.arc(sx - 0.85, ey - 1.1, 1.15, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(sx + 1.0, ey + 0.9, 0.55, 0, Math.PI * 2); ctx.fill();
        });
      } else if (eyes === 'eyes_royal_hearts') {
        [-6.0, 6.0].forEach((cx) => {
          const cy = -1.0; const s = 4.9;
          ctx.beginPath();
          ctx.moveTo(cx, cy + s * 0.88);
          ctx.bezierCurveTo(cx - s * 1.15, cy + s * 0.12, cx - s * 1.08, cy - s * 0.92, cx, cy - s * 0.28);
          ctx.bezierCurveTo(cx + s * 1.08, cy - s * 0.92, cx + s * 1.15, cy + s * 0.12, cx, cy + s * 0.88);
          ctx.closePath();
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.96)'; ctx.lineWidth = 2.0; ctx.stroke();
          const hg = ctx.createLinearGradient(cx - 4, cy - 4, cx + 4, cy + 4);
          hg.addColorStop(0, '#ff85b3'); hg.addColorStop(0.5, '#ff1e56'); hg.addColorStop(1, '#c40f4a');
          ctx.fillStyle = hg; ctx.fill();
          ctx.strokeStyle = '#ffdf78'; ctx.lineWidth = 0.9; ctx.stroke();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath(); ctx.arc(cx - 1.5, cy - 1.2, 1.05, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(cx + 1.3, cy + 1.1, 0.55, 0, Math.PI * 2); ctx.fill();
        });
      } else if (eyes === 'eyes_nova_galaxy') {
        [-5.9, 5.9].forEach((sx) => {
          const ey = -1.2;
          const ng = ctx.createRadialGradient(sx - 0.8, ey - 0.8, 0.5, sx, ey, 3.8);
          ng.addColorStop(0.0, '#7ff3ff'); ng.addColorStop(0.45, '#5942d6'); ng.addColorStop(1.0, '#1e164d');
          ctx.beginPath(); ctx.arc(sx, ey, 3.7, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)'; ctx.lineWidth = 1.9; ctx.stroke();
          ctx.fillStyle = ng; ctx.fill();
          ctx.strokeStyle = '#ff98d6'; ctx.lineWidth = 0.85; ctx.stroke();
          ctx.fillStyle = '#ffffff'; drawStar(ctx, sx - 0.9, ey - 0.9, 4, 2.2, 0.75, 0.15); ctx.fill();
          ctx.fillStyle = '#ffec85'; ctx.beginPath(); ctx.arc(sx + 1.25, ey + 1.15, 0.65, 0, Math.PI * 2); ctx.fill();
        });
      } else if (eyes === 'eyes_gem_diamond') {
        [-6.0, 6.0].forEach((sx) => {
          const ey = -1.3;
          ctx.beginPath();
          ctx.moveTo(sx, ey - 5.2); ctx.lineTo(sx + 4.2, ey); ctx.lineTo(sx, ey + 4.6); ctx.lineTo(sx - 4.2, ey);
          ctx.closePath();
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.96)'; ctx.lineWidth = 2.0; ctx.stroke();
          const dg = ctx.createLinearGradient(sx - 3.5, ey - 4.5, sx + 3.5, ey + 4.5);
          dg.addColorStop(0.0, '#dffeff'); dg.addColorStop(0.45, '#64dcff'); dg.addColorStop(1.0, '#5a8cff');
          ctx.fillStyle = dg; ctx.fill();
          ctx.strokeStyle = '#3368c2'; ctx.lineWidth = 0.85; ctx.stroke();
          ctx.fillStyle = 'rgba(255, 255, 255, 0.82)';
          ctx.beginPath(); ctx.moveTo(sx, ey - 4.1); ctx.lineTo(sx + 2.1, ey - 0.5); ctx.lineTo(sx - 1.5, ey - 0.5); ctx.closePath(); ctx.fill();
        });
      } else if (eyes === 'eyes_crescent_moon') {
        [-6.0, 6.0].forEach((sx) => {
          const ey = -1.4;
          ctx.save();
          ctx.translate(sx, ey);
          ctx.rotate(sx < 0 ? -0.25 : 0.25);
          ctx.beginPath();
          ctx.arc(0, 0, 4.7, Math.PI * 0.22, Math.PI * 1.78, false);
          ctx.quadraticCurveTo(-0.5, 0, Math.cos(Math.PI * 0.22) * 4.7, Math.sin(Math.PI * 0.22) * 4.7);
          ctx.closePath();
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.94)'; ctx.lineWidth = 2.0; ctx.stroke();
          const mg = ctx.createLinearGradient(-4, -4, 4, 4);
          mg.addColorStop(0, '#fff7bd'); mg.addColorStop(0.55, '#ffd75e'); mg.addColorStop(1, '#c59bff');
          ctx.fillStyle = mg; ctx.fill();
          ctx.strokeStyle = '#9c6ae0'; ctx.lineWidth = 0.85; ctx.stroke();
          ctx.fillStyle = '#ffffff'; drawStar(ctx, 2.8, -0.3, 4, 1.8, 0.7, 0); ctx.fill();
          ctx.restore();
        });
      } else if (eyes === 'eyes_rainbow_prism') {
        [-5.8, 5.8].forEach((sx) => {
          const ey = -1.2;
          const pg = ctx.createLinearGradient(sx - 3, ey - 3.6, sx + 3, ey + 3.6);
          pg.addColorStop(0.0, '#ff7ec3'); pg.addColorStop(0.35, '#ffdf6b'); pg.addColorStop(0.7, '#64e3ff'); pg.addColorStop(1.0, '#9e7eff');
          ctx.beginPath(); ctx.arc(sx, ey, 3.6, 0, Math.PI * 2);
          ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.9; ctx.stroke();
          ctx.fillStyle = pg; ctx.fill();
          ctx.strokeStyle = '#6f4eb0'; ctx.lineWidth = 0.8; ctx.stroke();
          ctx.fillStyle = '#331542'; ctx.beginPath(); ctx.arc(sx, ey + 0.1, 1.75, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath(); ctx.arc(sx - 1.25, ey - 1.25, 1.25, 0, Math.PI * 2); ctx.arc(sx + 1.15, ey + 1.05, 0.62, 0, Math.PI * 2); ctx.fill();
        });
      } else if (eyes === 'eyes_sparkle') {
        ctx.fillStyle = '#331530';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 0.85;
        ctx.beginPath();
        ctx.arc(-5.6, -1.2, 3.1, 0, Math.PI * 2);
        ctx.arc(5.6, -1.2, 3.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(-6.6, -2.3, 1.25, 0, Math.PI * 2);
        ctx.arc(4.6, -2.3, 1.25, 0, Math.PI * 2);
        ctx.arc(-4.7, -0.2, 0.65, 0, Math.PI * 2);
        ctx.arc(6.5, -0.2, 0.65, 0, Math.PI * 2); ctx.fill();
      } else if (petHappy > 0) {
        // Super cute curved happy ^ ^ eyes when being petted!
        ctx.strokeStyle = '#3d1936';
        ctx.lineWidth = 2.1;
        ctx.beginPath();
        ctx.arc(-5.6, -0.4, 3.0, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(5.6, -0.4, 3.0, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();
      } else if (blinking) {
        ctx.strokeStyle = '#3d1936';
        ctx.lineWidth = 1.9;
        ctx.beginPath();
        ctx.moveTo(-8.2, -1.2); ctx.lineTo(-3.2, -1.2);
        ctx.moveTo(3.2, -1.2); ctx.lineTo(8.2, -1.2);
        ctx.stroke();
      } else {
        ctx.fillStyle = '#3d1936';
        ctx.beginPath();
        ctx.arc(-5.6, -1.2, 2.6, 0, Math.PI * 2);
        ctx.arc(5.6, -1.2, 2.6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(-6.4, -2.0, 0.9, 0, Math.PI * 2);
        ctx.arc(4.8, -2.0, 0.9, 0, Math.PI * 2); ctx.fill();
      }
      ctx.strokeStyle = '#3d1936';
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.arc(0, 2.9, squish > 0.15 ? 3.5 : 2.8, 0.18, Math.PI - 0.18);
      ctx.stroke();
      ctx.restore();

      // Outfits
      ctx.save();
      if (outfit === 'outfit_bowtie') {
        ctx.fillStyle = '#5c4178';
        ctx.beginPath(); ctx.moveTo(0, r * 0.52); ctx.lineTo(-7.5, r * 0.34); ctx.lineTo(-7.5, r * 0.72); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(0, r * 0.52); ctx.lineTo(7.5, r * 0.34); ctx.lineTo(7.5, r * 0.72); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#ffcb47'; ctx.beginPath(); ctx.arc(0, r * 0.52, 2.6, 0, Math.PI * 2); ctx.fill();
      } else if (outfit === 'outfit_scarf') {
        ctx.fillStyle = '#2c9c99'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(4, r * 0.52); ctx.lineTo(10.5, r * 0.5); ctx.lineTo(14, r * 1.12); ctx.lineTo(6.5, r * 1.15);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fff8dc'; ctx.fillRect(6.2, r * 0.78, 5.8, 2.1);
        ctx.strokeStyle = '#ffe29c'; ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(7.4, r * 1.15); ctx.lineTo(7.1, r * 1.32);
        ctx.moveTo(10.2, r * 1.14); ctx.lineTo(10.3, r * 1.32);
        ctx.moveTo(12.9, r * 1.12); ctx.lineTo(13.4, r * 1.29);
        ctx.stroke();

        ctx.fillStyle = '#38b8b3'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(-14.5, r * 0.36); ctx.quadraticCurveTo(0, r * 0.62, 14.5, r * 0.36);
        ctx.lineTo(13.5, r * 0.68); ctx.quadraticCurveTo(0, r * 0.94, -13.5, r * 0.68);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fff8dc';
        ctx.fillRect(-8.5, r * 0.49, 2.3, r * 0.28);
        ctx.fillRect(-1.1, r * 0.54, 2.3, r * 0.28);
        ctx.fillRect(6.2, r * 0.49, 2.3, r * 0.28);
        ctx.fillStyle = '#4ad1cb'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.1;
        drawRoundedRect(ctx, 2.6, r * 0.42, 7.2, 6.2, 2.8); ctx.fill(); ctx.stroke();
      } else if (outfit === 'outfit_collar') {
        ctx.fillStyle = '#2c5d8f'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-15.5, r * 0.28); ctx.quadraticCurveTo(-13, r * 0.85, 0, r * 0.92);
        ctx.quadraticCurveTo(13, r * 0.85, 15.5, r * 0.28);
        ctx.lineTo(10, r * 0.42); ctx.lineTo(0, r * 0.72); ctx.lineTo(-10, r * 0.42);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.05;
        ctx.beginPath();
        ctx.moveTo(-13.4, r * 0.42); ctx.quadraticCurveTo(-10.5, r * 0.76, 0, r * 0.82);
        ctx.quadraticCurveTo(10.5, r * 0.76, 13.4, r * 0.42); ctx.stroke();
        ctx.fillStyle = '#f04a62'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 0.85;
        ctx.beginPath();
        ctx.moveTo(-1.2, r * 0.72); ctx.lineTo(-4.8, r * 1.15); ctx.lineTo(-1.2, r * 1.08); ctx.closePath();
        ctx.moveTo(1.2, r * 0.72); ctx.lineTo(4.8, r * 1.15); ctx.lineTo(1.2, r * 1.08); ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(-4.4, r * 0.68, 3.8, 2.4, -0.25, 0, Math.PI * 2);
        ctx.ellipse(4.4, r * 0.68, 3.8, 2.4, 0.25, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ff6d82'; ctx.beginPath(); ctx.arc(0, r * 0.69, 2.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      } else if (outfit === 'outfit_cape') {
        ctx.strokeStyle = '#ffcb47'; ctx.lineWidth = 2.8; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-r * 0.68, r * 0.46); ctx.quadraticCurveTo(0, r * 0.72, r * 0.68, r * 0.46); ctx.stroke();
        ctx.fillStyle = '#ffe066'; ctx.strokeStyle = '#996400'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(0, r * 0.58, 3.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      } else if (outfit === 'outfit_ny2027_sash') {
        // New Year 2027 3D-wrapped golden satin sash hugging Pip's sphere + plush midnight velvet bowtie!
        const s = r / 20;
        const innerR = Math.max(4, r - 0.85);
        ctx.save();
        ctx.beginPath();
        ctx.arc(0, 0, innerR, 0, Math.PI * 2);
        ctx.clip();

        ctx.fillStyle = 'rgba(92, 54, 0, 0.24)';
        ctx.beginPath();
        ctx.moveTo(-r * 1.12, r * 0.08);
        ctx.quadraticCurveTo(-r * 0.04, r * 0.64, r * 1.12, r * 0.44);
        ctx.lineTo(r * 1.12, r * 0.96);
        ctx.quadraticCurveTo(-r * 0.04, r * 1.10, -r * 1.12, r * 0.56);
        ctx.closePath();
        ctx.fill();

        const sashGrad = ctx.createLinearGradient(-r, r * 0.1, r, r * 0.82);
        sashGrad.addColorStop(0.0, '#c98816');
        sashGrad.addColorStop(0.24, '#ffd85a');
        sashGrad.addColorStop(0.46, '#fff4b8');
        sashGrad.addColorStop(0.72, '#f7be30');
        sashGrad.addColorStop(1.0, '#b5740e');
        ctx.fillStyle = sashGrad;
        ctx.beginPath();
        ctx.moveTo(-r * 1.12, r * 0.02);
        ctx.quadraticCurveTo(-r * 0.04, r * 0.58, r * 1.12, r * 0.38);
        ctx.lineTo(r * 1.12, r * 0.88);
        ctx.quadraticCurveTo(-r * 0.04, r * 1.04, -r * 1.12, r * 0.48);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = '#9e6500';
        ctx.lineWidth = 1.25 * s;
        ctx.beginPath();
        ctx.moveTo(-r * 1.12, r * 0.02);
        ctx.quadraticCurveTo(-r * 0.04, r * 0.58, r * 1.12, r * 0.38);
        ctx.moveTo(-r * 1.12, r * 0.48);
        ctx.quadraticCurveTo(-r * 0.04, r * 1.04, r * 1.12, r * 0.88);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(255, 250, 214, 0.88)';
        ctx.lineWidth = 1.0 * s;
        ctx.beginPath();
        ctx.moveTo(-r * 1.04, r * 0.11);
        ctx.quadraticCurveTo(-r * 0.04, r * 0.65, r * 1.04, r * 0.47);
        ctx.moveTo(-r * 1.04, r * 0.39);
        ctx.quadraticCurveTo(-r * 0.04, r * 0.94, r * 1.04, r * 0.78);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
        ctx.lineWidth = 2.6 * s;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-r * 0.64, r * 0.34);
        ctx.quadraticCurveTo(-r * 0.18, r * 0.56, r * 0.14, r * 0.59);
        ctx.stroke();

        ctx.fillStyle = '#fff9d6';
        drawStar(ctx, -r * 0.58, r * 0.41, 4, 2.5 * s, 1.0 * s, 0.15);
        ctx.fill();
        drawStar(ctx, r * 0.58, r * 0.68, 4, 2.4 * s, 0.95 * s, 0.35);
        ctx.fill();
        ctx.restore();

        ctx.save();
        const by = r * 0.61;
        const bowGrad = ctx.createLinearGradient(0, by - 4.5 * s, 0, by + 4.5 * s);
        bowGrad.addColorStop(0, '#3e4596');
        bowGrad.addColorStop(1, '#1d2257');
        ctx.fillStyle = bowGrad;
        ctx.strokeStyle = '#ffdf75';
        ctx.lineWidth = 0.85 * s;
        ctx.beginPath();
        ctx.ellipse(-4.6 * s, by, 4.4 * s, 3.0 * s, -0.18, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(4.6 * s, by, 4.4 * s, 3.0 * s, 0.18, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffe48d';
        ctx.strokeStyle = '#9e6500';
        ctx.lineWidth = 0.95 * s;
        ctx.beginPath();
        ctx.arc(0, by, 2.6 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
        ctx.beginPath();
        ctx.arc(-0.7 * s, by - 0.8 * s, 0.85 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (outfit === 'outfit_ny2027_cape') {
        ctx.strokeStyle = '#ffe066'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-r * 0.68, r * 0.46); ctx.quadraticCurveTo(0, r * 0.72, r * 0.68, r * 0.46); ctx.stroke();
        ctx.fillStyle = '#ffe46b'; ctx.strokeStyle = '#36215c'; ctx.lineWidth = 1.1;
        drawStar(ctx, 0, r * 0.59, 4, 4.8, 2.0, 0); ctx.fill(); ctx.stroke();
      } else if (outfit === 'outfit_seraph_wings') {
        ctx.strokeStyle = '#ffd966'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-r * 0.66, r * 0.46); ctx.quadraticCurveTo(0, r * 0.72, r * 0.66, r * 0.46); ctx.stroke();
        ctx.fillStyle = '#fff3b8'; ctx.strokeStyle = '#c97e12'; ctx.lineWidth = 1.0;
        drawStar(ctx, 0, r * 0.59, 6, 4.9, 2.4, 0); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ff5e96'; ctx.beginPath(); ctx.arc(0, r * 0.59, 1.9, 0, Math.PI * 2); ctx.fill();
      } else if (outfit === 'outfit_starlight_cape') {
        ctx.strokeStyle = '#99e9ff'; ctx.lineWidth = 2.3; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-r * 0.68, r * 0.46); ctx.quadraticCurveTo(0, r * 0.72, r * 0.68, r * 0.46); ctx.stroke();
        ctx.fillStyle = '#fff5b0'; ctx.strokeStyle = '#4a3299'; ctx.lineWidth = 1.0;
        ctx.beginPath(); ctx.arc(0, r * 0.59, 3.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#5ce6ff'; drawStar(ctx, 0, r * 0.59, 4, 2.5, 1.0, 0); ctx.fill();
      } else if (outfit === 'outfit_pearl_kimono') {
        const s = r / 20;
        ctx.save();
        ctx.beginPath(); ctx.arc(0, 0, Math.max(4, r - 0.85), 0, Math.PI * 2); ctx.clip();
        const kg = ctx.createLinearGradient(-r, r * 0.15, r, r * 0.9);
        kg.addColorStop(0, '#ffd6e6'); kg.addColorStop(0.5, '#ff9ec2'); kg.addColorStop(1, '#e86f9e');
        ctx.fillStyle = kg;
        ctx.beginPath();
        ctx.moveTo(-r * 1.1, r * 0.25); ctx.quadraticCurveTo(0, r * 0.68, r * 1.1, r * 0.25);
        ctx.lineTo(r * 1.1, r * 1.15); ctx.lineTo(-r * 1.1, r * 1.15);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#fff9f2'; ctx.lineWidth = 3.2 * s;
        ctx.beginPath();
        ctx.moveTo(-r * 0.92, r * 0.28); ctx.lineTo(r * 0.45, r * 0.82);
        ctx.moveTo(r * 0.92, r * 0.28); ctx.lineTo(-r * 0.45, r * 0.82);
        ctx.stroke();
        ctx.fillStyle = '#ffd966'; ctx.strokeStyle = '#d4871e'; ctx.lineWidth = 0.95 * s;
        ctx.beginPath();
        ctx.moveTo(-r * 1.05, r * 0.56); ctx.quadraticCurveTo(0, r * 0.72, r * 1.05, r * 0.56);
        ctx.lineTo(r * 1.05, r * 0.82); ctx.quadraticCurveTo(0, r * 0.98, -r * 1.05, r * 0.82);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();
        ctx.save(); ctx.translate(0, r * 0.74); ctx.fillStyle = '#fff0f6';
        for (let i = 0; i < 5; i += 1) {
          const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
          ctx.beginPath(); ctx.arc(Math.cos(a) * 2.5 * s, Math.sin(a) * 2.5 * s, 1.8 * s, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = '#ffcf48'; ctx.beginPath(); ctx.arc(0, 0, 1.3 * s, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      } else if (outfit === 'outfit_fairy_wings') {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-r * 0.62, r * 0.48); ctx.quadraticCurveTo(0, r * 0.72, r * 0.62, r * 0.48); ctx.stroke();
        ctx.fillStyle = '#8ef0ff'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.0;
        drawStar(ctx, 0, r * 0.60, 4, 4.4, 1.8, 0); ctx.fill(); ctx.stroke();
      } else if (outfit === 'outfit_angel_wings') {
        ctx.strokeStyle = '#ffe285'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-r * 0.64, r * 0.46); ctx.quadraticCurveTo(0, r * 0.70, r * 0.64, r * 0.46); ctx.stroke();
        ctx.fillStyle = '#fff5cc'; ctx.strokeStyle = '#dca028'; ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.ellipse(-3.6, r * 0.59, 3.3, 2.1, -0.2, 0, Math.PI * 2);
        ctx.ellipse(3.6, r * 0.59, 3.3, 2.1, 0.2, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffd966'; ctx.beginPath(); ctx.arc(0, r * 0.59, 2.0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      } else if (outfit === 'outfit_royal') {
        ctx.strokeStyle = '#d9cfe8'; ctx.lineWidth = 1.0;
        for (let i = -3; i <= 3; i += 1) {
          const bx = i * 4.2;
          const by = r * 0.46 + (1 - Math.abs(i) / 4) * 3.6;
          ctx.fillStyle = '#fffef9';
          ctx.beginPath(); ctx.arc(bx, by, 3.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          if (i % 2 === 0) {
            ctx.fillStyle = '#403252';
            ctx.beginPath(); ctx.arc(bx, by + 0.5, 0.85, 0, Math.PI * 2); ctx.fill();
          }
        }
        ctx.fillStyle = '#ffcb47'; ctx.strokeStyle = '#855800'; ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(0, r * 0.42); ctx.lineTo(3.6, r * 0.58); ctx.lineTo(0, r * 0.74); ctx.lineTo(-3.6, r * 0.58);
        ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      ctx.restore();

      // Hats
      ctx.save();
      ctx.translate(0, -r + 2);
      if (hat === 'hat_sprout') {
        ctx.strokeStyle = '#4e9f5d'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(0, 2); ctx.lineTo(0, -8); ctx.stroke();
        ctx.fillStyle = '#7de08b';
        ctx.beginPath(); ctx.ellipse(-6, -10, 6.5, 3.6, -0.45, 0, Math.PI * 2); ctx.ellipse(6, -10, 6.5, 3.6, 0.45, 0, Math.PI * 2); ctx.fill();
      } else if (hat === 'hat_sakura') {
        ctx.translate(9, 2); ctx.fillStyle = '#ff98c0';
        for (let i = 0; i < 5; i += 1) {
          const a = (i * Math.PI * 2) / 5 - Math.PI * 0.5;
          ctx.beginPath(); ctx.arc(Math.cos(a) * 5, Math.sin(a) * 5, 3.8, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = '#ffe27a'; ctx.beginPath(); ctx.arc(0, 0, 2.5, 0, Math.PI * 2); ctx.fill();
      } else if (hat === 'hat_bow') {
        ctx.translate(6, 1); ctx.fillStyle = '#ff6aa8';
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-9, -6); ctx.lineTo(-9, 5); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(9, -6); ctx.lineTo(9, 5); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#ffe875'; ctx.beginPath(); ctx.arc(0, 0, 3.2, 0, Math.PI * 2); ctx.fill();
      } else if (hat === 'hat_sailor') {
        ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#389cb5'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.ellipse(0, -4, 12, 6, 0, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#3ab0c4'; drawRoundedRect(ctx, -12, -4, 24, 4, 2); ctx.fill();
        ctx.fillStyle = '#ffda66'; ctx.beginPath(); ctx.arc(0, -6.5, 2.2, 0, Math.PI * 2); ctx.fill();
      } else if (hat === 'hat_beanie') {
        ctx.fillStyle = '#6e82e8'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.arc(0, 1, 12, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffffff'; drawRoundedRect(ctx, -13, -2, 26, 5.5, 2.5); ctx.fill();
        ctx.beginPath(); ctx.arc(0, -12, 4.4, 0, Math.PI * 2); ctx.fill();
      } else if (hat === 'hat_crown') {
        ctx.fillStyle = '#ffcb47'; ctx.strokeStyle = '#fff9df'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(-9, 2); ctx.lineTo(-10, -8); ctx.lineTo(-4, -3); ctx.lineTo(0, -11); ctx.lineTo(4, -3); ctx.lineTo(10, -8); ctx.lineTo(9, 2); ctx.closePath(); ctx.fill(); ctx.stroke();
      } else if (hat === 'hat_ny2027_party') {
        ctx.fillStyle = '#2e3482'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.3;
        ctx.beginPath(); ctx.moveTo(-10, 2); ctx.lineTo(0, -18); ctx.lineTo(10, 2); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#ffe066'; ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(-6.2, -5.2); ctx.lineTo(6.2, -5.2);
        ctx.moveTo(-3.4, -11.2); ctx.lineTo(3.4, -11.2);
        ctx.stroke();
        ctx.fillStyle = '#ffe066'; ctx.beginPath(); ctx.arc(0, -19.5, 4.0, 0, Math.PI * 2); ctx.fill();
      } else if (hat === 'hat_ny2027_crown') {
        ctx.fillStyle = '#ffd65c'; ctx.strokeStyle = '#fff9df'; ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-11, 2); ctx.lineTo(-12, -10); ctx.lineTo(-5, -4);
        ctx.lineTo(0, -14); ctx.lineTo(5, -4); ctx.lineTo(12, -10); ctx.lineTo(11, 2);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ff6b9d'; ctx.beginPath(); ctx.arc(0, -3.5, 2.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#62d8ff';
        ctx.beginPath(); ctx.arc(-6, -1.5, 1.5, 0, Math.PI * 2); ctx.arc(6, -1.5, 1.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fffdf0'; drawStar(ctx, 0, -15.5, 4, 3.6, 1.3, 0); ctx.fill();
      } else if (hat === 'hat_royal_scepter_crown') {
        const rc = ctx.createLinearGradient(-12, -14, 12, 2);
        rc.addColorStop(0, '#ffd4e4'); rc.addColorStop(0.5, '#ffcb47'); rc.addColorStop(1, '#e895c0');
        ctx.fillStyle = rc; ctx.strokeStyle = '#fffaf0'; ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(-11, 2); ctx.lineTo(-13, -10); ctx.lineTo(-5.5, -4);
        ctx.lineTo(0, -14.5); ctx.lineTo(5.5, -4); ctx.lineTo(13, -10); ctx.lineTo(11, 2);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ff245e'; ctx.beginPath(); ctx.arc(0, -3.5, 2.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(-13, -10.5, 1.8, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(0, -15, 2.1, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(13, -10.5, 1.8, 0, Math.PI * 2); ctx.fill();
      } else if (hat === 'hat_halo_crown') {
        ctx.strokeStyle = '#ffe570'; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.ellipse(0, -14.5, 14.5, 4.2, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)'; ctx.lineWidth = 1.0;
        ctx.beginPath(); ctx.ellipse(0, -15.0, 14.5, 4.2, 0, Math.PI, Math.PI * 2); ctx.stroke();
        const cg = ctx.createLinearGradient(-9, -11, 9, 2);
        cg.addColorStop(0, '#fff7bd'); cg.addColorStop(0.5, '#ffd047'); cg.addColorStop(1, '#ff98be');
        ctx.fillStyle = cg; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.moveTo(-9, 2); ctx.lineTo(-10, -7); ctx.lineTo(-4.2, -3);
        ctx.lineTo(0, -11.5); ctx.lineTo(4.2, -3); ctx.lineTo(10, -7); ctx.lineTo(9, 2);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#7de8ff'; ctx.beginPath(); ctx.arc(0, -2.5, 2.1, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fffdf0'; drawStar(ctx, 0, -12.6, 4, 3.0, 1.1, 0); ctx.fill();
      } else if (hat === 'hat_bunny_ears') {
        [-1, 1].forEach((side) => {
          ctx.save(); ctx.translate(side * 7.5, 2); ctx.rotate(side * 0.22);
          ctx.fillStyle = '#fffaf6'; ctx.strokeStyle = '#e7d5e6'; ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.ellipse(0, -11, 5.0, 12.2, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#ffb5cc'; ctx.beginPath(); ctx.ellipse(0, -10.5, 2.6, 8.2, 0, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        });
        ctx.fillStyle = '#ff85b3'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.ellipse(-3.2, 0, 2.8, 1.9, -0.2, 0, Math.PI * 2);
        ctx.ellipse(3.2, 0, 2.8, 1.9, 0.2, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffe27a'; ctx.beginPath(); ctx.arc(0, 0, 1.6, 0, Math.PI * 2); ctx.fill();
      } else if (hat === 'hat_cat_ears') {
        [-1, 1].forEach((side) => {
          ctx.save(); ctx.translate(side * 9.5, 2.5); ctx.rotate(side * 0.28);
          ctx.fillStyle = '#fff5fb'; ctx.strokeStyle = '#f2b8d8'; ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.moveTo(-6, 4); ctx.quadraticCurveTo(0, -14, 6, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#ff9ec2';
          ctx.beginPath(); ctx.moveTo(-3.2, 2.5); ctx.quadraticCurveTo(0, -8.2, 3.2, 2.5); ctx.closePath(); ctx.fill();
          ctx.restore();
        });
        ctx.fillStyle = '#ffe066'; ctx.strokeStyle = '#d4871e'; ctx.lineWidth = 0.9;
        ctx.beginPath(); ctx.arc(0, 0.8, 2.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      } else if (hat === 'hat_moon_tiara') {
        const tg = ctx.createLinearGradient(-13, -10, 13, 2);
        tg.addColorStop(0, '#ffd4e4'); tg.addColorStop(0.5, '#ffe899'); tg.addColorStop(1, '#c8b5ff');
        ctx.fillStyle = tg; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(-12, 2); ctx.quadraticCurveTo(-8, -7, -3.5, -5.5);
        ctx.lineTo(0, -13); ctx.lineTo(3.5, -5.5);
        ctx.quadraticCurveTo(8, -7, 12, 2); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.save(); ctx.translate(0, -15.6);
        ctx.fillStyle = '#fff5b0'; ctx.strokeStyle = '#d99a1e'; ctx.lineWidth = 0.85;
        ctx.beginPath();
        ctx.arc(0, 0, 4.3, Math.PI * 0.22, Math.PI * 1.78, false);
        ctx.quadraticCurveTo(-0.5, 0, Math.cos(Math.PI * 0.22) * 4.3, Math.sin(Math.PI * 0.22) * 4.3);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();
        ctx.fillStyle = '#8ef0ff'; ctx.beginPath(); ctx.arc(0, -3.5, 2.0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(-6.2, -1.2, 1.35, 0, Math.PI * 2); ctx.arc(6.2, -1.2, 1.35, 0, Math.PI * 2); ctx.fill();
      } else if (hat === 'hat_wings') {
        ctx.strokeStyle = '#ffe170'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.ellipse(0, -8, 12, 4, 0, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.restore();
    }

    function updateLookLabel() {
      if (!lookNameEl) return;
      const parts = ['color', 'hat', 'outfit', 'eyes']
        .map((slot) => getItem(equipped[slot]))
        .filter((it) => it && (it.slot === 'color' || it.price > 0))
        .map((it) => it.name);
      lookNameEl.textContent = parts.length ? parts.join(' · ') : 'Classic Pip';
    }

    function renderGrid() {
      const items = getItemsBySlot(activeSlot);
      gridWrap.innerHTML = '';
      items.forEach((item) => {
        const btn = document.createElement('button');
        const selected = equipped[activeSlot] === item.id;
        btn.type = 'button';
        btn.className = `hc-item${selected ? ' is-selected' : ''}${activeSlot === 'color' ? ' is-color' : ''}`;
        if (activeSlot === 'color') {
          btn.innerHTML = `
            <span class="hc-swatch" style="background:radial-gradient(circle at 35% 32%, ${item.light}, ${item.mid} 55%, ${item.dark})"></span>
            <span class="hc-item-name">${item.name}</span>
            <span class="hc-item-tag${item.price === 0 ? ' is-free' : ''}">${item.price === 0 ? 'FREE' : `<img src="assets/pip-coin.png" alt="" class="dt-coin-img" /> ${item.price}`}</span>
          `;
        } else {
          btn.innerHTML = `
            <span class="hc-item-icon">${item.icon}</span>
            <span class="hc-item-name">${item.name}</span>
            <span class="hc-item-tag${item.price === 0 ? ' is-free' : ''}">${item.price === 0 ? 'FREE' : `<img src="assets/pip-coin.png" alt="" class="dt-coin-img" /> ${item.price}`}</span>
          `;
        }
        btn.addEventListener('click', () => {
          equipped[activeSlot] = item.id;
          squish = 0.85;
          spawnHearts(3);
          renderGrid();
          updateLookLabel();
        });
        gridWrap.appendChild(btn);
      });
    }

    let petHappy = 0;
    let petRubAccum = 0;
    let stageW = 320;
    let stageH = 290;
    const pipScale = 1.9;
    const padX = 50;
    const padTop = 60;
    const padBot = 92; // keep Pip mostly above the floating Reset/Surprise buttons

    function resizePipCanvas() {
      const rect = pipCanvas.getBoundingClientRect();
      const nw = Math.max(180, Math.round(rect.width));
      const nh = Math.max(200, Math.round(rect.height));
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      if (nw !== stageW || nh !== stageH || pipCanvas.width !== Math.round(nw * dpr) || pipCanvas.height !== Math.round(nh * dpr)) {
        const rx = stageW > 0 ? pipX / stageW : 0.5;
        const ry = stageH > 0 ? pipY / stageH : 0.4;
        stageW = nw;
        stageH = nh;
        pipCanvas.width = Math.round(nw * dpr);
        pipCanvas.height = Math.round(nh * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        pipX = Math.max(padX, Math.min(stageW - padX, rx * stageW));
        pipY = Math.max(padTop, Math.min(stageH - padBot, ry * stageH));
        targetX = Math.max(padX, Math.min(stageW - padX, targetX));
        targetY = Math.max(padTop, Math.min(stageH - padBot, targetY));
      }
    }

    let pipX = stageW / 2;
    let pipY = stageH * 0.42;
    let targetX = pipX;
    let targetY = pipY;
    let pipTilt = 0;
    let roamTimer = 1.6;
    let draggingPip = false;
    let dragPointerId = null;

    resizePipCanvas();
    window.addEventListener('resize', resizePipCanvas);
    if (typeof ResizeObserver !== 'undefined') {
      new ResizeObserver(resizePipCanvas).observe(pipCanvas);
    }

    function toCanvasCoords(clientX, clientY) {
      const rect = pipCanvas.getBoundingClientRect();
      return {
        x: clientX - rect.left,
        y: clientY - rect.top,
      };
    }

    function spawnHearts(count, cx, cy) {
      const baseX = typeof cx === 'number' ? cx : pipX;
      const baseY = typeof cy === 'number' ? cy : pipY - 14;
      const chars = ['💖', '💕', '✨', '🩷'];
      for (let i = 0; i < count; i += 1) {
        hearts.push({
          x: baseX + (Math.random() - 0.5) * 48,
          y: baseY + (Math.random() - 0.5) * 18,
          vx: (Math.random() - 0.5) * 42,
          vy: -44 - Math.random() * 34,
          life: 1,
          size: 12 + Math.random() * 5,
          char: chars[i % chars.length],
        });
      }
    }

    pipCanvas.addEventListener('pointerdown', (e) => {
      const p = toCanvasCoords(e.clientX, e.clientY);
      const dist = Math.hypot(p.x - pipX, p.y - pipY);
      if (dist <= 52) {
        draggingPip = true;
        dragPointerId = e.pointerId;
        try { pipCanvas.setPointerCapture(e.pointerId); } catch (_) {}
        petHappy = 1.4;
        squish = 1.0;
        spawnHearts(4, pipX, pipY - 18);
      } else {
        targetX = Math.max(padX, Math.min(stageW - padX, p.x));
        targetY = Math.max(padTop, Math.min(stageH - 46, p.y));
        roamTimer = 3.2;
        squish = 0.65;
        spawnHearts(2, targetX, targetY - 12);
      }
    });

    pipCanvas.addEventListener('pointermove', (e) => {
      const p = toCanvasCoords(e.clientX, e.clientY);
      if (draggingPip && e.pointerId === dragPointerId) {
        targetX = Math.max(padX, Math.min(stageW - padX, p.x));
        targetY = Math.max(padTop, Math.min(stageH - 46, p.y));
        roamTimer = 2.8;
        petHappy = Math.max(petHappy, 1.0);
        petRubAccum += 1;
        if (petRubAccum >= 9) {
          petRubAccum = 0;
          spawnHearts(1, pipX, pipY - 22);
        }
        return;
      }
      if (Math.hypot(p.x - pipX, p.y - pipY) <= 50) {
        petHappy = Math.max(petHappy, 0.9);
        petRubAccum += 1;
        if (petRubAccum >= 7) {
          petRubAccum = 0;
          squish = Math.max(squish, 0.55);
          spawnHearts(1, pipX, pipY - 24);
        }
      }
    });

    const endDrag = () => {
      draggingPip = false;
      dragPointerId = null;
    };
    pipCanvas.addEventListener('pointerup', endDrag);
    pipCanvas.addEventListener('pointercancel', endDrag);

    tabsWrap.querySelectorAll('.hc-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        activeSlot = tab.getAttribute('data-slot') || 'color';
        tabsWrap.querySelectorAll('.hc-tab').forEach((el) => el.classList.toggle('active', el === tab));
        renderGrid();
      });
    });

    if (randBtn) {
      randBtn.addEventListener('click', () => {
        ['color', 'hat', 'outfit', 'eyes'].forEach((slot) => {
          const pool = getItemsBySlot(slot);
          if (pool.length) equipped[slot] = pool[Math.floor(Math.random() * pool.length)].id;
        });
        squish = 1.0;
        spawnHearts(6);
        renderGrid();
        updateLookLabel();
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        Object.assign(equipped, DEFAULT_EQUIPPED || { color: 'col_pink', hat: 'hat_none', outfit: 'outfit_none', eyes: 'eyes_classic' });
        squish = 0.6;
        renderGrid();
        updateLookLabel();
      });
    }

    renderGrid();
    updateLookLabel();

    let lastPipTs = performance.now();
    function tickPip(now) {
      const dt = Math.min(0.05, (now - lastPipTs) / 1000);
      lastPipTs = now;
      t += dt;
      squish = Math.max(0, squish - dt * 3.8);
      petHappy = Math.max(0, petHappy - dt);
      blinkTimer -= dt;
      let blinking = false;
      if (blinkTimer < 0) {
        blinking = blinkTimer > -0.14;
        if (blinkTimer < -0.14) blinkTimer = 2.4 + Math.random() * 2.2;
      }

      const W = stageW;
      const H = stageH;

      // Free autonomous Tamagotchi roaming across the ENTIRE stage container!
      if (!draggingPip) {
        roamTimer -= dt;
        if (roamTimer <= 0) {
          targetX = padX + Math.random() * Math.max(20, W - padX * 2);
          targetY = padTop + Math.random() * Math.max(20, H - padTop - padBot);
          roamTimer = 2.0 + Math.random() * 2.2;
        }
      }
      const dx = targetX - pipX;
      const dy = targetY - pipY;
      const moveAlpha = 1 - Math.exp(-(draggingPip ? 14 : 3.2) * dt);
      pipX += dx * moveAlpha;
      pipY += dy * moveAlpha;
      const desiredTilt = Math.max(-0.22, Math.min(0.22, dx * 0.0045)) + (petHappy > 0 ? Math.sin(t * 14) * 0.06 : 0);
      pipTilt += (desiredTilt - pipTilt) * (1 - Math.exp(-9 * dt));

      ctx.clearRect(0, 0, W, H);

      // Soft floating pastel sparkles spread across the whole container
      for (let i = 0; i < 8; i += 1) {
        const angle = t * 0.4 + (i * Math.PI * 2) / 8;
        const sx = W / 2 + Math.cos(angle) * (W * 0.36 + (i % 2) * 14);
        const sy = (H * 0.42) + Math.sin(angle * 1.4) * (H * 0.25);
        ctx.save();
        ctx.globalAlpha = 0.32 + 0.32 * Math.sin(t * 2.8 + i);
        ctx.fillStyle = i % 2 === 0 ? '#ffd86b' : '#ff9cc2';
        drawStar(ctx, sx, sy, 4, 5.5, 2, t);
        ctx.fill();
        ctx.restore();
      }

      // Soft moving ground shadow right underneath Pip
      const hopSpeed = Math.hypot(dx, dy) > 8 ? 8.5 : 3.4;
      const bounceY = Math.sin(t * hopSpeed) * (Math.hypot(dx, dy) > 8 ? 6.5 : 4.5);
      ctx.save();
      ctx.fillStyle = 'rgba(130, 100, 165, 0.16)';
      ctx.beginPath();
      ctx.ellipse(pipX, pipY + 42, 29 - bounceY * 0.6, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Pip!
      ctx.save();
      ctx.translate(pipX, pipY + bounceY);
      ctx.rotate(pipTilt);
      const scale = pipScale;
      const sx = scale * (1 + squish * 0.18);
      const sy = scale * (1 - squish * 0.15);
      ctx.scale(sx, sy);

      const r = 20;
      renderBackCape(r);

      const colItem = getItem(equipped.color) || { light: '#ffe3ed', mid: '#ff9dbb', dark: '#ff6d9a', blush: 'rgba(255, 92, 142, 0.45)' };
      const bodyGrad = ctx.createRadialGradient(-r * 0.32, -r * 0.35, 3, 0, 0, r);
      bodyGrad.addColorStop(0, colItem.light);
      bodyGrad.addColorStop(0.52, colItem.mid);
      bodyGrad.addColorStop(1, colItem.dark);
      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 2.4;
      ctx.strokeStyle = 'rgba(255,255,255,0.95)';
      ctx.stroke();

      // Gloss highlight & blush cheeks (deeper rosy blush while petted!)
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.beginPath(); ctx.ellipse(-6, -8, 4.6, 2.6, -0.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = petHappy > 0 ? 'rgba(255, 76, 128, 0.68)' : colItem.blush;
      ctx.beginPath();
      ctx.ellipse(-9, 3, petHappy > 0 ? 3.5 : 2.8, petHappy > 0 ? 2.0 : 1.6, 0, 0, Math.PI * 2);
      ctx.ellipse(9, 3, petHappy > 0 ? 3.5 : 2.8, petHappy > 0 ? 2.0 : 1.6, 0, 0, Math.PI * 2);
      ctx.fill();

      renderCostume(r, blinking);
      ctx.restore();

      // Floating tap hearts/sparkles
      for (let i = hearts.length - 1; i >= 0; i -= 1) {
        const h = hearts[i];
        h.x += h.vx * dt;
        h.y += h.vy * dt;
        h.life -= dt * 1.1;
        if (h.life <= 0) {
          hearts.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = Math.max(0, h.life);
        ctx.font = `${Math.round(h.size)}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText(h.char, h.x, h.y);
        ctx.restore();
      }

      requestAnimationFrame(tickPip);
    }
    requestAnimationFrame(tickPip);
  }

  // ---- 2. MINI LIVE 4-PLAYER VERSUS ARENA DEMO ----
  const vsCanvas = document.getElementById('homeVersusCanvas');
  if (vsCanvas) {
    const vctx = vsCanvas.getContext('2d');
    const W = vsCanvas.width;
    const H = vsCanvas.height;
    const bots = [
      { name: 'pip', color: '#ff9dbb', x: 70, y: 58, vx: 68, vy: 42, score: 48, ko: 0 },
      { name: 'sky', color: '#8cd0ff', x: 205, y: 66, vx: -58, vy: 48, score: 42, ko: 0 },
      { name: 'mint', color: '#80e5bf', x: 112, y: 118, vx: 52, vy: -46, score: 36, ko: 0 },
      { name: 'lemon', color: '#ffe97d', x: 235, y: 116, vx: -62, vy: -38, score: 31, ko: 0 },
    ];
    const pops = [];
    const rings = [];
    let lastTs = performance.now();

    function tickVs(now) {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      vctx.clearRect(0, 0, W, H);

      // Update orbs
      bots.forEach((b) => {
        if (b.ko > 0) {
          b.ko = Math.max(0, b.ko - dt);
          return;
        }
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        if (b.x < 24) { b.x = 24; b.vx = Math.abs(b.vx); }
        if (b.x > W - 24) { b.x = W - 24; b.vx = -Math.abs(b.vx); }
        if (b.y < 30) { b.y = 30; b.vy = Math.abs(b.vy); }
        if (b.y > H - 22) { b.y = H - 22; b.vy = -Math.abs(b.vy); }
      });

      // Bonk / shove collisions
      for (let i = 0; i < bots.length; i += 1) {
        for (let j = i + 1; j < bots.length; j += 1) {
          const a = bots[i];
          const b = bots[j];
          if (a.ko > 0 || b.ko > 0) continue;
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const d = Math.hypot(dx, dy);
          if (d > 0 && d < 32) {
            const nx = dx / d;
            const ny = dy / d;
            a.x -= nx * 3; b.x += nx * 3;
            a.y -= ny * 3; b.y += ny * 3;
            a.vx = -nx * 92; a.vy = -ny * 64;
            b.vx = nx * 92; b.vy = ny * 64;
            const mx = (a.x + b.x) / 2;
            const my = (a.y + b.y) / 2;
            rings.push({ x: mx, y: my, r: 6, life: 0.4 });
            pops.push({ x: mx, y: my - 10, text: Math.random() < 0.35 ? '+10 KO!' : 'BONK!', life: 0.75 });
            if (Math.random() < 0.25) {
              b.ko = 1.1;
              a.score += 10;
            }
          }
        }
      }

      // Draw shockwave rings
      for (let i = rings.length - 1; i >= 0; i -= 1) {
        const rg = rings[i];
        rg.life -= dt;
        rg.r += dt * 76;
        if (rg.life <= 0) { rings.splice(i, 1); continue; }
        vctx.save();
        vctx.globalAlpha = rg.life * 2;
        vctx.strokeStyle = '#ffcf5c';
        vctx.lineWidth = 3;
        vctx.beginPath();
        vctx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2);
        vctx.stroke();
        vctx.restore();
      }

      // Draw rival orbs
      bots.forEach((b) => {
        vctx.save();
        vctx.translate(b.x, b.y);
        if (b.ko > 0) vctx.globalAlpha = 0.28;
        const g = vctx.createRadialGradient(-5, -5, 2, 0, 0, 15);
        g.addColorStop(0, '#ffffff');
        g.addColorStop(0.6, b.color);
        g.addColorStop(1, b.color);
        vctx.fillStyle = g;
        vctx.beginPath(); vctx.arc(0, 0, 15, 0, Math.PI * 2); vctx.fill();
        vctx.strokeStyle = '#ffffff'; vctx.lineWidth = 2; vctx.stroke();
        vctx.fillStyle = '#3d1936';
        vctx.beginPath(); vctx.arc(-4, -1, 1.9, 0, Math.PI * 2); vctx.arc(4, -1, 1.9, 0, Math.PI * 2); vctx.fill();
        vctx.globalAlpha = 0.92;
        vctx.font = '700 9px Fredoka, sans-serif';
        vctx.textAlign = 'center';
        vctx.fillStyle = '#493b5c';
        vctx.fillText(`@${b.name}`, 0, -19);
        vctx.restore();
      });

      // Draw floating BONK pops
      for (let i = pops.length - 1; i >= 0; i -= 1) {
        const p = pops[i];
        p.life -= dt;
        p.y -= dt * 24;
        if (p.life <= 0) { pops.splice(i, 1); continue; }
        vctx.save();
        vctx.globalAlpha = Math.min(1, p.life * 2);
        vctx.font = '700 12px Fredoka, sans-serif';
        vctx.textAlign = 'center';
        vctx.fillStyle = '#e04d78';
        vctx.fillText(p.text, p.x, p.y);
        vctx.restore();
      }

      requestAnimationFrame(tickVs);
    }
    requestAnimationFrame(tickVs);
  }

  // ---- 3. 11 INTERACTIVE 3D-STYLED WORLDS GALLERY ----
  const worldsGrid = document.getElementById('homeWorldsGrid');
  const spotCanvas = document.getElementById('homeSpotlightCanvas');
  const spotName = document.getElementById('homeSpotName');
  const spotRoute = document.getElementById('homeSpotRoute');
  const spotLevels = document.getElementById('homeSpotLevels');
  const spotTag = document.getElementById('homeSpotTag');
  const worldsApi = window.DT_Worlds;

  if (worldsGrid && worldsApi && Array.isArray(worldsApi.WORLDS) && typeof worldsApi.drawWorldPlanet === 'function') {
    let activeWorldIdx = 0;
    const cards = [];

    function selectWorldSpotlight(idx) {
      activeWorldIdx = idx;
      const w = worldsApi.WORLDS[idx] || worldsApi.WORLDS[0];
      const rt = (worldsApi.ROUTE_LABELS && worldsApi.ROUTE_LABELS[w.routeMode]) || { name: 'Vertical Sky' };
      if (spotName) spotName.textContent = w.name;
      if (spotRoute) spotRoute.textContent = rt.name;
      if (spotLevels) spotLevels.textContent = `${w.maxLevel.toLocaleString()} Levels`;
      if (spotTag) spotTag.textContent = w.tagline || '';
      cards.forEach((c) => c.btn.classList.toggle('is-active', c.worldIdx === idx));
    }

    // Duplicate the 11-world sequence once so the CSS marquee loops seamlessly forever!
    const marqueeList = [...worldsApi.WORLDS, ...worldsApi.WORLDS];
    marqueeList.forEach((w, seqIdx) => {
      const worldIdx = seqIdx % worldsApi.WORLDS.length;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `w3d-card${worldIdx === 0 ? ' is-active' : ''}`;
      btn.innerHTML = `
        <canvas class="w3d-canvas" width="68" height="60" aria-hidden="true"></canvas>
        <span class="w3d-name">${w.shortName || w.name}</span>
      `;
      btn.addEventListener('click', () => selectWorldSpotlight(worldIdx));
      worldsGrid.appendChild(btn);
      const cv = btn.querySelector('.w3d-canvas');
      cards.push({ btn, canvas: cv, ctx: cv.getContext('2d'), world: w, worldIdx });
    });

    selectWorldSpotlight(0);

    const sctx = spotCanvas ? spotCanvas.getContext('2d') : null;
    let wt = 0;
    let lastW = performance.now();
    function tickWorlds(now) {
      const dt = Math.min(0.05, (now - lastW) / 1000);
      lastW = now;
      wt += dt;

      for (let i = 0; i < cards.length; i += 1) {
        const c = cards[i];
        c.ctx.clearRect(0, 0, c.canvas.width, c.canvas.height);
        worldsApi.drawWorldPlanet(c.ctx, c.world, 34, 30, 17, wt + i * 0.4, { locked: false });
      }
      if (sctx && spotCanvas) {
        sctx.clearRect(0, 0, spotCanvas.width, spotCanvas.height);
        const w = worldsApi.WORLDS[activeWorldIdx] || worldsApi.WORLDS[0];
        worldsApi.drawWorldPlanet(sctx, w, 64, 58, 34, wt * 1.1, { locked: false });
      }
      requestAnimationFrame(tickWorlds);
    }
    requestAnimationFrame(tickWorlds);
  }

  // ---- 4. ANIMATED CLOUD SAVE SYNC ILLUSTRATION (Web <-> Cloud <-> Android) ----
  const cloudCanvas = document.getElementById('homeCloudCanvas');
  if (cloudCanvas) {
    const cctx = cloudCanvas.getContext('2d');
    const CW = cloudCanvas.width;
    const CH = cloudCanvas.height;
    const icons = ['🪙', '👑', '📖', '💖', '🌍'];
    const packets = Array.from({ length: 5 }, (_, i) => ({
      t: i / 5,
      dir: i % 2 === 0 ? 1 : -1,
      icon: icons[i % icons.length],
    }));
    let ct = 0;
    let lastC = performance.now();

    function drawMiniCloud(x, y, s) {
      cctx.save();
      cctx.translate(x, y);
      cctx.scale(s, s);
      // Drop shadow
      cctx.fillStyle = 'rgba(72, 130, 118, 0.14)';
      cctx.beginPath(); cctx.ellipse(0, 22, 30, 5.5, 0, 0, Math.PI * 2); cctx.fill();
      // Plump fluffy 3D cloud body
      const cg = cctx.createLinearGradient(0, -24, 0, 18);
      cg.addColorStop(0, '#ffffff');
      cg.addColorStop(0.65, '#e8f7ff');
      cg.addColorStop(1, '#c8e9fa');
      cctx.fillStyle = cg;
      cctx.strokeStyle = '#ffffff';
      cctx.lineWidth = 2.4;
      cctx.beginPath();
      cctx.arc(-18, 4, 14, Math.PI * 0.48, Math.PI * 1.52);
      cctx.arc(-4, -9, 17, Math.PI * 0.96, Math.PI * 1.94);
      cctx.arc(15, -3, 14, Math.PI * 1.15, Math.PI * 2.08);
      cctx.arc(19, 6, 11, -Math.PI * 0.4, Math.PI * 0.5);
      cctx.closePath();
      cctx.fill();
      cctx.stroke();
      // Cute happy cloud face
      cctx.fillStyle = '#493b5c';
      cctx.beginPath(); cctx.arc(-7, 2, 2, 0, Math.PI * 2); cctx.arc(7, 2, 2, 0, Math.PI * 2); cctx.fill();
      cctx.strokeStyle = '#493b5c'; cctx.lineWidth = 1.6; cctx.lineCap = 'round';
      cctx.beginPath(); cctx.arc(0, 5, 3, 0.2, Math.PI - 0.2); cctx.stroke();
      cctx.fillStyle = 'rgba(255, 130, 170, 0.42)';
      cctx.beginPath(); cctx.ellipse(-12, 6, 3, 1.6, 0, 0, Math.PI * 2); cctx.ellipse(12, 6, 3, 1.6, 0, 0, Math.PI * 2); cctx.fill();
      // Mint synced checkmark pill
      cctx.fillStyle = '#2bc48a';
      cctx.strokeStyle = '#ffffff';
      cctx.lineWidth = 2;
      cctx.beginPath(); cctx.arc(24, -12, 8.5, 0, Math.PI * 2); cctx.fill(); cctx.stroke();
      cctx.strokeStyle = '#ffffff'; cctx.lineWidth = 2;
      cctx.beginPath(); cctx.moveTo(20.5, -12); cctx.lineTo(23.2, -9.2); cctx.lineTo(27.8, -14.8); cctx.stroke();
      cctx.restore();
    }

    function drawDeviceWeb(x, y) {
      cctx.save();
      cctx.translate(x, y);
      cctx.fillStyle = 'rgba(72, 110, 130, 0.14)';
      cctx.beginPath(); cctx.ellipse(0, 18, 22, 4, 0, 0, Math.PI * 2); cctx.fill();
      // Screen
      cctx.fillStyle = '#ffffff'; cctx.strokeStyle = '#c9d9ee'; cctx.lineWidth = 2;
      drawRoundedRect(cctx, -20, -14, 40, 26, 5); cctx.fill(); cctx.stroke();
      const sg = cctx.createLinearGradient(0, -11, 0, 9);
      sg.addColorStop(0, '#ffe8f2'); sg.addColorStop(1, '#dceeff');
      cctx.fillStyle = sg;
      drawRoundedRect(cctx, -16, -10, 32, 18, 3); cctx.fill();
      // Tiny pink Pip inside screen!
      cctx.fillStyle = '#ff8eb0';
      cctx.beginPath(); cctx.arc(0, -1, 5.2, 0, Math.PI * 2); cctx.fill();
      // Laptop base
      cctx.fillStyle = '#dbe7f5';
      drawRoundedRect(cctx, -25, 11, 50, 5, 2.5); cctx.fill();
      cctx.fillStyle = '#493b5c'; cctx.font = '700 9px Fredoka, sans-serif'; cctx.textAlign = 'center';
      cctx.fillText('Web', 0, 27);
      cctx.restore();
    }

    function drawDevicePhone(x, y) {
      cctx.save();
      cctx.translate(x, y);
      cctx.fillStyle = 'rgba(72, 110, 130, 0.14)';
      cctx.beginPath(); cctx.ellipse(0, 19, 13, 3.5, 0, 0, Math.PI * 2); cctx.fill();
      // Body
      cctx.fillStyle = '#ffffff'; cctx.strokeStyle = '#c9e6da'; cctx.lineWidth = 2;
      drawRoundedRect(cctx, -12, -18, 24, 36, 6); cctx.fill(); cctx.stroke();
      const sg = cctx.createLinearGradient(0, -14, 0, 14);
      sg.addColorStop(0, '#e3fff4'); sg.addColorStop(1, '#ffe8f2');
      cctx.fillStyle = sg;
      drawRoundedRect(cctx, -9, -13, 18, 26, 3); cctx.fill();
      // Tiny pink Pip inside phone!
      cctx.fillStyle = '#ff8eb0';
      cctx.beginPath(); cctx.arc(0, 0, 4.5, 0, Math.PI * 2); cctx.fill();
      cctx.fillStyle = '#493b5c'; cctx.font = '700 9px Fredoka, sans-serif'; cctx.textAlign = 'center';
      cctx.fillText('Android', 0, 27);
      cctx.restore();
    }

    function tickCloud(now) {
      const dt = Math.min(0.05, (now - lastC) / 1000);
      lastC = now;
      ct += dt;
      cctx.clearRect(0, 0, CW, CH);

      const webX = 48;
      const webY = 66;
      const cloudX = CW / 2;
      const cloudY = 34 + Math.sin(ct * 2.4) * 3.5;
      const phoneX = CW - 48;
      const phoneY = 66;

      // Dashed glowing sync arcs
      cctx.save();
      cctx.setLineDash([4, 5]);
      cctx.lineDashOffset = -ct * 18;
      cctx.strokeStyle = 'rgba(72, 196, 152, 0.55)';
      cctx.lineWidth = 2.2;
      cctx.beginPath();
      cctx.moveTo(webX + 18, webY - 12);
      cctx.quadraticCurveTo(CW * 0.3, 18, cloudX - 24, cloudY + 4);
      cctx.moveTo(cloudX + 24, cloudY + 4);
      cctx.quadraticCurveTo(CW * 0.7, 18, phoneX - 16, phoneY - 12);
      cctx.stroke();
      cctx.restore();

      // Animated traveling save items (coin, crown, story, heart, world)
      packets.forEach((pk) => {
        pk.t = (pk.t + dt * 0.24) % 1;
        const u = pk.dir > 0 ? pk.t : 1 - pk.t;
        let px;
        let py;
        if (u < 0.5) {
          const s = u * 2;
          px = (1 - s) * (1 - s) * (webX + 18) + 2 * (1 - s) * s * (CW * 0.3) + s * s * (cloudX - 18);
          py = (1 - s) * (1 - s) * (webY - 12) + 2 * (1 - s) * s * 18 + s * s * (cloudY + 4);
        } else {
          const s = (u - 0.5) * 2;
          px = (1 - s) * (1 - s) * (cloudX + 18) + 2 * (1 - s) * s * (CW * 0.7) + s * s * (phoneX - 16);
          py = (1 - s) * (1 - s) * (cloudY + 4) + 2 * (1 - s) * s * 18 + s * s * (phoneY - 12);
        }
        cctx.save();
        cctx.globalAlpha = Math.sin(u * Math.PI);
        cctx.font = '12px sans-serif';
        cctx.textAlign = 'center';
        cctx.textBaseline = 'middle';
        cctx.fillText(pk.icon, px, py);
        cctx.restore();
      });

      drawDeviceWeb(webX, webY);
      drawDevicePhone(phoneX, phoneY);
      drawMiniCloud(cloudX, cloudY, 0.92);

      requestAnimationFrame(tickCloud);
    }
    requestAnimationFrame(tickCloud);
  }
})();
