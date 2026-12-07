import { chmodSync, cpSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps, DossierError, DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES, GAME_PATH_MAX_BYTES } from './vendor/makefun-game.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const outputDir = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');

const PNG_MAGIC = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const JPEG_MAGIC = [0xff, 0xd8, 0xff];
const IMAGE_NAME_RE = /^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/;

function validateOutputTree(outDir: string): string[] {
    const refusals: string[] = [];

    const gameDir = join(outDir, 'game');
    if (!existsSync(gameDir)) {
        refusals.push('game/: missing');
    } else {
        const gSt = lstatSync(gameDir);
        if (!gSt.isDirectory()) {
            refusals.push('game/: not a directory');
        } else {
            const indexHtmlPath = join(gameDir, 'index.html');
            if (!existsSync(indexHtmlPath)) {
                refusals.push('game/index.html: missing');
            } else {
                const iSt = lstatSync(indexHtmlPath);
                if (iSt.size > 1024 * 1024) {
                    refusals.push(`game/index.html: over 1 MiB (${iSt.size} bytes)`);
                }
            }

            // Walk game/
            let fileCount = 0;
            let totalBytes = 0;
            const stack = [''];
            while (stack.length > 0) {
                const rel = stack.pop()!;
                const abs = rel === '' ? gameDir : join(gameDir, rel);
                let entries;
                try {
                    entries = readdirSync(abs, { withFileTypes: true });
                } catch {
                    continue;
                }
                for (const e of entries) {
                    fileCount++;
                    const pathRel = rel === '' ? e.name : `${rel}/${e.name}`;
                    if (Buffer.byteLength(pathRel, 'utf8') > 1000) {
                        refusals.push(`game/${pathRel}: path over 1000 bytes`);
                    }
                    const itemAbs = join(abs, e.name);
                    let st;
                    try {
                        st = lstatSync(itemAbs);
                    } catch {
                        continue;
                    }
                    if (st.isSymbolicLink() || !st.isFile() && !st.isDirectory()) {
                        refusals.push(`game/${pathRel}: a symbolic link or special file`);
                    }
                    if (st.isDirectory()) {
                        stack.push(pathRel);
                    } else if (st.isFile()) {
                        totalBytes += st.size;
                    }
                }
            }
            if (fileCount > 993) {
                refusals.push(`game/: more than 993 files and directories (${fileCount})`);
            }
            if (totalBytes > 50331648) {
                refusals.push(`game/: files over 48 MiB in total (${totalBytes} bytes)`);
            }
        }
    }

    const screenshotsDir = join(outDir, 'screenshots');
    if (!existsSync(screenshotsDir)) {
        refusals.push('screenshots/: missing');
    } else {
        const sSt = lstatSync(screenshotsDir);
        if (!sSt.isDirectory()) {
            refusals.push('screenshots/: not a directory');
        } else {
            let shots;
            try {
                shots = readdirSync(screenshotsDir, { withFileTypes: true })
                    .filter(e => e.isFile() && !e.name.startsWith('.'))
                    .map(e => e.name);
            } catch {
                shots = [];
            }
            if (shots.length === 0) {
                refusals.push('screenshots/: holding no image');
            } else if (shots.length > 4) {
                refusals.push(`screenshots/: more than 4 images (${shots.length})`);
            }
            for (const shot of shots) {
                if (!IMAGE_NAME_RE.test(shot)) {
                    refusals.push(`screenshots/${shot}: name not letters, digits and . _ - of 1 to 128 characters or starts with . or -`);
                }
                const shotPath = join(screenshotsDir, shot);
                let shotSz = 0;
                let shotBytes = new Uint8Array(0);
                try {
                    const st = lstatSync(shotPath);
                    shotSz = st.size;
                    shotBytes = new Uint8Array(readFileSync(shotPath));
                } catch {
                    continue;
                }
                if (shotSz > 262144) {
                    refusals.push(`screenshots/${shot}: over 256 KiB (${shotSz} bytes)`);
                }
                const isPng = PNG_MAGIC.every((b, i) => shotBytes[i] === b);
                const isJpeg = JPEG_MAGIC.every((b, i) => shotBytes[i] === b);
                if (!isPng && !isJpeg) {
                    refusals.push(`screenshots/${shot}: first bytes neither PNG nor JPEG`);
                }
            }
        }
    }

    return refusals;
}

function makeWritable(targetPath: string) {
    try {
        const st = lstatSync(targetPath);
        if (st.isDirectory()) {
            chmodSync(targetPath, 0o755);
            for (const item of readdirSync(targetPath)) {
                makeWritable(join(targetPath, item));
            }
        } else {
            chmodSync(targetPath, 0o644);
        }
    } catch {
        // ignore
    }
}

function setPermissions(targetPath: string) {
    try {
        const st = lstatSync(targetPath);
        if (st.isDirectory()) {
            try {
                chmodSync(targetPath, 0o755);
            } catch {
                // ignore
            }
            for (const item of readdirSync(targetPath)) {
                setPermissions(join(targetPath, item));
            }
        } else if (st.isFile()) {
            try {
                chmodSync(targetPath, 0o644);
            } catch {
                // ignore
            }
        }
    } catch {
        // ignore
    }
}

console.log(`[Rumah Lentera] Building dossier into ${outputDir}...`);

try {
    if (existsSync(outputDir)) {
        for (const entry of readdirSync(outputDir)) {
            const entryPath = join(outputDir, entry);
            try {
                rmSync(entryPath, { recursive: true, force: true });
            } catch {
                try {
                    makeWritable(entryPath);
                    rmSync(entryPath, { recursive: true, force: true });
                } catch {
                    // ignore if it still cannot be removed
                }
            }
        }
    }
    mkdirSync(outputDir, { recursive: true });

    const srcGameDir = join(__dirname, 'game');
    const destGameDir = join(outputDir, 'game');
    if (!existsSync(srcGameDir)) {
        console.error('Refusal: game/ missing or not a directory');
        process.exit(1);
    }
    cpSync(srcGameDir, destGameDir, { recursive: true });

    const srcScreenshotsDir = join(__dirname, 'screenshots');
    const destScreenshotsDir = join(outputDir, 'screenshots');
    mkdirSync(destScreenshotsDir, { recursive: true });
    if (existsSync(srcScreenshotsDir)) {
        cpSync(srcScreenshotsDir, destScreenshotsDir, { recursive: true });
    }

    const caps: DossierCaps = {
        text_max_bytes: 163840,
        screenshots: { max: 4, max_bytes: 262144 },
        game_max_files: 993,
        game_max_bytes: 50331648,
        game_path_max_bytes: GAME_PATH_MAX_BYTES
    };

    const dossierBytes = buildDossier(outputDir, caps);
    const dossierPath = join(outputDir, 'dossier.json');
    writeFileSync(dossierPath, dossierBytes);

    const refusals = validateOutputTree(outputDir);
    if (refusals.length > 0) {
        for (const refusal of refusals) {
            console.error(`DossierRefusal: ${refusal}`);
        }
        process.exit(1);
    }

    try {
        for (const entry of readdirSync(outputDir)) {
            setPermissions(join(outputDir, entry));
        }
    } catch {
        // ignore
    }

    console.log(`[Rumah Lentera] Successfully built dossier.json (${dossierBytes.length} bytes).`);
} catch (err) {
    if (err instanceof DossierError) {
        console.error(`DossierRefusal [${err.limit || 'general'}]: ${err.message}`);
        process.exit(1);
    } else {
        throw err;
    }
}
