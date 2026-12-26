<template>
    <div id="app" class="app-shell">
        <div id="glass-source" class="glass-source" aria-hidden="true">
            <span class="source-wordmark">osu!</span>
            <span class="source-caption">Healthbar Studio</span>
            <span class="source-orbit source-orbit-one"></span>
            <span class="source-orbit source-orbit-two"></span>
        </div>

        <header class="studio-toolbar glass glass-text"
                data-refract
                data-refract-source="#glass-source">
            <div class="studio-brand">
                <div class="brand-mark" aria-hidden="true">osu!</div>
                <div class="brand-copy">
                    <span class="brand-name">Healthbar Studio</span>
                    <span class="brand-subtitle">Scorebar editor</span>
                </div>
            </div>

            <div class="toolbar-status">
                <span class="status-dot"></span>
                <span>Live preview</span>
            </div>

            <button id="button-download"
                    class="button is-link toolbar-download"
                    type="button"
                    @click="onDirectDownload">
                <font-awesome-icon icon="download"/>
                <span>Export ZIP</span>
            </button>
        </header>

        <div class="scroll-edge"></div>

        <main class="workspace-shell">
            <header class="workspace-heading">
                <div>
                    <h1>Build your scorebar</h1>
                    <p>Shape the bar, tune its colours and preview the result as you work.</p>
                </div>
                <span class="output-spec">PNG · 677 × 80 · @2x included</span>
            </header>

            <section class="preview-panel" aria-labelledby="preview-title">
                <div class="section-heading">
                    <div>
                        <h2 id="preview-title">Preview</h2>
                        <p>Your changes appear here instantly.</p>
                    </div>
                    <span class="canvas-spec">1354 × 160 px</span>
                </div>

                <preview-area :textToPrint="textToPrint"
                              :avatarShape="generatorFormData.avatarShape"
                              :flagData="countryAndFlagStyle"
                              :font="generatorFormData.selectedFont"
                              :fontSize="generatorFormData.fontSize"
                              :colorAvatarBorder="generatorFormData.colorAvatarBorder"
                              :colorBackground="generatorFormData.colorBackground"
                              :colorForeground="generatorFormData.colorForeground"
                              :colorBarBorder="generatorFormData.colorBarBorder"
                              :colorFont="generatorFormData.colorFont"
                              :avatar-url="customAvatarUrl || avatarUrl"
                              :fallback-text="generatorFormData.username"
                              :bar-radius="generatorFormData.barRadius"
                              :bar-finish="generatorFormData.barFinish"
                              :templateAvatarBorder="templateAvatarBorder"
                              templateBackground="background.png"
                              templateForeground="foreground.png"
                              templateForegroundPreview="foreground-preview.png"
                              templateBarBorder="border.png"/>
            </section>

            <div class="editor-grid">
                <section class="editor-panel" id="column-left" aria-labelledby="player-title">
                    <div class="editor-panel-heading">
                        <div>
                            <h2 id="player-title">Player details</h2>
                            <p>Choose the identity and information shown on the bar.</p>
                        </div>
                    </div>

                    <div class="field-grid">
                        <div class="field-slot span-7">
                            <text-input v-model="generatorFormData.username"
                                        :autofocus="true"
                                        label="Displayed username"
                                        placeholder="Username shown on the healthbar"/>
                        </div>
                        <div class="field-slot span-5">
                            <select-input v-model="generatorFormData.avatarShape"
                                          :options="selectOptions.avatarStyleOptions"
                                          label="Avatar shape"/>
                        </div>

                        <div class="field-slot span-12">
                            <text-input v-model="generatorFormData.osuUserId"
                                        label="osu! user ID or profile URL"
                                        placeholder="123456 or https://osu.ppy.sh/users/123456"
                                        :errorstring="formStatus.avatarInputError"
                                        :errorstatus="formStatus.avatarInputError ? 'is-danger' : ''"
                                        @input="onOsuUserIdInput"/>
                            <p class="field-hint">Paste an ID or profile link to load the avatar from osu!.</p>
                        </div>

                        <div class="field-slot span-12">
                            <text-input v-model="generatorFormData.text"
                                        label="Custom text"
                                        placeholder="Leave blank to use the displayed username"/>
                        </div>

                        <div class="field-slot span-5" id="country-div">
                            <select-input v-model="generatorFormData.flagStyle"
                                          :options="selectOptions.flagStyleOptions"
                                          label="Flag style"/>
                        </div>
                        <div class="field-slot span-7">
                            <select-input v-model="generatorFormData.country"
                                          :options="selectOptions.countryOptions"
                                          :enabled="generatorFormData.flagStyle !== 'none'"
                                          label="Country"/>
                        </div>
                    </div>

                    <div class="panel-subsection">
                        <div class="subsection-heading">
                            <h3>Typography</h3>
                            <p>Adjust the text that sits beside the avatar.</p>
                        </div>

                        <div class="field-grid">
                            <div class="field-slot span-8">
                                <font-select v-model="generatorFormData.selectedFont"
                                             :fonts="fontList"
                                             :text="textToPrint || 'Preview text'"
                                             label="Font"
                                             @loadMoreFonts="onLoadMoreFonts"/>
                            </div>
                            <div class="field-slot span-4">
                                <number-input v-model="generatorFormData.fontSize"
                                              label="Font size"
                                              minval="1"/>
                            </div>
                            <div class="field-slot span-12">
                                <file-uploader :icon="this.customAvatar === null ? 'file-image' : 'times'"
                                               :text-button="avatarUploadButtonText"
                                               :text-selected="avatarUploadText"
                                               :button-status="this.customAvatar === null ? 'is-link' : 'is-dark'"
                                               label="Custom avatar"
                                               accept="image/*"
                                               @fileSelected="onFileSelected"
                                               @fileSelectorClicked="onFileSelectorClicked"/>
                            </div>
                        </div>
                    </div>
                </section>

                <section class="appearance-panel" id="column-right" aria-labelledby="appearance-title">
                    <div class="editor-panel-heading">
                        <div>
                            <h2 id="appearance-title">Appearance</h2>
                            <p>Keep the bar simple or give it a little more character.</p>
                        </div>
                    </div>

                    <div class="theme-select">
                        <select-input v-model="colorTheme"
                                      :options="selectOptions.presetStyleOptions"
                                      label="Starting palette"
                                      errorstring="Choose a preset, then edit any individual colour below."/>
                    </div>

                    <div class="bar-controls">
                        <div class="subsection-heading">
                            <h3>Bar shape</h3>
                            <p>Adjust the ends of the healthbar.</p>
                        </div>
                        <div class="bar-control-heading">
                            <label for="bar-radius">Corner radius</label>
                            <span class="bar-radius-value">{{ barRadiusLabel }}</span>
                        </div>
                        <input id="bar-radius"
                               class="glass-range"
                               type="range"
                               min="0"
                               max="12"
                               step="1"
                               v-model.number="generatorFormData.barRadius"/>
                        <div class="range-ends">
                            <span>Square</span>
                            <span>Rounded</span>
                        </div>

                        <div class="bar-finish-select">
                            <select-input v-model="generatorFormData.barFinish"
                                          :options="selectOptions.barFinishOptions"
                                          label="Fill style"/>
                        </div>
                    </div>

                    <div class="subsection-heading colour-heading">
                        <h3>Colours</h3>
                        <p>Each swatch opens its own colour picker.</p>
                    </div>
                    <div class="color-grid">
                        <tile-color-picker v-model="generatorFormData.colorAvatarBorder" text="Avatar border"/>
                        <tile-color-picker v-model="generatorFormData.colorBackground" text="Bar background"/>
                        <tile-color-picker v-model="generatorFormData.colorForeground" text="Bar fill"/>
                        <tile-color-picker v-model="generatorFormData.colorBarBorder" text="Bar outline"/>
                        <tile-color-picker v-model="generatorFormData.colorFont" text="Text"/>
                    </div>
                </section>
            </div>
        </main>

        <page-footer/>
    </div>
</template>

<script>
import Vue from 'vue'
import 'bulma'
import 'bulma-divider'
import './assets/glass.css'
import './assets/scripts/refraction.js'
import FontAwesomeIcon from '@fortawesome/vue-fontawesome'

import TextInput from './components/TextInput.vue'
import NumberInput from './components/NumberInput.vue'
import PageFooter from './components/Footer.vue'
import PreviewArea from './components/PreviewArea.vue'
import SelectInput from './components/SelectInput.vue'
import FontSelect from './components/FontSelect.vue'
import TileColorPicker from './components/TileColorPicker.vue'
import FileUploader from './components/FileUploader.vue'

import countryList from './assets/scripts/countryList.js'
import { addFontsToStyle, tier1_fonts, tier2_fonts, tier3_fonts } from './assets/scripts/fontsUtils.js'
import themeDefaults from './assets/scripts/themeColors.js'
import { generateDownloadZip } from './assets/scripts/fileUtils.js'

// Importing all icons that we'll need here
// (Helps to keeping the bundle size small compared to importing them all)
import './assets/scripts/loadIcons.js'

window.Event = new Vue();

export default {
    name: "app",
    components: { TextInput, PageFooter, PreviewArea, SelectInput,
                  NumberInput, FontSelect, TileColorPicker, FontAwesomeIcon,
                  FileUploader },

    data() {
        return {
            // Selected color theme
            colorTheme: 'blue',

            // Current user's avatar
            avatarUrl: '',
            // Custom avatar data URL
            customAvatarUrl: '',
            customAvatar: null,

            // Holds all raw values from the form
            generatorFormData: {
                username: '',
                osuUserId: '',
                avatarShape: 'circle',
                text: '',
                flagStyle: 'new',
                country: '',
                barRadius: 12,
                barFinish: 'flat',
                selectedFont: 'arlrdbd',
                fontSize: 30,
                colorAvatarBorder: themeDefaults.blue.avatarBorder,
                colorBackground: themeDefaults.blue.background,
                colorForeground: themeDefaults.blue.foreground,
                colorBarBorder: themeDefaults.blue.barBorder,
                colorFont: themeDefaults.blue.font,
            },

            // Variables to control the form status
            formStatus: {
                avatarInputError: '',
                loadedFontTier: 1,
            },

            // All options for the diferent <select> inputs
            selectOptions: {
                countryOptions: countryList,
                flagStyleOptions: [
                    {value: 'none', name: 'No flag'},
                    {value: 'old', name: 'Old'},
                    {value: 'new', name: 'Modern'},
                ],
                avatarStyleOptions: [
                    {value: 'circle', name: 'Circle'},
                    {value: 'square', name: 'Square'},
                    {value: 'none', name: 'No avatar'},
                ],
                presetStyleOptions: [
                    {value: 'blue', name: 'Blue'},
                    {value: 'red', name: 'Red'},
                    {value: 'yellow', name: 'Yellow'},
                    {value: 'green', name: 'Green'},
                    {value: 'orange', name: 'Orange'},
                    {value: 'purple', name: 'Purple'},
                    {value: 'pink', name: 'Pink'},
                    {value: 'brown', name: 'Brown'},
                    {value: 'white', name: 'White'},
                ],
                barFinishOptions: [
                    {value: 'flat', name: 'Flat color'},
                    {value: 'soft', name: 'Soft gradient'},
                ],
            },

        };
    },
    
    computed: {
        avatarUploadText: function() {
            let avatar = this.customAvatar;
            if(avatar === null) {
                return "Click to upload";
            } else {
                return avatar.name;
            }
        },

        // Returns the text for the custom avatar upload button
        avatarUploadButtonText: function() {
            return this.customAvatar === null ?
                    "Upload your avatar" : "Reset custom avatar";
        },

        // Returns always a valid avatar border template
        templateAvatarBorder: function() {
            let shape = this.generatorFormData.avatarShape;
            return shape !== 'none' ? `border-${shape}.png` : 'border-circle.png';
        },

        // Returns the country and flag style in a unified way
        countryAndFlagStyle: function() {
            return this.generatorFormData.flagStyle + "/" + this.generatorFormData.country;
        },

        // Returns the text that should be printed in the healthbar
        textToPrint: function() {
            return this.generatorFormData.text || this.generatorFormData.username;
        },

        barRadiusLabel: function() {
            const radius = Number(this.generatorFormData.barRadius);
            if (radius === 0) return 'Square';
            if (radius >= 11) return 'Pill';
            return 'Rounded';
        },

        // Returns the font list based on the font tier currently loaded
        fontList: function() {
            var loadedTier = this.formStatus.loadedFontTier;
            if(loadedTier === 1) {
                return tier1_fonts;
            } else if(loadedTier === 2) {
                return tier1_fonts.concat(tier2_fonts);
            } else {
                return tier1_fonts.concat(tier2_fonts, tier3_fonts);
            }
        },

        // Returns the confirm message for the 'load more fonts' button
        loadMoreFontsAlertMsg: function() {
            return this.formStatus.loadedFontTier === 1 ?
            "This will download 200 aditional fonts, with a total size of around ~25MB" :
            "This will download 400 aditional fonts, with a total size of around ~35MB";
        }
    },

    watch: {
        colorTheme: function(newVal) {
                this.generatorFormData.colorAvatarBorder = themeDefaults[newVal].avatarBorder,
                this.generatorFormData.colorBackground = themeDefaults[newVal].background,
                this.generatorFormData.colorForeground = themeDefaults[newVal].foreground,
                this.generatorFormData.colorBarBorder = themeDefaults[newVal].barBorder,
                this.generatorFormData.colorFont = themeDefaults[newVal].font
        },

        customAvatar: function(avatar) {
            if(avatar === null) {
                this.customAvatarUrl = "";
            } else {
                let reader = new FileReader();

                reader.addEventListener('load', () => {
                    this.customAvatarUrl = reader.result;
                });

                reader.readAsDataURL(avatar);
            }
        },
    },

    methods: {
        onFileSelectorClicked() {
            if(this.customAvatar !== null) {
                this.customAvatar = null;
            }
        },

        onFileSelected(file) {
            this.customAvatar = file;
        },

        onLoadMoreFonts() {
            if(!confirm(this.loadMoreFontsAlertMsg)) return;
            
            var button = $("#button-load-fonts");
            button.toggleClass("is-loading");
            this.formStatus.loadedFontTier++;

            setTimeout(() => {
                button.toggleClass("is-loading");
                if(this.formStatus.loadedFontTier === 3) {
                    $("#button-load-fonts").attr("disabled", true);
                    $("#button-load-fonts").toggleClass("is-link");
                }
            }, 1500);
        },

        onOsuUserIdInput() {
            const value = String(this.generatorFormData.osuUserId || '').trim();
            const numericId = value.match(/^\\d+$/);
            const profileUrl = value.match(/^(?:https?:\\/\\/)?(?:www\\.)?osu\\.ppy\\.sh\\/users\\/(\\d+)(?:[\\/?#].*)?$/i);
            const userId = numericId ? numericId[0] : (profileUrl ? profileUrl[1] : '');

            this.formStatus.avatarInputError = '';
            // osu!'s image CDN does not send CORS headers. The dedicated osu!
            // image proxy adds ACAO so the avatar can be drawn into our export
            // canvas without tainting it.
            this.avatarUrl = userId
                ? 'https://mirror.hinamizawa.ai/v3/osu/beatmaps/proxy-image?url=' +
                  encodeURIComponent('https://a.ppy.sh/' + userId)
                : '';

            if (value && !userId) {
                this.formStatus.avatarInputError = 'Enter a numeric osu! user ID or a valid osu! profile URL.';
            }
        },

        onDirectDownload() {
            let username = (this.generatorFormData.username || 'healthbar')
                            .replace(" ", "-");
            generateDownloadZip(username);
        }
    },

    mounted() {
        this.$nextTick(() => window.LiquidGlassRefraction.refresh());

        $(function() {
            // Create the <style> tag for the @font-face's
            // We bind it to onReady to make the fonts load after everything is ready
            addFontsToStyle();
        });

    },
};
</script>

<style>
*,
*::before,
*::after {
    box-sizing: border-box;
}

html,
body {
    min-height: 100%;
    margin: 0;
    overflow-x: hidden;
    background: var(--ground);
}

#app.app-shell {
    position: relative;
    isolation: isolate;
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    color: var(--label);
    background: transparent;
}

.glass-source {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 94px;
    overflow: hidden;
    pointer-events: none;
    z-index: 0;
    background:
        radial-gradient(260px 110px at 18% 10%, rgba(240, 106, 159, .32), transparent 72%),
        radial-gradient(340px 130px at 82% 0%, rgba(117, 105, 224, .24), transparent 72%);
}

.source-wordmark {
    position: absolute;
    top: 13px;
    left: max(26px, calc((100% - 1160px) / 2 + 18px));
    color: rgba(255, 255, 255, .16);
    font-size: 52px;
    font-weight: 750;
    letter-spacing: -.07em;
    line-height: 1;
}

.source-caption {
    position: absolute;
    top: 33px;
    left: max(116px, calc((100% - 1160px) / 2 + 108px));
    color: rgba(255, 255, 255, .22);
    font-size: 14px;
    font-weight: 600;
}

.source-orbit {
    position: absolute;
    display: block;
    border: 1px solid rgba(255, 255, 255, .12);
    border-radius: 50%;
    transform: rotate(-22deg);
}

.source-orbit-one {
    width: 230px;
    height: 84px;
    top: -45px;
    right: 18%;
}

.source-orbit-two {
    width: 170px;
    height: 62px;
    top: 27px;
    right: 13%;
}

.studio-toolbar {
    position: sticky;
    top: 10px;
    z-index: 60;
    width: min(1160px, calc(100% - 32px));
    min-height: 64px;
    margin: 12px auto 0;
    padding: 8px 14px 8px 18px;
    border-radius: 19px;
    display: flex;
    align-items: center;
    gap: 22px;
}

.studio-brand {
    display: flex;
    align-items: center;
    gap: 11px;
    min-width: 0;
}

.brand-mark {
    display: grid;
    place-items: center;
    width: 39px;
    height: 39px;
    flex: 0 0 auto;
    border-radius: 13px;
    background: var(--fill);
    color: var(--label);
    font-size: 15px;
    font-weight: 800;
    letter-spacing: -.06em;
}

.brand-copy {
    display: flex;
    flex-direction: column;
    gap: 1px;
    min-width: 0;
}

.brand-name {
    color: var(--label);
    font-size: 15px;
    font-weight: 650;
    letter-spacing: -.02em;
}

.brand-subtitle {
    color: var(--label-2);
    font-size: 11px;
    line-height: 1.3;
}

.toolbar-status {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-left: auto;
    color: var(--label-2);
    font-size: 12px;
    white-space: nowrap;
}

.status-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: var(--label-3);
    box-shadow: none;
}

.toolbar-download {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 9px;
    min-width: 124px;
    min-height: 44px;
    margin: 0;
    padding: 0 16px;
    border: 0;
    border-radius: 13px;
    background: var(--tint);
    color: var(--on-tint);
    font-family: inherit;
    font-size: 13px;
    font-weight: 650;
    cursor: pointer;
    transition: background var(--dur-normal) var(--ease-out), transform var(--dur-fast) var(--ease-out);
}

#button-download.button.is-link:hover {
    background: var(--tint-hover);
}

#button-download.button.is-link {
    background: var(--tint);
    color: var(--on-tint);
}

#button-download.button.is-link:active {
    transform: scale(.97);
}

.scroll-edge {
    z-index: 55;
}

.workspace-shell {
    width: min(1160px, calc(100% - 40px));
    margin: 0 auto 44px;
    flex: 1;
}

.workspace-heading {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 20px;
    padding: 30px 2px 18px;
}

.workspace-heading h1 {
    margin: 0;
    color: var(--label);
    font-size: clamp(25px, 3.5vw, 31px);
    font-weight: 650;
    letter-spacing: var(--tr-title);
    line-height: 1.2;
}

.workspace-heading p {
    margin: 7px 0 0;
    color: var(--label-2);
    font-size: 14px;
    line-height: 1.45;
}

.output-spec,
.canvas-spec {
    color: var(--label-2);
    font-size: 11px;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
}

.preview-panel,
.editor-panel,
.appearance-panel {
    min-width: 0;
    border-radius: var(--r-panel);
    background: var(--surface);
    color: var(--label);
    box-shadow: var(--card-shadow);
}

.preview-panel {
    padding: 20px;
    margin-bottom: 18px;
}

.section-heading,
.editor-panel-heading {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 16px;
}

.section-heading {
    align-items: center;
    margin-bottom: 15px;
}

.section-heading h2,
.editor-panel-heading h2 {
    margin: 0;
    color: var(--label);
    font-size: 18px;
    font-weight: 650;
    letter-spacing: -.02em;
    line-height: 1.25;
}

.section-heading p,
.editor-panel-heading p {
    margin: 5px 0 0;
    color: var(--label-2);
    font-size: 12px;
    line-height: 1.45;
}

.editor-grid {
    display: grid;
    grid-template-columns: minmax(0, 1.08fr) minmax(0, .92fr);
    align-items: start;
    gap: 18px;
}

.editor-panel,
.appearance-panel {
    padding: 23px;
}

.editor-panel-heading {
    margin-bottom: 21px;
}

.field-grid {
    display: grid;
    grid-template-columns: repeat(12, minmax(0, 1fr));
    gap: 16px 13px;
}

.field-slot {
    min-width: 0;
}

.span-4 { grid-column: span 4; }
.span-5 { grid-column: span 5; }
.span-7 { grid-column: span 7; }
.span-8 { grid-column: span 8; }
.span-12 { grid-column: span 12; }

#app .field {
    margin-bottom: 0;
}

#app .label {
    display: block;
    margin: 0 0 7px !important;
    color: var(--label-2);
    font-size: 12px;
    font-weight: 550;
    letter-spacing: 0;
    line-height: 1.35;
}

#app .input,
#app .select select,
#app .file-name {
    width: 100%;
    min-height: 44px;
    border: 0;
    border-radius: 11px;
    outline: 0;
    background: var(--surface-2);
    box-shadow: inset 0 0 0 .5px var(--separator);
    color: var(--label);
    font-family: inherit;
    font-size: 13px;
    transition: background var(--dur-normal) var(--ease-out), box-shadow var(--dur-normal) var(--ease-out);
}

#app .input {
    padding: 0 13px;
}

#app .input::placeholder {
    color: var(--label-3);
    opacity: 1;
}

#app .input:focus,
#app .select select:focus {
    background: var(--surface);
    box-shadow: inset 0 0 0 1.5px var(--tint);
}

#app .select,
#app .select select {
    display: block;
    max-width: 100%;
}

#app .select select {
    height: 44px;
    padding: 0 34px 0 13px;
    color-scheme: dark;
}

#app .select:not(.is-multiple):not(.is-loading)::after {
    border-color: var(--label-2);
    margin-top: -.38em;
}

#app select option {
    background: var(--surface);
    color: var(--label);
}

#app .help {
    margin-top: 6px;
    color: var(--label-2);
    font-size: 11px;
    line-height: 1.4;
}

#app .help.is-danger {
    color: #ff737a;
}

.field-hint {
    margin: 6px 0 0;
    color: var(--label-2);
    font-size: 11px;
    line-height: 1.45;
}

.panel-subsection {
    margin-top: 24px;
    padding-top: 20px;
    border-top: .5px solid var(--separator);
}

.subsection-heading {
    margin-bottom: 14px;
}

.subsection-heading h3 {
    margin: 0;
    color: var(--label);
    font-size: 15px;
    font-weight: 620;
    letter-spacing: -.01em;
}

.subsection-heading p {
    margin: 4px 0 0;
    color: var(--label-2);
    font-size: 12px;
}

.bar-controls {
    margin: 18px 0 22px;
    padding: 16px;
    border-radius: var(--r-card);
    background: var(--surface-2);
}

.bar-controls .subsection-heading {
    margin-bottom: 15px;
}

.bar-control-heading {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 7px;
}

.bar-control-heading label {
    color: var(--label-2);
    font-size: 12px;
    font-weight: 550;
}

.bar-radius-value {
    color: var(--label);
    font-size: 12px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
}

.glass-range {
    display: block;
    width: 100%;
    height: 22px;
    margin: 0;
    accent-color: var(--tint);
    background: transparent;
    cursor: pointer;
}

.range-ends {
    display: flex;
    justify-content: space-between;
    color: var(--label-3);
    font-size: 11px;
}

.bar-finish-select {
    margin-top: 16px;
}

.bar-finish-select .field {
    margin-bottom: 0;
}

.colour-heading {
    margin-bottom: 12px;
}

.color-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
}

.palette-row {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
    min-height: 52px;
    padding: 7px 10px;
    border-radius: 12px;
    background: var(--surface-2);
    transition: background var(--dur-fast) var(--ease-out);
}

.palette-row:hover {
    background: var(--fill);
}

.palette-trigger {
    position: relative;
    display: block;
    width: 28px;
    height: 28px;
    flex: 0 0 auto;
    border: 1px solid rgba(255, 255, 255, .18);
    border-radius: 9px;
    box-shadow: inset 0 0 0 .5px rgba(0, 0, 0, .18);
    cursor: pointer;
}

.palette-label {
    min-width: 0;
    flex: 1;
    color: var(--label);
    font-size: 12px;
    font-weight: 550;
    line-height: 1.25;
}

.palette-value {
    color: var(--label-3);
    font-family: var(--font-mono);
    font-size: 11px;
    font-variant-numeric: tabular-nums;
}

.cp-color-picker {
    z-index: 1000 !important;
    border: .5px solid var(--separator) !important;
    border-radius: 15px !important;
    background: var(--surface) !important;
    box-shadow: var(--card-shadow-h) !important;
    color: var(--label) !important;
}

.cp-color-picker .cp-panel,
.cp-color-picker .cp-panel input {
    color: var(--label-2) !important;
    font-family: var(--font-mono) !important;
}

.cp-color-picker .cp-panel input {
    background: var(--surface-2) !important;
    border: .5px solid var(--separator) !important;
    border-radius: 5px !important;
}

#app .field.has-addons {
    gap: 0;
    margin-bottom: 0;
}

#app .field.has-addons .control:last-child .button {
    display: grid;
    place-items: center;
    width: 44px;
    height: 44px;
    min-height: 44px;
    border: 0;
    border-radius: 0 11px 11px 0;
    background: var(--fill);
    color: var(--label);
    box-shadow: inset 0 0 0 .5px var(--separator);
}

#app .field.has-addons .control:last-child .button:hover {
    background: var(--fill-2);
}

#app .field.has-addons .select select {
    border-radius: 11px 0 0 11px;
}

#app .file {
    width: 100%;
}

#app .file-label {
    display: flex;
    align-items: stretch;
    width: 100%;
    min-width: 0;
}

#app .file-cta,
#app .file-name {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    border: 0;
    box-shadow: inset 0 0 0 .5px var(--separator);
    font-size: 12px;
}

#app .file-cta {
    flex: 0 0 auto;
    padding: 0 13px;
    border-radius: 11px 0 0 11px;
    background: var(--fill);
    color: var(--label);
}

#app .file-cta .file-label {
    display: inline;
}

#app .file-name {
    min-width: 0;
    flex: 1;
    overflow: hidden;
    border-radius: 0 11px 11px 0;
    background: var(--surface-2);
    color: var(--label-2);
    white-space: nowrap;
    text-overflow: ellipsis;
}

#footer {
    width: min(1160px, calc(100% - 40px));
    margin: 0 auto;
    padding: 16px 2px 24px;
    border-top: .5px solid var(--separator);
    background: transparent !important;
    color: var(--label-2);
    font-size: 11px;
}

#footer .columns {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin: 0;
}

#footer .column {
    padding: 4px 0;
    text-align: left;
}

#footer p {
    margin: 0;
}

#footer a {
    color: var(--label-2);
    text-decoration: none;
}

#footer a:hover {
    color: var(--label);
}

@media (max-width: 900px) {
    .editor-grid {
        grid-template-columns: minmax(0, 1fr);
    }

    .appearance-panel {
        order: 2;
    }
}

@media (max-width: 640px) {
    .studio-toolbar {
        width: calc(100% - 20px);
        min-height: 60px;
        top: 6px;
        margin-top: 6px;
        padding: 7px 9px 7px 12px;
        gap: 10px;
        border-radius: 16px;
    }

    .brand-mark {
        width: 35px;
        height: 35px;
        border-radius: 11px;
        font-size: 13px;
    }

    .brand-name {
        font-size: 13px;
    }

    .brand-subtitle {
        font-size: 11px;
    }

    .toolbar-status {
        display: none;
    }

    .toolbar-download {
        min-width: 104px;
        min-height: 42px;
        padding: 0 11px;
        font-size: 12px;
    }

    .workspace-shell {
        width: calc(100% - 24px);
        margin-bottom: 26px;
    }

    .workspace-heading {
        align-items: flex-start;
        flex-direction: column;
        gap: 7px;
        padding: 24px 2px 16px;
    }

    .workspace-heading h1 {
        font-size: 25px;
    }

    .workspace-heading p {
        font-size: 13px;
    }

    .preview-panel {
        padding: 13px;
        border-radius: 17px;
    }

    .editor-panel,
    .appearance-panel {
        padding: 17px 14px;
        border-radius: 17px;
    }

    .editor-grid {
        gap: 12px;
    }

    .field-grid {
        gap: 14px 10px;
    }

    .span-4,
    .span-5,
    .span-7,
    .span-8 {
        grid-column: span 12;
    }

    .color-grid {
        grid-template-columns: minmax(0, 1fr);
    }

    #footer .columns {
        align-items: flex-start;
        flex-direction: column;
        gap: 2px;
    }
}

@media (prefers-reduced-motion: reduce) {
    .toolbar-download,
    .palette-row {
        transition: none;
    }

    #button-download.button.is-link:active {
        transform: none;
    }
}
</style>
