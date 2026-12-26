<template>
    <section class="preview-stage">
        <div class="preview-stage-toolbar">
            <div>
                <span class="preview-label">Preview background</span>
                <span class="preview-caption">Check the bar against different tones.</span>
            </div>
            <div class="segmented preview-segmented" role="group" aria-label="Preview background">
                <button type="button"
                        :aria-pressed="!lightsOn"
                        :class="{ selected: !lightsOn }"
                        @click="setLightsOn(false)">Dark</button>
                <button type="button"
                        :aria-pressed="lightsOn"
                        :class="{ selected: lightsOn }"
                        @click="setLightsOn(true)">Light</button>
            </div>
        </div>

        <div :class="{ 'preview-canvas-frame': true, 'lights-on': lightsOn, 'lights-off': !lightsOn }"
             id="canvas-hero">
            <div class="preview-canvas" id="preview-canvas">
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

    props: [
        'textToPrint', 'avatarShape', 'flagData', 'font', 'fontSize',
        'colorAvatarBorder', 'colorBackground', 'colorForeground',
        'colorBarBorder', 'colorFont', 'avatarUrl', 'fallbackText',
        'barRadius', 'barFinish', 'templateAvatarBorder', 'templateBackground',
        'templateForeground', 'templateForegroundPreview', 'templateBarBorder'
    ],

    data() {
        return {
            lightsOn: false
        };
    },

    methods: {
        setLightsOn(value) {
            this.lightsOn = value;
        }
    },

    computed: {
        isFlagPresent() {
            return !this.flagData.startsWith('none') && this.flagData.split('/')[1] !== '';
        }
    }
}
</script>

<style>
.preview-stage {
    min-width: 0;
}

.preview-stage-toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 14px;
    margin-bottom: 12px;
}

.preview-stage-toolbar > div:first-child {
    display: flex;
    flex-direction: column;
    gap: 3px;
}

.preview-label {
    color: var(--label);
    font-size: 12px;
    font-weight: 600;
}

.preview-caption {
    color: var(--label-2);
    font-size: 11px;
}

.preview-segmented {
    flex: 0 0 auto;
}

.preview-segmented button {
    min-height: 34px;
    min-width: 62px;
    padding: 5px 13px;
    font-size: 12px;
}

.preview-segmented button:active {
    transform: scale(.97);
}

.preview-segmented button:focus-visible {
    outline-offset: 1px;
}

.preview-canvas-frame {
    width: 100%;
    padding: 13px;
    border-radius: var(--r-card);
    overflow: hidden;
    transition: background var(--dur-normal) var(--ease-out);
}

.preview-canvas-frame.lights-off {
    background: #111116;
}

.preview-canvas-frame.lights-on {
    background: #E7E7ED;
}

.preview-canvas {
    position: relative;
    width: 100%;
    max-width: 1354px;
    margin: 0 auto;
    aspect-ratio: 1354 / 160;
    overflow: hidden;
    border-radius: 8px;
}

.preview-canvas .canvas-layer {
    display: block;
    width: 100%;
    max-width: 100%;
    height: auto;
}

.preview-canvas .canvas-drawable {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
}

@media (max-width: 640px) {
    .preview-stage-toolbar {
        align-items: flex-start;
        flex-direction: column;
        gap: 9px;
    }

    .preview-canvas-frame {
        padding: 7px;
        border-radius: 13px;
    }

    .preview-canvas {
        border-radius: 5px;
    }
}

@media (prefers-reduced-motion: reduce) {
    .preview-canvas-frame {
        transition: none;
    }
}
</style>
