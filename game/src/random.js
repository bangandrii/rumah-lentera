/**
 * Simple seeded random number generator (LCG)
 */
export function createRandom(seed) {
    let state = seed % 2147483647;
    if (state <= 0) state += 2147483646;

    const next = () => {
        state = (state * 48271) % 2147483647;
        return (state - 1) / 2147483646;
    };

    return {
        nextFloat: () => next(),
        floatInRange: (min, max) => min + next() * (max - min),
        intInRange: (min, max) => Math.floor(min + next() * (max - min + 1)),
        pick: (arr) => arr[Math.floor(next() * arr.length)]
    };
}

/**
 * Hashes a string into a numeric seed
 */
export function hashString(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        const char = str.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash |= 0; // Convert to 32bit integer
    }
    return Math.abs(hash);
}
