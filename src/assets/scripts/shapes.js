// Healthbar pieces drawn on the 1354x160 (@2x) canvas. Positions match the old PNG templates.
const rgb = (c, k = 0, a = 1) => {
    // k > 0 lightens towards white, k < 0 darkens towards black
    const t = k > 0 ? 255 : 0;
    const m = v => Math.round(v + (t - v) * Math.abs(k));
    return `rgba(${m(c.r)}, ${m(c.g)}, ${m(c.b)}, ${a})`;
};

function pill(ctx, x, y, w, h, r, style) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fillStyle = style;
    ctx.fill();
}

function gradient(ctx, y, h, top, bottom) {
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, top);
    g.addColorStop(1, bottom);
    return g;
}

function fill(ctx, y, c) {
    pill(ctx, y === 36 ? 143 : 152, y, 1156, 24, 12, gradient(ctx, y, 24, rgb(c, .35), rgb(c, -.12)));
    // gloss
    pill(ctx, y === 36 ? 153 : 162, y + 4, 1136, 6, 3, 'rgba(255, 255, 255, .35)');
}

function ring(ctx, x, y, w, h, r, width, c) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.lineWidth = width;
    ctx.strokeStyle = rgb(c);
    ctx.stroke();
}

const shapes = {
    'background.png': (ctx, c) =>
        pill(ctx, 144, 60, 1172, 40, 20, gradient(ctx, 60, 40, rgb(c, -.55), rgb(c, -.3))),
    'foreground.png': (ctx, c) => fill(ctx, 36, c),
    'foreground-preview.png': (ctx, c) => {
        ctx.save();
        ctx.beginPath();
        ctx.rect(152, 68, 781, 24);
        ctx.clip();
        fill(ctx, 68, c);
        ctx.restore();
    },
    'border.png': (ctx, c) => ring(ctx, 142, 58, 1176, 44, 22, 4, c),
    'border-circle.png': (ctx, c) => ring(ctx, 19, 16, 130, 130, 65, 6, c),
    'border-square.png': (ctx, c) => ring(ctx, 19, 16, 130, 130, 34, 6, c),
};

function drawTemplate(canvas, name, color) {
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    shapes[name](ctx, color);
}

export { drawTemplate };
