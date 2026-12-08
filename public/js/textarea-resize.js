import { prepare, layout } from 'https://esm.sh/@chenglou/pretext';

const ta = document.getElementById('draft-content');

if (ta) {
    try {
        prepare(ta);

        const resize = () => { try { layout(ta); } catch {} };

        ta.addEventListener('input', resize);
        window.addEventListener('resize', resize);

        resize();

        window.__resizeTextarea = resize;
    } catch {
        // Pretext may fail if CodeMirror hides the textarea — safe to ignore
    }
}
