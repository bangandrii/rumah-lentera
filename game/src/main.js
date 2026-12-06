import { CANVAS_WIDTH, CANVAS_HEIGHT, PHYSICS_STEP, INVENTORY_STRIP_HEIGHT, INVENTORY_SLOT_SIZE } from './config.js';
import { createInput } from './input.js';
import { createWorld, handleClick, startGame, restartGame, PHASE } from './world.js';
import { drawWorld, drawDialogue, drawInventory, drawTitle, drawWin } from './render.js';
import { stageShot } from './shots.js';
import { hashString } from './random.js';

document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('game');
    const ctx = canvas.getContext('2d');
    const input = createInput(canvas);

    const urlParams = new URLSearchParams(window.location.search);
    const shotName = urlParams.get('shot');
    const seed = hashString(urlParams.get('seed') || Math.random().toString());

    let world = createWorld(seed);
    let audioCtx = null;

    function initAudio() {
        if (audioCtx) return;
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }

    function playSound(freqs, duration, type = 'sine') {
        if (!audioCtx) return;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = type;
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        
        const now = audioCtx.currentTime;
        freqs.forEach((f, i) => {
            osc.frequency.setValueAtTime(f, now + (i * duration / freqs.length));
        });
        
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
        
        osc.start();
        osc.stop(now + duration);
    }

    if (shotName) {
        world = stageShot(shotName);
        render(0);
        return;
    }

    let lastTime = performance.now();
    let accumTime = 0;

    function loop(now) {
        const dt = (now - lastTime) / 1000;
        lastTime = now;
        accumTime += dt;

        while (accumTime >= PHYSICS_STEP) {
            update(PHYSICS_STEP);
            accumTime -= PHYSICS_STEP;
        }

        render(now / 1000);
        requestAnimationFrame(loop);
    }

    function update(dt) {
        const mousePos = input.getMousePos();
        
        // Track hovered hotspot from mouse position each frame so its glow follows cursor
        if (world.phase === PHASE.PLAYING) {
            world.hoveredHotspot = world.scene.getHotspotAt(mousePos.x, mousePos.y);
        } else {
            world.hoveredHotspot = null;
        }

        if (world.phase === PHASE.TITLE) {
            if (input.wasConfirmPressed()) {
                initAudio();
                startGame(world);
            }
        } else if (world.phase === PHASE.PLAYING) {
            world.stats.elapsedTime += dt;
        } else if (world.phase === PHASE.WON) {
            if (input.wasRestartPressed()) {
                restartGame(world);
            }
        }

        const click = input.consumeLastClick();
        if (click) {
            initAudio();
            if (world.phase === PHASE.TITLE) {
                startGame(world);
            } else if (world.phase === PHASE.WON) {
                if (click.y >= CANVAS_HEIGHT / 2 + 120 && click.y <= CANVAS_HEIGHT / 2 + 180) {
                    restartGame(world);
                }
            } else if (world.phase === PHASE.PLAYING) {
                // Check inventory strip click (selecting or deselecting items)
                if (click.y > CANVAS_HEIGHT - INVENTORY_STRIP_HEIGHT) {
                    const startX = (CANVAS_WIDTH - (4 * (INVENTORY_SLOT_SIZE + 24))) / 2;
                    const slotWidth = INVENTORY_SLOT_SIZE + 24;
                    const idx = Math.floor((click.x - startX) / slotWidth);
                    if (idx >= 0 && idx < 4) {
                        world.inventory.selectItem(idx);
                        playSound([440, 550], 0.05);
                    }
                } else {
                    const oldInvSize = world.inventory.listItems().filter(x => x).length;
                    const oldLit = world.flags.lanternLit;
                    
                    handleClick(world, click);
                    
                    const newInvSize = world.inventory.listItems().filter(x => x).length;
                    if (newInvSize > oldInvSize) {
                        playSound([523, 659, 784], 0.25); // Item pickup chime
                    } else if (world.flags.lanternLit && !oldLit) {
                        playSound([523, 659, 783, 1046], 0.6); // Win chord
                    } else {
                        playSound([300], 0.04); // Standard click
                    }
                }
            }
        }
    }

    function render(time) {
        ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

        if (world.phase === PHASE.TITLE) {
            drawTitle(ctx);
        } else {
            drawWorld(ctx, world, time);
            drawDialogue(ctx, world);
            drawInventory(ctx, world);
            if (world.phase === PHASE.WON) {
                drawWin(ctx, world);
            }
        }
    }

    requestAnimationFrame(loop);
});
