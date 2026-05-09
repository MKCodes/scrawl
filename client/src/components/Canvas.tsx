import { useEffect, useRef } from 'react';
import { socket } from '../socket';

type DrawEvent = {
  x0: number; y0: number;
  x1: number; y1: number;
  color: string; width: number;
};

export default function Canvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const lastPos = useRef({ x: 0, y: 0 });

  const getCtx = () => canvasRef.current?.getContext('2d');

  const drawLine = (data: DrawEvent) => {
    const ctx = getCtx();
    if (!ctx) return;
    ctx.beginPath();
    ctx.strokeStyle = data.color;
    ctx.lineWidth = data.width;
    ctx.lineCap = 'round';
    ctx.moveTo(data.x0, data.y0);
    ctx.lineTo(data.x1, data.y1);
    ctx.stroke();
  };

  useEffect(() => {
    socket.on('draw:event', drawLine);
    socket.on('canvas:clear', () => {
      const ctx = getCtx();
      if (ctx && canvasRef.current)
        ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    });
    return () => { socket.off('draw:event'); socket.off('canvas:clear'); };
  }, []);

  const onMouseDown = (e: React.MouseEvent) => {
    drawing.current = true;
    lastPos.current = { x: e.nativeEvent.offsetX, y: e.nativeEvent.offsetY };
  };

  const onMouseMove = (e: React.MouseEvent) => {
    if (!drawing.current) return;
    const event: DrawEvent = {
      x0: lastPos.current.x, y0: lastPos.current.y,
      x1: e.nativeEvent.offsetX, y1: e.nativeEvent.offsetY,
      color: '#000000', width: 4
    };
    drawLine(event);
    socket.emit('draw:event', event);
    lastPos.current = { x: event.x1, y: event.y1 };
  };

  const onMouseUp = () => { drawing.current = false; };

  return (
    <canvas
      ref={canvasRef}
      width={800} height={600}
      style={{ border: '1px solid black', cursor: 'crosshair' }}
      onMouseDown={onMouseDown}
      onMouseMove={onMouseMove}
      onMouseUp={onMouseUp}
      onMouseLeave={onMouseUp}
    />
  );
}