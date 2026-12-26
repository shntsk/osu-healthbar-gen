// Minimal healthbar templates rendered at 1354x160 (@2x).
// Canvas dimensions and exported filenames remain osu! skin compatible.
const rgb = (color, amount = 0, alpha = 1) => {
    const target = amount >= 0 ? 255 : 0;
    const strength = Math.abs(amount);
    const channel = value => Math.round(value + (target - value) * strength);
    return `rgba(${channel(color.r)}, ${channel(color.g)}, ${channel(color.b)}, ${alpha})`;
};

function roundedPath(ctx, x, y, width, height, radius) {
    const r = Math.max(0, Math.min(radius, width / 2, height / 2));
    ctx.beginPath();

    if (r === 0) {
        ctx.rect(x, y, width, height);
        return;
    }

    if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(x, y, width, height, r);
        return;
    }

    ctx.moveTo(x + r, y);
    ctx.lineTo(x + width - r, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + r);
    ctx.lineTo(x + width, y + height - r);
    ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
    ctx.lineTo(x + r, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
}

function fillShape(ctx, x, y, width, height, radius, color, finish) {
    roundedPath(ctx, x, y, width, height, radius);

    if (finish === 'soft') {
        const gradient = ctx.createLinearGradient(0, y, 0, y + height);
        gradient.addColorStop(0, rgb(color, 0.12));
        gradient.addColorStop(1, rgb(color, -0.08));
        ctx.fillStyle = gradient;
    } else {
        ctx.fillStyle = rgb(color);
    }

    ctx.fill();
}

function strokeShape(ctx, x, y, width, height, radius, lineWidth, color) {
    if (lineWidth <= 0) return;
    roundedPath(ctx, x, y, width, height, radius);
    ctx.lineWidth = lineWidth;
    ctx.strokeStyle = rgb(color);
    ctx.stroke();
}

function drawBarBackground(ctx, color, options) {
    const radius = options.barRadius * (20 / 12);
    fillShape(ctx, 144, 60, 1172, 40, radius, color, options.barFinish);
}

function drawBarFill(ctx, y, color, options) {
    const x = y === 36 ? 143 : 152;
    fillShape(ctx, x, y, 1156, 24, options.barRadius, color, options.barFinish);
}

const shapes = {
    'background.png': drawBarBackground,
    'foreground.png': drawBarFill,
    'foreground-preview.png': (ctx, color, options) => {
        ctx.save();
        ctx.beginPath();
        ctx.rect(152, 68, 781, 24);
        ctx.clip();
        drawBarFill(ctx, 68, color, options);
        ctx.restore();
    },
    'border.png': (ctx, color, options) => {
        const radius = options.barRadius * (22 / 12);
        strokeShape(ctx, 142, 58, 1176, 44, radius, 2, color);
    },
    'border-circle.png': (ctx, color) => strokeShape(ctx, 19, 16, 130, 130, 65, 6, color),
    'border-square.png': (ctx, color) => strokeShape(ctx, 19, 16, 130, 130, 32, 6, color)
};

function drawTemplate(canvas, name, color, options) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const shape = shapes[name];
    if (!shape) return;

    const settings = Object.assign({
        barRadius: 12,
        barFinish: 'flat'
    }, options || {});

    shape(ctx, color, settings);
}

export { drawTemplate };
