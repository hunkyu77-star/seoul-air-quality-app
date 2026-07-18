import React, { useRef, useState, useEffect } from 'react';
import { Room, Equipment, SafetyItem, Door, Window, FlowConnection } from '../types';
import { 
  Flame, 
  RotateCw, 
  Trash2, 
  Move, 
  Wind, 
  Heart, 
  AlertTriangle, 
  Eye, 
  ChevronRight 
} from 'lucide-react';

interface CadCanvasProps {
  rooms: Room[];
  equipment: Equipment[];
  safetyItems: SafetyItem[];
  doors: Door[];
  windows: Window[];
  flowPaths: FlowConnection[];
  selectedRoomId: string | null;
  onSelectRoom: (id: string | null) => void;
  selectedEquipmentId: string | null;
  onSelectEquipment: (id: string | null) => void;
  onUpdateEquipmentPos: (id: string, x: number, y: number) => void;
  onRotateEquipment: (id: string) => void;
  onDeleteEquipment: (id: string) => void;
  showDimensions: boolean;
  showFlow: boolean;
  showSafety: boolean;
  snapToGrid: boolean;
  viewMode: 'cad_light' | 'cad_dark' | 'blueprint' | 'color';
  highlightedStep: number | null;
}

export default function CadCanvas({
  rooms,
  equipment,
  safetyItems,
  doors,
  windows,
  flowPaths,
  selectedRoomId,
  onSelectRoom,
  selectedEquipmentId,
  onSelectEquipment,
  onUpdateEquipmentPos,
  onRotateEquipment,
  onDeleteEquipment,
  showDimensions,
  showFlow,
  showSafety,
  snapToGrid,
  viewMode,
  highlightedStep,
}: CadCanvasProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [flowAnimOffset, setFlowAnimOffset] = useState(0);

  // Animate flow paths
  useEffect(() => {
    let animFrame: number;
    const animate = () => {
      setFlowAnimOffset((prev) => (prev - 0.5) % 20);
      animFrame = requestAnimationFrame(animate);
    };
    if (showFlow) {
      animFrame = requestAnimationFrame(animate);
    }
    return () => cancelAnimationFrame(animFrame);
  }, [showFlow]);

  // Handle Drag Start
  const handleDragStart = (e: React.MouseEvent, id: string, currentX: number, currentY: number) => {
    e.stopPropagation();
    e.preventDefault();
    if (!svgRef.current) return;

    const rect = svgRef.current.getBoundingClientRect();
    const clickX = ((e.clientX - rect.left) / rect.width) * 8000;
    const clickY = ((e.clientY - rect.top) / rect.height) * 6000;

    setDraggingId(id);
    onSelectEquipment(id);
    setDragOffset({
      x: clickX - currentX,
      y: clickY - currentY,
    });
  };

  // Handle Drag Move
  const handleDragMove = (e: React.MouseEvent) => {
    if (!draggingId || !svgRef.current) return;
    e.preventDefault();

    const rect = svgRef.current.getBoundingClientRect();
    let mmX = ((e.clientX - rect.left) / rect.width) * 8000;
    let mmY = ((e.clientY - rect.top) / rect.height) * 6000;

    let targetX = mmX - dragOffset.x;
    let targetY = mmY - dragOffset.y;

    // Boundary constraints (within 8000 x 6000 wall padding)
    const eq = equipment.find(item => item.id === draggingId);
    if (eq) {
      const itemW = eq.rotation % 180 === 0 ? eq.w : eq.h;
      const itemH = eq.rotation % 180 === 0 ? eq.h : eq.w;
      
      targetX = Math.max(100, Math.min(8000 - itemW - 100, targetX));
      targetY = Math.max(100, Math.min(6000 - itemH - 100, targetY));

      // Snap to 100mm grid
      if (snapToGrid) {
        targetX = Math.round(targetX / 100) * 100;
        targetY = Math.round(targetY / 100) * 100;
      }

      onUpdateEquipmentPos(draggingId, targetX, targetY);
    }
  };

  // Handle Drag End
  const handleDragEnd = () => {
    setDraggingId(null);
  };

  // Get Styling values based on ViewMode
  const getColors = () => {
    switch (viewMode) {
      case 'cad_light':
        return {
          backgroundClass: 'bg-white cad-grid cad-grid-major',
          wallColor: '#000000',
          wallWidth: 16,
          innerWallColor: '#1e293b',
          innerWallWidth: 8,
          textColor: '#000000',
          dimLineColor: '#ef4444',
          doorColor: '#2563eb',
          winColor: '#0284c7',
          gridTextColor: 'text-slate-500',
        };
      case 'cad_dark':
        return {
          backgroundClass: 'bg-slate-950 cad-grid-dark cad-grid-major-dark',
          wallColor: '#ffffff',
          wallWidth: 16,
          innerWallColor: '#cbd5e1',
          innerWallWidth: 8,
          textColor: '#ffffff',
          dimLineColor: '#f43f5e',
          doorColor: '#60a5fa',
          winColor: '#38bdf8',
          gridTextColor: 'text-slate-400',
        };
      case 'blueprint':
        return {
          backgroundClass: 'blueprint-grid blueprint-grid-major',
          wallColor: '#ffffff',
          wallWidth: 18,
          innerWallColor: '#ffffff',
          innerWallWidth: 10,
          textColor: '#ffffff',
          dimLineColor: '#facc15',
          doorColor: '#a7f3d0',
          winColor: '#93c5fd',
          gridTextColor: 'text-blue-200/60',
        };
      case 'color':
      default:
        return {
          backgroundClass: 'bg-slate-50 cad-grid cad-grid-major',
          wallColor: '#1e293b', // Slate 800
          wallWidth: 16,
          innerWallColor: '#475569', // Slate 600
          innerWallWidth: 8,
          textColor: '#0f172a',
          dimLineColor: '#e11d48',
          doorColor: '#4f46e5',
          winColor: '#0ea5e9',
          gridTextColor: 'text-slate-400',
        };
    }
  };

  const style = getColors();

  // Helper to draw CAD doors swing path
  const drawDoorSwing = (door: Door) => {
    const { x, y, width, direction, swing, angle } = door;
    let pathD = '';
    let leafLine = { x1: x, y1: y, x2: x, y2: y };

    if (direction === 'down') {
      leafLine = { x1: x, y1: y, x2: x, y2: y + width };
      pathD = `M ${x} ${y + width} A ${width} ${width} 0 0 1 ${x + width} ${y}`;
    } else if (direction === 'up') {
      leafLine = { x1: x, y1: y, x2: x, y2: y - width };
      pathD = `M ${x} ${y - width} A ${width} ${width} 0 0 0 ${x - width} ${y}`;
    } else if (direction === 'right') {
      leafLine = { x1: x, y1: y, x2: x + width, y2: y };
      pathD = `M ${x + width} ${y} A ${width} ${width} 0 0 1 ${x} ${y + width}`;
    } else if (direction === 'left') {
      leafLine = { x1: x, y1: y, x2: x - width, y2: y };
      pathD = `M ${x - width} ${y} A ${width} ${width} 0 0 0 ${x} ${y - width}`;
    }

    // Adjusting sliding door representation
    if (door.type === 'sliding') {
      return (
        <g key={door.id} id={door.id}>
          {/* Track */}
          <line x1={x - 200} y1={y} x2={x + width + 200} y2={y} stroke={style.doorColor} strokeWidth={4} strokeDasharray="4,4" />
          {/* Main Leaf */}
          <rect x={x} y={y - 15} width={width} height={30} fill={viewMode === 'blueprint' ? '#111827' : '#ffffff'} stroke={style.doorColor} strokeWidth={4} rx={4} />
          {/* Handle */}
          <line x1={x + 100} y1={y - 5} x2={x + 100} y2={y + 5} stroke={style.doorColor} strokeWidth={4} />
        </g>
      );
    }

    return (
      <g key={door.id} id={door.id}>
        {/* Door Frame Leaf */}
        <line x1={leafLine.x1} y1={leafLine.y1} x2={leafLine.x2} y2={leafLine.y2} stroke={style.doorColor} strokeWidth={4} />
        {/* Arc Track */}
        <path d={pathD} fill="none" stroke={style.doorColor} strokeWidth={2} strokeDasharray="6,6" />
        {/* Door Jambs */}
        <circle cx={x} cy={y} r={12} fill={style.doorColor} />
      </g>
    );
  };

  // Helper to draw Windows
  const drawWindow = (win: Window) => {
    const { id, x, y, width, orientation } = win;
    const isHor = orientation === 'horizontal';
    const w = isHor ? width : 60;
    const h = isHor ? 60 : width;
    const offset = 30;

    return (
      <g key={id} id={id}>
        {/* Outer glass sill */}
        <rect 
          x={isHor ? x : x - offset} 
          y={isHor ? y - offset : y} 
          width={w} 
          height={h} 
          fill={viewMode === 'blueprint' ? '#1e3a8a' : '#e0f2fe'} 
          stroke={style.winColor} 
          strokeWidth={4} 
        />
        {/* Double glass pane lines */}
        {isHor ? (
          <>
            <line x1={x} y1={y - 10} x2={x + width} y2={y - 10} stroke={style.winColor} strokeWidth={2} />
            <line x1={x} y1={y + 10} x2={x + width} y2={y + 10} stroke={style.winColor} strokeWidth={2} />
          </>
        ) : (
          <>
            <line x1={x - 10} y1={y} x2={x - 10} y2={y + width} stroke={style.winColor} strokeWidth={2} />
            <line x1={x + 10} y1={y} x2={x + 10} y2={y + width} stroke={style.winColor} strokeWidth={2} />
          </>
        )}
      </g>
    );
  };

  // Draw Dimension lines
  const renderDimensionLine = (
    id: string,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    text: string,
    offset: number = 300,
    align: 'horizontal' | 'vertical' = 'horizontal'
  ) => {
    const strokeCol = style.dimLineColor;
    const isHor = align === 'horizontal';

    // Projection extension lines
    const px1 = isHor ? x1 : x1 + offset;
    const py1 = isHor ? y1 - offset : y1;
    const px2 = isHor ? x2 : x2 + offset;
    const py2 = isHor ? y2 - offset : y2;

    const tx = (px1 + px2) / 2;
    const ty = (py1 + py2) / 2;

    return (
      <g key={`dim-${id}`} className="opacity-80 select-none pointer-events-none">
        {/* Extension Left/Top */}
        <line x1={x1} y1={y1} x2={px1} y2={py1} stroke={strokeCol} strokeWidth={1} strokeDasharray="3,3" />
        {/* Extension Right/Bottom */}
        <line x1={x2} y1={y2} x2={px2} y2={py2} stroke={strokeCol} strokeWidth={1} strokeDasharray="3,3" />
        
        {/* Dimension Line */}
        <line x1={px1} y1={py1} x2={px2} y2={py2} stroke={strokeCol} strokeWidth={2} />

        {/* CAD Slash Ticks (Architectural ticks) */}
        {isHor ? (
          <>
            <line x1={px1 - 30} y1={py1 + 30} x2={px1 + 30} y2={py1 - 30} stroke={strokeCol} strokeWidth={3} />
            <line x1={px2 - 30} y1={py2 + 30} x2={px2 + 30} y2={py2 - 30} stroke={strokeCol} strokeWidth={3} />
          </>
        ) : (
          <>
            <line x1={px1 - 30} y1={py1 - 30} x2={px1 + 30} y2={py1 + 30} stroke={strokeCol} strokeWidth={3} />
            <line x1={px2 - 30} y1={py2 - 30} x2={px2 + 30} y2={py2 + 30} stroke={strokeCol} strokeWidth={3} />
          </>
        )}

        {/* Text background to clear grid lines */}
        <rect 
          x={isHor ? tx - 250 : tx - 40} 
          y={isHor ? ty - 70 : ty - 120} 
          width={isHor ? 500 : 80} 
          height={isHor ? 140 : 240} 
          fill={viewMode === 'cad_dark' ? '#020617' : viewMode === 'blueprint' ? '#0b3c5d' : '#ffffff'} 
        />
        {/* Dimension Value text */}
        <text
          x={tx}
          y={isHor ? ty + 30 : ty}
          fill={strokeCol}
          fontSize={150}
          fontWeight="bold"
          fontFamily="monospace"
          textAnchor="middle"
          transform={isHor ? '' : `rotate(-90 ${tx} ${ty})`}
        >
          {text}
        </text>
      </g>
    );
  };

  return (
    <div className="relative border border-slate-200 shadow-lg rounded-2xl overflow-hidden bg-slate-50">
      {/* CAD Canvas Top Action Ribbon */}
      <div className="flex items-center justify-between px-6 py-4 bg-slate-900 border-b border-slate-800 text-white select-none">
        <div className="flex items-center gap-3">
          <div className="w-3 h-3 rounded-full bg-emerald-500 pulse-glow"></div>
          <span className="font-display font-medium text-sm text-slate-300">
            2D CAD INTERACTIVE ENGINE (가로 8m × 세로 6m / 축척 1:10)
          </span>
        </div>
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
            <Move size={14} className="text-slate-500" />
            <span>장비 드래그 가능 (그리드 스냅: {snapToGrid ? 'ON' : 'OFF'})</span>
          </div>
          <div className="text-xs bg-slate-800 text-slate-300 px-3 py-1 rounded-md font-mono">
            {selectedRoomId ? rooms.find(r => r.id === selectedRoomId)?.name : '선택 공간 없음'}
          </div>
        </div>
      </div>

      {/* SVG Canvas Container */}
      <div className={`relative overflow-auto ${style.backgroundClass}`} style={{ maxHeight: '640px' }}>
        <svg
          ref={svgRef}
          viewBox="0 0 8000 6000"
          className="w-full h-auto cursor-default select-none block"
          onMouseMove={handleDragMove}
          onMouseUp={handleDragEnd}
          onMouseLeave={handleDragEnd}
          style={{ minWidth: '800px', transition: 'background-color 0.3s' }}
        >
          {/* DEFINITIONS FOR SVG PATTERNS AND ARROWHEADS */}
          <defs>
            <marker
              id="flow-arrow"
              viewBox="0 0 10 10"
              refX="6"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#3b82f6" />
            </marker>
            <marker
              id="flow-arrow-highlight"
              viewBox="0 0 10 10"
              refX="6"
              refY="5"
              markerWidth="8"
              markerHeight="8"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#f43f5e" />
            </marker>
            {/* Pattern for Wet zone tiles */}
            <pattern id="wet-tiles" width="100" height="100" patternUnits="userSpaceOnUse">
              <rect width="100" height="100" fill="none" />
              <path d="M 100 0 L 0 0 0 100" fill="none" stroke="rgba(8, 145, 178, 0.08)" strokeWidth="4" />
            </pattern>
          </defs>

          {/* 1. ROOMS RENDERING */}
          {rooms.map((room) => {
            const isSelected = selectedRoomId === room.id;
            const isHighlightedInStep = highlightedStep !== null && room.flowStep === highlightedStep;
            
            // Background fill based on view mode
            let fillCol = room.color;
            if (viewMode === 'cad_light') {
              fillCol = '#ffffff';
            } else if (viewMode === 'cad_dark') {
              fillCol = '#0f172a';
            } else if (viewMode === 'blueprint') {
              fillCol = 'transparent';
            }

            return (
              <g 
                key={room.id} 
                onClick={() => onSelectRoom(isSelected ? null : room.id)}
                className="cursor-pointer group"
              >
                {/* Wet Zone texture overlay */}
                {room.isWetZone && viewMode !== 'blueprint' && (
                  <rect 
                    x={room.x} 
                    y={room.y} 
                    width={room.w} 
                    height={room.h} 
                    fill="url(#wet-tiles)" 
                  />
                )}

                {/* Main room box */}
                <rect
                  x={room.x}
                  y={room.y}
                  width={room.w}
                  height={room.h}
                  fill={fillCol}
                  stroke={isSelected ? '#3b82f6' : isHighlightedInStep ? '#f43f5e' : room.borderColor}
                  strokeWidth={isSelected ? 30 : isHighlightedInStep ? 24 : 12}
                  className="transition-all duration-200"
                  style={{
                    strokeDasharray: isHighlightedInStep ? '40, 20' : 'none',
                  }}
                />

                {/* Glow/Overlay when hovered or selected */}
                <rect
                  x={room.x}
                  y={room.y}
                  width={room.w}
                  height={room.h}
                  fill={isSelected ? 'rgba(59, 130, 246, 0.04)' : isHighlightedInStep ? 'rgba(244, 63, 94, 0.05)' : 'rgba(0,0,0,0)'}
                  className="transition-all group-hover:fill-[rgba(148,163,184,0.06)]"
                />

                {/* Room Names Labels */}
                <g transform={`translate(${room.x + room.w / 2}, ${room.y + room.h / 2})`} className="select-none pointer-events-none">
                  {/* Outer rect to background the text labels */}
                  <rect 
                    x={-450} 
                    y={-140} 
                    width={900} 
                    height={300} 
                    rx={20}
                    fill={viewMode === 'cad_dark' ? 'rgba(15, 23, 42, 0.85)' : viewMode === 'blueprint' ? 'rgba(11, 60, 93, 0.9)' : 'rgba(255, 255, 255, 0.9)'}
                    stroke={isSelected ? '#3b82f6' : room.borderColor}
                    strokeWidth={4}
                  />
                  {/* Korean Name */}
                  <text
                    x={0}
                    y={50}
                    textAnchor="middle"
                    fill={isSelected ? '#3b82f6' : style.textColor}
                    fontSize={160}
                    fontWeight="bold"
                    fontFamily="sans-serif"
                  >
                    {room.name}
                  </text>
                  {/* Size label */}
                  <text
                    x={0}
                    y={120}
                    textAnchor="middle"
                    fill={isSelected ? '#2563eb' : '#64748b'}
                    fontSize={100}
                    fontFamily="monospace"
                  >
                    {room.size.toFixed(1)} ㎡ ({room.targetSize}㎡ 규격)
                  </text>
                  {/* Wet/Dry Zone badge */}
                  {room.isWetZone && (
                    <text
                      x={0}
                      y={-50}
                      textAnchor="middle"
                      fill="#0891b2"
                      fontSize={80}
                      fontWeight="bold"
                      fontFamily="sans-serif"
                    >
                      [습식 위생구역]
                    </text>
                  )}
                </g>
              </g>
            );
          })}

          {/* 2. DOORS & WINDOWS */}
          {doors.map((door) => drawDoorSwing(door))}
          {windows.map((win) => drawWindow(win))}

          {/* 3. EQUIPMENT LAYER (DRAGGABLE) */}
          {equipment.map((item) => {
            const isSelected = selectedEquipmentId === item.id;
            const itemW = item.rotation % 180 === 0 ? item.w : item.h;
            const itemH = item.rotation % 180 === 0 ? item.h : item.w;

            // Render equipment container
            let rectFill = 'rgba(226, 232, 240, 0.9)'; // default
            let rectStroke = '#475569';

            if (isSelected) {
              rectFill = 'rgba(191, 219, 254, 0.95)';
              rectStroke = '#2563eb';
            } else {
              switch (item.type) {
                case 'workbench':
                  rectFill = viewMode === 'blueprint' ? '#1e3a8a' : 'rgba(241, 245, 249, 0.9)';
                  rectStroke = '#475569';
                  break;
                case 'rack':
                  rectFill = viewMode === 'blueprint' ? '#312e81' : 'rgba(254, 243, 199, 0.85)';
                  rectStroke = '#d97706';
                  break;
                case 'sink':
                  rectFill = viewMode === 'blueprint' ? '#172554' : 'rgba(224, 242, 254, 0.9)';
                  rectStroke = '#0284c7';
                  break;
                case 'cart':
                  rectFill = viewMode === 'blueprint' ? '#3b0764' : 'rgba(243, 232, 255, 0.9)';
                  rectStroke = '#7c3aed';
                  break;
                case 'office':
                  rectFill = viewMode === 'blueprint' ? '#1e293b' : 'rgba(248, 250, 252, 0.9)';
                  rectStroke = '#64748b';
                  break;
                case 'pallet':
                  rectFill = viewMode === 'blueprint' ? '#451a03' : 'rgba(255, 237, 213, 0.9)';
                  rectStroke = '#ea580c';
                  break;
                default:
                  rectFill = viewMode === 'blueprint' ? '#311005' : 'rgba(226, 232, 240, 0.9)';
                  rectStroke = '#475569';
              }
            }

            return (
              <g
                key={item.id}
                onMouseDown={(e) => handleDragStart(e, item.id, item.x, item.y)}
                onClick={(e) => { e.stopPropagation(); onSelectEquipment(item.id); }}
                className="cursor-move group"
                transform={`translate(${item.x}, ${item.y})`}
              >
                {/* Equipment outline */}
                <rect
                  x={0}
                  y={0}
                  width={itemW}
                  height={itemH}
                  fill={rectFill}
                  stroke={rectStroke}
                  strokeWidth={isSelected ? 18 : 6}
                  rx={8}
                />

                {/* Inner detail graphics depending on equipment type */}
                {item.type === 'sink' && (
                  <>
                    {/* Double bowl */}
                    <rect x={15} y={15} width={(itemW - 45) / 2} height={itemH - 30} fill="none" stroke={rectStroke} strokeWidth={4} rx={4} />
                    <rect x={itemW / 2 + 7.5} y={15} width={(itemW - 45) / 2} height={itemH - 30} fill="none" stroke={rectStroke} strokeWidth={4} rx={4} />
                    {/* Faucet center */}
                    <circle cx={itemW / 2} cy={itemH / 2} r={10} fill={rectStroke} />
                  </>
                )}

                {item.type === 'rack' && (
                  <>
                    {/* Horizontal rack divider shelves */}
                    <line x1={30} y1={itemH / 3} x2={itemW - 30} y2={itemH / 3} stroke={rectStroke} strokeWidth={4} />
                    <line x1={30} y1={(itemH / 3) * 2} x2={itemW - 30} y2={(itemH / 3) * 2} stroke={rectStroke} strokeWidth={4} />
                    {/* Rack cross braces indicator */}
                    <line x1={30} y1={10} x2={itemW - 30} y2={itemH - 10} stroke={rectStroke} strokeWidth={1} strokeDasharray="3,3" />
                    <line x1={itemW - 30} y1={10} x2={30} y2={itemH - 10} stroke={rectStroke} strokeWidth={1} strokeDasharray="3,3" />
                  </>
                )}

                {item.type === 'pallet' && (
                  <>
                    {/* Wooden slats detail */}
                    <line x1={0} y1={itemH / 4} x2={itemW} y2={itemH / 4} stroke={rectStroke} strokeWidth={4} />
                    <line x1={0} y1={itemH / 2} x2={itemW} y2={itemH / 2} stroke={rectStroke} strokeWidth={4} />
                    <line x1={0} y1={(itemH / 4) * 3} x2={itemW} y2={(itemH / 4) * 3} stroke={rectStroke} strokeWidth={4} />
                    <line x1={itemW / 2} y1={0} x2={itemW / 2} y2={itemH} stroke={rectStroke} strokeWidth={4} />
                  </>
                )}

                {item.type === 'cart' && (
                  <>
                    {/* Handlebar indicators */}
                    <rect x={10} y={10} width={itemW - 20} height={itemH - 20} fill="none" stroke={rectStroke} strokeWidth={2} />
                    <line x1={-10} y1={20} x2={-10} y2={itemH - 20} stroke={rectStroke} strokeWidth={8} />
                    <line x1={itemW + 10} y1={20} x2={itemW + 10} y2={itemH - 20} stroke={rectStroke} strokeWidth={8} />
                  </>
                )}

                {/* Text Label on Equipment */}
                <text
                  x={itemW / 2}
                  y={itemH / 2 + 30}
                  textAnchor="middle"
                  fill={isSelected ? '#1e40af' : style.textColor}
                  fontSize={isSelected ? 90 : 80}
                  fontWeight="bold"
                  fontFamily="sans-serif"
                >
                  {item.name}
                </text>

                {/* Drag Handle HUD overlay when selected */}
                {isSelected && (
                  <g transform={`translate(${itemW / 2}, ${-200})`}>
                    {/* Background ribbon */}
                    <rect x={-450} y={-80} width={900} height={160} rx={16} fill="#1e293b" />
                    {/* Action labels */}
                    <text x={0} y={20} textAnchor="middle" fill="#ffffff" fontSize={70} fontFamily="monospace">
                      [R] 회전 | [DEL] 삭제 | 드래그 이동
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {/* 4. SAFETY ITEMS LAYER */}
          {showSafety && safetyItems.map((item) => {
            const size = 160;
            const half = size / 2;
            let iconColor = '#ef4444'; // Red for hazard / fire
            let label = '소화기';

            if (item.type === 'ventilation') {
              iconColor = '#06b6d4'; // Cyan
              label = '환기구';
            } else if (item.type === 'first_aid') {
              iconColor = '#10b981'; // Green
              label = '구급/안구세척';
            } else if (item.type === 'safety_sign') {
              iconColor = '#eab308'; // Yellow
              label = '경고/MSDS';
            } else if (item.type === 'emergency_light') {
              iconColor = '#f97316'; // Orange
              label = '비상경보';
            }

            return (
              <g key={item.id} transform={`translate(${item.x}, ${item.y})`} id={item.id}>
                {/* Outer glow ring */}
                <circle cx={0} cy={0} r={140} fill="none" stroke={iconColor} strokeWidth={4} strokeDasharray="10, 10" />
                <circle cx={0} cy={0} r={100} fill={viewMode === 'cad_dark' ? 'rgba(15,23,42,0.95)' : '#ffffff'} stroke={iconColor} strokeWidth={8} />

                {/* Display simple icon text/shapes */}
                {item.type === 'fire_extinguisher' && (
                  <text x={0} y={40} textAnchor="middle" fill={iconColor} fontSize={120} fontWeight="bold">🔥</text>
                )}
                {item.type === 'ventilation' && (
                  <text x={0} y={40} textAnchor="middle" fill={iconColor} fontSize={120} fontWeight="bold">🌀</text>
                )}
                {item.type === 'first_aid' && (
                  <text x={0} y={40} textAnchor="middle" fill={iconColor} fontSize={120} fontWeight="bold">🏥</text>
                )}
                {item.type === 'safety_sign' && (
                  <text x={0} y={40} textAnchor="middle" fill={iconColor} fontSize={120} fontWeight="bold">⚠️</text>
                )}
                {item.type === 'emergency_light' && (
                  <text x={0} y={40} textAnchor="middle" fill={iconColor} fontSize={120} fontWeight="bold">🚨</text>
                )}

                {/* Sub-label text */}
                <rect x={-300} y={110} width={600} height={100} rx={10} fill="#1e293b" />
                <text x={0} y={175} textAnchor="middle" fill="#ffffff" fontSize={60} fontWeight="bold" fontFamily="sans-serif">
                  {item.name.split(' ')[0]}
                </text>
              </g>
            );
          })}

          {/* 5. PRODUCTION FLOW ARROWS */}
          {showFlow && flowPaths.map((flow, index) => {
            const isStepActive = highlightedStep === index + 1;
            const pointsStr = flow.points.map(p => `${p.x},${p.y}`).join(' ');

            return (
              <g key={`flow-${index}`} className="pointer-events-none">
                {/* Animated flowing backing glow line */}
                <polyline
                  points={pointsStr}
                  fill="none"
                  stroke={isStepActive ? '#f43f5e' : '#3b82f6'}
                  strokeWidth={isStepActive ? 24 : 12}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeDasharray="20, 20"
                  strokeDashoffset={flowAnimOffset}
                  opacity={0.9}
                />
                
                {/* Arrow line outline */}
                <polyline
                  points={pointsStr}
                  fill="none"
                  stroke={isStepActive ? '#f43f5e' : '#2563eb'}
                  strokeWidth={isStepActive ? 6 : 4}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  markerEnd={isStepActive ? 'url(#flow-arrow-highlight)' : 'url(#flow-arrow)'}
                />

                {/* Center Badge showing step index */}
                {flow.points.length > 0 && (() => {
                  const midIndex = Math.floor(flow.points.length / 2);
                  const p1 = flow.points[midIndex - 1] || flow.points[0];
                  const p2 = flow.points[midIndex];
                  const bx = (p1.x + p2.x) / 2;
                  const by = (p1.y + p2.y) / 2;

                  return (
                    <g transform={`translate(${bx}, ${by})`}>
                      <circle cx={0} cy={0} r={110} fill={isStepActive ? '#f43f5e' : '#1e3a8a'} stroke="#ffffff" strokeWidth={6} />
                      <text x={0} y={35} textAnchor="middle" fill="#ffffff" fontSize={110} fontWeight="bold" fontFamily="monospace">
                        {index + 1}
                      </text>
                      
                      {/* Interactive text label hovering over flow line */}
                      <g transform="translate(0, -180)">
                        <rect x={-350} y={-40} width={700} height={90} rx={10} fill="#0f172a" />
                        <text x={0} y={20} textAnchor="middle" fill="#ffffff" fontSize={55} fontFamily="sans-serif">
                          {flow.label}
                        </text>
                      </g>
                    </g>
                  );
                })()}
              </g>
            );
          })}

          {/* 6. OUTER WALLS BOUNDARY (THICK BARRIER) */}
          {/* We draw a double wall around the full 8000 x 6000 box with structural hatch markings or crisp solid borders */}
          <rect
            x={0}
            y={0}
            width={8000}
            height={6000}
            fill="none"
            stroke={style.wallColor}
            strokeWidth={style.wallWidth}
          />
          {/* Inner offset line for double wall effect */}
          <rect
            x={40}
            y={40}
            width={7920}
            height={5920}
            fill="none"
            stroke={viewMode === 'blueprint' ? '#ffffff' : '#cbd5e1'}
            strokeWidth={2}
          />

          {/* 7. CAD DIMENSIONS RENDERER */}
          {showDimensions && (
            <>
              {/* Outer building overall width */}
              {renderDimensionLine('outer-width', 0, 0, 8000, 0, '8,000 mm (8.0 m)', 450, 'horizontal')}
              {/* Outer building overall height */}
              {renderDimensionLine('outer-height', 8000, 0, 8000, 6000, '6,000 mm (6.0 m)', 450, 'vertical')}

              {/* Specific Room partitions top width dimensions */}
              {renderDimensionLine('room-1-w', 0, 0, 2000, 0, '2,000 mm', 220, 'horizontal')}
              {renderDimensionLine('room-2-w', 2000, 0, 5400, 0, '3,400 mm', 220, 'horizontal')}
              {renderDimensionLine('room-7-w', 5400, 0, 6600, 0, '1,200 mm', 220, 'horizontal')}
              {renderDimensionLine('room-8-w', 6600, 0, 8000, 0, '1,400 mm', 220, 'horizontal')}

              {/* Specific Room partition heights */}
              {renderDimensionLine('room-1-h', 0, 0, 0, 3000, '3,000 mm', -220, 'vertical')}
              {renderDimensionLine('room-6-h', 0, 3000, 0, 6000, '3,000 mm', -220, 'vertical')}
              {renderDimensionLine('room-7-h', 5400, 0, 5400, 1800, '1,800 mm', -160, 'vertical')}
              {renderDimensionLine('room-3-h', 5400, 1800, 5400, 4900, '3,100 mm', -160, 'vertical')}
            </>
          )}
        </svg>
      </div>

      {/* Selected Equipment controls HUD bar */}
      {selectedEquipmentId && (
        <div className="flex items-center justify-between px-6 py-3 bg-slate-100 border-t border-slate-200">
          <div className="flex items-center gap-3">
            <span className="text-xs font-bold text-slate-700 bg-blue-100 text-blue-800 px-2 py-1 rounded">
              선택 설비
            </span>
            <span className="text-sm font-semibold text-slate-800">
              {equipment.find(e => e.id === selectedEquipmentId)?.name}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => onRotateEquipment(selectedEquipmentId)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white border border-slate-300 rounded-lg hover:bg-slate-50 text-slate-700 shadow-sm"
              title="설비를 시계방향 90도 회전시킵니다."
            >
              <RotateCw size={14} />
              <span>90° 회전</span>
            </button>
            <button
              onClick={() => onDeleteEquipment(selectedEquipmentId)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 text-red-600 shadow-sm"
              title="도면에서 설비를 삭제합니다."
            >
              <Trash2 size={14} />
              <span>설비 철거</span>
            </button>
            <button
              onClick={() => onSelectEquipment(null)}
              className="px-3 py-1.5 text-xs font-semibold bg-slate-200 hover:bg-slate-300 rounded-lg text-slate-700"
            >
              선택 해제
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
