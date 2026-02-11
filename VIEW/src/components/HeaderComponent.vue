<template>
    <div class="head">
        <strong>{{ title }}</strong>
        <div class="login_div">
            <div v-if="login_userName === ''">
                <button @click="openLoginModal" class="btn_login">Login</button>
                <button @click="openSignUpModal" class="btn_signup">Sign Up</button>
            </div>
            <div v-if="login_userName !== ''"> <!-- v-if부분 session을 두던지 다른 boolean 변수를 두는 방법으로 변경할 것 -->
                <v-icon @click="openEditProfileModal" color="white" size="40">mdi-account-circle-outline</v-icon> {{ login_userName }} 님 어서오세요
                <button @click="logout" class="btn_logout">Logout</button>
            </div>
        </div>
    </div>

    <!-- login modal -->
    <v-overlay v-model="loginModal" class="align-center justify-center">
        <div class="loginModal_div">
            <div class="modal_div_header">
                <button class="btn_modal_cancel" @click="closeLoginModal">
                    <v-icon color="white" size="35">mdi-close</v-icon>
                </button>
            </div>
            <div class="modal_div_inner">
                <span>ID: </span>
                <input type="text" class="login_inputbox" v-model="id"/><br>
                <span>PW: </span>
                <input type="text" class="login_inputbox" v-model="pw"/>
            </div>
            <div class="modal_div_bottom">
                <button class="btn_modal_apply" @click="login">로그인</button>
            </div>
        </div>
    </v-overlay>

    <!-- signup modal -->
    <v-overlay v-model="signupModal" class="align-center justify-center">
        <div class="signupModal_div">
            <div class="modal_div_header">
                <button class="btn_modal_cancel" @click="closeSignUpModal">
                    <v-icon color="white" size="35">mdi-close</v-icon>
                </button>
            </div>
            <div class="modal_div_inner">
                <span>name: </span>
                <input type="text" class="login_inputbox" v-model="accountNickname"/><br>
                <span>ID: </span>
                <input type="text" class="login_inputbox" v-model="accountID"/><br>
                <span>PW: </span>
                <input type="password" class="login_inputbox" v-model="accountPW"/><br>
            </div>
            <div class="modal_div_bottom">
                <button class="btn_modal_apply" @click="createAccount">회원가입</button>
            </div>
        </div>
    </v-overlay>

    <!-- edit profile modal -->
    <v-overlay v-model="editProfileModal" class="align-center justify-center">
        <div class="signupModal_div">
            <div class="modal_div_header">
                <button class="btn_modal_cancel" @click="closeEditProfileModal">
                    <v-icon color="white" size="35">mdi-close</v-icon>
                </button>
            </div>
            <div class="modal_div_inner">
                <span>name: </span>
                <input type="text" class="login_inputbox" v-model="login_userName"/><br>
                <span>ID: </span>
                <input type="text" class="login_inputbox" v-model="login_userId" disabled/><br>
                <span>PW: </span>
                <input type="password" class="login_inputbox" v-model="edit_userPW"/><br>
            </div>
            <div class="modal_div_bottom">
                <button @click="editProfile" class="btn_modal_apply">변경</button>
            </div>
        </div>
    </v-overlay>

</template>
<script>
import { postAxios } from '../assets/js/mlops'


export default{
    props:{
        title:String,
    },
    data() {
        return{
            loginModal: false,
            signupModal: false,
            editProfileModal: false,
            accountID: '',
            accountPW: '',
            accountNickname: '',
            id: '',
            pw: '',
            login_userName: '',
            login_userId: '',
            edit_userPW: '',
        }
    },
    mounted(){
        // 세션에 대한 검증로직 / 쿠키에 저장된 값을 읽기 -> /  이 부분에서 발급받은 키와 연동하는 로직

    },
    methods: {
        openLoginModal(){
            this.loginModal = true;
        },
        closeLoginModal(){
            this.loginModal = false;
        },
        openSignUpModal(){
            this.signupModal = true;
        },
        closeSignUpModal(){
            this.signupModal = false;
        },
        openEditProfileModal(){
            this.editProfileModal = true;
        },
        closeEditProfileModal(){
            this.editProfileModal = false;
        },
        logout(){
            alert("로그아웃")
            sessionStorage.removeItem('userId');
            this.login_userName = '';
        },
        createAccount(){
            const account = {
                'id' : this.accountID,
                'pw' : this.accountPW,
                'nickname' : this.accountNickname
            }
            postAxios('/registAccount', account).then(res => {
                console.log('res: ', res)
                if(res.code == 'success'){
                    alert('가입완료')
                }else{
                    alert('error')
                }
            })
            
            this.signupModal = false
            this.accountNickname = ''
            this.accountID = ''
            this.accountPW = ''
        },
        login(){
            const account = {
                'id' : this.id,
                'pw' : this.pw
            }

            postAxios('/loginAccount', account).then(res => {
                if(res.code == 'success'){
                    if(res.data != ''){
                        this.login_userName = res.data[0].name_user
                        this.login_userId = res.data[0].id_user
                        alert('로그인 완료')
                        sessionStorage.setItem('userId', res.data[0].session)
                    }else{
                        alert('아이디와 비밀번호를 다시 확인해 주세요')
                    }
                }else{
                    alert('error')
                }
            })

            this.loginModal = false
            this.id = ''
            this.pw = ''
            this.$cookies.set("cookie-key", "value", "60") // 쿠키 등록 but 만료기간 설정 보완
        },
        editProfile(){
            const account = {
                'name_user' : this.login_userName,
                'pw_user' : this.edit_userPW,
                'id_user' : this.login_userId,
            }

            postAxios('/editProfile', account).then(res =>{
                if(res.code == 'success'){
                    this.login_userId = ''
                    this.login_userName = ''
                    this.edit_userPW = ''
                    alert('변경완료')
                    this.editProfileModal= false
                }else{
                    alert('error')
                }
            })
        }
        
    }
}
</script>
<style scoped>
.head {
    display: flex;
    justify-content: space-between;
}
.login_div{
    font-size: 1.46em;
    color:white;
    font-weight: 600;
}
.loginModal_div{
    display:flex;
    gap: 30px; /*내부 div간 간격*/
    flex-direction: column;
    width: 500px;
    height: 300px;
    background-color: RGB(61, 63, 71);
}
.signupModal_div{
    display:flex;
    gap: 30px; /*내부 div간 간격*/
    flex-direction: column;
    width: 500px;
    height: 800px;
    background-color: RGB(61, 63, 71);
}
.modal_div_header{
    flex: 1;
}
.modal_div_inner{
    flex: 2;
    text-align: center;
    justify-content: center; 
    align-items: center; 
    color: white;
    line-height: 40px;
}
.modal_div_bottom{
    flex: 3;
    text-align: center;
    justify-content: center; 
}
.btn_modal_cancel{
    float: right;
    padding: 0px;
}
.btn_modal_apply{
    border: 1px solid white;
    background-color: black;
    color: white;
    padding: 5px 18px;
    border-radius: 5px;
}
.btn_login{
    margin-right: 10px;
    padding: 10px;
    background-color: RGB(26, 143, 221);
}
.btn_signup{
    margin-right: 10px;
    padding: 10px;
    background-color: RGB(26, 143, 221);
}
.btn_logout{
    padding:10px;
    background-color: darkgray;
    border-radius: 10px;
}
.login_inputbox{
    font: size 1.2em; 
    color: white;
    outline: none; 
    border: none;  
    border-bottom: 1px solid white; 
    margin-left: 3px;
}
</style>