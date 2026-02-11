<template>
  <v-overlay v-model="isLoading" class="align-center justify-center">
    <div style="text-align: center; line-height: 40px">
      <span style="font-size: 20px; font-weight: bold; color: white">
        {{text}} </span
      ><span style="font-size: 20px; font-weight: bold; color: white">{{
        animatedText
      }}</span>
      <br />
      <v-progress-circular indeterminate color="primary"></v-progress-circular>
    </div>
  </v-overlay>
</template>
<script>
//import { mapState } from "vuex";
export default {
  props:{
    text: String,
    isLoadingNow : Boolean
  },
  data() {
    return {
      textOptions: [".", "..", "...", "...."], // Array of text options
      currentIndex: 0, // Index of the currently displayed text
    };
  },
  watch: {
    isLoading(newValue) {
      if (newValue) {
        this.startInterval();
      } else {
        this.stopInterval();
      }
    },
  },
  computed: {
    //...mapState("MapSimulator", ["isLoading"]),
    animatedText() {
      return this.textOptions[this.currentIndex];
    },
    isLoading (){
      return this.isLoadingNow
    }
  },
  methods: {
    startInterval() {
      this.interval = setInterval(() => {
        this.currentIndex = (this.currentIndex + 1) % this.textOptions.length;
      }, 500);
    },
    stopInterval() {
      clearInterval(this.interval);
    },
  },
  beforeUnmount() {
    this.stopInterval();
  },
};
</script>
