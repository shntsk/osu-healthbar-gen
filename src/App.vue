<template>
    <div id="app" class="app-shell">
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

        <main class="workspace-shell">
            <header class="page-heading">
                <div>
                    <p class="eyebrow">OSU! SKIN TOOL</p>
                    <h1>Healthbar Studio</h1>
                    <p class="page-description">Build a scorebar that feels like part of your skin.</p>
                </div>
                <span class="version-note">LIVE CUSTOMIZER</span>
            </header>

            <div class="editor-grid">
                <section class="editor-panel glass" id="column-left" data-refract>
                    <div class="panel-heading">
                        <div>
                            <h2>Player details</h2>
                            <p>Choose the identity and details shown beside your healthbar.</p>
                        </div>
                        <span class="panel-step">01</span>
                    </div>

                    <div class="field-grid">
                        <div class="field-slot span-7">
                            <text-input v-model="generatorFormData.username"
                                        :autofocus="true"
                                        label="Displayed username:"
                                        iconleft="user"
                                        placeholder="Username shown on the healthbar"/>
                        </div>
                        <div class="field-slot span-5">
                            <select-input v-model="generatorFormData.avatarShape"
                                          :options="selectOptions.avatarStyleOptions"
                                          iconleft="user-circle"
                                          label="Avatar style:"/>
                        </div>
                        <div class="field-slot span-12">
                            <text-input v-model="generatorFormData.osuUserId"
                                        label="osu! user ID or profile URL:"
                                        iconleft="user-circle"
                                        placeholder="123456 or https://osu.ppy.sh/users/123456"
                                        :errorstring="formStatus.avatarInputError"
                                        :errorstatus="formStatus.avatarInputError ? 'is-danger' : ''"
                                        @input="onOsuUserIdInput"/>
                            <p class="field-hint">Paste the numeric ID or profile link. The avatar loads directly from osu!'s image host.</p>
                        </div>

                        <div class="field-slot span-12">
                            <text-input v-model="generatorFormData.text"
                                        label="Text to print:"
                                        iconleft="pencil-alt"
                                        placeholder="Leave blank to print your username"/>
                        </div>

                        <div class="field-slot span-5" id="country-div">
                            <select-input v-model="generatorFormData.flagStyle"
                                          :options="selectOptions.flagStyleOptions"
                                          iconleft="flag"
                                          label="Flag style:"/>
                        </div>
                        <div class="field-slot span-7">
                            <select-input v-model="generatorFormData.country"
                                          :options="selectOptions.countryOptions"
                                          :enabled="generatorFormData.flagStyle !== 'none'"
                                          label="Country:"
                                          iconleft="globe"/>
                        </div>
                    </div>

                    <div class="section-divider"></div>

                    <div class="panel-heading compact-heading">
                        <div>
                            <h2>Typography</h2>
                            <p>Fine-tune the label displayed in the scorebar.</p>
                        </div>
                    </div>

                    <div class="field-grid">
                        <div class="field-slot span-8">
                            <font-select v-model="generatorFormData.selectedFont"
                                         :fonts="fontList"
                                         :text="textToPrint || 'Type in your username!'"
                                         label="Font:"
                                         iconleft="font"
                                         @loadMoreFonts="onLoadMoreFonts"/>
                        </div>
                        <div class="field-slot span-4">
                            <number-input v-model="generatorFormData.fontSize"
                                          label="Font size:"
                                          iconleft="sort-numeric-down"
                                          minval="1"/>
                        </div>
                        <div class="field-slot span-12">
                            <file-uploader :icon="this.customAvatar === null ? 'file-image' : 'times'"
                                           :text-button="avatarUploadButtonText"
                                           :text-selected="avatarUploadText"
                                           :button-status="this.customAvatar === null ? 'is-link' : 'is-dark'"
                                           label="Override avatar:"
                                           accept="image/*"
                                           @fileSelected="onFileSelected"
                                           @fileSelectorClicked="onFileSelectorClicked"/>
                        </div>
                    </div>
                </section>

                <section class="appearance-panel glass" id="column-right" data-refract>
                    <div class="panel-heading">
                        <div>
                            <h2>Appearance</h2>
                            <p>Set the colors and contrast of your healthbar.</p>
                        </div>
                        <span class="panel-step">02</span>
                    </div>

                    <div class="theme-select">
                        <select-input v-model="colorTheme"
                                      :options="selectOptions.presetStyleOptions"
                                      iconleft="paint-brush"
                                      label="Color preset:"
                                      errorstring="Select a preset, then click any swatch to customize it."/>
                    </div>
                    <div class="bar-controls">
                        <div class="bar-control-heading">
                            <div>
                                <h3>Healthbar shape</h3>
                                <p>Adjust the corners and fill without adding visual clutter.</p>
                            </div>
                            <span class="bar-radius-value">{{ barRadiusLabel }}</span>
                        </div>
                        <input id="bar-radius" class="glass-range" type="range" min="0" max="12" step="1"
                               v-model.number="generatorFormData.barRadius"/>
                        <div class="range-ends"><span>Square</span><span>Pill</span></div>
                        <div class="bar-finish-select">
                            <select-input v-model="generatorFormData.barFinish"
                                          :options="selectOptions.barFinishOptions"
                                          label="Fill style:"/>
                        </div>
                    </div>

                    <div class="color-grid">
                        <tile-color-picker v-model="generatorFormData.colorAvatarBorder" text="Avatar border"/>
                        <tile-color-picker v-model="generatorFormData.colorBackground" text="Background"/>
                        <tile-color-picker v-model="generatorFormData.colorForeground" text="Foreground"/>
                        <tile-color-picker v-model="generatorFormData.colorBarBorder" text="Bar border"/>
                        <tile-color-picker v-model="generatorFormData.colorFont" text="Font"/>
                    </div>
                </section>
            </div>

            <section class="download-panel glass" data-refract>
                <div>
                    <p class="download-kicker">READY TO EXPORT?</p>
                    <h2>Your scorebar is ready for its skin folder.</h2>
                    <p>Export includes standard and @2x PNG files.</p>
                </div>
                <a id="button-download" class="button is-link is-large" @click="onDirectDownload">
                    <span class="icon"><font-awesome-icon icon="download"/></span>
                    <span>Download ZIP</span>
                </a>
            </section>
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
            const match = value.match(/(?:^(\d+)$|osu\.ppy\.sh\/users\/(\d+)(?:\/|$|[?#]))/i);
            const userId = match ? (match[2] || match[1]) : '';

            this.formStatus.avatarInputError = '';
            this.avatarUrl = userId ? 'https://a.ppy.sh/' + encodeURIComponent(userId) : '';

            if (value && !userId) {
                this.formStatus.avatarInputError = 'Could not find a numeric user ID. Paste the osu! profile URL or ID.';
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
* {
    box-sizing: border-box;
}

html,
body {
    min-height: 100%;
    margin: 0;
    overflow-x: hidden;
    background: var(--bg);
}

body {
    color: var(--text);
    font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", "Segoe UI", sans-serif;
    -webkit-font-smoothing: antialiased;
}

#app.app-shell {
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    color: var(--text);
    background: transparent;
}

.workspace-shell {
    width: min(1380px, calc(100% - 48px));
    margin: 0 auto 48px;
    flex: 1;
}

.page-heading {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 24px;
    padding: 38px 4px 24px;
}

.eyebrow,
.download-kicker {
    margin: 0 0 8px;
    color: var(--accent);
    font-size: 10px;
    font-weight: 800;
    letter-spacing: 0.16em;
}

.page-heading h1 {
    margin: 0;
    color: var(--text);
    font-size: clamp(28px, 4vw, 38px);
    font-weight: 800;
    letter-spacing: -0.045em;
    line-height: 1.1;
}

.page-description {
    margin: 9px 0 0;
    color: var(--muted);
    font-size: 14px;
}

.version-note {
    display: inline-flex;
    align-items: center;
    padding: 8px 12px;
    border: 1px solid var(--line);
    border-radius: 999px;
    background: var(--glass);
    color: var(--accent);
    font-size: 10px;
    font-weight: 800;
    letter-spacing: 0.1em;
    white-space: nowrap;
}

.editor-grid {
    display: grid;
    grid-template-columns: minmax(0, 1.2fr) minmax(340px, 0.8fr);
    align-items: start;
    gap: 20px;
}

#column-left.editor-panel,
#column-right.appearance-panel {
    min-width: 0;
    padding: 28px;
    border: 1px solid var(--line);
    border-radius: 22px;
    background: var(--glass);
    color: var(--text);
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.panel-heading {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 16px;
    margin-bottom: 24px;
}

.panel-heading h2 {
    margin: 0;
    color: var(--text);
    font-size: 18px;
    font-weight: 750;
    letter-spacing: -0.025em;
}

.panel-heading p {
    margin: 5px 0 0;
    color: var(--muted);
    font-size: 12px;
    line-height: 1.5;
}

.panel-step {
    display: inline-flex;
    width: 30px;
    height: 30px;
    align-items: center;
    justify-content: center;
    flex: 0 0 auto;
    border: 1px solid var(--line);
    border-radius: 10px;
    background: var(--field);
    color: var(--accent);
    font-size: 11px;
    font-weight: 800;
}

.compact-heading {
    margin-bottom: 18px;
}

.field-grid {
    display: grid;
    grid-template-columns: repeat(12, minmax(0, 1fr));
    gap: 18px 14px;
}

.field-slot {
    min-width: 0;
}

.span-4 { grid-column: span 4; }
.span-5 { grid-column: span 5; }
.span-7 { grid-column: span 7; }
.span-8 { grid-column: span 8; }
.span-12 { grid-column: span 12; }

.section-divider {
    height: 1px;
    margin: 25px 0;
    background: var(--line);
}

#app .field {
    margin-bottom: 0;
}

#app .label {
    display: block;
    margin: 0 0 8px !important;
    color: var(--muted);
    font-size: 11px;
    font-weight: 750;
    letter-spacing: 0.015em;
}

#app .input,
#app .select select,
#app .file-name {
    min-height: 46px;
    border: 1px solid var(--line);
    border-radius: 12px;
    background-color: var(--field);
    box-shadow: none;
    color: var(--text);
    font-family: inherit;
    font-size: 13px;
    transition: border-color 160ms ease, box-shadow 160ms ease, background-color 160ms ease;
}

#app .input {
    padding-top: 0;
    padding-bottom: 0;
}

#app .input::placeholder {
    color: var(--muted);
    opacity: 0.75;
}

#app .input:focus,
#app .select select:focus {
    border-color: var(--accent);
    background: var(--glass-thick);
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 16%, transparent);
}

#app .control.has-icons-left .input {
    padding-left: 2.75em;
}

#app .control.has-icons-left .icon,
#app .control.has-icons-right .icon {
    height: 46px;
    color: var(--muted);
}

#app .select,
#app .select select {
    width: 100%;
    max-width: 100%;
}

#app .select:not(.is-multiple):not(.is-loading)::after {
    border-color: var(--muted);
}

#app .select select {
    padding-right: 2.5em;
}

#app .help {
    margin-top: 7px;
    color: var(--muted);
    font-size: 10px;
}

#app .help.is-danger,
#app .help.is-success {
    font-size: 11px;
}

#app .field.has-addons {
    margin-bottom: 0;
}

#app .field.has-addons .control:last-child .button {
    height: 46px;
    width: 46px;
    border-radius: 0 12px 12px 0;
    background: var(--accent);
}

#app .field.has-addons .select select {
    border-radius: 12px 0 0 12px;
}

#app .file {
    width: 100%;
}

#app .file-label {
    display: flex;
    width: 100%;
    min-width: 0;
}

#app .file-cta,
#app .file-name {
    min-height: 46px;
    display: inline-flex;
    align-items: center;
    border-color: var(--line);
    font-size: 12px;
}

#app .file-cta {
    border-radius: 12px 0 0 12px;
    background: var(--field);
    color: var(--accent);
}

#app .file-name {
    min-width: 0;
    flex: 1;
    border-radius: 0 12px 12px 0;
    color: var(--muted);
}

.theme-select {
    margin-bottom: 20px;
}

.color-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
}

#column-right .tile.box {
    display: flex;
    min-height: 88px;
    align-items: center;
    justify-content: center;
    margin: 0;
    padding: 14px;
    border: 1px solid var(--line);
    border-radius: 15px;
    box-shadow: none;
    transition: transform 160ms ease, box-shadow 160ms ease;
}

#column-right .tile.box:hover {
    transform: translateY(-2px);
    box-shadow: var(--glass-shadow);
}

#column-right .tile .level {
    width: 100%;
    margin: 0;
}

#column-right .tile .subtitle {
    margin: 0;
    font-size: 12px;
    font-weight: 750;
    text-align: center;
}

.download-panel {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 24px;
    margin-top: 20px;
    padding: 25px 28px;
    border: 1px solid var(--glass-rim);
    border-radius: 22px;
}

.download-kicker {
    margin-bottom: 6px;
    font-size: 9px;
}

.download-panel h2 {
    margin: 0;
    color: var(--text);
    font-size: 16px;
    font-weight: 750;
    letter-spacing: -0.02em;
}

.download-panel p:last-child {
    margin: 5px 0 0;
    color: var(--muted);
    font-size: 11px;
}

#button-download {
    display: inline-flex;
    min-height: 48px;
    min-width: 190px;
    align-items: center;
    justify-content: center;
    gap: 8px;
    margin: 0;
    padding: 0 22px;
    font-size: 13px;
    font-weight: 750;
}

#footer {
    margin-top: 0;
    padding: 18px 24px 14px;
    border-top: 1px solid var(--line);
    background: transparent;
    color: var(--muted);
    font-size: 11px;
}

#footer .columns {
    align-items: center;
    margin: 0;
}

#footer .column {
    padding: 5px;
    text-align: center;
}

#footer p {
    margin: 0;
}

#footer a {
    color: var(--accent);
    text-decoration: none;
}

#footer a:hover {
    text-decoration: underline;
}

@media (max-width: 980px) {
    .editor-grid {
        grid-template-columns: minmax(0, 1fr);
    }

    .appearance-panel {
        order: 2;
    }
}

@media (max-width: 640px) {
    .workspace-shell {
        width: min(100% - 28px, 560px);
        margin-bottom: 28px;
    }

    .page-heading {
        align-items: flex-start;
        padding: 28px 2px 20px;
    }

    .version-note {
        display: none;
    }

    #column-left.editor-panel,
    #column-right.appearance-panel {
        padding: 20px 17px;
        border-radius: 18px;
    }

    .field-grid {
        gap: 15px 10px;
    }

    .span-4,
    .span-5,
    .span-7,
    .span-8 {
        grid-column: span 12;
    }

    .color-grid {
        gap: 9px;
    }

    #column-right .tile.box {
        min-height: 76px;
        padding: 10px;
    }

    .download-panel {
        align-items: stretch;
        flex-direction: column;
        padding: 21px;
    }

    #button-download {
        width: 100%;
    }

    #footer .columns {
        display: flex;
        flex-direction: column;
    }
}

.field-hint {
    margin: 7px 0 0;
    color: var(--muted);
    font-size: 10px;
    line-height: 1.45;
}

.bar-controls {
    margin: 2px 0 20px;
    padding: 17px 18px;
    border: 1px solid var(--line);
    border-radius: 16px;
    background: var(--glass-refract);
    -webkit-backdrop-filter: saturate(150%) blur(18px);
    backdrop-filter: saturate(150%) blur(18px);
}

.bar-control-heading {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 13px;
}

.bar-control-heading h3 {
    margin: 0;
    color: var(--text);
    font-size: 12px;
    font-weight: 750;
}

.bar-control-heading p {
    margin: 4px 0 0;
    color: var(--muted);
    font-size: 10px;
}

.bar-radius-value {
    padding: 5px 9px;
    border: 1px solid var(--line);
    border-radius: 999px;
    color: var(--accent);
    font-size: 10px;
    font-weight: 800;
    white-space: nowrap;
}

.glass-range {
    display: block;
    width: 100%;
    height: 20px;
    margin: 0;
    accent-color: var(--accent);
    background: transparent;
    cursor: pointer;
}

.range-ends {
    display: flex;
    justify-content: space-between;
    color: var(--muted);
    font-size: 9px;
}

.bar-finish-select {
    margin-top: 14px;
}

.bar-finish-select .field {
    margin-bottom: 0;
}

</style>
