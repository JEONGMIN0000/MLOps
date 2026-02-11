window.onload = function () {

    /* main dep 메뉴*/
    const wrap = document.getElementById('wrap');
    const dep01 = document.querySelectorAll('.dep_01');
    const dep02 = document.querySelectorAll('.dep_02');
    
    dep01.forEach(function(btn){

        /* 메뉴가 활성화 안되어 있을경우 */
        btn.addEventListener('click', function(){
            
            dep01.forEach(function(btn1){
                btn1.classList.remove('show');
                wrap.dataset.main = "on";
            });  
            this.classList.add("show");

            let thisDep02 = this.nextElementSibling;
            dep02.forEach(function (btn2){
                btn2.style.maxHeight = 0;
                
            });
            thisDep02.style.maxHeight = thisDep02.scrollHeight + 'px';
        });


        /* 메뉴가 활성화 되어 있을경우 */
        if(btn.classList.contains('show')){
            const showDep01 = document.querySelector('.dep_01.show');

            if(showDep01.nextElementSibling){
                let thisShowDep02 = showDep01.nextElementSibling;
                thisShowDep02.style.maxHeight = thisShowDep02.scrollHeight + 'px';
            }
            
        }
    });

     
    
    /* side dep 메뉴*/
    const sideDep1 = document.querySelectorAll('.side_dep1');

    sideDep1.forEach(function (btn){
        btn.addEventListener('click', function(){

            let thisBtnsBox = this.nextElementSibling;
            let thisParent = this.parentNode;

            thisParent.classList.toggle('show');

            if(thisBtnsBox.style.maxHeight){
                thisBtnsBox.style.maxHeight = null;
            } else{
                thisBtnsBox.style.maxHeight = thisBtnsBox.scrollHeight + 'px';
            };
        });
    });


    /* 우측 옵션 버튼 on/off */
    const optionBtn = document.querySelectorAll('button[data-btn-op]');

    optionBtn.forEach(function(val){
        val.addEventListener('click',function(){
            this.classList.toggle('on')
        })
    });


    /* 하단 내용 무한 슬라이드 */

    if( document.classList == 'noti_txt'){
        const notiTxt = document.querySelector('.noti_txt');
        const inner = document.querySelector('.in');
	    
        let cloneTxt = notiTxt.cloneNode(true);
	     inner.append(cloneTxt)
    }
    
	
    
    /* 탭 메뉴 */
    const tabHeadBox = document.querySelector('.tab_head_box');
    const tabHead = document.querySelectorAll('.tab_head_box > li');
    const tabContent = document.querySelectorAll('.tab_content > li');

    tabHead.forEach(function(val,idex){
        val.addEventListener('click', function(){
            
            tabContent.forEach(function(inner){
                inner.classList.remove('on')
            });

            tabHead.forEach(function(inner){
                inner.classList.remove('on')
            });

            tabHead[idex].classList.add('on');            
            tabContent[idex].classList.add('on');            
        });
    })




};   /* ----- window.onload ::E ------- */


/* 메인 메뉴 영역 */
function menuSizeBtnToggle(){
    
    if(wrap.dataset.main != "on"){
        wrap.dataset.main = "on"
    }else{
        wrap.dataset.main = "off"
    }
};

/* 사이드 메뉴 영역 */
function sideMenuSizeBtn(){
    
    if(wrap.dataset.side != "on"){
        wrap.dataset.side = "on"
    }else{
        wrap.dataset.side = "off"
    }
};

/* 버튼 토글 클래스  */
function toggleClass(btn){
    btn.classList.toggle('on')
}

/* 버튼 토글 클래스 2 */
function btntToggleClass(btn){

    if(!btn.classList.contains('on')){
        
        const toggleBtnParent = btn.closest('ul');
        const toggleBtnItems = toggleBtnParent.querySelectorAll('.list_item');

        /* 다수 선택 방지 */
        toggleBtnItems.forEach(function(i){   
            i.classList.remove('on')
        });
        btn.classList.add('on');
    }
}



/* 팝업 열기 */
function popupOpen(btn, popID){
    const newPopId = document.getElementById(popID);
    const newPopLayout = document.querySelector('.pop_layout');

    btn.classList.add('on')
    newPopId.classList.add('on');
    newPopLayout.style.display = "block";
    wrap.dataset.popup = 'on'

    if(btn.classList.contains('list_item')){
        const btnParent = btn.closest('ul');
        const btnItems = btnParent.querySelectorAll('.list_item');

        /* 다수 선택 방지 */
        btnItems.forEach(function(i){   
            i.setAttribute('disabled', true);
        })
    }
}

function popupDefault(popID){
    const showPopId = document.getElementById(popID);
    const showPopLayout = showPopId.querySelector('.pop_layout');
    
    showPopId.classList.add('on');
    showPopLayout.style.display = "block";
    wrap.dataset.popup = 'on';
}


/* 팝업 닫기 버튼 */
function popCloseBtn(btn){
    wrap.dataset.popup = 'off';
    const elClosest = btn.closest('.pop_layout');
    const siblingPop = elClosest.nextElementSibling;

    elClosest.style.display = "none";

    if(siblingPop){
        siblingPop.style.display = "none";    
    }

    if(document.querySelector('.list_wrap')){
        const listWrap = document.querySelector('.list_wrap');
        const item = listWrap.querySelectorAll('.list_item');

        item.forEach(function(i){
            i.classList.remove('on');
            i.removeAttribute('disabled');
        });
    }
}


/* 하단 버튼 레이아웃 */
function btn_layout(id, newId){
    let newIdValue =  document.getElementById(newId +'_box');

    if(id.checked){
        newIdValue.style.maxHeight = newIdValue.scrollHeight + 'px';    
    }else{
        newIdValue.style.maxHeight = 0;    
    }

}


/* 하단 버튼 레이아웃 */
function popup_layout(i, name){
    let newLayout =  document.getElementById(name +'_layout');

    if(id.checked){
        newIdValue.style.maxHeight = newIdValue.scrollHeight + 'px';    
    }else{
        newIdValue.style.maxHeight = 0;    
    }

}

/* 로드뷰 상세 닫기 */
function closeLayoutWrap(btn){
    const thisClosest = btn.closest('#layout_wrap');
    thisClosest.style.display = 'none'
}


/* 검색 초기화 */
function resetInput(){
    const searchInput = document.getElementById('search_input')
    searchInput.value = null;
}



/* 시뮬레이션 모델설정 넚이 조절 */
function modelWidth(){
    const contentBoxBot = document.querySelector('#container_warp > .midd > .content_box > .bot')
    contentBoxBot.classList.toggle('narrow');
}



/* 전체 체크 */
function selectAll(selectAll){
    const checkboxes = document.getElementsByName('model');

    checkboxes.forEach(function(checkboxes){
        checkboxes.checked = selectAll.checked
    });
}


function checkSelectAll()  {
    // 전체 체크박스
    const checkboxes = document.querySelectorAll('input[name="model"]');
    const checked = document.querySelectorAll('input[name="model"]:checked');
    const selectAll = document.querySelector('input[name="selectall"]');
    
    if(checkboxes.length === checked.length)  {
      selectAll.checked = true;
    }else {
      selectAll.checked = false;
    }
  }


  /* 숫자만 입력 가능*/
  function checkNumber(event) {
    if(event.key === '.' 
       || event.key === '-'
       || event.key >= 0 && event.key <= 9) {
      return true;
    }
    
    return false;
  }