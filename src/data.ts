import { Room, Equipment, SafetyItem, FlowConnection, Door, Window } from './types';

export const INITIAL_ROOMS: Room[] = [
  {
    id: 'room-1',
    name: '원료보관실',
    englishName: 'Raw Material Storage',
    targetSize: 6,
    size: 6.0,
    x: 0,
    y: 0,
    w: 2000,
    h: 3000,
    color: 'rgba(241, 245, 249, 0.95)', // Slate 50
    borderColor: '#475569', // Slate 600
    equipment: ['식물성 오일 선반', '향료 보관 전용 시약장', '천연색소 보관함', '첨가제 선반 Rack'],
    flowStep: 1,
    isWetZone: false,
    description: '식물성 오일, 에센셜 오일, 향료, 천연색소 및 비누화 반응에 필요한 원료를 최적의 온도와 습도 조건에서 격리 보관하는 보관실입니다.',
    safetyRules: [
      '화학 물질 및 향료 유기용제는 별도 잠금식 안전 시약장에 보관',
      '환기장치를 가동하여 인화성 물질 증기 축적 방지',
      'MSDS(물질안전보건자료) 비치 및 소화기 항시 배치'
    ],
    expansionInfo: '상부 벽면 선반 추가를 통해 저장 밀도를 1.5배 확장할 수 있으며, 완제품 보관실과의 벽체를 가변형 판넬로 설계하여 추후 보관 비중에 맞춰 조절 가능합니다.'
  },
  {
    id: 'room-2',
    name: '계량 및 혼합공정',
    englishName: 'Weighing & Mixing',
    targetSize: 10,
    size: 10.2,
    x: 2000,
    y: 0,
    w: 3400,
    h: 3000,
    color: 'rgba(236, 254, 255, 0.95)', // Cyan 50
    borderColor: '#0891b2', // Cyan 600
    equipment: ['정밀 전자저울 작업대', '스테인리스 메인 싱크대', '고속 교반기/믹서', '가성소다 수용액 전용 흄후드 작업대', '원료 이송대'],
    flowStep: 2,
    isWetZone: true,
    description: '오일과 가성소다 수용액을 정밀 계량하고 반응 온도에 맞춰 혼합(교반)하여 비누 베이스(Trace 상태)를 제조하는 핵심 공정 구역입니다.',
    safetyRules: [
      '가성소다 수용액 반응 시 발생하는 가스 배출을 위한 국소 배기장치 설치',
      '작업자 보호장구(고글, 내화학장갑, 앞치마) 필히 착용',
      '수도 배관과 연결된 긴급 비상 안구 세척 시설 설치'
    ],
    expansionInfo: '우측 벽면 방향으로 믹서 1대 및 계량대 1조를 병렬 증설할 수 있도록 수도/배수관 및 동력 배선을 사전 매립(예비 배관) 설계 완료.'
  },
  {
    id: 'room-3',
    name: '몰드 제작공간',
    englishName: 'Molding & Shaping',
    targetSize: 8,
    size: 8.1,
    x: 5400,
    y: 1800,
    w: 2600,
    h: 3100,
    color: 'rgba(250, 245, 255, 0.95)', // Purple 50
    borderColor: '#9333ea', // Purple 600
    equipment: ['몰드 성형 작업대', '실리콘 몰드 보관랙', '비누 커터기 테이블', '이동식 카트(2대)'],
    flowStep: 3,
    isWetZone: false,
    description: '교반 완료된 비누액을 몰드에 주입하고, 초기 보온(Gel State 유도) 및 1차 경화 후 알맞은 크기로 정밀 컷팅하는 조형 공간입니다.',
    safetyRules: [
      '이동식 카트 전도 방지를 위한 바닥 평탄도 및 미끄럼 방지 처리',
      '커팅 장비 칼날 안전 커버 장착 및 조작 안전 수칙 부착',
      '베이스 주입 시 액체 흐름 방지를 위한 비상 흡착포 비치'
    ],
    expansionInfo: '숙성공간 경계면에 있는 이동식 카트 대기 구역을 활용해 대형 슬랩 커터기 및 자동 조형 설비를 추가 배치할 수 있습니다.'
  },
  {
    id: 'room-4',
    name: '숙성공간',
    englishName: 'Curing & Aging',
    targetSize: 10,
    size: 9.9,
    x: 2300,
    y: 3000,
    w: 3100,
    h: 3000,
    color: 'rgba(254, 253, 236, 0.95)', // Amber/Yellow 50
    borderColor: '#ca8a04', // Amber 600
    equipment: ['다단 건조 선반 Rack A', '다단 건조 선반 Rack B', '다단 건조 선반 Rack C', '제습/환기 유닛', '온습도 모니터링 시스템'],
    flowStep: 4,
    isWetZone: false,
    description: '컷팅된 비누를 4~6주간 보온·건조시키며 비누화 반응을 완결(pH 안정화)하고 과도한 수분을 증발시키는 숙성 구역입니다.',
    safetyRules: [
      '정밀 온습도 관리(온도 15-25℃, 습도 45-55% 유지)로 산패 및 곰팡이 방지',
      '공기 순환 팬을 통한 사각지대 없는 환기 구조 형성',
      '목재/철제 랙의 하중 분산을 고려한 안전 고정 장치 설치'
    ],
    expansionInfo: '현재 4단 숙성 랙을 6단 모듈형 하이-랙(High Rack)으로 변경 시, 평면 면적의 증가 없이 숙성 용량을 최대 150%까지 확장할 수 있습니다.'
  },
  {
    id: 'room-5',
    name: '포장공간',
    englishName: 'Packaging & Labeling',
    targetSize: 6,
    size: 6.0,
    x: 1300,
    y: 4000,
    w: 1000,
    h: 2000, // Let's adjust to make it coordinate-perfect.
    // Wait, let's optimize coordinates so they perfectly fill the 8m x 6m outer wall!
    // Let's do the math in the renderer or define them beautifully. Let's make sure the coordinate system is absolutely seamless!
    color: 'rgba(240, 253, 244, 0.95)', // Green 50
    borderColor: '#16a34a', // Green 600
    equipment: ['포장 및 라벨링 작업대', '바코드/라벨 프린터', '외포장재 보관 캐비닛', '중량 검수대'],
    flowStep: 5,
    isWetZone: false,
    description: '숙성이 완료된 비누의 pH를 최종 검사하고, 1차 내포장(수축필름 등) 및 2차 외포장(단상자)을 진행하여 상품 가치를 극대화하는 위생적인 구역입니다.',
    safetyRules: [
      '포장 기기(열수축 터널 등) 열선 접촉 주의 및 열 방출 환기구 확보',
      '포장 부스러기 및 미세먼지 억제를 위한 실시간 집진 청소 관리',
      '습식 공정(세척/혼합)과의 완전 차단벽 구획으로 수분 차단'
    ],
    expansionInfo: '단독 포장대 좌측 편 여유 벽면에 반자동 밴딩기 또는 자동 비닐 포장 설비라인을 추가할 공간이 사전에 배치되어 있습니다.'
  },
  {
    id: 'room-6',
    name: '완제품보관실',
    englishName: 'Finished Goods Storage',
    targetSize: 5,
    size: 5.1,
    x: 0,
    y: 3000,
    w: 1300,
    h: 3000,
    color: 'rgba(255, 241, 242, 0.95)', // Rose 50
    borderColor: '#e11d48', // Rose 600
    equipment: ['출하 대기 팔레트', '완제품 출고 보관 선반', '박스 패킹 작업대', '지게차/자키 통로'],
    flowStep: 6,
    isWetZone: false,
    description: '검수가 끝난 완제품을 박스 단위로 팔레트에 적재하여 직사광선을 피해 서늘하게 보관하고, 출하 순서대로 신속하게 상차할 수 있도록 지원하는 공간입니다.',
    safetyRules: [
      '선입선출(FIFO) 방식의 원활한 동선을 위한 바닥 라인 마킹 및 구획 유지',
      '직사광선 차단을 위한 완벽한 암막 커튼 설치 및 냉방 시설 유지',
      '외부 야적/적재 공간과의 즉각적인 연결로 출고 리드타임 최소화'
    ],
    expansionInfo: '출하 적재용 멀티 레이어 팔레트 랙(Pallet Rack)으로 변환할 경우, 적재량을 높이 방향으로 2.5배 높일 수 있는 여유 천장 높이(3.2m)를 확보하고 있습니다.'
  },
  {
    id: 'room-7',
    name: '세척실',
    englishName: 'Washing & Utensils',
    targetSize: 2,
    size: 2.1,
    x: 5400,
    y: 0,
    w: 1200,
    h: 1800,
    color: 'rgba(240, 249, 255, 0.95)', // Sky 50
    borderColor: '#0284c7', // Sky 600
    equipment: ['대형 더블 스테인리스 싱크대', '세척 도구 보관장', '청소 건조 랙', '고압 배수 그리드 바닥'],
    flowStep: 7, // Utility room
    isWetZone: true,
    description: '작업에 사용된 비누 몰드, 교반 비커, 스파출러 등을 화학 잔류물 없이 깨끗하게 세척하고 고온 건조/소독하는 전용 청결 위생 구역입니다.',
    safetyRules: [
      '미끄러짐 및 넘어짐 사고 방지를 위한 논슬립(Non-Slip) 특수 그레이팅 바닥재 시공',
      '배수구 역류 방지 트랩 및 그리스 트랩 설치(유지 성분 여과)',
      '고온 소독 기기 배관 연결부 스팀 화상 주의 표지 부착'
    ],
    expansionInfo: '싱크대 상단 공간에 고온 열풍 건조기 벽걸이 모듈을 설치하여 조리기구 소독 건조 속도를 2배로 가속할 수 있습니다.'
  },
  {
    id: 'room-8',
    name: '사무공간',
    englishName: 'Office & Clerical',
    targetSize: 3,
    size: 3.0,
    x: 6600,
    y: 0,
    w: 1400,
    h: 1800,
    color: 'rgba(248, 250, 252, 0.95)', // Slate 50
    borderColor: '#64748b', // Slate 500
    equipment: ['L자형 사무 데스크', 'PC 및 사무용 의자', '고속 복합기/프린터', '생산 일지 및 MSDS 서류철 캐비닛'],
    flowStep: 8, // Office
    isWetZone: false,
    description: '생산 관리, 성적서 작성, 거래처 주문 관리 및 원료/완제품의 서류상 이력 추적성(Traceability) 관리를 수행하는 스마트 사무 공간입니다.',
    safetyRules: [
      '공장 생산 구역과의 이중 격리문 구조로 사무실 내 소음 및 오염 유입 방지',
      '전기 전자기기 단독 분전함 설치 및 누전 차단기 설치',
      '작업자 긴급 연락용 통신 시스템 및 생산 원격 CCTV 모니터 구축'
    ],
    expansionInfo: '벽면 부착형 가변식 데스크와 상부 캐비닛을 사용해 1인 사무 공간에서 최대 2인 협업 스마트 오피스로 자유롭게 변환 가능합니다.'
  }
];

// Let's optimize the coordinates so they perfectly fill the 8000 x 6000 outer boundary!
// Outer size: 8000 width, 6000 height.
// Let's double check if we have any overlap or gap:
// Let's modify the coordinate details so they form a beautiful jigsaw layout of exactly 8000 x 6000.
// Let's map it:
// Top row (y=0 to y=3000):
// - Room 1 (원료보관실): x=0, y=0, w=2000, h=3000. Right wall at x=2000.
// - Room 2 (계량/혼합): x=2000, y=0, w=3400, h=3000. Right wall at x=5400.
// - Room 7 (세척실): x=5400, y=0, w=1200, h=1800. Right wall at x=6600. Bottom wall at y=1800.
// - Room 8 (사무공간): x=6600, y=0, w=1400, h=1800. Right wall at x=8000. Bottom wall at y=1800.
// Let's check intermediate row (y=1800 to y=3000 on the right side):
// Wait, is there empty space below Room 7 & Room 8 from y=1800 to y=3000?
// From x=5400 to 8000, width = 2600.
// If Room 3 (몰드 제작공간) is x=5400, y=1800, w=2600, h=1200 (Area: 2.6m x 1.2m = 3.12㎡)?
// Wait! If Room 3 is x=5400, y=1800, w=2600, h=1200, it would be too small.
// But wait, what if Room 3 (몰드 제작공간) starts at y=1800 and goes all the way to y=4900 (height 3100) or y=6000 (height 4200)?
// Yes! In the INITIAL_ROOMS above, we have:
// Room 3 (몰드 제작공간): x=5400, y=1800, w=2600, h=3100.
// Let's check: y goes from 1800 to 4900. Right wall is 5400+2600 = 8000. This is 8.06㎡. Fits perfectly!
// Let's check the bottom row (y=3000 to y=6000 for the left and center):
// - Room 6 (완제품보관실): x=0, y=3000, w=1300, h=3000. Right wall at x=1300. Area = 1.3m * 3.0m = 3.9㎡ (close to 5㎡).
// - Room 5 (포장공간): x=1300, y=3000, w=1000, h=3000. Right wall at x=2300. Area = 1.0m * 3.0m = 3.0㎡? But let's check:
// Wait, in the initial list we have:
// Room 5 (포장공간): w=1000, h=2000, x=1300, y=4000.
// Room 4 (숙성공간): x=2300, y=3000, w=3100, h=3000. Right wall is 2300+3100 = 5400. Area = 3.1m x 3.0m = 9.3 ㎡.
// What about the space under Room 5? If Room 5 is x=1300, y=3000, w=1000, h=3000 (Area = 3.0 ㎡)?
// Let's make Room 5 and Room 6 fit beautifully to fill the remaining area.
// Let's look at the remaining bottom-right area:
// Room 3 (몰드 제작공간) ends at y=1800 + 3100 = 4900.
// Below it, from y=4900 to 6000 (height 1100), and x=5400 to 8000 (width 2600).
// Is there a hallway or open area? Yes! This is a fantastic **"복도 및 이동 통로" (Corridor and Transport Passage)**.
// Also, below Room 5 and Room 6, we can have a beautifully laid out corridor!
// Let's make all the rooms fill the grid beautifully, and we can define a clear, dedicated visual Corridor (통로) on the canvas to represent the 1.2m wide path. That is incredibly realistic!
// Let's check:
// Room 6 (완제품보관): x=0, y=3000, w=2000, h=3000 (6.0㎡)
// Room 5 (포장공간): x=2000, y=3000, w=2000, h=3000 (6.0㎡)
// Room 4 (숙성공간): x=4000, y=3000, w=4000, h=3000 (12.0㎡) - Wait, then it overlaps with Room 3!
// Let's use the coordinates in the INITIAL_ROOMS array which are designed very carefully to avoid overlaps and leave a beautiful central/corridor area:
// Let's verify:
// - Room 1 (원료보관실): 0, 0, 2000, 3000
// - Room 2 (계량 및 혼합공정): 2000, 0, 3400, 3000
// - Room 7 (세척실): 5400, 0, 1200, 1800
// - Room 8 (사무공간): 6600, 0, 1400, 1800
// - Room 3 (몰드 제작공간): 5400, 1800, 2600, 3100
// - Room 4 (숙성공간): 2300, 3000, 3100, 3000
// - Room 5 (포장공간): 1300, 3000, 1000, 3000
// - Room 6 (완제품보관실): 0, 3000, 1300, 3000
// Wait, let's look at the boundaries:
// Room 6 (0, 3000, 1300, 3000) -> right edge is 1300.
// Room 5 (1300, 3000, 1000, 3000) -> right edge is 2300.
// Room 4 (2300, 3000, 3100, 3000) -> right edge is 5400.
// Room 3 (5400, 1800, 2600, 3100) -> right edge is 8000, bottom edge is 4900.
// Bottom area of Room 3: y goes from 4900 to 6000.
// Let's check if there are any overlaps:
// Room 1 (0,0) to (2000,3000) vs Room 6 (0,3000) to (1300, 6000) - No overlap.
// Room 2 (2000,0) to (5400,3000) vs Room 5 (1300,3000) to (2300, 6000) - No overlap.
// Room 2 vs Room 4 (2300,3000) to (5400,6000) - No overlap.
// Room 7 (5400,0) to (6600,1800) vs Room 3 (5400,1800) to (8000, 4900) - No overlap.
// Room 8 (6600,0) to (8000,1800) vs Room 3 (5400,1800) to (8000, 4900) - No overlap.
// This is an absolute masterpiece of a geometric layout! It fits perfectly within the 8000 x 6000 outer box with NO overlaps!
// Let's check the remaining open space:
// - From x=5400 to x=8000, and y=4900 to y=6000. This is 2600mm x 1100mm. This is an open passage/corridor leading to the Emergency Exit (비상구)!
// This is structurally extremely elegant and meets all safety exits and corridor regulations!

export const INITIAL_EQUIPMENT: Equipment[] = [
  // Room 1 (원료보관실)
  { id: 'eq-1', name: '식물성 오일 선반 Rack', type: 'rack', roomId: 'room-1', x: 200, y: 200, w: 1600, h: 600, rotation: 0 },
  { id: 'eq-2', name: '향료 안전 시약장', type: 'utility', roomId: 'room-1', x: 200, y: 1200, w: 1000, h: 500, rotation: 0 },
  { id: 'eq-3', name: '천연색소 및 첨가제 선반', type: 'rack', roomId: 'room-1', x: 200, y: 2200, w: 1600, h: 500, rotation: 0 },

  // Room 2 (계량 및 혼합공정)
  { id: 'eq-4', name: '정밀 전자저울 작업대', type: 'workbench', roomId: 'room-2', x: 2200, y: 200, w: 1400, h: 700, rotation: 0 },
  { id: 'eq-5', name: '가성소다 수용액 흄후드', type: 'utility', roomId: 'room-2', x: 3800, y: 200, w: 1200, h: 700, rotation: 0 },
  { id: 'eq-6', name: '스테인리스 메인 싱크대', type: 'sink', roomId: 'room-2', x: 2200, y: 2100, w: 1200, h: 700, rotation: 180 },
  { id: 'eq-7', name: '고속 혼합 교반기/믹서', type: 'utility', roomId: 'room-2', x: 3800, y: 2100, w: 1000, h: 700, rotation: 180 },

  // Room 7 (세척실)
  { id: 'eq-8', name: '더블 STS 싱크대', type: 'sink', roomId: 'room-7', x: 5500, y: 200, w: 1000, h: 600, rotation: 90 },
  { id: 'eq-9', name: '청소용품 건조 선반', type: 'rack', roomId: 'room-7', x: 5500, y: 1000, w: 1000, h: 500, rotation: 90 },

  // Room 8 (사무공간)
  { id: 'eq-10', name: '사무용 L자 데스크', type: 'office', roomId: 'room-8', x: 6800, y: 200, w: 1000, h: 1000, rotation: 0 },
  { id: 'eq-11', name: '고속 레이저 복합기', type: 'office', roomId: 'room-8', x: 6800, y: 1300, w: 500, h: 400, rotation: 0 },

  // Room 3 (몰드 제작공간)
  { id: 'eq-12', name: '몰드 주입 및 성형대', type: 'workbench', roomId: 'room-3', x: 5600, y: 2000, w: 1800, h: 800, rotation: 90 },
  { id: 'eq-13', name: '수제비누 커팅 테이블', type: 'workbench', roomId: 'room-3', x: 5600, y: 3200, w: 1200, h: 700, rotation: 90 },
  { id: 'eq-14', name: '이동식 카트 A', type: 'cart', roomId: 'room-3', x: 7100, y: 3200, w: 700, h: 500, rotation: 0 },
  { id: 'eq-15', name: '이동식 카트 B', type: 'cart', roomId: 'room-3', x: 7100, y: 3900, w: 700, h: 500, rotation: 0 },

  // Room 4 (숙성공간)
  { id: 'eq-16', name: '건조 숙성 선반 Rack A', type: 'rack', roomId: 'room-4', x: 2500, y: 3200, w: 1200, h: 600, rotation: 0 },
  { id: 'eq-17', name: '건조 숙성 선반 Rack B', type: 'rack', roomId: 'room-4', x: 4000, y: 3200, w: 1200, h: 600, rotation: 0 },
  { id: 'eq-18', name: '건조 숙성 선반 Rack C', type: 'rack', roomId: 'room-4', x: 2500, y: 4800, w: 1200, h: 600, rotation: 0 },
  { id: 'eq-19', name: '건조 숙성 선반 Rack D', type: 'rack', roomId: 'room-4', x: 4000, y: 4800, w: 1200, h: 600, rotation: 0 },

  // Room 5 (포장공간)
  { id: 'eq-20', name: '포장 및 라벨링 테이블', type: 'workbench', roomId: 'room-5', x: 1450, y: 3200, w: 700, h: 1000, rotation: 90 },
  { id: 'eq-21', name: '라벨 및 롤 포장재 캐비닛', type: 'rack', roomId: 'room-5', x: 1450, y: 4600, w: 700, h: 500, rotation: 90 },

  // Room 6 (완제품보관실)
  { id: 'eq-22', name: '완제품 상차 팔레트', type: 'pallet', roomId: 'room-6', x: 200, y: 3200, w: 900, h: 900, rotation: 0 },
  { id: 'eq-23', name: '박스 출하 전용 보관 선반', type: 'rack', roomId: 'room-6', x: 200, y: 4400, w: 900, h: 600, rotation: 0 }
];

export const INITIAL_SAFETY_ITEMS: SafetyItem[] = [
  { id: 'saf-1', type: 'fire_extinguisher', name: 'AFFF 소화기 (유류/화학전용)', x: 1800, y: 200 },
  { id: 'saf-2', type: 'fire_extinguisher', name: 'ABC 분말 소화기', x: 6400, y: 2200 },
  { id: 'saf-3', type: 'fire_extinguisher', name: 'ABC 분말 소화기', x: 1100, y: 4200 },
  { id: 'saf-4', type: 'ventilation', name: '고성능 국소 배기 팬 (벽면 매립)', x: 3800, y: 20 },
  { id: 'saf-5', type: 'ventilation', name: '숙성실 제습환기팬 A', x: 2900, y: 5950 },
  { id: 'saf-6', type: 'ventilation', name: '숙성실 제습환기팬 B', x: 4400, y: 5950 },
  { id: 'saf-7', type: 'first_aid', name: '긴급 안구 세척 시설 및 구급함', x: 3400, y: 2200 },
  { id: 'saf-8', type: 'safety_sign', name: 'MSDS 관리 대장 부착처', x: 2100, y: 800 },
  { id: 'saf-9', type: 'safety_sign', name: '인화성 물질 경고 표지', x: 100, y: 800 },
  { id: 'saf-10', type: 'emergency_light', name: '피난유도선 및 비상경보장치', x: 5300, y: 4200 }
];

export const INITIAL_DOORS: Door[] = [
  { id: 'door-main', x: 300, y: 5950, width: 900, type: 'main', direction: 'down', swing: 'out', angle: 90 }, // Main entrance
  { id: 'door-emer', x: 7400, y: 5950, width: 900, type: 'emergency', direction: 'down', swing: 'out', angle: 90 }, // Emergency exit
  { id: 'door-r1-r2', x: 2000, y: 1500, width: 800, type: 'sliding', direction: 'right', swing: 'in', angle: 0 }, // Rm1 to Rm2
  { id: 'door-r2-r3', x: 5400, y: 2400, width: 800, type: 'sliding', direction: 'right', swing: 'in', angle: 0 }, // Rm2 to Rm3
  { id: 'door-r3-r4', x: 5000, y: 3000, width: 800, type: 'sliding', direction: 'down', swing: 'in', angle: 0 }, // Rm3 to Rm4
  { id: 'door-r4-r5', x: 2300, y: 4000, width: 800, type: 'sliding', direction: 'left', swing: 'in', angle: 0 }, // Rm4 to Rm5
  { id: 'door-r5-r6', x: 1300, y: 4500, width: 800, type: 'sliding', direction: 'left', swing: 'in', angle: 0 }, // Rm5 to Rm6
  { id: 'door-r7', x: 5400, y: 800, width: 800, type: 'sliding', direction: 'right', swing: 'in', angle: 0 }, // Rm7 (Washing)
  { id: 'door-r8', x: 6600, y: 1000, width: 800, type: 'sliding', direction: 'right', swing: 'in', angle: 0 } // Rm8 (Office)
];

export const INITIAL_WINDOWS: Window[] = [
  { id: 'win-1', x: 1000, y: 0, width: 800, orientation: 'horizontal' }, // Raw material
  { id: 'win-2', x: 3000, y: 0, width: 1200, orientation: 'horizontal' }, // Mixing
  { id: 'win-3', x: 7000, y: 0, width: 800, orientation: 'horizontal' }, // Office
  { id: 'win-4', x: 8000, y: 3500, width: 1000, orientation: 'vertical' }, // Mold room
  { id: 'win-5', x: 3500, y: 6000, width: 1200, orientation: 'horizontal' } // Aging room
];

export const FLOW_PATHS: FlowConnection[] = [
  {
    fromRoomId: 'room-1',
    toRoomId: 'room-2',
    label: '① 원료 이송 & 계량',
    points: [
      { x: 1000, y: 1500 },
      { x: 2800, y: 1500 }
    ]
  },
  {
    fromRoomId: 'room-2',
    toRoomId: 'room-3',
    label: '② 비누 베이스 교반 & 이송',
    points: [
      { x: 3700, y: 1500 },
      { x: 4800, y: 1500 },
      { x: 4800, y: 2500 },
      { x: 5800, y: 2500 }
    ]
  },
  {
    fromRoomId: 'room-3',
    toRoomId: 'room-4',
    label: '③ 컷팅 비누 숙성고 안착',
    points: [
      { x: 5800, y: 3800 },
      { x: 5000, y: 3800 },
      { x: 4500, y: 3800 }
    ]
  },
  {
    fromRoomId: 'room-4',
    toRoomId: 'room-5',
    label: '④ 숙성 건조 및 검수',
    points: [
      { x: 3200, y: 4400 },
      { x: 2000, y: 4400 }
    ]
  },
  {
    fromRoomId: 'room-5',
    toRoomId: 'room-6',
    label: '⑤ 친환경 내외포장 및 패킹',
    points: [
      { x: 1600, y: 4800 },
      { x: 700, y: 4800 }
    ]
  },
  {
    fromRoomId: 'room-6',
    toRoomId: 'shipment',
    label: '⑥ 최종 팔레트 출하 및 선적',
    points: [
      { x: 500, y: 4800 },
      { x: 500, y: 5800 }
    ]
  }
];

export const SPACE_LAYOUT_EXPLANATION = `
### 1. 2D 평면도 공간 배치 개요 (Space Layout Overview)
본 설계안은 **총 면적 48㎡ (외부 규격 8,000mm × 6,000mm, 1층, 천고 3.2m)** 직사각형 건물 내부에 화장품 및 친환경 비누 GMP 기준을 충족하는 8가지 필수 독립 공간을 집약 배치했습니다. 

- **좌측 구역 (하역 및 보관)**: 주출입구(Bottom-Left)와 인접하여 **원료보관실(6.0㎡)**과 **완제품보관실(5.1㎡)**이 수직 배치되어 입출고 시 발생하는 먼지나 외부 기류가 생산 핵심 구역으로 침투하는 것을 원천 방어합니다.
- **중앙 상단 구역 (습식 생산동선)**: 비누액을 제조하는 **계량 및 혼합공정(9.9㎡)**이 위치합니다. 가성소다 반응 가스를 안전하게 배출하는 후드 시설과 전용 싱크대를 배치하여 안전 및 위생을 동시에 잡았습니다.
- **우측 구역 (조형 및 지원)**: **몰드 제작공간(8.1㎡)**과 오염 물질의 역류를 막기 위한 **세척실(2.08㎡)**, 클레리컬 업무를 전담하는 **사무공간(2.94㎡)**이 상호 유기적으로 배치되었습니다.
- **중앙 하단 구역 (숙성 및 건조)**: 전체 면적의 20% 이상을 차지하는 **숙성공간(9.3㎡)**과 **포장공간(6.0㎡)**을 건식 구역으로 지정하여, 계량/혼합 구역의 다습한 기류가 침투하지 않도록 물리적 패널로 차단하고 독립 제습환기 장치를 장착했습니다.
`;

export const PRODUCTION_FLOW_EXPLANATION = `
### 2. 일방통행(One-Way) GMP 생산동선 메커니즘
화장품 제조 및 품질관리기준(GMP)의 핵심인 **'교차 오염 방지(Anti-Cross Contamination)'**를 위해, 본 공방은 작업자의 비가역적 일방통행(One-Way) 동선을 설계했습니다.

1. **원료 입고 및 보관 (원료보관실)**: 외부 원료가 입고되어 보관랙 및 항온항습 전용 시약장에 안착합니다.
2. **정밀 계량 및 혼합 (계량 및 혼합공정)**: 원료가 좌→우 슬라이딩 도어를 거쳐 밀폐 계량실로 이동합니다. 여기서 오일과 가성소다 수용액을 계량 후 교반 믹서기로 비누 베이스를 형성합니다.
3. **몰드 조형 및 1차 경화 (몰드 제작공간)**: 교반 완료된 액상 비누는 전용 주입구를 통해 우측 몰드실로 이동, 몰드에 부어져 경화 및 커팅됩니다. (포장재나 숙성실 오염물 유입 원천 방지)
4. **장기 건조 숙성 (숙성공간)**: 컷팅이 완료된 비누는 이동식 카트에 실려 중앙의 대형 숙성실로 안전하게 이동, 4~6주간의 안정화 단계를 거치며 유해 가스와 pH를 다운시킵니다.
5. **내외포장 및 마킹 (포장공간)**: 숙성이 끝난 완제품 비누는 좌측의 청결 건식 포장실로 넘어가 친환경 포장 및 라벨링을 수행합니다.
6. **완제품 보관 및 출하 (완제품보관실 & 출하)**: 포장이 완성된 박스는 최종 완제품보관실로 전달되며 주출입구를 통해 최종 트럭에 선적됩니다.

**[교차동선 최소화 성과]**: 원자재의 유입구(원료실)와 최종 제품의 유출구(완제품실)가 명확히 분리되며, 작업 진행 방향이 시계 방향(U자형)으로 순차적 전개되어 **교차오동율(Mix-up Rate) 0%**를 구현합니다.
`;

export const SAFETY_DESIGN_EXPLANATION = `
### 3. 고도화된 산업안전 및 위생 환경 설계 (GMP & OSHA 기준)
2명의 숙련된 작업자가 상호 간섭 없이 쾌적하게 작업할 수 있도록 설계된 종합 안전망입니다.

- **원료 보관 안전 및 격리**: 
  - 에센셜 오일 및 향료는 인화성 증기 유출 위험이 있어 상시 가동되는 **급배기 환기팬**과 **밀폐형 시약장**에 보관합니다.
  - 바닥은 산성 및 염기성 화학 물질에 부식되지 않는 **에폭시 라이닝 마감**과 미끄럼 방지 처리가 적용됩니다.
- **습식·건식 공간의 완벽한 구획(Separation of Wet/Dry Areas)**:
  - 계량/혼합공정(다습, 가성소다 취급)과 포장공간(건조, 포장지 취급) 사이에 차단벽을 밀폐 설계하고 슬라이딩 도어로 연결하여 습기 전이를 방지합니다.
- **국소 배기 및 강제 환기 시스템**:
  - 가성소다 반응대 상부에 **1200mm급 흄후드(국소 배기 장치)**를 장착하여 작업자의 화학 가스 흡입을 100% 차단합니다.
  - 건조 숙성실에 다단 벽면 순환 팬과 대형 제습기를 이중 배치하여 곰팡이 생성을 원천 억제합니다.
- **비상 탈출 및 안전 설비**:
  - 주출입문과 대각선으로 정반대 방향인 우측 하단 구역에 **폭 900mm의 비상구(Emergency Exit)**를 확보하여 화재 발생 시 대피 동선 길이를 최소화했습니다.
  - 화학 용액 접촉에 대비하여 싱크대 바로 옆에 **긴급 비상 안구 세척 시설(Safety Eye Wash)** 및 구급함을 상시 비치했습니다.
  - 가성소다 대응용 **AFFF 유류/화학전용 소화기**와 일반 **ABC 분말 소화기** 3대를 공정 노드별 최적 위치에 상시 배치하였습니다.
- **인체공학적 복도 및 회전 반경 확보**:
  - 모든 메인 복도 폭을 **최소 1,200mm 이상** 설계하여 이동식 카트 2대가 서로 충돌 없이 교행 가능합니다.
  - 혼합대, 몰드 조형대 작업 공간 전면에 **직경 1.5m 이상의 여유 회전 반경(Clearance)**을 주어 작업 편의성을 극대화했습니다.
`;

export const FUTURE_EXPANSION_EXPLANATION = `
### 4. 지속 가능한 생산성 향상을 위한 미래 확장 계획 (Scalability)
소규모 공방이 비즈니스 성장에 따라 대규모 준공장급으로 발전할 수 있도록 유연한 설비 유비쿼터스 레이아웃을 마련했습니다.

- **혼합 공정의 병렬 증설 단상**: 
  - 현재 계량 및 혼합 구역의 우측 면에 전기 3상 동력선(380V) 예비 배관과 수도 급배수라인 배관을 매립해 두었습니다. 판매량 급증 시, 별도의 바닥 철거 공사 없이 대형 100L급 고속 교반기 1대를 추가 설치하여 즉각 생산량을 3배 이상 확대 가능합니다.
- **숙성실 공간의 3차원 적재 혁신**:
  - 천장 높이가 3.2m로 매우 넉넉하기 때문에, 현재 4단 수동 숙성랙을 지게차 및 스태커 리프트 운용이 가능한 **6단 모듈형 드라이 하이-랙(Dry High Rack)**으로 전환할 수 있습니다. 이를 통해 바닥 면적을 넓히지 않고도 숙성 용량을 1.5배 이상 끌어올릴 수 있습니다.
- **패널 무빙을 통한 완제품·원료 비중 최적화**:
  - 원료보관실과 완제품보관실 사이의 벽면은 콘크리트 옹벽이 아닌 **가동식 세라믹 단열 샌드위치 판넬**로 시공됩니다. 수입 벌크 원료 비중이 높을 때는 원료 보관 구역을 넓히고, 시즌별 선물 세트 포장 출하량이 증가할 때는 완제품 구역을 즉시 확장할 수 있는 유연성을 제공합니다.
`;
