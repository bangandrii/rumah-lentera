export function createInput(canvas) {
    const keys = {};
    let mousePos = { x: 0, y: 0 };
    let lastClick = null;
    let justPressed = {};

    const handleKey = (e, isDown) => {
        keys[e.code] = isDown;
        if (isDown) justPressed[e.code] = true;

        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
            if (document.activeElement === canvas || document.activeElement === document.body) {
                e.preventDefault();
            }
        }
    };

    window.addEventListener('keydown', (e) => handleKey(e, true));
    window.addEventListener('keyup', (e) => handleKey(e, false));

    canvas.addEventListener('mousemove', (e) => {
        const rect = canvas.getBoundingClientRect();
        mousePos.x = e.clientX - rect.left;
        mousePos.y = e.clientY - rect.top;
    });

    canvas.addEventListener('mousedown', (e) => {
        const rect = canvas.getBoundingClientRect();
        lastClick = {
            x: e.clientX - rect.left,
            y: e.clientY - rect.top
        };
    });

    return {
        isKeyDown: (code) => !!keys[code],
        wasConfirmPressed: () => {
            const val = !!justPressed['Enter'];
            delete justPressed['Enter'];
            return val;
        },
        wasRestartPressed: () => {
            const val = !!justPressed['KeyR'];
            delete justPressed['KeyR'];
            return val;
        },
        getMousePos: () => ({ ...mousePos }),
        consumeLastClick: () => {
            const click = lastClick;
            lastClick = null;
            return click;
        },
        clearJustPressed: () => {
            justPressed = {};
        }
    };
}
