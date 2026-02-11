$(function () {
    var cal = $('.pop_layout[data-pop="1-1"] .cal_box [data-type="cal"] input[id="cal_start"]');
    var calEnd = $('.pop_layout[data-pop="1-1"] .cal_box [data-type="cal"] input[id="cal_end"]');
    var calBox = $('.pop_layout[data-pop="1-2"] .midd');

    cal.daterangepicker({
        autoUpdateInput: false,
        locale: {
            cancelLabel: 'Clear',
            "separator": " ~ ", // 시작일시와 종료일시 구분자
            "format": 'YYYY-MM-DD HH:mm', // 일시 노출 포맷
            "applyLabel": "확인", // 확인 버튼 텍스트
            "cancelLabel": "취소", // 취소 버튼 텍스트
            "daysOfWeek": ["일", "월", "화", "수", "목", "금", "토"],
            "monthNames": ["1월", "2월", "3월", "4월", "5월", "6월", "7월", "8월", "9월", "10월", "11월", "12월"]
        },
        timePicker: true, // 시간 노출 여부
        showDropdowns: true, // 년월 수동 설정 여부
        autoApply: true, // 확인/취소 버튼 사용여부
        timePicker24Hour: true, // 24시간 노출 여부(ex> true : 23:50, false : PM 11:50)
        timePickerSeconds: false, // 초 노출 여부
    }, function (start, end, label) {
        //   console.log("New date range selected: ' + start.format('YYYY-MM-DD') + ' to ' + end.format('YYYY-MM-DD') + ' (predefined range: ' + label + ')");  

        cal.on('apply.daterangepicker', function (ev, picker) {
            cal.val(picker.startDate.format('YYYY-MM-DD HH:mm'));
            calEnd.val(picker.endDate.format('YYYY-MM-DD HH:mm'));
            $('.pop_layout[data-pop="1-2"]').hide()
        });
    });

    calEnd.on('click', function () {
        cal.trigger('click')
    });

    var daterangepick = $('.daterangepicker');
    calBox.append(daterangepick);

    $('.cal_box [data-type="cal"] label').click(function () {
        popupShow();
    });

    //취소 버튼 클릭시 숨김  
    $('.pop_layout[data-pop="1-2"] .midd .daterangepicker .drp-buttons .btn.cancelBtn').click(function () {
        $('.pop_layout[data-pop="1-2"]').hide();
    });


    /* 날자 선택 */
    var dataTypeCalendar = $('[data-type="calendar"] input[id="cal_start"]');

    dataTypeCalendar.daterangepicker({
        singleDatePicker: true,
        locale: {
            "format": 'YYYY-MM-DD', // 일시 노출 포맷
            "applyLabel": "확인", // 확인 버튼 텍스트
            "cancelLabel": "취소", // 취소 버튼 텍스트
            "daysOfWeek": ["일", "월", "화", "수", "목", "금", "토"],
            "monthNames": ["1월", "2월", "3월", "4월", "5월", "6월", "7월", "8월", "9월", "10월", "11월", "12월"]
        },
        
    });

});


function popupShow() {
    var popup2 = $('.pop_layout[data-pop="1-2"]');
    popup2.show(200);
};