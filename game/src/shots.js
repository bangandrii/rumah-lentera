import { createWorld, handleClick, startGame, PHASE, setDialogue } from './world.js';

export function stageShot(name) {
    const world = createWorld(1);
    
    if (name === 'start') {
        world.phase = PHASE.TITLE;
        return world;
    }

    // Common setup for all play shots
    startGame(world);

    if (name === 'play') {
        // Notice key at round window
        handleClick(world, { x: 1050, y: 190 }); 
        // Pick up key from windowsill
        handleClick(world, { x: 1050, y: 245 });
        // Pick up oil from shelf
        handleClick(world, { x: 160, y: 300 });
        // Click lantern for hint
        handleClick(world, { x: 480, y: 425 });
        return world;
    }

    if (name === 'chest') {
        // notice key
        handleClick(world, { x: 1050, y: 190 }); 
        // pick key
        handleClick(world, { x: 1050, y: 245 });
        // pick oil
        handleClick(world, { x: 160, y: 300 });
        // Select key in inventory (index 0)
        world.inventory.selectItem(0);
        // Open chest
        handleClick(world, { x: 1020, y: 540 });
        return world;
    }

    if (name === 'finish') {
        world.phase = PHASE.WON;
        world.flags.keyNoticed = true;
        world.flags.chestOpen = true;
        world.flags.lanternOiled = true;
        world.flags.crystalFitted = true;
        world.flags.lanternLit = true;
        world.stats.clicks = 9;
        world.stats.elapsedTime = 74.0;
        setDialogue(world, 'Ayu', "There! The lantern is lit! Its beam sweeps out across the dark water to guide them home.");
        return world;
    }

    return world;
}
