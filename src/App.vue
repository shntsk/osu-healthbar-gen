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
                <section class="editor-panel" id="column-left">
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
                                        :errorstatus="formStatus.usernameInputStatus"
                                        :errorstring="formStatus.usernameInputError"
                                        :isloading="formStatus.usernameInputLoading"
                                        :iconright="formStatus.usernameInputIcon"
                                        :autofocus="true"
                                        label="Your osu! username:"
                                        iconleft="user"
                                        @input="onUsernameInput"/>
                        </div>
                        <div class="field-slot span-5">
                            <select-input v-model="generatorFormData.avatarShape"
                                          :options="selectOptions.avatarStyleOptions"
                                          iconleft="user-circle"
                                          label="Avatar style:"/>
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

                <section class="appearance-panel" id="column-right">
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

                    <div class="color-grid">
                        <tile-color-picker v-model="generatorFormData.colorAvatarBorder" text="Avatar border"/>
                        <tile-color-picker v-model="generatorFormData.colorBackground" text="Background"/>
                        <tile-color-picker v-model="generatorFormData.colorForeground" text="Foreground"/>
                        <tile-color-picker v-model="generatorFormData.colorBarBorder" text="Bar border"/>
                        <tile-color-picker v-model="generatorFormData.colorFont" text="Font"/>
                    </div>
                </section>
            </div>

            <section class="download-panel">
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
import axios from 'axios'
import _ from 'lodash'
import 'bulma'
import 'bulma-divider'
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
import shake from './assets/scripts/shake.js'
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
            avatarUrl: 'https://agube.lu/generator/api/avatars/noone.png',
            // Custom avatar data URL
            customAvatarUrl: '',
            customAvatar: null,

            // Holds all raw values from the form
            generatorFormData: {
                username: '',
                avatarShape: 'circle',
                text: '',
                flagStyle: 'new',
                country: '',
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
                usernameInputStatus: "is-focused",
                usernameInputError: '',
                usernameInputIcon: '',
                usernameInputLoading: false,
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

        getUserDataDebounced: _.debounce(function() {
            let username = this.generatorFormData.username;
            if(!username) return;

            this.formStatus.usernameInputLoading = true;

            axios.get("https://agube.lu/generator/api/getUser?q=" + encodeURI(username))
                 .then(response => {
                    let userExists = response.data.exists;

                    if(userExists) {
                        this.formStatus.usernameInputStatus = 'is-success';
                        this.formStatus.usernameInputIcon = 'check';
                        this.formStatus.usernameInputLoading = false;
                        this.generatorFormData.country = response.data.country;
                        this.generatorFormData.username = response.data.username;
                        this.avatarUrl = `https://agube.lu/generator/api/avatars/${response.data.id}.png`;
                    } else {
                        this.formStatus.usernameInputStatus = 'is-danger';
                        this.formStatus.usernameInputError = 'User does not exist!';
                        this.formStatus.usernameInputIcon = 'exclamation-triangle';
                        this.formStatus.usernameInputLoading = false;

                        shake($("#id-your-osu-username").parent());
                    }
                 })
                 .catch(error => {
                     alert(error);
                 });
        }, 750),

        onUsernameInput() {
            // Reset the status
            this.formStatus.usernameInputStatus = '';
            this.formStatus.usernameInputError = '';
            this.formStatus.usernameInputIcon = '';
            this.formStatus.usernameInputLoading = false;

            this.getUserDataDebounced();
        },

        onDirectDownload() {
            let username = (this.generatorFormData.username || 'healthbar')
                            .replace(" ", "-");
            generateDownloadZip(username);
        }
    },

    mounted() {
        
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
    background: #f4f5fa;
}

body {
    color: #202436;
    font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    -webkit-font-smoothing: antialiased;
}

#app.app-shell {
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    background:
        radial-gradient(ellipse at 10% 0%, rgba(142, 126, 255, 0.10), transparent 34rem),
        #f4f5fa;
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
    color: #8074e8;
    font-size: 10px;
    font-weight: 800;
    letter-spacing: 0.16em;
}

.page-heading h1 {
    margin: 0;
    color: #202436;
    font-size: clamp(28px, 4vw, 38px);
    font-weight: 800;
    letter-spacing: -0.045em;
    line-height: 1.1;
}

.page-description {
    margin: 9px 0 0;
    color: #7b8295;
    font-size: 14px;
}

.version-note {
    display: inline-flex;
    align-items: center;
    padding: 8px 12px;
    border: 1px solid #e6e4f8;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.72);
    color: #766be0;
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

.editor-panel,
.appearance-panel {
    min-width: 0;
    padding: 28px;
    border: 1px solid rgba(226, 229, 239, 0.9);
    border-radius: 22px;
    background: rgba(255, 255, 255, 0.92);
    box-shadow: 0 12px 35px rgba(35, 39, 65, 0.055);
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
    color: #272b3d;
    font-size: 18px;
    font-weight: 750;
    letter-spacing: -0.025em;
}

.panel-heading p {
    margin: 5px 0 0;
    color: #8a90a1;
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
    border-radius: 10px;
    background: #f0efff;
    color: #766ce0;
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
    background: #eef0f5;
}

#app .field {
    margin-bottom: 0;
}

#app .label {
    display: block;
    margin: 0 0 8px !important;
    color: #62697d;
    font-size: 11px;
    font-weight: 750;
    letter-spacing: 0.015em;
}

#app .input,
#app .select select,
#app .file-name {
    min-height: 46px;
    border: 1px solid #e6e8f0;
    border-radius: 12px;
    background-color: #f9faff;
    box-shadow: none;
    color: #30364a;
    font-family: inherit;
    font-size: 13px;
    transition: border-color 160ms ease, box-shadow 160ms ease, background-color 160ms ease;
}

#app .input {
    padding-top: 0;
    padding-bottom: 0;
}

#app .input::placeholder {
    color: #a9afbd;
}

#app .input:focus,
#app .select select:focus {
    border-color: #9c91f5;
    background: #fff;
    box-shadow: 0 0 0 3px rgba(130, 116, 237, 0.13);
}

#app .control.has-icons-left .input {
    padding-left: 2.75em;
}

#app .control.has-icons-left .icon,
#app .control.has-icons-right .icon {
    height: 46px;
    color: #a1a6b6;
}

#app .select,
#app .select select {
    width: 100%;
    max-width: 100%;
}

#app .select:not(.is-multiple):not(.is-loading)::after {
    border-color: #969caf;
}

#app .select select {
    padding-right: 2.5em;
}

#app .help {
    margin-top: 7px;
    color: #8b91a1;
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
    background: #7165df;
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
    border-color: #e6e8f0;
    font-size: 12px;
}

#app .file-cta {
    border-radius: 12px 0 0 12px;
    background: #f0efff;
    color: #6f64da;
}

#app .file-name {
    min-width: 0;
    flex: 1;
    border-radius: 0 12px 12px 0;
    background: #f9faff;
    color: #81889b;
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
    border: 1px solid rgba(20, 24, 42, 0.07);
    border-radius: 15px;
    box-shadow: none;
    transition: transform 160ms ease, box-shadow 160ms ease;
}

#column-right .tile.box:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 20px rgba(30, 34, 58, 0.12);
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
    border: 1px solid #e6e4fa;
    border-radius: 22px;
    background: linear-gradient(110deg, #fff 0%, #f7f6ff 100%);
    box-shadow: 0 12px 35px rgba(35, 39, 65, 0.045);
}

.download-kicker {
    margin-bottom: 6px;
    font-size: 9px;
}

.download-panel h2 {
    margin: 0;
    color: #282c40;
    font-size: 16px;
    font-weight: 750;
    letter-spacing: -0.02em;
}

.download-panel p:last-child {
    margin: 5px 0 0;
    color: #898fa0;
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
    border: 0;
    border-radius: 13px;
    background: #7165df;
    box-shadow: 0 7px 15px rgba(113, 101, 223, 0.22);
    font-size: 13px;
    font-weight: 750;
    transition: transform 160ms ease, background-color 160ms ease, box-shadow 160ms ease;
}

#button-download:hover {
    transform: translateY(-1px);
    background: #6256d2;
    box-shadow: 0 10px 20px rgba(113, 101, 223, 0.26);
}

#button-download:active {
    transform: translateY(0);
    background: #5549c4;
}

#footer {
    margin-top: 0;
    padding: 18px 24px 14px;
    border-top: 1px solid #e8eaf1;
    background: rgba(255, 255, 255, 0.55);
    color: #9298a8;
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
    color: #6f68bc;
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

    .editor-panel,
    .appearance-panel {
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
</style>
