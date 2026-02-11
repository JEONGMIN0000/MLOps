const DrawingModule = {
  canvas : null,
  context : null,
  tool : null,
  isOpen : false,
  drawable : false,
  penStyle : -1,
  parentDiv : null,
  drawPosX : 0,
  drawPosY : 0,

  setDrawCanvasBorder : function(){

    const drawingModule = this;
    const ctx = drawingModule.context;
    const drawCanvas = drawingModule.canvas;
    
    if (drawCanvas == null || ctx == null) {
      return;
    }
    const drawLineWidth = ctx.lineWidth;
    const drawLineColor = ctx.strokeStyle;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.rect(0, 0, drawCanvas.width, drawCanvas.height);
    ctx.stroke();
    ctx.lineWidth = drawLineWidth;
    ctx.strokeStyle = drawLineColor;
  },

  createPencil : function(_viewer){

    const tool = {};
    tool.started = false;

    // 마우스를 누르는 순간 그리기 작업을 시작 한다.
    tool.mousedown = tool.touchstart = function (ev) {
      if(DrawingModule.drawable){
        
        _viewer.scene.screenSpaceCameraController.enableInputs = false;
        DrawingModule.context.beginPath();
        DrawingModule.context.moveTo(ev._x, ev._y);
        tool.started = true;
      }
    };

    // 마우스가 이동하는 동안 계속 호출하여 Canvas에 Line을 그려 나간다
    tool.mousemove = tool.touchmove = function (ev) {

      _viewer.scene.screenSpaceCameraController.enableInputs = false;
      if (tool.started) {
        DrawingModule.context.lineTo(ev._x, ev._y);
        DrawingModule.context.stroke();
      }
    };

    // 마우스 떼면 그리기 작업을 중단한다
    tool.mouseup = tool.touchend = function (ev) {
      if (tool.started){
        tool.mousemove(ev);
        tool.started = false;
      }
    };

    return tool;
  },

  ev_canvas : function(ev) {
    const canvas = this;

    if (ev.touches) {
      if (ev.touches.length != 1){
        return;
      }
      ev._x = parseInt(ev.touches[0].clientX+canvas.drawPosX);
      ev._y = parseInt(ev.touches[0].clientY+canvas.drawPosY);

    } else {
      if (ev.layerX || ev.layerX == 0) { // Firefox 브라우저
        ev._x = ev.layerX;
        ev._y = ev.layerY;
      }
      else if (ev.offsetX || ev.offsetX == 0) { // Opera 브라우저
        ev._x = ev.offsetX;
        ev._y = ev.offsetY;
      }
    }

    // tool의 이벤트 핸들러를 호출한다.
    const func = DrawingModule.tool[ev.type];
    if (func) {
      func(ev);
    }
  },

  setPenColor : function(_color){
    this.context.strokeStyle = _color;
    this.setDrawCanvasBorder();
  },

  open : function(_viewer){

    const drawingModule = this;
    const _mapCanvas = _viewer.canvas;

    if (_mapCanvas == null) {
      return;
    }

    if (drawingModule.canvas == null) {
      
      // 그리기용 캔버스 생성
      const drawCanvas = document.createElement("canvas");
      
      // 지도 캔버스 위에 그릴 수 있도록 위치와 크기 맞춤
      const mapCanvasRect = _mapCanvas.getBoundingClientRect();
      drawingModule.drawPosX = mapCanvasRect.left;
      drawingModule.drawPosY = mapCanvasRect.top;
      
      drawCanvas.width = _mapCanvas.width;
      drawCanvas.height = _mapCanvas.height;
      drawCanvas.style = "display:block;position:absolute;left:0px;top:0px;zIndex:90;z-Index:1;";
      drawCanvas.id = "UserDrawCanvas";
      _mapCanvas.parentElement.appendChild(drawCanvas);

      // 그리기용 캔버스 이벤트 설정
      if (document.addEventListener) {   // IE 9이상 & 그 외 브라우저
        drawCanvas.addEventListener('contextmenu', function(e) {
          e.preventDefault();
        }, false);
      } else { // IE 9 이하
        drawCanvas.attachEvent('oncontextmenu', function() {
          window.event.returnValue = false;
        });
      }
      
      drawCanvas.addEventListener('mousedown', drawingModule.ev_canvas, false);
      drawCanvas.addEventListener('mousemove', drawingModule.ev_canvas, false);
      drawCanvas.addEventListener('mouseup',   drawingModule.ev_canvas, false);
      drawCanvas.addEventListener('touchstart', drawingModule.ev_canvas, false);
      drawCanvas.addEventListener('touchmove', drawingModule.ev_canvas, false);
      drawCanvas.addEventListener('toucnend',   drawingModule.ev_canvas, false);
      
      drawingModule.canvas = drawCanvas;
    }
    
    if (drawingModule.tool == null) {
      drawingModule.tool = drawingModule.createPencil(_viewer);
    }
    
    if (drawingModule.context == null){
      drawingModule.context = drawingModule.canvas.getContext('2d');
      drawingModule.context.lineCap = 'round';
      drawingModule.context.clearRect(0, 0, drawingModule.canvas.width, drawingModule.canvas.height);
      drawingModule.context.strokeStyle = "#FF0000";
    }

    _viewer.scene.screenSpaceCameraController.enableInputs = false;
    
    drawingModule.drawable = true;
    drawingModule.setDrawCanvasBorder();
    drawingModule.isOpen = true;
  },

  close : function(_viewer){
    
    const drawingModule = this;

    drawingModule.isOpen = false;
    drawingModule.drawable = false;
    
    if (drawingModule.canvas) {
      drawingModule.canvas.parentElement.removeChild(drawingModule.canvas);
    }
    
    drawingModule.canvas = null;
    drawingModule.context = null;
    
    _viewer.scene.screenSpaceCameraController.enableInputs = true;
  }
};

export default DrawingModule;