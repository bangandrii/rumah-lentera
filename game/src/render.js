import { CANVAS_WIDTH, CANVAS_HEIGHT, PALETTE, DIALOGUE_BAR_HEIGHT, INVENTORY_STRIP_HEIGHT, INVENTORY_SLOT_SIZE, HOTSPOT_PULSE_PERIOD } from './config.js';
import { PHASE, calculateScore } from './world.js';

export function drawWorld(ctx, world, time) {
    const { scene, flags, hoveredHotspot } = world;

    // 1. Background: Warm wood grain walls (bounded strictly within y 0 to 600)
    ctx.fillStyle = PALETTE.WALLS;
    ctx.fillRect(0, 0, CANVAS_WIDTH, 600);
    
    // Vertical wood grain planks in room
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.22)';
    ctx.lineWidth = 2;
    for (let x = 0; x < CANVAS_WIDTH; x += 85) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, 600);
        ctx.stroke();
    }

    // Soft light beam from window (top right)
    const lightBeam = ctx.createRadialGradient(1050, 190, 20, 1050, 190, 650);
    lightBeam.addColorStop(0, 'rgba(255, 248, 225, 0.32)');
    lightBeam.addColorStop(0.5, 'rgba(255, 193, 7, 0.14)');
    lightBeam.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = lightBeam;
    ctx.fillRect(0, 0, CANVAS_WIDTH, 600);

    // Floor (strictly from y 596 to 600)
    ctx.fillStyle = PALETTE.FLOOR;
    ctx.fillRect(0, 596, CANVAS_WIDTH, 4);
    ctx.strokeStyle = '#2b1712';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 600);
    ctx.lineTo(CANVAS_WIDTH, 600);
    ctx.stroke();

    // Floor surface shading above 600
    ctx.fillStyle = '#321c17';
    ctx.fillRect(0, 520, CANVAS_WIDTH, 76);

    // 2. Round Window with Sunset Sky (upper right)
    const wx = 1050, wy = 190, wr = 75;
    ctx.save();
    ctx.beginPath();
    ctx.arc(wx, wy, wr, 0, Math.PI * 2);
    ctx.clip();

    const skyGrad = ctx.createLinearGradient(wx, wy - wr, wx, wy + wr);
    skyGrad.addColorStop(0, '#e64a19');
    skyGrad.addColorStop(0.35, '#ffb300');
    skyGrad.addColorStop(0.7, '#ec407a');
    skyGrad.addColorStop(1, '#006064');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(wx - wr, wy - wr, wr * 2, wr * 2);

    // Sea waves in window
    ctx.fillStyle = PALETTE.SEA_TEAL;
    ctx.fillRect(wx - wr, wy + 15, wr * 2, wr);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.lineWidth = 2;
    for (let wyWave = wy + 24; wyWave < wy + wr; wyWave += 12) {
        ctx.beginPath();
        ctx.moveTo(wx - wr, wyWave);
        ctx.quadraticCurveTo(wx, wyWave + 5 * Math.sin(time * 2.2 + wyWave), wx + wr, wyWave);
        ctx.stroke();
    }

    // Lighthouse silhouette
    ctx.fillStyle = '#212121';
    ctx.fillRect(wx + 12, wy - 35, 18, 52);
    ctx.beginPath();
    ctx.moveTo(wx + 7, wy - 35);
    ctx.lineTo(wx + 35, wy - 35);
    ctx.lineTo(wx + 21, wy - 55);
    ctx.closePath();
    ctx.fill();

    // Lamp glow at lighthouse top
    const lampGlow = ctx.createRadialGradient(wx + 21, wy - 46, 2, wx + 21, wy - 46, 22);
    lampGlow.addColorStop(0, 'rgba(255, 253, 231, 0.95)');
    lampGlow.addColorStop(1, 'rgba(255, 193, 7, 0)');
    ctx.fillStyle = lampGlow;
    ctx.beginPath();
    ctx.arc(wx + 21, wy - 46, 22, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    // Window brass & iron frame
    ctx.strokeStyle = '#3e2723';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(wx, wy, wr, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#ffb300';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(wx, wy, wr - 2, 0, Math.PI * 2);
    ctx.stroke();

    // 3. Wall Clock & Bookshelf
    // Wall clock
    ctx.fillStyle = '#26140c';
    ctx.beginPath();
    ctx.arc(640, 110, 32, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.LANTERN_BRASS;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = PALETTE.TEXT_CREAM;
    ctx.fillRect(638, 90, 4, 22);
    ctx.fillRect(638, 110, 16, 4);

    // Bookshelf
    ctx.fillStyle = '#4e342e';
    ctx.fillRect(60, 300, 180, 16);
    ctx.fillRect(60, 380, 180, 16);
    // Books on shelf
    ctx.fillStyle = '#b71c1c';
    ctx.fillRect(75, 340, 18, 40);
    ctx.fillStyle = '#1a237e';
    ctx.fillRect(96, 335, 15, 45);
    ctx.fillStyle = '#f57f17';
    ctx.fillRect(114, 345, 20, 35);

    // 4. Hearth Fire and Sleeping Cat
    // Hearth arch
    ctx.fillStyle = '#37474f';
    ctx.fillRect(60, 410, 160, 190);
    ctx.fillStyle = '#263238';
    ctx.fillRect(76, 440, 128, 160);
    
    // Fire glow
    const fireGlow = ctx.createRadialGradient(140, 540, 10, 140, 540, 130);
    fireGlow.addColorStop(0, `rgba(255, 112, 67, ${0.5 + 0.15 * Math.sin(time * 11)})`);
    fireGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = fireGlow;
    ctx.fillRect(60, 410, 160, 190);

    // Embers
    ctx.fillStyle = '#ff3d00';
    ctx.beginPath();
    ctx.arc(140, 570, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffea00';
    ctx.beginPath();
    ctx.arc(136, 566, 11, 0, Math.PI * 2);
    ctx.fill();

    // Sleeping cat curled beside hearth (on floor at y 580)
    ctx.fillStyle = '#bcaaa4';
    ctx.beginPath();
    ctx.ellipse(230, 585, 32, 20, 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(206, 575, 14, 0, Math.PI * 2);
    ctx.fill();
    // Striped markings
    ctx.strokeStyle = '#4e342e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(220, 568); ctx.lineTo(224, 592);
    ctx.moveTo(234, 570); ctx.lineTo(238, 596);
    ctx.stroke();

    // 5. Woven Rug in center floor
    ctx.fillStyle = '#5d4037';
    ctx.beginPath();
    ctx.ellipse(640, 570, 220, 60, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#795548';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(640, 570, 204, 52, 0, 0, Math.PI * 2);
    ctx.stroke();

    // 6. Sturdy Wooden Table
    ctx.fillStyle = '#4e342e';
    ctx.fillRect(380, 470, 200, 20);
    // Table legs
    ctx.fillStyle = '#3e2723';
    ctx.fillRect(405, 490, 16, 110);
    ctx.fillRect(539, 490, 16, 110);

    // 7. Sea-chest (bottom right, base at y 600, fully visible above dialogue bar)
    const chestX = 920, chestY = 490, chestW = 200, chestH = 110;
    ctx.fillStyle = '#4e342e';
    if (!flags.chestOpen) {
        ctx.fillRect(chestX, chestY, chestW, chestH);
        // Wood grain
        ctx.strokeStyle = '#3e2723';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(chestX + 30, chestY); ctx.lineTo(chestX + 30, chestY + chestH);
        ctx.moveTo(chestX + 110, chestY); ctx.lineTo(chestX + 110, chestY + chestH);
        ctx.moveTo(chestX + 170, chestY); ctx.lineTo(chestX + 170, chestY + chestH);
        ctx.stroke();

        // Brass bands & Padlock
        ctx.fillStyle = PALETTE.LANTERN_BRASS;
        ctx.fillRect(chestX, chestY, 14, chestH);
        ctx.fillRect(chestX + chestW - 14, chestY, 14, chestH);
        ctx.fillRect(chestX, chestY + 50, chestW, 14);

        ctx.fillStyle = '#ffd54f';
        ctx.fillRect(chestX + chestW / 2 - 12, chestY + 55, 24, 26);
        ctx.fillStyle = '#3e2723';
        ctx.beginPath();
        ctx.arc(chestX + chestW / 2, chestY + 55, 9, Math.PI, 0, false);
        ctx.stroke();
    } else {
        // Open chest with lid swung up behind
        ctx.fillStyle = '#2b1712';
        ctx.fillRect(chestX, chestY - 45, chestW, 45); // Lid tilted back up
        ctx.strokeStyle = PALETTE.LANTERN_BRASS;
        ctx.lineWidth = 2;
        ctx.strokeRect(chestX, chestY - 45, chestW, 45);

        ctx.fillStyle = '#4e342e';
        ctx.fillRect(chestX, chestY, chestW, chestH);
        ctx.fillStyle = '#fff8e1';
        ctx.fillRect(chestX + 12, chestY + 15, chestW - 24, 25);
    }

    // 8. Ayu (Character) standing on floor at y 600, height ~190px (from y 410 to 600)
    const ayu = scene.character;
    const bob = Math.sin(time * 3) * 3;
    ctx.save();
    ctx.translate(ayu.pos.x, ayu.pos.y + bob);

    ctx.shadowColor = '#ffecb3';
    ctx.shadowBlur = 14;

    // Dress (deep teal)
    ctx.fillStyle = ayu.palette.dress;
    ctx.beginPath();
    ctx.moveTo(-34, -10);
    ctx.lineTo(34, -10);
    ctx.lineTo(20, -170);
    ctx.lineTo(-20, -170);
    ctx.closePath();
    ctx.fill();

    // Apron (cream)
    ctx.fillStyle = ayu.palette.apron;
    ctx.fillRect(-16, -145, 32, 135);

    // Head & Face
    ctx.fillStyle = ayu.palette.skin;
    ctx.beginPath();
    ctx.arc(0, -170, 26, 0, Math.PI * 2);
    ctx.fill();

    // Rosy cheeks
    ctx.fillStyle = 'rgba(240, 98, 146, 0.38)';
    ctx.beginPath();
    ctx.arc(-9, -166, 5, 0, Math.PI * 2);
    ctx.arc(9, -166, 5, 0, Math.PI * 2);
    ctx.fill();

    // Eyes
    ctx.fillStyle = '#212121';
    ctx.beginPath();
    ctx.arc(-7, -172, 2.5, 0, Math.PI * 2);
    ctx.arc(7, -172, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // Hair & Bun
    ctx.fillStyle = ayu.palette.hair;
    ctx.beginPath();
    ctx.arc(0, -178, 28, Math.PI, 0);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, -200, 10, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    // 9. Takeables on scene
    scene.takeables.forEach(t => {
        ctx.save();
        ctx.shadowColor = t.color;
        ctx.shadowBlur = 12;
        ctx.fillStyle = t.color;
        ctx.beginPath();
        ctx.arc(t.pos.x, t.pos.y, t.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
    });

    // 10. Glowing Lens Crystal inside open chest if chestOpen and lens not yet taken
    if (flags.chestOpen && scene.takeables.some(t => t.id === 'lens')) {
        const lx = 1020, ly = 540;
        const crystalGlow = ctx.createRadialGradient(lx, ly, 2, lx, ly, 45);
        crystalGlow.addColorStop(0, 'rgba(255, 255, 255, 1)');
        crystalGlow.addColorStop(0.4, 'rgba(0, 229, 255, 0.9)');
        crystalGlow.addColorStop(1, 'rgba(0, 229, 255, 0)');
        ctx.fillStyle = crystalGlow;
        ctx.beginPath();
        ctx.arc(lx, ly, 45, 0, Math.PI * 2);
        ctx.fill();

        // Crystal gem
        ctx.fillStyle = '#e0f7fa';
        ctx.beginPath();
        ctx.arc(lx, ly, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#00e5ff';
        ctx.lineWidth = 3;
        ctx.stroke();

        // Star glint
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(lx, ly - 10); ctx.lineTo(lx + 3, ly - 3);
        ctx.lineTo(lx + 10, ly); ctx.lineTo(lx + 3, ly + 3);
        ctx.lineTo(lx, ly + 10); ctx.lineTo(lx - 3, ly + 3);
        ctx.lineTo(lx - 10, ly); ctx.lineTo(lx - 3, ly - 3);
        ctx.closePath();
        ctx.fill();
    }

    // 11. PROPER BRASS LANTERN ON TABLE (never a plain rectangle)
    // Rounded brass base, tapered glass chimney with bright vertical highlight, thin arched handle, wick knob.
    const lcx = 480, lcy = 425;
    ctx.save();

    // Lantern Glow if lit
    if (flags.lanternLit) {
        const litGlow = ctx.createRadialGradient(lcx, lcy, 5, lcx, lcy, 130);
        litGlow.addColorStop(0, 'rgba(255, 253, 231, 1)');
        litGlow.addColorStop(0.4, 'rgba(255, 213, 79, 0.85)');
        litGlow.addColorStop(1, 'rgba(255, 152, 0, 0)');
        ctx.fillStyle = litGlow;
        ctx.beginPath();
        ctx.arc(lcx, lcy, 130, 0, Math.PI * 2);
        ctx.fill();

        // Beam through window
        ctx.fillStyle = 'rgba(255, 245, 157, 0.35)';
        ctx.beginPath();
        ctx.moveTo(lcx, lcy);
        ctx.lineTo(CANVAS_WIDTH, 100);
        ctx.lineTo(CANVAS_WIDTH, 300);
        ctx.closePath();
        ctx.fill();
    }

    // Arched handle above chimney
    ctx.strokeStyle = '#ffb300';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(lcx, lcy - 30, 22, Math.PI, 0, false);
    ctx.stroke();

    // Top cap & wick knob
    ctx.fillStyle = '#ff8f00';
    ctx.fillRect(lcx - 12, lcy - 34, 24, 8);
    ctx.fillRect(lcx + 12, lcy - 12, 8, 8); // small wick knob

    // Tapered glass chimney
    const glassGrad = ctx.createLinearGradient(lcx - 20, lcy - 26, lcx + 20, lcy + 20);
    glassGrad.addColorStop(0, 'rgba(255, 248, 225, 0.85)');
    glassGrad.addColorStop(0.5, 'rgba(255, 236, 179, 0.6)');
    glassGrad.addColorStop(1, 'rgba(255, 224, 130, 0.85)');
    ctx.fillStyle = glassGrad;
    ctx.beginPath();
    ctx.moveTo(lcx - 12, lcy - 26);
    ctx.lineTo(lcx + 12, lcy - 26);
    ctx.lineTo(lcx + 18, lcy + 16);
    ctx.lineTo(lcx - 18, lcy + 16);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#ffb300';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Bright vertical highlight on glass
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.fillRect(lcx - 8, lcy - 20, 6, 32);

    // Rounded brass base
    ctx.fillStyle = PALETTE.LANTERN_BRASS;
    ctx.beginPath();
    ctx.ellipse(lcx, lcy + 22, 24, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ff8f00';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.restore();

    // 12. Hotspots & Labels (strictly within y 0 to 600)
    const pulse = (Math.sin(time * Math.PI * 2 / HOTSPOT_PULSE_PERIOD) + 1) / 2;
    scene.hotspots.forEach(h => {
        const isHovered = hoveredHotspot && hoveredHotspot.id === h.id;
        ctx.strokeStyle = isHovered ? '#ffffff' : `rgba(255, 215, 0, ${0.45 + pulse * 0.45})`;
        ctx.lineWidth = isHovered ? 4 : 3;

        if (h.shape === 'circle') {
            ctx.beginPath();
            ctx.arc(h.cx, h.cy, h.r + (isHovered ? 8 : 3), 0, Math.PI * 2);
            ctx.stroke();

            drawHotspotChip(ctx, h.label, h.cx, h.cy + h.r + 22);
        } else {
            ctx.strokeRect(h.x - 3, h.y - 3, h.w + 6, h.h + 6);

            drawHotspotChip(ctx, h.label, h.x + h.w / 2, h.y + h.h + 22);
        }
    });
}

function drawHotspotChip(ctx, textStr, x, y) {
    ctx.font = 'bold 15px sans-serif';
    const metrics = ctx.measureText(textStr);
    const padX = 12, padY = 5;
    const w = metrics.width + padX * 2;
    const h = 22;

    // Ensure chip doesn't exceed y 600
    const chipY = Math.min(y, 588);

    ctx.fillStyle = 'rgba(20, 10, 6, 0.9)';
    ctx.fillRect(x - w / 2, chipY - h / 2, w, h);
    ctx.strokeStyle = 'rgba(255, 179, 0, 0.7)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x - w / 2, chipY - h / 2, w, h);

    ctx.fillStyle = PALETTE.TEXT_CREAM;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(textStr, x, chipY);
    ctx.textBaseline = 'alphabetic';
}

export function drawDialogue(ctx, world) {
    const { dialogue } = world;
    const y = CANVAS_HEIGHT - DIALOGUE_BAR_HEIGHT - INVENTORY_STRIP_HEIGHT; // y = 600

    ctx.fillStyle = 'rgba(20, 10, 6, 0.95)';
    ctx.fillRect(0, y, CANVAS_WIDTH, DIALOGUE_BAR_HEIGHT);
    ctx.strokeStyle = 'rgba(255, 179, 0, 0.6)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(CANVAS_WIDTH, y);
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.font = 'bold 20px serif';
    ctx.fillStyle = PALETTE.LANTERN_BRASS;
    ctx.fillText(dialogue.speaker, 60, y + 32);

    ctx.font = '18px sans-serif';
    ctx.fillStyle = PALETTE.TEXT_CREAM;

    const maxWidth = CANVAS_WIDTH - 120;
    const words = dialogue.text.split(' ');
    let line = '';
    let lines = [];
    for (let word of words) {
        let testLine = line + word + ' ';
        if (ctx.measureText(testLine).width > maxWidth && line.length > 0) {
            lines.push(line);
            line = word + ' ';
        } else {
            line = testLine;
        }
    }
    lines.push(line);

    lines.slice(0, 2).forEach((l, i) => {
        ctx.fillText(l, 60, y + 62 + i * 24);
    });
}

export function drawInventory(ctx, world) {
    const items = world.inventory.listItems();
    const selected = world.inventory.getSelected();
    const startX = (CANVAS_WIDTH - (4 * (INVENTORY_SLOT_SIZE + 20))) / 2;
    const invY = CANVAS_HEIGHT - INVENTORY_STRIP_HEIGHT; // y = 720

    ctx.fillStyle = '#140a06';
    ctx.fillRect(0, invY, CANVAS_WIDTH, INVENTORY_STRIP_HEIGHT);
    ctx.strokeStyle = '#4e342e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, invY);
    ctx.lineTo(CANVAS_WIDTH, invY);
    ctx.stroke();

    items.forEach((item, i) => {
        const x = startX + i * (INVENTORY_SLOT_SIZE + 20);
        const y = invY + 5;
        const isSelected = selected && item && selected.id === item.id;

        ctx.fillStyle = '#26140c';
        ctx.fillRect(x, y, INVENTORY_SLOT_SIZE, INVENTORY_SLOT_SIZE);

        ctx.strokeStyle = isSelected ? '#ffea00' : PALETTE.LANTERN_BRASS;
        ctx.lineWidth = isSelected ? 4 : 2;
        ctx.strokeRect(x, y, INVENTORY_SLOT_SIZE, INVENTORY_SLOT_SIZE);

        if (item) {
            ctx.fillStyle = item.color;
            ctx.beginPath();
            ctx.arc(x + INVENTORY_SLOT_SIZE / 2, y + INVENTORY_SLOT_SIZE / 2 - 8, 16, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#3e2723';
            ctx.lineWidth = 2;
            ctx.stroke();

            ctx.fillStyle = PALETTE.TEXT_CREAM;
            ctx.font = 'bold 12px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(item.displayName, x + INVENTORY_SLOT_SIZE / 2, y + INVENTORY_SLOT_SIZE - 6);
        }
    });
}

export function drawTitle(ctx) {
    ctx.fillStyle = '#0f0805';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    const bgGlow = ctx.createRadialGradient(CANVAS_WIDTH/2, CANVAS_HEIGHT/2, 60, CANVAS_WIDTH/2, CANVAS_HEIGHT/2, 650);
    bgGlow.addColorStop(0, 'rgba(93, 64, 55, 0.45)');
    bgGlow.addColorStop(1, 'rgba(15, 8, 5, 1)');
    ctx.fillStyle = bgGlow;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.LANTERN_BRASS;
    ctx.font = 'bold 88px serif';
    ctx.fillText('Rumah Lentera', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 120);

    ctx.font = '26px sans-serif';
    ctx.fillStyle = PALETTE.TEXT_CREAM;
    ctx.fillText('The lantern has gone dark, and the storm approaches.', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 30);
    
    ctx.font = '20px sans-serif';
    ctx.fillStyle = '#bcaaa4';
    ctx.fillText('Explore the room, uncover clues, and restore the beacon.', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 20);

    const pulse = Math.abs(Math.sin(Date.now() / 400));
    ctx.font = 'bold 28px serif';
    ctx.fillStyle = `rgba(255, 213, 7, ${0.6 + pulse * 0.4})`;
    ctx.fillText('CLICK OR PRESS ENTER TO BEGIN', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 130);
}

export function drawWin(ctx, world) {
    ctx.fillStyle = 'rgba(15, 8, 5, 0.92)';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    const winBeam = ctx.createLinearGradient(480, 430, 1280, 100);
    winBeam.addColorStop(0, 'rgba(255, 235, 59, 0.6)');
    winBeam.addColorStop(1, 'rgba(255, 193, 7, 0.05)');
    ctx.fillStyle = winBeam;
    ctx.beginPath();
    ctx.moveTo(480, 460);
    ctx.lineTo(1280, 0);
    ctx.lineTo(1280, 500);
    ctx.closePath();
    ctx.fill();

    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.SKY_GOLD;
    ctx.font = 'bold 64px serif';
    ctx.fillText('Light Restored!', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 120);

    ctx.font = '24px sans-serif';
    ctx.fillStyle = PALETTE.TEXT_CREAM;
    ctx.fillText('The beacon shines across the stormy sea, guiding the fishing boats safely home.', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 50);

    const score = calculateScore(world);
    ctx.font = '30px sans-serif';
    ctx.fillStyle = PALETTE.LANTERN_BRASS;
    ctx.fillText(`Final Score: ${score}`, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 20);
    
    ctx.font = '18px sans-serif';
    ctx.fillStyle = '#bcaaa4';
    ctx.fillText(`Clicks: ${world.stats.clicks}  |  Time: ${world.stats.elapsedTime.toFixed(1)}s`, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 65);

    const pulse = Math.abs(Math.sin(Date.now() / 400));
    ctx.font = 'bold 24px serif';
    ctx.fillStyle = `rgba(255, 235, 59, ${0.6 + pulse * 0.4})`;
    ctx.fillText('PRESS R TO PLAY AGAIN', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 150);
}
