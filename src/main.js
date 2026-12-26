import Vue from "vue";
import App from "./App.vue";

document.documentElement.classList.add("dark");

new Vue({
    el: "#app",
    render: h => h(App)
});
