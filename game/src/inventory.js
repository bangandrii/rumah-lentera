import { PALETTE } from './config.js';

export const ITEMS = {
    KEY: {
        id: 'key',
        displayName: 'Brass Key',
        description: 'A small, ornate key that likely opens a chest.',
        color: PALETTE.LANTERN_BRASS
    },
    OIL: {
        id: 'oil',
        displayName: 'Oil Flask',
        description: 'A flask of thick lamp oil.',
        color: '#a1887f'
    },
    LENS: {
        id: 'lens',
        displayName: 'Lens Crystal',
        description: 'A heavy glass crystal that focuses the lantern light.',
        color: '#e0f7fa'
    }
};

export function createInventory() {
    const slots = [null, null, null, null];
    let selectedId = null;

    return {
        addItem: (item) => {
            const emptySlot = slots.indexOf(null);
            if (emptySlot !== -1) {
                slots[emptySlot] = item;
                return true;
            }
            return false;
        },
        removeItem: (id) => {
            const index = slots.findIndex(s => s && s.id === id);
            if (index !== -1) {
                slots[index] = null;
                if (selectedId === id) selectedId = null;
                return true;
            }
            return false;
        },
        hasItem: (id) => slots.some(s => s && s.id === id),
        listItems: () => [...slots],
        selectItem: (idOrIndex) => {
            let id;
            if (typeof idOrIndex === 'number') {
                const item = slots[idOrIndex];
                id = item ? item.id : null;
            } else {
                id = idOrIndex;
            }

            if (selectedId === id) {
                selectedId = null;
            } else {
                selectedId = id;
            }
        },
        getSelected: () => slots.find(s => s && s.id === selectedId),
        clearSelection: () => { selectedId = null; }
    };
}
