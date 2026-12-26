<template>
    <section id="section-hero" class="hero glass" data-refract>
        <div :class="{ 'hero-body': true, 'lightson': lightsOn, 'lightsoff': !lightsOn }" id="canvas-hero">
            <div class="preview-toolbar">
                <div>
                    <p class="preview-kicker">LIVE PREVIEW</p>
                    <span class="preview-caption">Your healthbar updates as you edit.</span>
                </div>
                <button class="light-toggle" type="button" @click="toggleLights"
                        :aria-label="lightsOn ? 'Turn preview lights off' : 'Turn preview lights on'">
                    <font-awesome-icon icon="lightbulb"/>
                    <span>{{ lightsOn ? 'Light mode' : 'Dark mode' }}</span>
                </button>
            </div>

            <div class="container preview-stage">
                <canvas id="layer-dummy" class="canvas-layer" width="1354" height="160"/>
                <template-layer zindex="1"
                                :template-name="templateBackground"
                                :color="colorBackground"
                                :bar-radius="barRadius"
                                :bar-finish="barFinish"/>
                <template-layer :display="'none'"
                                :template-name="templateForeground"
                                :color="colorForeground"
                                :bar-radius="barRadius"
                                :bar-finish="barFinish"/>
                <template-layer zindex="2"
                                :template-name="templateForegroundPreview"
                                :color="colorForeground"
                                :bar-radius="barRadius"
                                :bar-finish="barFinish"/>
                <template-layer zindex="3"
                                :template-name="templateBarBorder"
                                :color="colorBarBorder"
                                :bar-radius="barRadius"
                                :bar-finish="barFinish"/>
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
                              :avatar-shape="avatarShape"
                              :fallback-text="fallbackText"/>
                <template-layer zindex="7"
                                v-if="avatarShape !== 'none'"
                                :template-name="templateAvatarBorder"
                                :color="colorAvatarBorder"/>
            </div>
        </div>
    </section>
</template>

<script>
import FontAwesomeIcon from '@fortawesome/vue-fontawesome'
import TemplateLayer from './layers/TemplateLayer.vue'
import FlagLayer from './layers/FlagLayer.vue'
import TextLayer from './layers/TextLayer.vue'
import AvatarLayer from './layers/AvatarLayer.vue'

export default {

    components: { FontAwesomeIcon, TemplateLayer, FlagLayer, TextLayer, AvatarLayer },

    props: ['textToPrint', 'avatarShape', 'flagData', 'font', 'fontSize', 'colorAvatarBorder',
            'colorBackground', 'colorForeground', 'colorBarBorder', 'colorFont', 'avatarUrl',
            'fallbackText', 'barRadius', 'barFinish',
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
    top: 10px;
    z-index: 10;
}

#canvas-hero.hero-body {
    padding: 12px;
}

.preview-toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    margin: 0 auto 10px;
    max-width: 1354px;
}

.preview-kicker {
    margin: 0 0 3px;
    color: var(--accent);
    font-size: 9px;
    font-weight: 800;
    letter-spacing: 0.16em;
}

.preview-caption {
    color: var(--muted);
    font-size: 11px;
}

.light-toggle {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    min-height: 38px;
    min-width: 38px;
    padding: 0 12px;
    border: 1px solid var(--line);
    border-radius: 999px;
    background: var(--glass-thick);
    color: var(--text);
    font: inherit;
    font-size: 10px;
    font-weight: 700;
    cursor: pointer;
    transition: background 150ms ease, border-color 150ms ease;
}

.light-toggle:hover {
    border-color: var(--accent);
}

#canvas-hero .light-toggle svg {
    position: static;
    display: inline-block;
    width: auto;
    height: auto;
    padding: 0;
    border-radius: 0;
    background: transparent;
    color: inherit;
    font-size: 14px;
}

#canvas-hero .preview-stage.container {
    position: relative;
    width: 100%;
    max-width: 1354px;
    margin: 0 auto;
    padding: 0;
    border-radius: 18px;
    overflow: hidden;
    background: #dad8d8;
}

.lightsoff .preview-stage.container {
    background: var(--preview-stage-dark);
}

.lightson .preview-stage.container {
    background: var(--preview-stage-light);
}

.preview-stage .canvas-layer {
    display: block;
    width: 100%;
    max-width: 100%;
    height: auto;
}

.preview-stage .canvas-drawable {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
}

@media (max-width: 640px) {
    #canvas-hero.hero-body {
        padding: 9px;
    }

    #section-hero {
        margin-left: 7px;
        margin-right: 7px;
    }

    .preview-caption {
        font-size: 10px;
    }

    .light-toggle {
        min-height: 34px;
        padding: 0 10px;
    }

    .light-toggle span {
        display: none;
    }
}
</style>
