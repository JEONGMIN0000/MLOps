$(function(){
    var cal = $('.pop_layout[data-pop="1"] .cal_box [data-type="cal"] input[id="cal_start"]');
    var calBox = $('.pop_layout[data-pop="2"] .midd');
    
    cal.daterangepicker({
        locale: {
            "separator": " ~ ",                     // 시작일시와 종료일시 구분자
            "format": 'YYYY-MM-DD HH:mm:ss',     // 일시 노출 포맷
            "applyLabel": "확인",                    // 확인 버튼 텍스트
            "cancelLabel": "취소",                   // 취소 버튼 텍스트
            "daysOfWeek": ["일", "월", "화", "수", "목", "금", "토"],
            "monthNames": ["1월", "2월", "3월", "4월", "5월", "6월", "7월", "8월", "9월", "10월", "11월", "12월"]
            },
            timePicker: true,                        // 시간 노출 여부
            showDropdowns: true,                     // 년월 수동 설정 여부
            autoApply: true,                         // 확인/취소 버튼 사용여부
            timePicker24Hour: true,                  // 24시간 노출 여부(ex> true : 23:50, false : PM 11:50)
            timePickerSeconds: false,                 // 초 노출 여부
    }, function(start, end, label) {
      console.log("New date range selected: ' + start.format('YYYY-MM-DD') + ' to ' + end.format('YYYY-MM-DD') + ' (predefined range: ' + label + ')");  
    });


    // cal.on('show.daterangepicker', function (ev, picker) {

    //     console.log(ev)

    //     $(".yearselect").css("float", "left");
    //     $(".monthselect").css("float", "right");
    //     $(".cancelBtn").css("float", "right");
    // });
    

    var daterangepick = $('.daterangepicker');
    calBox.append(daterangepick)

    $('.cal_box [data-type="cal"] label').click(function(){
        popupShow()
    })

    $('.pop_layout[data-pop="2"] .midd .daterangepicker .drp-buttons .btn.cancelBtn').click(function(){
        $('.pop_layout[data-pop="2"]').hide()
    })    

})

function popupShow(){
    var popup2 = $('.pop_layout[data-pop="2"]');
    popup2.show(200)
}

