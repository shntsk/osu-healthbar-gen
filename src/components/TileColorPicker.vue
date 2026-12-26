<template>
    <div class="palette-row">
        <span :id="componentId"
              class="palette-trigger"
              role="button"
              tabindex="0"
              :aria-label="'Choose ' + text + ' colour'"
              :title="'Choose ' + text + ' colour'"
              :style="{ 'background-color': `rgb(${value.r},${value.g},${value.b})` }"
              @keydown.enter.prevent="$event.target.click()"
              @keydown.space.prevent="$event.target.click()"></span>
        <span class="palette-label">{{ text }}</span>
        <span class="palette-value">{{ hexColor }}</span>
    </div>
</template>

<script>
import '../assets/scripts/jqColorPicker.js'

export default {
    props: {
        value: { default: () => ({ r: 255, g: 255, b: 255 }) },
        text: { default: 'Sample text' }
    },

    computed: {
        componentId() {
            return 'picker-' + this.text.toLowerCase().replace(/\s+/g, '-');
        },

        hexColor() {
            const toHex = value => Math.max(0, Math.min(255, Number(value) || 0))
                .toString(16).padStart(2, '0');
            return '#' + toHex(this.value.r) + toHex(this.value.g) + toHex(this.value.b);
        }
    },

    mounted() {
        const component = this;

        $('#' + this.componentId).colorPicker({
            opacity: false,
            cssAddon:
                '.cp-color-picker{box-sizing:border-box;width:275px;z-index:1000;border-radius:15px;}' +
                '.cp-color-picker .cp-panel{line-height:21px;float:right;padding:0 1px 0 8px;margin-top:-1px;overflow:visible;}' +
                '.cp-xy-slider{width:175px;height:175px;}' +
                '.cp-xy-slider:active{cursor:none;}' +
                '.cp-z-slider{height:175px;width:30px;}' +
                '.cp-panel,.cp-panel input{color:#b5b3bf;font-family:ui-monospace,monospace;font-size:12px;font-weight:600;overflow:visible;}' +
                '.cp-panel input{width:28px;height:12px;padding:2px 3px 1px;text-align:right;line-height:12px;background:#27272e;border:1px solid #45434d;border-radius:4px;}' +
                '.cp-panel hr{margin:0 -2px 2px;height:1px;border:0;background:#55525e;}' +
                '.cp-panel .cp-HEX{width:50px;position:absolute;margin:1px -3px 0 -2px;}' +
                '.cp-alpha{width:155px;}',

            buildCallback: function($elm) {
                const instance = this.color;
                const picker = this;

                $elm.prepend('<div class="cp-panel">' +
                    'R <input type="text" class="cp-r" /><br>' +
                    'G <input type="text" class="cp-g" /><br>' +
                    'B <input type="text" class="cp-b" /><hr>' +
                    'HEX: <br><input type="text" class="cp-HEX" />' +
                    '</div>').on('change', 'input', function() {
                        const key = this.className.split('-')[1];
                        const next = {};
                        next[key] = this.value;
                        instance.setColor(key === 'HEX' ? this.value : next,
                            key === 'HEX' ? 'HEX' : 'rgb');
                        picker.render();
                        this.blur();
                    });
            },

            renderCallback: function(element, toggled) {
                if (toggled === undefined) {
                    component.$emit('input', {
                        r: this.color.colors.RND.rgb.r,
                        g: this.color.colors.RND.rgb.g,
                        b: this.color.colors.RND.rgb.b
                    });
                }

                const colors = this.color.colors.RND;
                const modes = {
                    r: colors.rgb.r,
                    g: colors.rgb.g,
                    b: colors.rgb.b,
                    h: colors.hsv.h,
                    s: colors.hsv.s,
                    v: colors.hsv.v,
                    HEX: this.color.colors.HEX
                };

                $('input', '.cp-panel').each(function() {
                    this.value = modes[this.className.substr(3)];
                });
            }
        });
    }
}
</script>
