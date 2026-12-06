import { createScene } from './scene.js';
import { createInventory, ITEMS } from './inventory.js';
import { HOTSPOT_IDS } from './config.js';

export const PHASE = {
    TITLE: 'title',
    PLAYING: 'playing',
    WON: 'won'
};

export function createWorld(seed) {
    const scene = createScene(seed);
    const inventory = createInventory();

    const world = {
        phase: PHASE.TITLE,
        scene,
        inventory,
        dialogue: {
            speaker: 'Ayu',
            text: 'The lantern has gone dark and the storm is coming... the boats need the light tonight.'
        },
        log: [],
        flags: {
            lanternOiled: false,
            chestOpen: false,
            crystalFitted: false,
            lanternLit: false,
            keyNoticed: false
        },
        stats: {
            clicks: 0,
            startTime: 0,
            elapsedTime: 0
        },
        hoveredHotspot: null,
        seed
    };

    return world;
}

export function setDialogue(world, speaker, text) {
    world.dialogue = { speaker, text };
    world.log.push({ speaker, text });
    if (world.log.length > 4) {
        world.log.shift();
    }
}

export function getLanternHint(world) {
    if (!world.flags.lanternOiled) {
        if (world.inventory.hasItem('oil')) {
            return "Select the oil flask in your inventory and use it on the lantern.";
        }
        return "It needs oil for the wick. Ayu remembers an oil flask on the shelf.";
    }
    if (!world.flags.crystalFitted) {
        return "The wick is oiled, but it needs the lens crystal from the sea-chest to focus the beam.";
    }
    return "It is ready to be lit now!";
}

export function calculateScore(world) {
    const base = 1000;
    const clickBonus = Math.max(0, 500 - world.stats.clicks * 10);
    const timeBonus = Math.max(0, 1000 - Math.floor(world.stats.elapsedTime * 2));
    return base + clickBonus + timeBonus;
}

export function handleClick(world, pt) {
    if (world.phase !== PHASE.PLAYING) return;

    world.stats.clicks++;

    // 1. Check takeables
    const itemAt = world.scene.getTakeableAt(pt.x, pt.y);
    if (itemAt) {
        if (itemAt.id === 'key') {
            if (world.flags.keyNoticed) {
                world.inventory.addItem(ITEMS.KEY);
                world.scene.takeables = world.scene.takeables.filter(t => t.id !== 'key');
                setDialogue(world, 'Ayu', "The small brass key from the windowsill. This should open the sea-chest.");
                return;
            }
        } else if (itemAt.id === 'oil') {
            world.inventory.addItem(ITEMS.OIL);
            world.scene.takeables = world.scene.takeables.filter(t => t.id !== 'oil');
            setDialogue(world, 'Ayu', "A flask of lamp oil. The lantern's wick must be bone-dry by now.");
            return;
        } else if (itemAt.id === 'lens') {
            world.inventory.addItem(ITEMS.LENS);
            world.scene.takeables = world.scene.takeables.filter(t => t.id !== 'lens');
            setDialogue(world, 'Ayu', "The lens crystal! With this, the lantern's light will reach miles out to sea.");
            return;
        }
    }

    // 2. Check hotspots
    const hotspot = world.scene.getHotspotAt(pt.x, pt.y);
    const selected = world.inventory.getSelected();

    if (hotspot) {
        if (hotspot.id === HOTSPOT_IDS.WINDOW) {
            setDialogue(world, 'Ayu', "The sun is dipping below the horizon. The lighthouse stands dark against the gathering storm.");
            if (!world.flags.keyNoticed) {
                world.flags.keyNoticed = true;
                setDialogue(world, 'Ayu', "Wait, what's this? A small brass key is sitting right here on the sill.");
            }
        } else if (hotspot.id === HOTSPOT_IDS.CHEST) {
            if (!world.flags.chestOpen) {
                if (selected && selected.id === 'key') {
                    world.flags.chestOpen = true;
                    world.inventory.removeItem('key');
                    world.scene.takeables.push({
                        id: 'lens',
                        label: 'Lens Crystal',
                        pos: { x: 1020, y: 540 },
                        r: 20,
                        color: '#e0f7fa'
                    });
                    setDialogue(world, 'Ayu', "The key fits! The chest creaks open, revealing the heavy lens crystal inside.");
                } else if (selected) {
                    setDialogue(world, 'Ayu', "That item doesn't seem to open the locked sea-chest. Maybe the brass key?");
                } else {
                    setDialogue(world, 'Ayu', "It's a heavy sea-chest, bound with brass. It's locked and needs a small brass key.");
                }
            } else {
                setDialogue(world, 'Ayu', "The chest is open. I've found what I needed inside.");
            }
        } else if (hotspot.id === HOTSPOT_IDS.LANTERN) {
            if (selected && selected.id === 'oil' && !world.flags.lanternOiled) {
                world.flags.lanternOiled = true;
                world.inventory.removeItem('oil');
                setDialogue(world, 'Ayu', "I've filled the reservoir. I can see the wick drinking up the oil.");
            } else if (selected && selected.id === 'lens' && world.flags.lanternOiled && !world.flags.crystalFitted) {
                world.flags.crystalFitted = true;
                world.inventory.removeItem('lens');
                setDialogue(world, 'Ayu', "The crystal fits perfectly into the housing. Now the light has somewhere to shine.");
            } else if (selected && selected.id === 'key') {
                setDialogue(world, 'Ayu', "The key won't help light the lantern. It needs oil first, then the crystal.");
            } else if (selected) {
                setDialogue(world, 'Ayu', "That item isn't useful for the lantern right now.");
            } else if (world.flags.lanternOiled && world.flags.crystalFitted) {
                world.flags.lanternLit = true;
                world.phase = PHASE.WON;
                setDialogue(world, 'Ayu', "There! The lantern is lit! Its beam sweeps out across the dark water to guide them home.");
            } else {
                if (!world.flags.lanternOiled && world.inventory.hasItem('oil')) {
                    setDialogue(world, 'Ayu', "Select the oil flask in your inventory and use it on the lantern.");
                } else {
                    setDialogue(world, 'Ayu', getLanternHint(world));
                }
            }
        }
        return;
    }

    // 3. Click empty space: clear inventory selection
    world.inventory.clearSelection();
}

export function startGame(world) {
    world.phase = PHASE.PLAYING;
    world.stats.startTime = Date.now();
    world.stats.elapsedTime = 0;
    setDialogue(world, 'Ayu', "The lantern has gone dark and the storm is coming... I must light it before it's too late.");
}

export function restartGame(world) {
    const newWorld = createWorld(world.seed);
    Object.assign(world, newWorld);
    world.phase = PHASE.PLAYING;
    world.stats.startTime = Date.now();
    setDialogue(world, 'Ayu', "The storm is coming again. I must be quick this time.");
}
