import React, { useState } from 'react';
import { 
  INITIAL_ROOMS, 
  INITIAL_EQUIPMENT, 
  INITIAL_SAFETY_ITEMS, 
  INITIAL_DOORS, 
  INITIAL_WINDOWS, 
  FLOW_PATHS,
  SPACE_LAYOUT_EXPLANATION,
  PRODUCTION_FLOW_EXPLANATION,
  SAFETY_DESIGN_EXPLANATION,
  FUTURE_EXPANSION_EXPLANATION 
} from './data';
import { Room, Equipment, SafetyItem, Door, Window } from './types';
import CadCanvas from './components/CadCanvas';
import GmpReport from './components/GmpReport';
import AiConsultant from './components/AiConsultant';

import { 
  Compass, 
  Layers, 
  ShieldCheck, 
  Sparkles, 
  Plus, 
  RotateCw, 
  Trash2, 
  Sliders, 
  ArrowRight, 
  CheckCircle, 
  AlertTriangle,
  Info,
  TrendingUp,
  FileText,
  Hammer,
  HelpCircle
} from 'lucide-react';

export default function App() {
  // State for layout items
  const [rooms, setRooms] = useState<Room[]>(INITIAL_ROOMS);
  const [equipment, setEquipment] = useState<Equipment[]>(INITIAL_EQUIPMENT);
  const [safetyItems, setSafetyItems] = useState<SafetyItem[]>(INITIAL_SAFETY_ITEMS);
  const [doors, setDoors] = useState<Door[]>(INITIAL_DOORS);
  const [windows, setWindows] = useState<Window[]>(INITIAL_WINDOWS);

  // Interaction States
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [selectedEquipmentId, setSelectedEquipmentId] = useState<string | null>(null);
  
  // View Settings Toggles
  const [viewMode, setViewMode] = useState<'color' | 'cad_light' | 'cad_dark' | 'blueprint'>('color');
  const [showDimensions, setShowDimensions] = useState(true);
  const [showFlow, setShowFlow] = useState(true);
  const [showSafety, setShowSafety] = useState(true);
  const [snapToGrid, setSnapToGrid] = useState(true);

  // Active Main Panel Tab
  const [activeTab, setActiveTab] = useState<'layout' | 'audit' | 'consult'>('layout');
  // Workflow HUD focus step
  const [highlightedStep, setHighlightedStep] = useState<number | null>(null);

  // Info pane selected section
  const [infoSection, setInfoSection] = useState<'overview' | 'workflow' | 'safety' | 'expansion'>('overview');

  // Interactive Resizing: let's allow resizing the selected room (Width/Height) using sliders!
  const handleRoomSizeChange = (roomId: string, newW: number, newH: number) => {
    setRooms(prevRooms => prevRooms.map(room => {
      if (room.id !== roomId) return room;

      // Ensure room size is physically limited (min 500mm, max 5000mm)
      const w = Math.max(1000, Math.min(6000, newW));
      const h = Math.max(1000, Math.min(5000, newH));
      const sizeSqm = (w * h) / 1000000;

      return {
        ...room,
        w,
        h,
        size: parseFloat(sizeSqm.toFixed(2))
      };
    }));
  };

  // Dragging handler passed to Canvas
  const handleUpdateEquipmentPos = (id: string, x: number, y: number) => {
    setEquipment(prev => prev.map(item => {
      if (item.id === id) {
        return { ...item, x, y };
      }
      return item;
    }));
  };

  // Rotate selected equipment 90 degrees
  const handleRotateEquipment = (id: string) => {
    setEquipment(prev => prev.map(item => {
      if (item.id === id) {
        const nextRotation = (item.rotation + 90) % 360;
        return { ...item, rotation: nextRotation };
      }
      return item;
    }));
  };

  // Delete selected equipment
  const handleDeleteEquipment = (id: string) => {
    setEquipment(prev => prev.filter(item => item.id !== id));
    setSelectedEquipmentId(null);
  };

  // Add standard new equipment at the center of the current selected room or factory
  const handleAddEquipment = (type: Equipment['type'], name: string, w: number, h: number) => {
    let targetRoomId = selectedRoomId || 'room-2'; // default to mix room
    const targetRoom = rooms.find(r => r.id === targetRoomId);

    const newId = `eq-new-${Math.random().toString(36).substr(2, 5)}`;
    const newEq: Equipment = {
      id: newId,
      name,
      type,
      roomId: targetRoomId,
      x: targetRoom ? targetRoom.x + (targetRoom.w / 2) - (w / 2) : 3500,
      y: targetRoom ? targetRoom.y + (targetRoom.h / 2) - (h / 2) : 2500,
      w,
      h,
      rotation: 0
    };

    setEquipment(prev => [...prev, newEq]);
    setSelectedEquipmentId(newId);
  };

  // Add standard safety item
  const handleAddSafetyItem = (type: SafetyItem['type'], name: string) => {
    const targetRoom = rooms.find(r => r.id === (selectedRoomId || 'room-1'));
    const newId = `saf-new-${Math.random().toString(36).substr(2, 5)}`;
    const newItem: SafetyItem = {
      id: newId,
      type,
      name,
      x: targetRoom ? targetRoom.x + (targetRoom.w / 2) : 4000,
      y: targetRoom ? targetRoom.y + (targetRoom.h / 2) : 3000
    };

    setSafetyItems(prev => [...prev, newItem]);
  };

  // Quick helper to reset layout to defaults
  const handleResetLayout = () => {
    if (window.confirm('평면도 설계를 초기 추천 상태로 리셋하시겠습니까? (수정 내역이 초기화됩니다)')) {
      setRooms(INITIAL_ROOMS);
      setEquipment(INITIAL_EQUIPMENT);
      setSafetyItems(INITIAL_SAFETY_ITEMS);
      setDoors(INITIAL_DOORS);
      setWindows(INITIAL_WINDOWS);
      setSelectedRoomId(null);
      setSelectedEquipmentId(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-800">
      {/* 1. APP NAVBAR HEADER */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-xs">
        <div className="max-w-7xl mx-auto px-6 py-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center text-white shadow-md">
              <Compass className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <h1 className="font-display font-extrabold text-lg text-slate-900 tracking-tight">
                ECO-SOAP FACTORY DESIGNER
              </h1>
              <p className="text-xs text-slate-400 font-medium">친환경 수제비누 제조공방 2D CAD 평면도 & GMP 설계 검증기</p>
            </div>
          </div>

          {/* Nav Tab selectors */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl">
            <button
              onClick={() => setActiveTab('layout')}
              className={`flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-lg transition-all ${
                activeTab === 'layout' 
                  ? 'bg-white text-slate-900 shadow-sm' 
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Layers size={14} />
              <span>2D 평면 설계 도면</span>
            </button>
            <button
              onClick={() => setActiveTab('audit')}
              className={`flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-lg transition-all ${
                activeTab === 'audit' 
                  ? 'bg-white text-slate-900 shadow-sm' 
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <ShieldCheck size={14} className="text-emerald-500" />
              <span>GMP 자동 검증 보고서</span>
            </button>
            <button
              onClick={() => setActiveTab('consult')}
              className={`flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-lg transition-all ${
                activeTab === 'consult' 
                  ? 'bg-white text-slate-900 shadow-sm' 
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Sparkles size={14} className="text-blue-500" />
              <span>AI GMP 컨설팅</span>
            </button>
          </div>

          {/* Quick Global Action Buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={handleResetLayout}
              className="px-3.5 py-1.5 text-xs font-semibold text-slate-500 bg-slate-100 hover:bg-slate-200 rounded-lg transition"
            >
              기본 설계안 복원
            </button>
          </div>
        </div>
      </header>

      {/* 2. PRODUCTION WORKFLOW STEP-BY-STEP NAV HUD */}
      <section className="bg-slate-900 text-slate-300 border-b border-slate-800 select-none">
        <div className="max-w-7xl mx-auto px-6 py-3 flex items-center gap-3 overflow-x-auto whitespace-nowrap">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest shrink-0">
            GMP 일방통행 흐름:
          </span>
          {rooms.filter(r => r.flowStep <= 6).sort((a,b) => a.flowStep - b.flowStep).map((step, idx) => {
            const isHovered = highlightedStep === step.flowStep;
            return (
              <div 
                key={step.id}
                onMouseEnter={() => setHighlightedStep(step.flowStep)}
                onMouseLeave={() => setHighlightedStep(null)}
                onClick={() => { setSelectedRoomId(step.id); setActiveTab('layout'); }}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer shrink-0 ${
                  isHovered ? 'bg-blue-600 text-white' : 'hover:bg-slate-800 text-slate-300'
                }`}
              >
                <span className={`w-5 h-5 rounded-full flex items-center justify-center font-mono text-[10px] ${
                  isHovered ? 'bg-white text-blue-600' : 'bg-slate-800 text-slate-400'
                }`}>
                  {step.flowStep}
                </span>
                <span>{step.name}</span>
                {idx < 5 && <ArrowRight size={12} className="text-slate-600 ml-1 shrink-0" />}
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. MAIN DASHBOARD CONTENT AREA */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-6 flex flex-col gap-6">
        {activeTab === 'layout' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Left Col: Interactive Canvas + Styling Toggles */}
            <div className="lg:col-span-8 flex flex-col gap-6">
              
              {/* Styling and visualization Toolbar */}
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-4 select-none">
                {/* View Modes */}
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">도면 스타일:</span>
                  <div className="flex bg-slate-100 p-0.5 rounded-lg">
                    <button
                      onClick={() => setViewMode('color')}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-md transition ${
                        viewMode === 'color' ? 'bg-white text-slate-800 shadow-xs' : 'text-slate-500 hover:text-slate-700'
                      }`}
                    >
                      컬러 배치
                    </button>
                    <button
                      onClick={() => setViewMode('cad_light')}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-md transition ${
                        viewMode === 'cad_light' ? 'bg-white text-slate-800 shadow-xs' : 'text-slate-500 hover:text-slate-700'
                      }`}
                    >
                      CAD 흑백 (흰배경)
                    </button>
                    <button
                      onClick={() => setViewMode('cad_dark')}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-md transition ${
                        viewMode === 'cad_dark' ? 'bg-white text-slate-800 shadow-xs' : 'text-slate-500 hover:text-slate-700'
                      }`}
                    >
                      CAD 야간 (어두운)
                    </button>
                    <button
                      onClick={() => setViewMode('blueprint')}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-md transition ${
                        viewMode === 'blueprint' ? 'bg-white text-slate-800 shadow-xs' : 'text-slate-500 hover:text-slate-700'
                      }`}
                    >
                      청사진 (Blueprint)
                    </button>
                  </div>
                </div>

                {/* Show/Hide Layers */}
                <div className="flex items-center gap-4 flex-wrap">
                  <label className="flex items-center gap-1.5 cursor-pointer text-xs font-bold text-slate-600">
                    <input
                      type="checkbox"
                      checked={showDimensions}
                      onChange={(e) => setShowDimensions(e.target.checked)}
                      className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-3.5 h-3.5"
                    />
                    <span>치수선 표시</span>
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer text-xs font-bold text-slate-600">
                    <input
                      type="checkbox"
                      checked={showFlow}
                      onChange={(e) => setShowFlow(e.target.checked)}
                      className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-3.5 h-3.5"
                    />
                    <span>공정동선 화살표</span>
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer text-xs font-bold text-slate-600">
                    <input
                      type="checkbox"
                      checked={showSafety}
                      onChange={(e) => setShowSafety(e.target.checked)}
                      className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-3.5 h-3.5"
                    />
                    <span>안전시설 오버레이</span>
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer text-xs font-bold text-slate-600" title="그리드 스냅을 켜면 장비 이동 시 10cm 간격으로 맞춰집니다.">
                    <input
                      type="checkbox"
                      checked={snapToGrid}
                      onChange={(e) => setSnapToGrid(e.target.checked)}
                      className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-3.5 h-3.5"
                    />
                    <span>그리드 스냅</span>
                  </label>
                </div>
              </div>

              {/* Render CAD Canvas Component */}
              <CadCanvas
                rooms={rooms}
                equipment={equipment}
                safetyItems={safetyItems}
                doors={doors}
                windows={windows}
                flowPaths={FLOW_PATHS}
                selectedRoomId={selectedRoomId}
                onSelectRoom={setSelectedRoomId}
                selectedEquipmentId={selectedEquipmentId}
                onSelectEquipment={setSelectedEquipmentId}
                onUpdateEquipmentPos={handleUpdateEquipmentPos}
                onRotateEquipment={handleRotateEquipment}
                onDeleteEquipment={handleDeleteEquipment}
                showDimensions={showDimensions}
                showFlow={showFlow}
                showSafety={showSafety}
                snapToGrid={snapToGrid}
                viewMode={viewMode}
                highlightedStep={highlightedStep}
              />

              {/* 4-Part Tabbed Comprehensive Documentation & Editorial Breakdown */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="bg-slate-50 border-b border-slate-200 flex overflow-x-auto whitespace-nowrap">
                  <button
                    onClick={() => setInfoSection('overview')}
                    className={`flex items-center gap-1.5 px-5 py-4 text-xs font-bold transition-all border-b-2 ${
                      infoSection === 'overview' 
                        ? 'border-slate-850 text-slate-900 bg-white' 
                        : 'border-transparent text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    <Info size={14} />
                    <span>① 공간 배치 상세</span>
                  </button>
                  <button
                    onClick={() => setInfoSection('workflow')}
                    className={`flex items-center gap-1.5 px-5 py-4 text-xs font-bold transition-all border-b-2 ${
                      infoSection === 'workflow' 
                        ? 'border-slate-850 text-slate-900 bg-white' 
                        : 'border-transparent text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    <Compass size={14} />
                    <span>② 생산동선 최적화</span>
                  </button>
                  <button
                    onClick={() => setInfoSection('safety')}
                    className={`flex items-center gap-1.5 px-5 py-4 text-xs font-bold transition-all border-b-2 ${
                      infoSection === 'safety' 
                        ? 'border-slate-850 text-slate-900 bg-white' 
                        : 'border-transparent text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    <ShieldCheck size={14} className="text-emerald-500" />
                    <span>③ 안전 설계 기준</span>
                  </button>
                  <button
                    onClick={() => setInfoSection('expansion')}
                    className={`flex items-center gap-1.5 px-5 py-4 text-xs font-bold transition-all border-b-2 ${
                      infoSection === 'expansion' 
                        ? 'border-slate-850 text-slate-900 bg-white' 
                        : 'border-transparent text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    <TrendingUp size={14} className="text-blue-500" />
                    <span>④ 미래 확장 유연성</span>
                  </button>
                </div>

                <div className="p-6 text-sm text-slate-600 leading-relaxed max-h-[300px] overflow-y-auto">
                  {infoSection === 'overview' && (
                    <div className="space-y-4">
                      <h4 className="font-display font-bold text-slate-800 text-base">친환경 수제비누 제조공방 2D CAD 평면 설계 개요</h4>
                      <p>
                        본 평면도는 직사각형 건물 형태로 외부 크기 <strong>8,000mm × 6,000mm, 총 면적 48㎡ (1층, 천장 높이 3.2m)</strong> 규격을 만족하도록 정밀 설계되었습니다. 모든 공간은 교차오염 방지 및 동선 효율성을 고려하여 유기적인 분할 구조를 채택했습니다.
                      </p>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-4">
                        {rooms.map(r => (
                          <div key={r.id} className="p-3.5 bg-slate-50 border border-slate-100 rounded-xl">
                            <div className="font-bold text-slate-800 text-xs truncate">{r.name}</div>
                            <div className="text-slate-400 text-[10px] uppercase font-semibold">{r.englishName}</div>
                            <div className="font-mono text-sm text-blue-600 mt-1 font-bold">{r.size.toFixed(1)} ㎡</div>
                          </div>
                        ))}
                      </div>
                      <div className="prose prose-slate max-w-none text-xs text-slate-500 mt-4 leading-relaxed" dangerouslySetInnerHTML={{ __html: SPACE_LAYOUT_EXPLANATION.replace(/\n/g, '<br/>') }} />
                    </div>
                  )}

                  {infoSection === 'workflow' && (
                    <div className="space-y-4">
                      <h4 className="font-display font-bold text-slate-800 text-base">교차동선 제로(0)를 위한 일방통행(One-Way) GMP 생산동선</h4>
                      <p>
                        식품의약품안전처 고시 우수화장품 제조 및 품질관리기준(CGMP)을 충족하기 위하여, 작업자가 거꾸로 이동하여 미완성 비누나 오염물질이 역류하지 않는 **비가역적 순환 동선**을 구현하였습니다.
                      </p>
                      <ol className="list-decimal pl-5 space-y-2.5 mt-4">
                        <li><strong>원료 보관 및 공급:</strong> 공방 입출구와 가까운 원료실에서 식물성 에센셜 오일 및 고체 원료를 공급합니다.</li>
                        <li><strong>계량 및 비누화 반응 혼합공정:</strong> 습식 구획으로 차단된 밀폐공간에서 가성소다 수용액과 유지를 반응시켜 비누 베이스를 형성합니다.</li>
                        <li><strong>몰딩 및 1차 성형:</strong> 반응된 비누를 조형 몰드에 붓고 알맞게 성형한 뒤 대형 칼날 커터기로 정밀 컷팅합니다.</li>
                        <li><strong>장기 숙성 건조:</strong> 건조실 랙에 안착하여 4~6주간 안정화 및 수분을 증발시켜 천연 보습 비누화 반응을 완성합니다.</li>
                        <li><strong>친환경 패킹 및 라벨링:</strong> 청결 건식 구역에서 띠지 포장 및 라벨 마킹을 수행합니다.</li>
                        <li><strong>완제품 이송 및 직송 선적:</strong> 완제품 전용 출하 팔레트로 적재되어 입출구 차량으로 상차합니다.</li>
                      </ol>
                      <div className="prose prose-slate max-w-none text-xs text-slate-500 mt-4 leading-relaxed" dangerouslySetInnerHTML={{ __html: PRODUCTION_FLOW_EXPLANATION.replace(/\n/g, '<br/>') }} />
                    </div>
                  )}

                  {infoSection === 'safety' && (
                    <div className="space-y-4">
                      <h4 className="font-display font-bold text-slate-800 text-base">작업자 안전 및 유해 물질 격리 설계</h4>
                      <p>
                        화학물질(가성소다 수산화나트륨) 취급 및 정밀 교반 장치를 사용하므로, 산업안전보건 기준에 준하는 복합적인 소방/방재 대책이 상시 구성되어 있습니다.
                      </p>
                      <ul className="list-disc pl-5 space-y-2.5 mt-4">
                        <li><strong>가성소다 흄후드 및 국소 배기:</strong> 가성소다 혼합 반응 시 일어나는 급격한 발열과 화학 증기를 빨아들이는 흄후드 국소 배기 팬을 상시 운영합니다.</li>
                        <li><strong>긴급 소방 및 안구 세척 시설:</strong> 가성소다 수용액의 비산 사고에 직각 대응할 수 있도록 싱크대 및 소방안전 세척기(Eye Wash)를 근거리에 상설했습니다.</li>
                        <li><strong>비상 탈출 경로:</strong> 출입구가 있는 주 도어와 대각선 정반대 거리에 단독 비상용 슬라이딩 도어를 확보하여 골든타임을 확보합니다.</li>
                      </ul>
                      <div className="prose prose-slate max-w-none text-xs text-slate-500 mt-4 leading-relaxed" dangerouslySetInnerHTML={{ __html: SAFETY_DESIGN_EXPLANATION.replace(/\n/g, '<br/>') }} />
                    </div>
                  )}

                  {infoSection === 'expansion' && (
                    <div className="space-y-4">
                      <h4 className="font-display font-bold text-slate-800 text-base">향후 비즈니스 확장을 고려한 미래 가변형 레이아웃</h4>
                      <p>
                        소규모 1~2인 공방으로 시작하지만, 유통사 납품이나 수출 계약 등으로 공급 물량이 3~5배 폭증할 경우 하드웨어 철거 없이 유연하게 확장할 수 있는 스마트 가변 라인을 제공합니다.
                      </p>
                      <div className="prose prose-slate max-w-none text-xs text-slate-500 mt-4 leading-relaxed" dangerouslySetInnerHTML={{ __html: FUTURE_EXPANSION_EXPLANATION.replace(/\n/g, '<br/>') }} />
                    </div>
                  )}
                </div>
              </div>

            </div>

            {/* Right Col: Selected Room controls & Equipment Builders */}
            <div className="lg:col-span-4 flex flex-col gap-6">
              
              {/* Selected Room Details Panel */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sliders size={16} className="text-emerald-400" />
                    <span className="font-display font-bold text-sm">선택 구역 상세 속성</span>
                  </div>
                  {selectedRoomId && (
                    <button 
                      onClick={() => setSelectedRoomId(null)}
                      className="text-slate-400 hover:text-white text-xs font-semibold"
                    >
                      선택 닫기
                    </button>
                  )}
                </div>

                {selectedRoomId ? (() => {
                  const room = rooms.find(r => r.id === selectedRoomId)!;
                  return (
                    <div className="p-6 flex flex-col gap-5">
                      {/* Name & English Tag */}
                      <div>
                        <div className="flex items-center justify-between">
                          <h4 className="text-lg font-bold text-slate-900">{room.name}</h4>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                            room.isWetZone ? 'bg-cyan-100 text-cyan-800' : 'bg-slate-100 text-slate-700'
                          }`}>
                            {room.isWetZone ? '습식 구역' : '건식 구역'}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 uppercase font-mono font-medium">{room.englishName}</p>
                      </div>

                      {/* Dimension Sliders for dynamic CAD testing! */}
                      <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 space-y-3">
                        <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                          <span>📐 도면 크기 튜닝 시뮬레이션</span>
                          <span className="text-blue-600 font-mono text-sm">{room.size.toFixed(1)} ㎡</span>
                        </div>
                        
                        {/* Width Slider */}
                        <div className="space-y-1">
                          <div className="flex justify-between text-[11px] text-slate-500">
                            <span>가로 너비 (mm)</span>
                            <span className="font-mono font-semibold">{room.w} mm</span>
                          </div>
                          <input
                            type="range"
                            min={1000}
                            max={6000}
                            step={100}
                            value={room.w}
                            onChange={(e) => handleRoomSizeChange(room.id, parseInt(e.target.value), room.h)}
                            className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                          />
                        </div>

                        {/* Height Slider */}
                        <div className="space-y-1">
                          <div className="flex justify-between text-[11px] text-slate-500">
                            <span>세로 높이 (mm)</span>
                            <span className="font-mono font-semibold">{room.h} mm</span>
                          </div>
                          <input
                            type="range"
                            min={1000}
                            max={5000}
                            step={100}
                            value={room.h}
                            onChange={(e) => handleRoomSizeChange(room.id, room.w, parseInt(e.target.value))}
                            className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                          />
                        </div>
                        
                        <div className="text-[10px] text-slate-400 leading-normal">
                          * 각 슬라이더를 통해 구역 면적을 가상으로 확장/조정해 볼 수 있으며, 이에 따른 동선 및 GMP 적합도가 다이나믹하게 가산됩니다.
                        </div>
                      </div>

                      {/* Description info */}
                      <div className="text-xs text-slate-600 leading-relaxed bg-blue-50/50 p-3 rounded-lg border border-blue-50">
                        {room.description}
                      </div>

                      {/* Current Equipment list in Room */}
                      <div>
                        <div className="text-xs font-bold text-slate-700 mb-2">공간 내 소속 설비 목록</div>
                        <div className="flex flex-wrap gap-1.5 max-h-[100px] overflow-y-auto">
                          {equipment.filter(e => e.roomId === room.id).length > 0 ? (
                            equipment.filter(e => e.roomId === room.id).map(eqItem => (
                              <button
                                key={eqItem.id}
                                onClick={() => setSelectedEquipmentId(eqItem.id)}
                                className={`px-2.5 py-1 text-xs font-medium rounded-lg border transition ${
                                  selectedEquipmentId === eqItem.id 
                                    ? 'bg-blue-600 text-white border-blue-600 shadow-sm' 
                                    : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                                }`}
                              >
                                {eqItem.name}
                              </button>
                            ))
                          ) : (
                            <span className="text-xs text-slate-400">배치된 설비 없음. 아래 설비 제어실에서 배치해 주세요.</span>
                          )}
                        </div>
                      </div>

                      {/* Safety constraints */}
                      <div>
                        <div className="text-xs font-bold text-slate-700 mb-1.5">🚨 필수 위생 및 안전 가이드</div>
                        <ul className="space-y-1.5 pl-4 list-disc text-xs text-slate-500">
                          {room.safetyRules.map((rule, rIdx) => (
                            <li key={rIdx}>{rule}</li>
                          ))}
                        </ul>
                      </div>

                      {/* Scalability capability */}
                      <div>
                        <div className="text-xs font-bold text-slate-700 mb-1">📈 미래 생산 확장 자문</div>
                        <p className="text-xs text-slate-500 leading-normal bg-amber-50/50 p-3 rounded-lg border border-amber-50">
                          {room.expansionInfo}
                        </p>
                      </div>
                    </div>
                  );
                })() : (
                  <div className="p-8 text-center text-slate-400 flex flex-col items-center justify-center gap-3">
                    <Info size={24} className="text-slate-300" />
                    <p className="text-xs leading-normal">
                      왼쪽 도면에서 각 공간 구역(예: 원료보관실, 계량 및 혼합공정)을 마우스 클릭하시면 실시간 GMP 안전 검증 가이드, 면적 시뮬레이터 슬라이더, 장비 리스트 속성이 제공됩니다.
                    </p>
                  </div>
                )}
              </div>

              {/* Add Equipment / Safety Facility Spawner Control Center */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="px-6 py-4 bg-slate-50 border-b border-slate-200">
                  <h4 className="font-display font-bold text-sm text-slate-800">설비 및 소방방재 자재 배치실 (Spawning HUD)</h4>
                  <p className="text-[10px] text-slate-400 font-medium">클릭 한 번으로 도면에 실제 축척의 설비를 투입할 수 있습니다.</p>
                </div>

                <div className="p-6 space-y-5">
                  
                  {/* Spawner Section A: Soap Processing Equipments */}
                  <div>
                    <div className="text-xs font-bold text-slate-700 mb-2 flex items-center gap-1">
                      <Hammer size={12} className="text-slate-500" />
                      <span>비누 제조 설비 추가</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => handleAddEquipment('workbench', '가변 성형 작업대', 1200, 700)}
                        className="flex items-center justify-between text-left px-3 py-2 bg-slate-50 hover:bg-blue-50/30 hover:border-blue-200 border border-slate-100 rounded-xl text-xs font-semibold text-slate-700 transition"
                      >
                        <span>작업대 (1.2m)</span>
                        <Plus size={12} className="text-slate-400" />
                      </button>
                      <button
                        onClick={() => handleAddEquipment('rack', '다단 보관 랙', 1500, 600)}
                        className="flex items-center justify-between text-left px-3 py-2 bg-slate-50 hover:bg-blue-50/30 hover:border-blue-200 border border-slate-100 rounded-xl text-xs font-semibold text-slate-700 transition"
                      >
                        <span>다단 보관 랙 (1.5m)</span>
                        <Plus size={12} className="text-slate-400" />
                      </button>
                      <button
                        onClick={() => handleAddEquipment('sink', 'STS 특수 싱크대', 1000, 650)}
                        className="flex items-center justify-between text-left px-3 py-2 bg-slate-50 hover:bg-blue-50/30 hover:border-blue-200 border border-slate-100 rounded-xl text-xs font-semibold text-slate-700 transition"
                      >
                        <span>대형 싱크대 (1.0m)</span>
                        <Plus size={12} className="text-slate-400" />
                      </button>
                      <button
                        onClick={() => handleAddEquipment('utility', '동력형 비누 믹서', 800, 600)}
                        className="flex items-center justify-between text-left px-3 py-2 bg-slate-50 hover:bg-blue-50/30 hover:border-blue-200 border border-slate-100 rounded-xl text-xs font-semibold text-slate-700 transition"
                      >
                        <span>혼합 믹서 (0.8m)</span>
                        <Plus size={12} className="text-slate-400" />
                      </button>
                      <button
                        onClick={() => handleAddEquipment('cart', '이동 이송 카트', 700, 500)}
                        className="flex items-center justify-between text-left px-3 py-2 bg-slate-50 hover:bg-blue-50/30 hover:border-blue-200 border border-slate-100 rounded-xl text-xs font-semibold text-slate-700 transition"
                      >
                        <span>이동식 카트 (0.7m)</span>
                        <Plus size={12} className="text-slate-400" />
                      </button>
                      <button
                        onClick={() => handleAddEquipment('pallet', '출하용 플라스틱 팔레트', 1100, 1100)}
                        className="flex items-center justify-between text-left px-3 py-2 bg-slate-50 hover:bg-blue-50/30 hover:border-blue-200 border border-slate-100 rounded-xl text-xs font-semibold text-slate-700 transition"
                      >
                        <span>수송 팔레트 (1.1m)</span>
                        <Plus size={12} className="text-slate-400" />
                      </button>
                    </div>
                  </div>

                  {/* Spawner Section B: Safety and Hygiene devices */}
                  <div>
                    <div className="text-xs font-bold text-slate-700 mb-2 flex items-center gap-1">
                      <ShieldCheck size={12} className="text-emerald-500" />
                      <span>소방 및 배기 안전 자재 신규 증설</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => handleAddSafetyItem('fire_extinguisher', '소화기 증설')}
                        className="flex items-center justify-between text-left px-3 py-2 bg-red-50 hover:bg-red-100/50 border border-red-100 rounded-xl text-xs font-semibold text-red-700 transition"
                      >
                        <span>분말 소화기 추가</span>
                        <Plus size={12} className="text-red-400" />
                      </button>
                      <button
                        onClick={() => handleAddSafetyItem('ventilation', '국소 배기 시스템')}
                        className="flex items-center justify-between text-left px-3 py-2 bg-cyan-50 hover:bg-cyan-100/50 border border-cyan-100 rounded-xl text-xs font-semibold text-cyan-700 transition"
                      >
                        <span>강제 배기 장치 추가</span>
                        <Plus size={12} className="text-cyan-400" />
                      </button>
                    </div>
                  </div>

                  <div className="text-[10px] text-slate-400 leading-normal">
                    * 도면에 새로이 배치된 설비는 마우스 클릭 후 **노란색 외곽 HUD가 활성화되었을 때 [R] 키를 누르면 시계방향 90도 회전**하며, **[DEL] 키를 누르면 즉시 도면에서 철거**되어 현장 실정에 맞추어 맞춤 변경 설계가 가능합니다.
                  </div>
                </div>
              </div>

            </div>

          </div>
        )}

        {activeTab === 'audit' && (
          <div className="w-full flex flex-col gap-6">
            <GmpReport
              rooms={rooms}
              equipment={equipment}
              safetyItems={safetyItems}
              doors={doors}
              windows={windows}
            />
          </div>
        )}

        {activeTab === 'consult' && (
          <div className="w-full flex flex-col gap-6">
            <AiConsultant
              rooms={rooms}
              equipment={equipment}
              safetyItems={safetyItems}
            />
          </div>
        )}
      </main>

      {/* 4. DESIGN CREDITS FOOTER */}
      <footer className="bg-slate-900 text-slate-400 text-xs py-10 border-t border-slate-800 select-none">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <h5 className="font-display font-bold text-white mb-2 tracking-wider">ECO-SOAP FACTORY ARCHITECTS</h5>
            <p className="leading-relaxed text-slate-400">
              우리가 디자인하는 산업용 비누공방은 위생, 효율성, 그리고 작업자 안전이 100% 충족될 때 비로소 친환경 수제 가공의 진정한 결실을 맺을 수 있습니다. CGMP 기준을 만족하는 완벽한 설계를 자부합니다.
            </p>
          </div>
          <div>
            <h5 className="font-display font-bold text-white mb-2 tracking-wider">안전 준수 가이드라인</h5>
            <ul className="space-y-1 text-slate-400">
              <li>• 식약처 CGMP 화장품 제조업 도면 조건 완벽 충족</li>
              <li>• 소방법 기준에 의거한 AFFF 및 ABC 소화기 분산 전개</li>
              <li>• 가성소다 전용 흄후드 및 비상 세척 장치(Safety Shower) 완비</li>
              <li>• OSHA 산업보건 기준에 부합하는 통로 교행 최소 폭 1.2m</li>
            </ul>
          </div>
          <div>
            <h5 className="font-display font-bold text-white mb-2 tracking-wider">시스템 설계 버전</h5>
            <p className="leading-relaxed">
              Industrial Workshop CAD Blueprint Engine v4.0.1<br/>
              Platform Target: React & SVGR Rendering Engine<br/>
              Developed with Google DeepMind Antigravity Agent
            </p>
          </div>
        </div>
        <div className="text-center mt-10 pt-6 border-t border-slate-800 text-[10px] text-slate-500">
          © 2026 Eco-Soap Workshop Designers. All architectural rights reserved.
        </div>
      </footer>
    </div>
  );
}
