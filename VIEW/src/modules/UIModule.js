import html2canvas from "html2canvas";
import DrawingModule from "./DrawingModule";

const UIModule = {

  /**
   * @description 모달창에 drag 기능을 추가한다.
   * @param {String} modalId 대상 modal의 ID 속성
   */
  setModalDraggable: (modalId) => {
    const container = document.getElementById("app");
    const header = document.querySelector("#" + modalId + " > .modal-header");
    const target = document.querySelector("#" + modalId);

    // 이벤트 중복 등록 방지
    if (header.classList.contains("drag-event")) {
      return;
    }

    let prevPosX = 0;
    let prevPosY = 0;

    const startMove = (event) => {
      prevPosX = event.clientX;
      prevPosY = event.clientY;

      window.addEventListener("mousemove", move);
    }

    const move = (event) => {
      const posX = prevPosX - event.clientX;
      const posY = prevPosY - event.clientY;
      const endPosX = target.offsetLeft - posX;
      const endPosY = target.offsetTop - posY;

      prevPosX = event.clientX;
      prevPosY = event.clientY;

      // 화면 벗어남 처리 (좌우)
      if (endPosX < container.clientLeft) {
        target.style.left = "0px";
      } else if (endPosX > container.clientLeft + container.clientWidth - target.clientWidth) {
        target.style.left = container.clientLeft + container.clientWidth - target.clientWidth + "px";
      } else {
        target.style.left = endPosX + "px";
      }

      // 화면 벗어남 처리 (상하)
      if (endPosY < container.clientTop) {
        target.style.top = "0px";
      } else if (endPosY > container.clientTop + container.clientHeight - target.clientHeight) {
        target.style.top = container.clientTop + container.clientHeight - target.clientHeight + "px";
      } else {
        target.style.top = endPosY + "px";
      }
    }

    const endMove = () => {
      window.removeEventListener("mousemove", move);
    }

    header.addEventListener("mousedown", startMove);
    window.addEventListener("mouseup", endMove);

    // 이벤트 등록되었다는 class 추가
    header.classList.add("drag-event");
  },

  /**
   * @description 지도화면 캡처 및 이미지 저장
   */
  downloadMapImage: () => {
    const mapContainer = document.querySelector("#cesiumContainer");

    html2canvas(mapContainer).then((mapCanvas) => {
      const myImage = mapCanvas.toDataURL();
            
      const link = document.createElement("a");
      link.download = "map.png";
      link.href = myImage;
      document.body.appendChild(link);
      link.click();
    });
  },

  /**
   * @description 지도화면에서 펜 그리기
   * @param   {Object} _viewer Cesium Viewer
   * @param   {Boolean} _isOn 기능 켜기/끄기 여부
   */
  penDraw(_viewer, _isOn) {
    if (_isOn) {
      DrawingModule.open(_viewer);
    } else {
      DrawingModule.close(_viewer);
    }
  }
};

export default UIModule;