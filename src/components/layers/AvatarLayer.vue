<template>
    <canvas :id="componentId"
            :style="{'z-index': zindex}"
            class="canvas-layer canvas-drawable"
            width="1354"
            height="160"/>
</template>

<script>
import { roundedClip } from '../../assets/scripts/canvasUtils.js'

export default {
    props: {
        zindex: { default: 0 },
        avatarUrl: { default: '' },
        avatarShape: { default: 'circle' },
        fallbackText: { default: '?' }
    },

    computed: {
        componentId() {
            return `id-canvas-layer-${this.zindex}`;
        },

        roundRadius() {
            return this.avatarShape === 'circle' ? 63 : 30;
        }
    },

    data() {
        return {
            avatarRequestId: 0
        };
    },

    methods: {
        drawFallback(ctx) {
            ctx.save();
            roundedClip(ctx, 21, 18, 126, 126, this.roundRadius);

            const gradient = ctx.createLinearGradient(21, 18, 147, 144);
            gradient.addColorStop(0, '#756bd2');
            gradient.addColorStop(1, '#3d4775');
            ctx.fillStyle = gradient;
            ctx.fillRect(21, 18, 126, 126);

            const initial = String(this.fallbackText || '?').trim().charAt(0).toUpperCase() || '?';
            ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
            ctx.font = '600 58px -apple-system, BlinkMacSystemFont, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(initial, 84, 83);
            ctx.restore();
        },

        updateAvatar() {
            const requestId = ++this.avatarRequestId;
            if (this.avatarShape === 'none') return;

            const canvas = document.getElementById(this.componentId);
            if (!canvas) return;

            const ctx = canvas.getContext('2d');
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            if (!this.avatarUrl) {
                this.drawFallback(ctx);
                return;
            }

            const img = new Image();
            // Must be set before src. The osu! image proxy supplies the CORS
            // header required for a readable/exportable canvas.
            img.crossOrigin = 'anonymous';
            img.onload = () => {
                if (requestId !== this.avatarRequestId) return;
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                ctx.save();
                roundedClip(ctx, 21, 18, 126, 126, this.roundRadius);
                ctx.drawImage(img, 21, 18, 126, 126);
                ctx.restore();
            };
            img.onerror = () => {
                if (requestId !== this.avatarRequestId) return;
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                this.drawFallback(ctx);
            };
            img.src = this.avatarUrl;
        }
    },

    mounted() {
        this.updateAvatar();
    },

    watch: {
        avatarUrl: 'updateAvatar',
        avatarShape: 'updateAvatar',
        fallbackText: 'updateAvatar'
    }
}
</script>
