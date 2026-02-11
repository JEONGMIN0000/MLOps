  <template>
    <div id="container_warp">
      <HeaderComponent
        title="Home"/>
     
    </div>
  </template>
  <script>
  import HeaderComponent from '../components/HeaderComponent.vue'
    export default {
      name:'DashboardHome',
      components:{
        HeaderComponent
      },
      data(){
        return{
          sampleData : ''
        }
      },
      setup(){},
      created(){},
      mounted(){},
      unmounted(){},
      methods:{}
    }
  </script>