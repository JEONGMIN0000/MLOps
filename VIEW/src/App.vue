<template>
  <v-app>
    <v-main>
      <div id="wrap" data-main="on">
        <SideMenuVue></SideMenuVue>
        <router-view />
      </div>
    </v-main>
  </v-app>
</template>

<script>
import SideMenuVue from "./components/SideMenu.vue";
export default {
  name: "App",
  components: {
    SideMenuVue,
  },
  data: () => ({
    //
  }),
};
</script>
<style>
@import "assets/css/core.css";
@import "assets/css/layout.css";
@import "assets/font/Pretendard/font.css";
</style>
