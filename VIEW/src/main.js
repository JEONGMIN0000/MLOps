import { createApp } from "vue";
import App from "./App.vue";
import router from "./router";
import store from "./store";
import HighChartVue from "highcharts-vue";
import { loadFonts } from "./plugins/webfontloader";
import VueDatePicker from "@vuepic/vue-datepicker";
import '@vuepic/vue-datepicker/dist/main.css'

// Vuetify
import 'vuetify/styles'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import { aliases, mdi } from 'vuetify/iconsets/mdi'

// Vue-cookies 24.01.18 이상원 추가
import VueCookies from 'vue-cookies'

const vuetify = createVuetify({
  components,
  directives,
  icons : {
    defaultSet : 'mdi',
    aliases,
    sets : {
      mdi
    }
  }
})

loadFonts();

createApp(App)
  .use(router)
  .use(store)
  .use(vuetify)
  .use(HighChartVue)
  .component("VueDatePicker", VueDatePicker)
  .use(VueCookies)
  .mount("#app");
