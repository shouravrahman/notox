import * as fabric from 'fabric';

export const initAligningGuidelines = (canvas: fabric.Canvas) => {
  const ctx = canvas.getSelectionContext();
  const aligningLineOffset = 5;
  const aligningLineMargin = 4;
  const aligningLineWidth = 1;
  const aligningLineColor = 'rgb(255,0,0)';
  
  let viewportTransform: number[] | undefined;
  let zoom = 1;

  function drawVerticalLine(coords: { x: number; y1: number; y2: number }) {
    drawLine(
      coords.x + 0.5,
      coords.y1 > coords.y2 ? coords.y2 : coords.y1,
      coords.x + 0.5,
      coords.y2 > coords.y1 ? coords.y2 : coords.y1
    );
  }

  function drawHorizontalLine(coords: { y: number; x1: number; x2: number }) {
    drawLine(
      coords.x1 > coords.x2 ? coords.x2 : coords.x1,
      coords.y + 0.5,
      coords.x2 > coords.x1 ? coords.x2 : coords.x1,
      coords.y + 0.5
    );
  }

  function drawLine(x1: number, y1: number, x2: number, y2: number) {
    if (!viewportTransform) return;
    ctx.save();
    ctx.lineWidth = aligningLineWidth;
    ctx.strokeStyle = aligningLineColor;
    ctx.beginPath();
    ctx.moveTo(
      x1 * zoom + viewportTransform[4],
      y1 * zoom + viewportTransform[5]
    );
    ctx.lineTo(
      x2 * zoom + viewportTransform[4],
      y2 * zoom + viewportTransform[5]
    );
    ctx.stroke();
    ctx.restore();
  }

  const verticalLines: { x: number; y1: number; y2: number }[] = [];
  const horizontalLines: { y: number; x1: number; x2: number }[] = [];

  canvas.on('mouse:down', () => {
    viewportTransform = canvas.viewportTransform;
    zoom = canvas.getZoom();
  });

  canvas.on('object:moving', (e) => {
    verticalLines.length = 0;
    horizontalLines.length = 0;

    const activeObject = e.target;
    if (!activeObject || !viewportTransform) return;

    // Use getBoundingRect consistently
    const activeObjBounds = activeObject.getBoundingRect();
    const canvasObjects = canvas.getObjects().filter(o => o.visible && o !== activeObject && (o as any).name !== "clip");

    const activeObjLeft = activeObjBounds.left;
    const activeObjRight = activeObjBounds.left + activeObjBounds.width;
    const activeObjTop = activeObjBounds.top;
    const activeObjBottom = activeObjBounds.top + activeObjBounds.height;
    const activeObjCenterX = activeObjBounds.left + activeObjBounds.width / 2;
    const activeObjCenterY = activeObjBounds.top + activeObjBounds.height / 2;

    let snapped = false;

    // Grid snapping (8px grid)
    const gridSize = 8;
    const gridSnapLeft = Math.round(activeObjLeft / gridSize) * gridSize;
    const gridSnapTop = Math.round(activeObjTop / gridSize) * gridSize;

    if (Math.abs(gridSnapLeft - activeObjLeft) < aligningLineMargin) {
      activeObject.set({ left: gridSnapLeft + (activeObject.left - activeObjLeft) });
      snapped = true;
    }
    if (Math.abs(gridSnapTop - activeObjTop) < aligningLineMargin) {
      activeObject.set({ top: gridSnapTop + (activeObject.top - activeObjTop) });
      snapped = true;
    }

    if (!snapped) {
      // Object snapping
      for (let i = canvasObjects.length; i--; ) {
        const obj = canvasObjects[i];
        const objBounds = obj.getBoundingRect();
        
        const objLeft = objBounds.left;
        const objRight = objBounds.left + objBounds.width;
        const objTop = objBounds.top;
        const objBottom = objBounds.top + objBounds.height;
        const objCenterX = objBounds.left + objBounds.width / 2;
        const objCenterY = objBounds.top + objBounds.height / 2;

        const checkSnap = (absObj: number, absTarget: number, prop: 'left' | 'top') => {
          if (Math.abs(absObj - absTarget) < aligningLineMargin) {
            // Adjust the actual left/top based on bounding rect offset
            if (prop === 'left') {
              activeObject.set({ left: activeObject.left + (absTarget - absObj) });
            } else {
              activeObject.set({ top: activeObject.top + (absTarget - absObj) });
            }
            return true;
          }
          return false;
        };

        // Vertical Snapping
        if (checkSnap(activeObjLeft, objLeft, 'left') || checkSnap(activeObjRight, objLeft, 'left') || checkSnap(activeObjCenterX, objLeft, 'left')) {
          verticalLines.push({ x: objLeft, y1: Math.min(activeObjTop, objTop), y2: Math.max(activeObjBottom, objBottom) });
        }
        if (checkSnap(activeObjLeft, objRight, 'left') || checkSnap(activeObjRight, objRight, 'left') || checkSnap(activeObjCenterX, objRight, 'left')) {
          verticalLines.push({ x: objRight, y1: Math.min(activeObjTop, objTop), y2: Math.max(activeObjBottom, objBottom) });
        }
        if (checkSnap(activeObjLeft, objCenterX, 'left') || checkSnap(activeObjRight, objCenterX, 'left') || checkSnap(activeObjCenterX, objCenterX, 'left')) {
          verticalLines.push({ x: objCenterX, y1: Math.min(activeObjTop, objTop), y2: Math.max(activeObjBottom, objBottom) });
        }

        // Horizontal Snapping
        if (checkSnap(activeObjTop, objTop, 'top') || checkSnap(activeObjBottom, objTop, 'top') || checkSnap(activeObjCenterY, objTop, 'top')) {
          horizontalLines.push({ y: objTop, x1: Math.min(activeObjLeft, objLeft), x2: Math.max(activeObjRight, objRight) });
        }
        if (checkSnap(activeObjTop, objBottom, 'top') || checkSnap(activeObjBottom, objBottom, 'top') || checkSnap(activeObjCenterY, objBottom, 'top')) {
          horizontalLines.push({ y: objBottom, x1: Math.min(activeObjLeft, objLeft), x2: Math.max(activeObjRight, objRight) });
        }
        if (checkSnap(activeObjTop, objCenterY, 'top') || checkSnap(activeObjBottom, objCenterY, 'top') || checkSnap(activeObjCenterY, objCenterY, 'top')) {
          horizontalLines.push({ y: objCenterY, x1: Math.min(activeObjLeft, objLeft), x2: Math.max(activeObjRight, objRight) });
        }
      }
    }
  });

  canvas.on('before:render', () => {
    // Clear context before drawing is handled by Fabric's normal render cycle
  });

  canvas.on('after:render', () => {
    for (let i = verticalLines.length; i--; ) {
      drawVerticalLine(verticalLines[i]);
    }
    for (let i = horizontalLines.length; i--; ) {
      drawHorizontalLine(horizontalLines[i]);
    }
    
    // Auto-clear
    verticalLines.length = 0;
    horizontalLines.length = 0;
  });

  canvas.on('mouse:up', () => {
    verticalLines.length = 0;
    horizontalLines.length = 0;
    canvas.renderAll();
  });
};
