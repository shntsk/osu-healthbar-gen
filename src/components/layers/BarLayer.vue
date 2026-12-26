<template>
    <canvas :id="componentId"
            :style="{ 'z-index': zindex }"
            class="canvas-layer canvas-drawable"
            width="1354"
            height="160"/>
</template>

<script>
export default {
    props: {
        zindex: { default: 0 },
        variant: { default: 'background' },
        color: {
            type: Object,
            default: () => ({ r: 80, g: 120, b: 200 })
        }
    },

    computed: {
        componentId() {
            return `id-canvas-layer-${this.zindex}`;
        }
    },

    methods: {
        roundedRect(ctx, x, y, width, height, radius) {
            const r = Math.min(radius, width / 2, height / 2);
            ctx.beginPath();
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
        },

        colorAt(amount) {
            const clamp = value => Math.max(0, Math.min(255, Math.round(value)));
            return {
                r: clamp(this.color.r + (255 - this.color.r) * amount),
                g: clamp(this.color.g + (255 - this.color.g) * amount),
                b: clamp(this.color.b + (255 - this.color.b) * amount)
            };
        },

        rgb(color, alpha = 1) {
            return `rgba(${color.r}, ${color.g}, ${color.b}, ${alpha})`;
        },

        makeGradient(ctx, topAmount = 0.16, bottomAmount = -0.14) {
            const gradient = ctx.createLinearGradient(0, 60, 0, 100);
            gradient.addColorStop(0, this.rgb(this.colorAt(topAmount)));
            gradient.addColorStop(0.48, this.rgb(this.color));
            gradient.addColorStop(1, this.rgb(this.colorAt(bottomAmount)));
            return gradient;
        },

        draw() {
            const canvas = document.getElementById(this.componentId);
            if (!canvas) return;

            const ctx = canvas.getContext('2d');
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            const x = 136;
            const y = 52;
            const width = 1187;
            const height = 55;
            const innerX = 145;
            const innerY = 61;
            const innerWidth = 1169;
            const innerHeight = 37;

            if (this.variant === 'background') {
                ctx.save();
                ctx.shadowColor = 'rgba(4, 8, 20, 0.30)';
                ctx.shadowBlur = 11;
                ctx.shadowOffsetY = 5;
                this.roundedRect(ctx, x, y, width, height, 27.5);
                ctx.fillStyle = '#101522';
                ctx.fill();
                ctx.restore();

                this.roundedRect(ctx, innerX, innerY, innerWidth, innerHeight, 18.5);
                ctx.fillStyle = this.makeGradient(ctx, -0.28, -0.42);
                ctx.fill();

                ctx.save();
                this.roundedRect(ctx, innerX, innerY, innerWidth, innerHeight, 18.5);
                ctx.clip();
                [0.25, 0.5, 0.75].forEach(position => {
                    const markerX = innerX + innerWidth * position;
                    ctx.fillStyle = 'rgba(7, 12, 24, 0.15)';
                    ctx.fillRect(markerX - 1, innerY + 5, 2, innerHeight - 10);
                });
                ctx.restore();
            }

            if (this.variant === 'foreground') {
                this.roundedRect(ctx, innerX, innerY, innerWidth, innerHeight, 18.5);
                ctx.fillStyle = this.makeGradient(ctx, 0.18, -0.12);
                ctx.fill();
            }

            if (this.variant === 'preview') {
                const previewWidth = innerWidth * 0.675;
                this.roundedRect(ctx, innerX, innerY, previewWidth, innerHeight, 18.5);
                ctx.fillStyle = this.makeGradient(ctx, 0.18, -0.12);
                ctx.fill();

                ctx.save();
                this.roundedRect(ctx, innerX, innerY, previewWidth, innerHeight, 18.5);
                ctx.clip();
                const sheen = ctx.createLinearGradient(0, innerY, 0, innerY + 17);
                sheen.addColorStop(0, 'rgba(255, 255, 255, 0.22)');
                sheen.addColorStop(1, 'rgba(255, 255, 255, 0)');
                ctx.fillStyle = sheen;
                ctx.fillRect(innerX, innerY, previewWidth, 17);
                ctx.restore();
            }

            if (this.variant === 'border') {
                ctx.save();
                this.roundedRect(ctx, x + 0.75, y + 0.75, width - 1.5, height - 1.5, 27);
                ctx.strokeStyle = this.rgb(this.color, 0.82);
                ctx.lineWidth = 1.5;
                ctx.stroke();

                this.roundedRect(ctx, innerX, innerY, innerWidth, innerHeight, 18.5);
                ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
                ctx.lineWidth = 1;
                ctx.stroke();

                ctx.beginPath();
                ctx.moveTo(innerX + 28, innerY + 2);
                ctx.lineTo(innerX + innerWidth - 28, innerY + 2);
                ctx.strokeStyle = 'rgba(255, 255, 255, 0.17)';
                ctx.lineWidth = 1;
                ctx.stroke();
                ctx.restore();
            }
        }
    },

    mounted() {
        this.draw();
    },

    watch: {
        color() {
            this.draw();
        },
        variant() {
            this.draw();
        }
    }
};
</script>
