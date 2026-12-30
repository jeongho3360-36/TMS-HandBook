/* =====================================================================
   TMS업무수첩 — 내용 데이터 파일
   화면 코드(index.html)는 건드리지 않고, 이 파일만 고치면 내용이 바뀝니다.

   ※ 실제 시험 절차·법적 판정 기준은 임의로 만들지 않았습니다.
     빈 배열 [] 로 남은 칸은 화면에 "자료 입력 예정"으로 표시됩니다.
     실제 자료를 확인한 뒤 채워 넣으세요.

   글자 강조: <b>강조할 글자</b>
   ===================================================================== */
window.TMS_DATA = {

  /* ----------------------------------------------------------------
     1) 준비물 — 시험 종류별
        ready:false 이면 "준비 중"으로 표시
        photo: images 폴더의 사진 파일 (없으면 '사진 자리'로 표시)
     ---------------------------------------------------------------- */
  prep: [
    {
      id: "dust",
      name: "먼지",
      ready: true,
      items: [
        { text: "먼지 여지 8개", sub: "1~5번 샘플용, 6~8번 블랭크용", photo: "images/dust-filter.jpg" },
        { text: "먼지 샘플러 KXD-502", photo: "images/dust-sampler.jpg" },
        { text: "도관", sub: "HCl용과 비교·확인 필요", photo: "images/tube.jpg" },
        { text: "프로브", sub: "굴뚝 내경 파악 후 길이 결정", photo: "images/probe.jpg" },
        { text: "프로브 거치대", photo: "images/probe-stand.jpg" },
        { text: "임핀저 박스", photo: "images/impinger-box.jpg" },
        { text: "먼지 노즐", photo: "images/dust-nozzle.jpg" },
        { text: "보루 가방", photo: "images/bag.jpg" },
        { text: "얼음 · 아이스박스", sub: "배출가스 냉각용", photo: "images/icebox.jpg" },
        { text: "릴선", sub: "전원 연결용", photo: "images/reel-cord.jpg" }
      ]
    },
    {
      id: "flow",
      name: "유속",
      ready: true,
      items: [
        { text: "휴대용 현장유속계 VOT-05D", photo: "images/vot-05d.jpg" },
        { text: "노트북", photo: "images/laptop.jpg" },
        { text: "연결 케이블", sub: "유속계 ↔ 노트북 (RS232 시리얼, 9핀)", photo: "images/cable.jpg" },
        { checkId: 50, text: "USB-RS232 변환 케이블", sub: "노트북 USB ↔ RS232", photo: "images/usb-rs232.jpg" },
        { checkId: 3, text: "프로브", photo: "images/flow-probe.jpg" },
        { checkId: 4, text: "도관", photo: "images/flow-tube.jpg" },
        { checkId: 5, text: "릴선", sub: "전원 연결용", photo: "images/reel-cord.jpg" }
      ]
    },
    {
      id: "gas",
      name: "가스상",
      ready: true,
      items: [
        { text: "PG350A [Horiba]", sub: "휴대용 가스분석기", photo: "images/pg350a.jpg" },
        { text: "노트북", photo: "images/laptop.jpg" },
        { text: "연결 케이블", sub: "분석기 ↔ 노트북" },
        { text: "테프론 튜브", photo: "images/teflon-tube.jpg" },
        { text: "고무 튜브 (여분)", photo: "images/rubber-tube.jpg" },
        { text: "공구 가방", photo: "images/bag.jpg" }
      ]
    },
    {
      id: "hcl",
      name: "염화수소(HCl)",
      ready: true,
      // 일반·출장 체크 기록 보존을 위해 기존 checkId는 순서를 바꿔도 유지합니다.
      items: [
        { checkId: 0, text: "시료채취장치 KXC-60", photo: "images/kxc-60.jpg" },
        { checkId: 1, text: "도관 (HCl용)", photo: "images/hcl-tube.jpg" },
        { checkId: 13, text: "HCl용 임핀저", photo: "images/hcl-impinger.jpg" },
        { checkId: 2, text: "프로브", sub: "앞단: 유리섬유 교체한 것 / 후단: 유리관으로 연결된 것", photo: "images/hcl-probe.jpg" },
        { checkId: 11, text: "프로브 거치대", photo: "images/probe-stand.jpg" },
        { checkId: 12, text: "HCl용 거치대", photo: "images/hcl-stand.jpg" },
        { checkId: 3, text: "얼음 및 아이스박스", photo: "images/hcl-icebox.jpg" },
        { checkId: 4, text: "증류수 2통", photo: "images/distilled-water.jpg" },
        { checkId: 5, text: "흡수액 10개", sub: "25 mL × 10", photo: "images/hcl-absorbent.jpg" },
        { checkId: 6, text: "BLK 흡수액 3개", sub: "50 mL × 3 (바탕시료)", photo: "images/hcl-blank.jpg" },
        { checkId: 7, text: "실리카겔 흡수병", photo: "images/silica-bottle.jpg" },
        { checkId: 8, text: "보루 가방", photo: "images/bag.jpg" },
        { checkId: 9, text: "히터", photo: "images/heater.jpg" },
        { checkId: 10, text: "릴선", sub: "전원 연결용", photo: "images/reel-cord.jpg" }
      ]
    },
    {
      id: "integ",
      name: "통합시험",
      ready: true,
      items: [
        { text: "노트북", photo: "images/laptop.jpg" },
        { text: "RS232 시리얼 케이블", sub: "D-sub 9핀 암-암", photo: "images/cable.jpg" },
        { text: "USB-RS232 변환 케이블", sub: "노트북 USB ↔ RS232", photo: "images/usb-rs232.jpg" }
      ]
    },
    {
      id: "newsite-docs",
      name: "통합·정도확인 자료",
      ready: true,
      layout: "list",   // 사진 없이 묶음별 목록으로 표시
      source: "2026.11.4. 이정헌 작성 「통합시험 및 정도확인시험에 필요한 자료목록」",
      items: [
        { group: "인허가 서류", text: "대기배출시설 설치 허가(신고)증", sub: "통합법 + 권역법",
          detail: ["용량, 연료, 방지시설, 배출시설 등이 동일한지 확인"] },
        { group: "인허가 서류", text: "고형연료 사용시설 신고필증", sub: "필요시" },
        { group: "인허가 서류", text: "대기 인허가 제출 서류", sub: "지자체에 설치 허가 시 제출했던 서류",
          detail: ["예시) 대기 관련 처리용량계산서, 공정도", "용량, 연료, 방지시설, 배출시설 등이 동일한지 확인"] },
        { group: "인허가 서류", text: "물질수지 분석표", sub: "대기배출시설 및 방지시설 관계" },

        { group: "사업장 운영 자료", text: "CleanSYS 사업장 관리카드", sub: "굴뚝 상·하부 높이, 단면적 등 수치 확인" },
        { group: "사업장 운영 자료", text: "배출가스 (예상)수분량 산출 근거",
          detail: ["예시) 정상가동 시 자가측정기록부 최근 3회치, 물질수지도"] },
        { group: "사업장 운영 자료", text: "대기 자가측정기록부", sub: "정상가동 자료, 최소 3회 이상 권장" },
        { group: "사업장 운영 자료", text: "주요 공정 설명서",
          detail: ["공정도는 원료/연료 → 배출시설 → 방지시설 → 굴뚝까지 가능한 상세한 자료"] },

        { group: "굴뚝·유속", text: "I·D Fan 사양서", sub: "유속 Range 산정 (최대유속 <b>1.2~1.5배</b>)",
          detail: [
            "최대유속은 실제온도 상태(Actual)의 유속으로 확인. Standard 상태는 온도보정 필요",
            "I·D Fan 사양서의 ㎥/min은 Actual 상태임",
            "유속 산정 근거 우선순위: <b>I·D팬 → 방지시설 용량 → 굴뚝설계 사양</b>"
          ] },
        { group: "굴뚝·유속", text: "굴뚝(연도) 대표점 산출근거", sub: "자체 양식",
          detail: [
            "대기오염공정시험기준 ES 01301.1 3.3.1 『측정점의 선정』에 따라 각 지점의 동압(차압)을 측정한 성적서",
            "측정점 선정, 유속분포 등 확인"
          ] },
        { group: "굴뚝·유속", text: "관련 도면", sub: "굴뚝 상세도면 · Probe 상세도면",
          detail: [
            "<b>굴뚝 상세도면</b>: 배출가스 인입구(높이·넓이), 측정기 설치위치 높이(<b>8D·2D / 2D·0.5D</b>), 굴뚝 총 높이·직경 확인 가능한 승인도면 (측정기기 회사 도면 X)",
            "측정기 설치위치의 플랫폼 규격, 굴뚝에서 각 측정기기의 설치 높이",
            "<b>Probe 상세도면</b>: 굴뚝 내 Probe 삽입깊이·삽입각도 확인 가능한 설치 도면 (먼지, 가스상, 유량계, 온도계 모두)"
          ] },

        { group: "측정기기", text: "측정기기 형식승인서", sub: "앞·뒤쪽 전부 · 유효기간 <b>10년</b> 확인",
          detail: [
            "Range 확인 — 오염물질: 배출허용기준 <b>2~10배</b> (농도 2배 초과 시 <b>5~10배</b>)",
            "Range 확인 — 유속: 최대유속 <b>1.2~1.5배</b>, 최소범위 <b>5 m/s</b>"
          ] },
        { group: "측정기기", text: "측정기기 정도검사기록부", sub: "해당 기기에 한함",
          detail: [
            "형식승인서와 범위 일치 확인",
            "7월 1일 전 형식승인 기기: 형식승인 Range 범위 이내로 사용 가능",
            "7월 1일 이후 형식승인 기기: 그 Range로만 사용",
            "피토우관 유속계 차압센서 교체(측정범위 변경), 전처리 설비 교체 시 정도검사 필요"
          ] },
        { group: "측정기기", text: "측정기기 제품성적서", sub: "QA report, Calibration sheet 등",
          detail: [
            "피토우관식 유속계: 피토우 성적서 + <b>온도계 교정성적서 필수</b>",
            "초음파식 유속계: 온도계 성적서 불필요"
          ] },
        { group: "측정기기", text: "표준가스 검정성적서", sub: "N₂ 제외 · 측정범위의 <b>80~90%</b>" },
        { group: "측정기기", text: "측정기기 매뉴얼" }
      ]
    },
    { id: "etc", name: "기타", ready: false, items: [] }
  ],

  /* ----------------------------------------------------------------
     2) 시험방법
        group: 시험 종류(목록에서 묶는 이름)
        favorite:true 이면 홈의 '자주 찾는 시험'에 표시
        아래 8개 칸은 아코디언으로 펼쳐집니다.
     ---------------------------------------------------------------- */
  methods: [
    {
      id: "dust-sampling", group: "상대정확도시험", name: "먼지 시료채취",
      summary: "굴뚝 배출가스 중 먼지 채취",
      purpose: [],
      equipment: ["준비물 페이지의 '먼지' 목록 참고"],
      checks: [
        "여지를 측정 전 <b>105℃에서 2시간 이상</b> 건조한다.",
        "굴뚝 내경을 미리 파악해 프로브 길이를 결정한다.",
        "임핀저 구성 — 1·2번: 물 100g / 3번: 빈 병 / 4번: 실리카겔 200~300g",
        "도관이 HCl용과 맞는지 비교·확인한다."
      ],
      steps: [
        "프로브를 거치대에 고정하고 노즐을 장착한다.",
        "임핀저 박스를 연결하고 샘플러(KXD-502)를 준비한다.",
        "배출가스를 얼음으로 <b>20℃ 이하</b>로 냉각하며 채취한다.",
        "1~5번 여지로 시료를 채취하고, 6~8번 여지는 블랭크로 둔다."
      ],
      criteria: [],
      cautions: [
        "여지는 <b>상대습도 50% 이상</b>인 질량측정실에서 <b>2분 이상 노출 금지</b>.",
        "여지 건조는 <b>105℃·2시간 이상</b> 반드시 지킬 것.",
        "배출가스는 얼음으로 <b>20℃ 이하</b>로 냉각해 채취."
      ],
      references: []
    },
    {
      id: "hcl-sampling", group: "상대정확도시험", name: "염화수소(HCl) 시료채취",
      summary: "자료 입력 예정",
      purpose: [], equipment: ["준비물 페이지의 'HCl' 목록 참고"], checks: [], steps: [], criteria: [], cautions: [], references: []
    }
  ],

  /* ----------------------------------------------------------------
     2-1) 출장 — 업무 유형 (색상 · 연결할 시험방법)
          methods: 위 methods 의 id. 출장 상세에서 '관련 시험방법'으로 표시
     ---------------------------------------------------------------- */
  tripTypes: [
    { id: "test",    name: "시험 및 검사", color: "#2677BD", methods: [], prep: ["integ", "newsite-docs"] },
    { id: "support", name: "기술지원",     color: "#EA8A1A", methods: [] },
    { id: "equip",   name: "장비점검",     color: "#16A34A", methods: [] },
    { id: "leave",   name: "연휴·연가",    color: "#DC2626", methods: [] },
    { id: "etc",     name: "기타 업무",    color: "#78899A", methods: [] }
  ],

  /* ----------------------------------------------------------------
     2-2) 출장 — 측정 항목 (준비물 · 시험방법 연결)
          prep: 위 prep 의 id → 출장별 준비물 체크리스트로 연결
          methods: 위 methods 의 id
     ---------------------------------------------------------------- */
  measureItems: [
    { id: "dust", name: "먼지",          prep: "dust", methods: ["dust-sampling"] },
    { id: "flow", name: "유량(유속)",    prep: "flow", methods: [] },
    { id: "hcl",  name: "염화수소(HCl)", prep: "hcl",  methods: ["hcl-sampling"] },
    { id: "gas",  name: "가스상",         prep: "gas",  methods: [] },
    { id: "sox",  name: "황산화물(SOx)",  prep: "gas",  methods: [] },
    { id: "nox",  name: "질소산화물(NOx)", prep: "gas", methods: [] },
    { id: "co",   name: "일산화탄소(CO)", prep: "gas",  methods: [] },
    { id: "etc",  name: "기타",          prep: "etc",  methods: [] }
  ],

  /* ----------------------------------------------------------------
     2-3) 먼지 시료채취 계산기 — 팀 기록지(엑셀)와 같은 식을 씁니다.
          equipment: 장비를 고르면 오리피스 계수(ΔH@)·DGM 보정계수(Yd)가 자동 입력
          nozzles  : 보유 노즐 내경(mm). 노즐 추천에 사용
     ---------------------------------------------------------------- */
  dust: {
    cp: 0.822,          // 피토관 계수 기본값
    dhMax: 40,          // ΔH 상한 (mmH2O)
    minVstd: 400,       // 최소 건가스 채취량 (L)
    isoMin: 90, isoMax: 110,
    pointMinutes: 12.5  // 지점당 채취 시간 기본값 (분)
  },
  equipment: [
    { id: "남부권-2019-1", model: "KXD-502",  serial: "A1911437", checked: "2025-04-28", orifice: 50.1, dgm: 1.0 },
    { id: "남부권-2021-1", model: "KXD-502",  serial: "A2102184", checked: "2025-04-02", orifice: 47.1, dgm: 1.0 },
    { id: "남부권-2021-2", model: "KXD-502",  serial: "A2102226", checked: "2025-04-02", orifice: 47.5, dgm: 1.0 },
    { id: "남부권-2021-3", model: "KXD-502",  serial: "A2102228", checked: "2025-04-28", orifice: 47.6, dgm: 1.0 },
    { id: "남부권-2017-1", model: "KXC572-0", serial: "1704070",  checked: "2025-06-13", orifice: 47.8, dgm: 1.0 }
  ],
  nozzles: [2.89, 3.05, 3.13, 3.15, 3.2, 3.75, 3.77, 3.87, 4.35, 4.51, 4.55, 4.8, 5.2, 5.34, 5.36,
            6.13, 6.14, 6.15, 6.4, 6.85, 6.97, 7.12, 7.55, 7.61, 7.68, 7.69, 8, 8.5, 8.77, 9.15, 9.5, 9.59, 9.6],

  /* ----------------------------------------------------------------
     3) 업무자료
        link: 열 주소 (비워 두면 '링크 입력 예정')
     ---------------------------------------------------------------- */
  /* ----------------------------------------------------------------
     2-3) 업무 가이드 (시스템 사용법 · 절차 체크리스트)
          sections : 접고 펴는 설명 카드 (items 의 글에는 <b> 등 간단한 태그 가능)
          procedures: 단계별 체크리스트 (체크 상태는 폰에만 저장됨)
          ※ 사업장 이름·담당자 같은 정보는 이 파일이 공개되므로 넣지 않습니다.
     ---------------------------------------------------------------- */
  guides: [
    {
      id: "total",
      name: "총량관리 시스템 사용법",
      sub: "총량 사업장 행정사항",
      sections: [
        { title: "총량관리 기본사항", icon: "target", open: true, items: [
          "<b>대상 기준(연간)</b>: NOx 4톤, SO₂ 4톤, TSP(먼지) 0.2톤",
          "배출허용총량은 <b>5년마다</b> 연도별로 구분해 할당한다.",
          "<b>활동도</b>: 연료 사용량, 원료 사용량 또는 제품 생산량. 최근 5년 평균을 '할당계수 단위량'이라 한다."
        ]},
        { title: "월간 배출량 제출·마감", icon: "calendar", items: [
          "매월 <b>25일 전</b>까지 월간 배출량 제출을 확인한다.",
          "<b>TMS가 없는 총량 사업장</b>: 마감 메뉴 → 사업장 전체선택 → '마감시작' 클릭 → 배출량 제출",
          "총량비대상 사업장은 TMS 배출량을 제출하지 않는다.",
          "일간 배출량 마감 대상 사업장이 따로 있으니 담당 자료로 확인한다."
        ]},
        { title: "총량 대상 사업장 특례", icon: "scale", items: [
          "「대기환경보전법」 제35조 <b>기본부과금 면제</b> — 「대기관리권역법 시행령」 제23조제1항",
          "「대기환경보전법」 제41조 <b>황함유기준 미적용</b> — 시행령 제23조제2항",
          "「대기환경보전법」 제16조 배출허용기준 <b>130%까지 완화</b>(3종 사업장) — 「대기관리권역법」 제19조제2항, 시행규칙 제19조"
        ]},
        { title: "자가측정 결과로 배출량 산정", icon: "sigma", items: [
          "배출계수·단위배출량 방식이 어려울 때 「대기환경보전법」 제39조 자가측정 결과로 산정한다.",
          "월배출량(kg) = 농도(ppm) × 유량(Sm³/hr) × 월 가동시간(hr) × <span class=\"need\">10⁻⁶ 확인 필요</span> × 분자량 ÷ 22.4",
          "농도는 소수점 둘째 자리까지 적용한다.",
          "자료가 2회 이상이면 가중평균으로 산정한다."
        ]},
        { title: "발생량 산정 검토 방법", icon: "sigma", items: [
          "근거: 「대기환경보전법 시행규칙」 제43조 및 [별표 10]",
          "시간당 발생량 = 배출계수 × 시간당 최대 연료사용량",
          "연간 발생량 = 시간당 발생량 × 일일 가동시간 × 연간 가동일수 × 10⁻⁶",
          "허가증 기재값과 비교해 오차율을 확인한다. (예: 0.3672 vs 0.3673 ton/yr → 약 0.018%)"
        ]}
      ],
      procedures: [
        { id: "add", name: "신규 배출구 추가", sub: "기존 사업장에 배출구만 추가", steps: [
          { t: "[관리자모드] 배출구코드(번호) 생성", n: ["사업장관리 → 배출구관리 → 번호 중복체크 → 저장"] },
          { t: "측정항목 추가", n: ["할당검토서를 참고해 측정항목 판단"] },
          { t: "활동도관리 → 신규", n: ["배출구·활동도·단위 선택", "배출계수 값, 배출량과 발생량이 맞는지 확인", "조회가 안 되면 질의 및 민원 요청으로 활동도 추가 요청"] },
          { t: "시설관리", n: ["배출시설 및 방지시설 추가"] },
          { t: "할당 신청 및 조회", n: ["배출시설 추가로 할당량 기입"] }
        ], extra: "기존에 없는 사업장이면 먼저: ① [관리자모드] 사업장기본정보관리 → 사업장ID 생성 → 사업장코드 중복체크 → 정보 입력 ② [1차검증자모드] 사업장정보변경 → 변경 등록 및 승인 ③ 사업장기본정보관리 → 기본정보 입력. 이후는 위 단계를 그대로 진행." },
        { id: "del", name: "폐쇄 배출구 삭제", sub: "폐쇄한 배출구를 시스템에서 삭제", steps: [
          { t: "폐쇄 일자 확인 및 재할당", n: ["폐쇄한 달의 다음 달부터 연말까지 남은 달수 비례분 취소", "다음 연도부터 할당기간 마지막 연도까지는 전부 취소", "예) 11월 말일 폐쇄 → 1년치 ÷ 12 × 11 재할당"] },
          { t: "활동도관리", n: ["적용종료월에 해당 년월 입력, 증빙자료 저장"] },
          { t: "배출구관리", n: ["권역행정종료일자 기입, 근거자료 남기기", "내부결재 먼저 → 「굴뚝TMS전송제외 보고」 (청에서 보내줬다면 생략 가능)"] }
        ], warn: { title: "○월 마감 주의", text: "배출구관리를 닫아버리면 대체자료에서 보이지 않습니다. 시스템 조정 날짜가 ○월을 넘어 ○월 자료가 수신 중이면, ○월 자료를 모두 대체자료로 넣고 마감을 돌린 뒤에 끊어야 합니다." } }
      ]
    }
  ],

  docs: [
    { id: "std",    name: "대기오염공정시험기준",       icon: "book",   items: [
      { id: "std-1", title: "대기오염공정시험기준 원문", link: "" }
    ]},
    { id: "rule",   name: "굴뚝자동측정기기 관련 규정", icon: "scale",  items: [
      { id: "rule-1", title: "관련 법령·고시", link: "" }
    ]},
    { id: "manual", name: "측정기기별 매뉴얼",         icon: "wrench", items: [
      { id: "manual-1", title: "먼지 샘플러 KXD-502 매뉴얼", link: "" }
    ]},
    { id: "form",   name: "현장 업무 서식",            icon: "file",   items: [] },
    { id: "trouble",name: "장비 오류 및 조치 사례",     icon: "alert",  items: [] }
  ]
};
