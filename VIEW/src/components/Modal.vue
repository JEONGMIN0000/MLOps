<template>
    <div v-if="show" class="modal-mask">
        <div class="modal-container">
            <div class="modal-header">
                {{ path }}
                <button
                        class="modal-default-button"
                        @click="this.$emit('close')" 
                    >X</button> <!-- 부모컴포넌트와 props로 값을 주고받을 때는 이렇게 주고 받는게 유리 -->
            </div>
            <!-- <iframe src="http://127.0.0.1:8888/edit/module/module_backup/231213_train_file%20copy.py" width="100%" height="97%"></iframe> -->
            <!-- <iframe :src="iframeSrc()" width="100%" height="97%"></iframe> -->
            <object :data="iframeSrc()" height="97%" width="100%">
                현재 사용 중인 브라우저는 object 요소를 지원하지 않습니다!
            </object>

        </div>
    </div>
</template>
<script>
export default {
    props: {
        show : Boolean,
        path : String
    },
    data() {
        return{
            basePath : "http://127.0.0.1:8888/edit"
        }
    },
    methods: {
        iframeSrc() {
            console.log("test: ", this.basePath + this.path )
            return this.basePath + this.path 
        }
    }
}
</script>
<style>
.modal-mask {
  position: fixed;
  z-index: 9998;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  transition: opacity 0.3s ease;
}

.modal-container {
  width: 1200px;
  height: 800px;
  margin: auto;
  padding: 20px 30px;
  background-color: #fff;
  border-radius: 2px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.33);
  transition: all 0.3s ease;
}

.modal-default-button {
  float: right;
}

.modal-enter-from .modal-container,
.modal-leave-to .modal-container {
  -webkit-transform: scale(1.1);
  transform: scale(1.1);
}
</style>