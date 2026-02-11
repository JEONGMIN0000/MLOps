import { createRouter, createWebHistory, onBeforeRouteUpdate } from "vue-router";

import DashboardHome from "../views/DashBoardHome.vue"
import DatasetUploadMain from "../views/datasets/DatasetUploadMain.vue";
import TrainsMain from "../views/trains/TrainsMain.vue";
import store_mlops from "../store/MapMLOps"


const routes = [
  {
    path: "/",
    name: "home",
    component: DashboardHome,
  },
  {
    path: "/datasets",
    name : "datasets_main",
    component : DatasetUploadMain
  },
  {
    path: "/trains",
    name : "trains_main",
    component : TrainsMain
  }
  
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});

router.beforeEach((to, from, next) => {
  // to: 이동하려는 라우트 객체
  // from: 현재 위치한 라우트 객체
  // next: 다음 단계로 진행하기 위해 호출하는 함수

  // 예제: 콘솔에 변경된 경로 출력
  // console.log(`Route changed from ${from.fullPath} to ${to.fullPath}`)
  // console.log(store_mlops.state.training_mode)
  if(to.fullPath == '/train/list')
    store_mlops.mutations.handleTrainingMode(0)
  // 반드시 next()를 호출하여 다음 단계로 진행합니다.
  // next()를 호출하지 않으면 라우터 이동이 중단됩니다.
  next()
})

export default router;
