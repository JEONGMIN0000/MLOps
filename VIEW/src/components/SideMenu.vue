<template>
  <!-- header::S -->
  <div id="header">
    <div id="main_menu">
      <div class="h_top">
        <div class="bg_line"></div>
        <div class="logo_box">
          <button class="menu_size_btn" @click="menuSizeBtnToggle()">
            <span class="hidden">메뉴 축소/확대</span>
          </button>
          <h1>
            <span href="#">
              ML Platform
              <!-- <span>(Flood Early Warning Platform)</span> -->
            </span>
          </h1>
        </div>
      </div>
      <div class="h_cont">
        <div id="gnb">
          <ul>
            <li>
              <router-link to="/">
              <button class="dep_01" ref="dept_01">
                <i data-icon="home"></i>
                <span v-if="this.$route.path == '/'" style="color:rgb(26, 143, 221);">Home</span>
                <span v-else>Home</span>
              </button>
              </router-link>
            </li>
            
            <li>
              <button class="dep_01" ref="dept_01" data-deps="2">
                <i data-icon="db"></i>
                <span>데이터</span>
              </button>
              <ul class="dep_02" ref="dept_02">                
                <li
                  :class="this.$route.path == '/dataset/upload' ? 'on' : '' "
                >
                  <router-link to="/datasets">
                    <span href="#none">데이터셋 등록</span>
                  </router-link>
                </li>
              </ul>
            </li>
            <li>
              <router-link to="/trains">
                <button class="dep_01" ref="dept_01">
                  <i data-icon="brain"></i>
                  <!-- <span v-if="this.$route.path == '/train'" style="color:rgb(26, 143, 221);">AI학습</span> -->
                  <span v-if="this.$route.path.startsWith('/train')" style="color:rgb(26, 143, 221);">AI학습</span>
                  <span v-else>AI학습</span>
                </button>  
              </router-link>            
            </li>
         
          </ul>
        </div>

        <div class="bottom">
          <ul>
            <li>
              <button class="dep_01" ref="dept_01">
                <i data-icon="help"></i>
                <span>도움말</span>
              </button>
            </li>
            <li>
              <button class="dep_01" ref="dept_01">
                <i data-icon="setting"></i>
                <span>설정</span>
              </button>
            </li>
          </ul>
        </div>
      </div>
    </div>
    <!-- main_menu::E -->
  </div>
  <!-- header::E -->
</template>
<script>
export default {
  name: "SideMenu",
  components: {},
  data() {
    return {
      sampleData: "",
      //   dep01: document.querySelectorAll('.dep_01'),
      //   dep02: document.querySelectorAll('.dep_02'),
      //   wrap: document.getElementById('wrap')
    };
  },
  setup() {},
  created() {},
  updated(){
    const dep01 = document.querySelectorAll(".dep_01");
    if(this.$route.path.includes('ais')){
      dep01[2].classList.add("show")
    }else if(this.$route.path.includes('mlops')){
      dep01[4].classList.add("show")
    }
    this.handleDep01Menu()

  },
  mounted() {
    this.handleDep01Menu()
  },
  unmounted() {},
  methods: {
    menuSizeBtnToggle() {
      // const elem = this.$refs.wrap;
      const wrap = document.getElementById("wrap");
      if (wrap.dataset.main !== "on") {
        wrap.dataset.main = "on";
      } else {
        wrap.dataset.main = "off";
      }
    },
    handleDep01Menu(){
      const dep01 = document.querySelectorAll(".dep_01");
      const dep02 = document.querySelectorAll(".dep_02");
      const wrap = document.getElementById("wrap");
      // const dep01 = this.$refs.dept_01
      // const dep02 = this.$refs.dept_02
      // const wrap = this.$refs.wrap;


      /* 메인 메뉴 */
      dep01.forEach(function (btn) {
        /* 1차메뉴의 이벤트 등록 */
        btn.addEventListener("click", function () {
          dep01.forEach(function (btn1) {
            btn1.classList.remove("show");
            wrap.dataset.main = "on";
          });
          this.classList.add("show");

          const thisDep02 = this.nextElementSibling;
          dep02.forEach(function (btn2) {
            btn2.style.maxHeight = 0;
          });
          if (thisDep02 !== null) {
            thisDep02.style.maxHeight = thisDep02.scrollHeight + "px";
          }
        });

        
        /* 메뉴가 활성화 되어 있을경우 */
        if (btn.classList.contains("show")) {
          const showDep01 = document.querySelector(".dep_01.show");

          if (showDep01.nextElementSibling) {
            const thisShowDep02 = showDep01.nextElementSibling;
            thisShowDep02.style.maxHeight = thisShowDep02.scrollHeight + "px";
          }
        }
      });
    }
   
  },
};
</script>
