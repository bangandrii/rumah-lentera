import { PALETTE, HOTSPOT_IDS } from './config.js';
import { createRandom } from './random.js';

export function createScene(seed) {
    const rng = createRandom(seed);

    const character = {
        name: 'Ayu',
        displayName: 'Ayu',
        pos: { x: 340, y: 600 },
        palette: {
            dress: PALETTE.AYU_DRESS,
            apron: PALETTE.AYU_APRON,
            hair: PALETTE.AYU_HAIR,
            skin: PALETTE.AYU_SKIN
        },
        idleBob: 0
    };

    const hotspots = [
        {
            id: HOTSPOT_IDS.LANTERN,
            label: 'Brass Lantern',
            shape: 'circle',
            cx: 480, cy: 425, r: 45,
            examine: 'The great brass lantern on the sturdy wooden table. It needs oil and a lens to guide the ships.'
        },
        {
            id: HOTSPOT_IDS.CHEST,
            label: 'Sea-chest',
            shape: 'rect',
            x: 920, y: 490, w: 200, h: 110,
            examine: 'A heavy wooden sea-chest bound with brass. It is locked tight.'
        },
        {
            id: HOTSPOT_IDS.WINDOW,
            label: 'Round Window',
            shape: 'circle',
            cx: 1050, cy: 190, r: 75,
            examine: 'The storm clouds gather over the deep teal sea.'
        }
    ];

    const takeables = [
        {
            id: 'key',
            label: 'Small Brass Key',
            pos: { x: 1050, y: 245 },
            r: 12,
            color: PALETTE.LANTERN_BRASS
        },
        {
            id: 'oil',
            label: 'Oil Flask',
            pos: { x: 160, y: 300 },
            r: 18,
            color: '#a1887f'
        }
    ];

    const decorations = [
        { name: 'Wall Clock', x: 640, y: 110 },
        { name: 'Woven Rug', x: 640, y: 550 },
        { name: 'Sleeping Cat', x: 230, y: 580 },
        { name: 'Bookshelf', x: 160, y: 320 },
        { name: 'Hearth', x: 220, y: 450 }
    ];

    return {
        name: 'Cottage Interior',
        description: 'A cozy stone cottage overlooking the cliffside, filled with the scent of salt and woodsmoke.',
        character,
        hotspots,
        takeables,
        decorations,

        getHotspotAt: (x, y) => {
            for (const h of hotspots) {
                if (h.shape === 'circle') {
                    const dx = x - h.cx;
                    const dy = y - h.cy;
                    if (Math.sqrt(dx * dx + dy * dy) <= h.r) return h;
                } else if (h.shape === 'rect') {
                    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
                }
            }
            return null;
        },

        getTakeableAt: (x, y) => {
            for (const t of takeables) {
                const dx = x - t.pos.x;
                const dy = y - t.pos.y;
                if (Math.sqrt(dx * dx + dy * dy) <= t.r) return t;
            }
            return null;
        }
    };
}
