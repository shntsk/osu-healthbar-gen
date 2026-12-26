<template>
    <canvas :id="componentId"
            :style="{'z-index': zindex, 'display': display}"
            class="canvas-layer canvas-drawable" 
            width="1354"
            height="160"/>
</template>

<script>
import { drawTemplate } from '../../assets/scripts/shapes.js'


export default {

    props: {
        zindex: { default: 0 },
        templateName: { default: '' },
        display: { default: '' },
        color: {
            type: Object,
            default: () => ({r:50, g:100, b:200}),
        },
        barRadius: { type: Number, default: 12 },
        barFinish: { type: String, default: 'flat' },
    },

    computed: {
        componentId: function() {
            return `id-canvas-layer-${this.zindex}`;
        }
    },

    methods: {
        draw() {
            drawTemplate(document.getElementById(this.componentId),
                         this.templateName, this.color, {
                             barRadius: this.barRadius,
                             barFinish: this.barFinish
                         });
        }
    },

    mounted() {
        this.draw();
    },

    watch: {
        templateName: 'draw',
        color: 'draw',
        barRadius: 'draw',
        barFinish: 'draw',
    },
}
</script>

<style>

</style>
