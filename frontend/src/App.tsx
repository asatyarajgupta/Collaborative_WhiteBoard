import { useEffect, useRef, useState } from 'react';
import { Client, type IMessage } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import type { DrawEvent, Position } from './type';
import './App.css';

function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stompClientRef = useRef<Client | null>(null);
  const [isDrawing, setIsDrawing] = useState<boolean>(false);
  const [lastPos, setLastPos] = useState<Position>({ x: 0, y: 0 });
  const [color, setColor] = useState<string>('#000000');
  const [isConnected, setIsConnected] = useState<boolean>(false);
  const userIdRef = useRef<string>(Math.random().toString(36).substring(7));

  // Setup WebSocket connection
  useEffect(() => {
    const client = new Client({
      webSocketFactory: () => new SockJS('http://localhost/ws-draw'),
      debug: (str: string) => console.log(str),
      onConnect: () => {
        console.log('Connected to WebSocket');
        setIsConnected(true);

        // Subscribe to canvas updates
        client.subscribe('/topic/canvas', (message: IMessage) => {
          const drawEvent: DrawEvent = JSON.parse(message.body);
          
          // Don't redraw our own events
          if (drawEvent.userId !== userIdRef.current) {
            drawLineOnCanvas(
              drawEvent.startX,
              drawEvent.startY,
              drawEvent.endX,
              drawEvent.endY,
              drawEvent.color
            );
          }
        });
      },
      onDisconnect: () => {
        console.log('Disconnected from WebSocket');
        setIsConnected(false);
      },
    });

    client.activate();
    stompClientRef.current = client;

    return () => {
      client.deactivate();
    };
  }, []);

  // Draw line on canvas
  const drawLineOnCanvas = (
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    strokeColor: string
  ): void => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  };

  // Send draw event to server
  const sendDrawEvent = (
    startX: number,
    startY: number,
    endX: number,
    endY: number
  ): void => {
    if (stompClientRef.current && isConnected) {
      const drawEvent: DrawEvent = {
        startX,
        startY,
        endX,
        endY,
        color,
        userId: userIdRef.current,
      };

      stompClientRef.current.publish({
        destination: '/app/draw',
        body: JSON.stringify(drawEvent),
      });
    }
  };

  // Mouse event handlers
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>): void => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    setIsDrawing(true);
    setLastPos({ x, y });
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>): void => {
    if (!isDrawing) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const rect = canvas.getBoundingClientRect();
    const currentX = e.clientX - rect.left;
    const currentY = e.clientY - rect.top;

    // Draw locally immediately
    drawLineOnCanvas(lastPos.x, lastPos.y, currentX, currentY, color);

    // Send to server
    sendDrawEvent(lastPos.x, lastPos.y, currentX, currentY);

    // Update last position
    setLastPos({ x: currentX, y: currentY });
  };

  const handleMouseUp = (): void => {
    setIsDrawing(false);
  };

  const handleMouseLeave = (): void => {
    setIsDrawing(false);
  };

  // Clear canvas
  const clearCanvas = (): void => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  return (
    <div className="App">
      <div className="header">
        <h1>Real-time Whiteboard</h1>
        <div className="status">
          Status: {isConnected ? '🟢 Connected' : '🔴 Disconnected'}
        </div>
      </div>

      <div className="toolbar">
        <label>
          Color:
          <input
            type="color"
            value={color}
            onChange={(e) => setColor(e.target.value)}
          />
        </label>
        <button onClick={clearCanvas}>Clear Canvas</button>
      </div>

      <canvas
        ref={canvasRef}
        width={1200}
        height={700}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseLeave}
        style={{ border: '2px solid #333', cursor: 'crosshair' }}
      />
    </div>
  );
}

export default App;