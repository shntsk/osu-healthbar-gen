<template>
    <section id="section-hero" class="preview-shell">
        <div :class="{ 'preview-surface': true, 'lightson': lightsOn, 'lightsoff': !lightsOn }" id="canvas-hero">
            <div class="preview-toolbar">
                <div>
                    <p class="preview-kicker">LIVE PREVIEW</p>
                    <span class="preview-caption">Your healthbar updates as you edit.</span>
                </div>
                <button class="light-toggle" type="button" @click="toggleLights" :aria-label="lightsOn ? 'Turn preview lights off' : 'Turn preview lights on'">
                    <font-awesome-icon icon="lightbulb"/>
                    <span>{{ lightsOn ? 'Light mode' : 'Dark mode' }}</span>
                </button>
            </div>

            <div class="preview-stage">
                <div class="bar-canvas">
                    <canvas id="layer-dummy" class="canvas-layer" width="1354" height="160"/>
                    <bar-layer zindex="1" variant="background" :color="colorBackground"/>
                    <bar-layer zindex="0" variant="foreground" :color="colorForeground"/>
                    <bar-layer zindex="2" variant="preview" :color="colorForeground"/>
                    <bar-layer zindex="3" variant="border" :color="colorBarBorder"/>

                    <flag-layer zindex="4"
                                :flag-data="flagData"
                                :is-avatar-present="avatarShape !== 'none'"/>

                    <text-layer zindex="5"
                                :text-to-print="textToPrint"
                                :font-size="fontSize"
                                :font="font"
                                :text-color="colorFont"
                                :is-avatar-present="avatarShape !== 'none'"
                                :is-flag-present="isFlagPresent"/>

                    <avatar-layer zindex="6"
                                  v-if="avatarShape !== 'none'"
                                  :avatar-url="avatarUrl"
                                  :avatar-shape="avatarShape"/>

                    <template-layer zindex="7"
                                    v-if="avatarShape !== 'none'"
                                    :template-name="templateAvatarBorder"
                                    :color="colorAvatarBorder"
                                    :placement-position="{x:17, y:14}"
                                    :content-start="{x:17, y:14}"
                                    :content-end="{x:152, y:149}"/>
                </div>
            </div>
        </div>
    </section>
</template>

<script>
import FontAwesomeIcon from '@fortawesome/vue-fontawesome'
import TemplateLayer from './layers/TemplateLayer.vue'
import BarLayer from './layers/BarLayer.vue'
import FlagLayer from './layers/FlagLayer.vue'
import TextLayer from './layers/TextLayer.vue'
import AvatarLayer from './layers/AvatarLayer.vue'

export default {

    components: { FontAwesomeIcon, TemplateLayer, BarLayer, FlagLayer, TextLayer, AvatarLayer },

    props: ['textToPrint', 'avatarShape', 'flagData', 'font', 'fontSize', 'colorAvatarBorder',
            'colorBackground', 'colorForeground', 'colorBarBorder', 'colorFont', 'avatarUrl',
            'templateAvatarBorder', 'templateBackground', 'templateForeground', 'templateForegroundPreview',
            'templateBarBorder'],

    data() {
        return {
            lightsOn: true,
        }
    },

    methods: {
        toggleLights() {
            this.lightsOn = !this.lightsOn;
        }
    },

    computed: {
        isFlagPresent: function() {
            return !this.flagData.startsWith('none') && this.flagData.split("/")[1] !== '';
        }
    }
    
}
</script>

<style>
#section-hero {
    position: sticky;
    position: -webkit-sticky;
    top: 0;
    z-index: 20;
    padding: 18px 24px 16px;
    background: rgba(17, 21, 34, 0.94);
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    backdrop-filter: blur(18px);
    -webkit-backdrop-filter: blur(18px);
}

.preview-surface {
    width: min(1354px, 100%);
    margin: 0 auto;
    color: #f4f5fb;
}

.preview-toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    margin-bottom: 12px;
}

.preview-kicker {
    margin: 0 0 3px;
    color: #b5adff;
    font-size: 9px;
    font-weight: 800;
    letter-spacing: 0.16em;
}

.preview-caption {
    color: #8991a7;
    font-size: 11px;
}

.light-toggle {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    min-height: 34px;
    padding: 0 12px;
    border: 1px solid rgba(255, 255, 255, 0.13);
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.07);
    color: #d8d9e7;
    font: inherit;
    font-size: 10px;
    font-weight: 700;
    cursor: pointer;
    transition: background 150ms ease, border-color 150ms ease;
}

.light-toggle:hover {
    border-color: rgba(181, 173, 255, 0.5);
    background: rgba(181, 173, 255, 0.12);
}

.preview-stage {
    overflow: hidden;
    padding: 12px 16px;
    border: 1px solid rgba(255, 255, 255, 0.09);
    border-radius: 18px;
    background:
        radial-gradient(ellipse at 50% 50%, rgba(92, 98, 142, 0.15), transparent 65%),
        #0d1220;
    transition: background 180ms ease;
}

.lightsoff .preview-stage {
    background: #03050a;
}

.lightson .preview-stage {
    background:
        radial-gradient(ellipse at 50% 50%, rgba(255, 255, 255, 0.88), transparent 68%),
        #e9ebf3;
}

.bar-canvas {
    position: relative;
    width: 100%;
    max-width: 1354px;
    margin: 0 auto;
    aspect-ratio: 1354 / 160;
}

.canvas-layer {
    display: block;
    width: 100%;
    max-width: 100%;
    height: auto;
}

.canvas-drawable {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
}

#canvas-hero svg {
    display: block;
}

@media (max-width: 640px) {
    #section-hero {
        padding: 12px 12px 11px;
    }

    .preview-stage {
        padding: 8px 7px;
        border-radius: 13px;
    }

    .preview-toolbar {
        margin-bottom: 8px;
    }

    .light-toggle {
        min-height: 31px;
        padding: 0 9px;
    }

    .light-toggle span {
        display: none;
    }
}
</style>
