import type {
  ClashIssue,
  DebaterProfile,
  FeedPost,
  RankRow,
  Weekday,
} from "../types";
import { moreIssues } from "./moreIssues";

const roundMeta = [
  { index: 1 as const, title: "주장", detail: "60초 입론", seconds: 60 },
  { index: 2 as const, title: "반박", detail: "45초 상호공방", seconds: 45 },
  { index: 3 as const, title: "결론", detail: "30초 요약", seconds: 30 },
];

export const weekdays: Array<{ day: Weekday; topicKo: string }> = [
  { day: "월", topicKo: "경제" },
  { day: "화", topicKo: "테크" },
  { day: "수", topicKo: "사회" },
  { day: "목", topicKo: "문화" },
  { day: "금", topicKo: "글로벌" },
];

const coreIssues: ClashIssue[] = [
  {
    id: "robot-tax",
    day: "월",
    clashLabel: "월요 경제",
    topic: "economy",
    topicEn: "ECONOMY",
    topicKo: "경제",
    date: "2026.09.28",
    issueNo: 184,
    title: "AI 도입 기업에 대한 '로봇세(Robot Tax)' 부과, 정당한가?",
    prompt:
      "생산성 혁신에 대한 징벌적 과세인가, 아니면 실업 복지망을 위한 불가피한 재원인가?",
    proPercent: 54,
    conPercent: 46,
    proPoint: "복지 재원 확충",
    conPoint: "혁신 저해·경쟁력 저하",
    debateCount: 1289,
    averageScore: 86.4,
    briefingTitle: "AI 기업 로봇세(Robot Tax) 도입 논쟁",
    summary: {
      B1: "자동화로 일자리가 줄면, 로봇을 쓰는 회사에 세금을 걷어 실업 복지를 채우자는 주장입니다. 반대쪽은 그 세금이 혁신을 막고 회사를 해외로 내보낼 수 있다고 봅니다.",
      B2: "자동화로 인한 일자리 감소를 보완하기 위해 로봇 설비에 세금을 부과하자는 주장이 제기됨. 반면 기업의 혁신 동력을 꺾고 해외 이전을 부추길 수 있다는 반론 팽팽.",
      C1: "자동화로 인한 일자리 감소를 보완하기 위해 로봇 설비에 세금을 부과하자는 주장이 제기됨. 반면 기업의 혁신 동력을 꺾고 해외 이전을 부추길 수 있다는 반론 팽팽. 핵심은 세원이 노동소득에서 자본생산성으로 이동할 때, 재훈련 재원을 누가 부담하는가입니다.",
    },
    keywords: ["Automation surplus", "Displaced workers", "Innovation penalty"],
    conDefense:
      "“로봇세는 생산성에 대한 징벌이자 글로벌 경쟁력 후퇴”임을 방어하세요!",
    statsEvidence:
      "OECD 2025 보고서: '자동화 고위험 직군은 전체 14%에 달하나, 인공지능 기반 설비 투자가 이뤄진 국가의 GDP 성장률은 비도입국 대비 평균 2.1%p 높음. 섣부른 로봇세 도입 시 역외 기술자본 유출 위험 38% 증가.'",
    hintDirection:
      "발언 팁: '기계 자체에 세금을 매기는 것은 19세기 러다이트 운동의 변형에 불과합니다. 세금 징벌 대신 신산업 고용 창출 세제 혜택과 기업 자율 재교육 바우처 연계' 논리를 펼쳐보세요. (추천 표현: 'Rather than penalizing efficiency, we should incentivize retraining programs through general corporate tax incentives.')",
    rounds: [
      {
        ...roundMeta[0],
        aiRole: "AI CONTENDER (찬성 측 입론)",
        aiLine:
          "Robots replace blue-collar workers permanently. Without taxation, our social safety nets will collapse. How will your side fund retraining programs?",
        userRole: "MY TURN (반대 측 발언 중...)",
        userLine:
          "Taxing robots is essentially penalizing productivity. It will force tech companies to relocate to jurisdictions without such burdens, destroying even more jobs in the long term.",
      },
      {
        ...roundMeta[1],
        aiRole: "AI CONTENDER (찬성 측 반박)",
        aiLine:
          "If labor income tax falls by 30%, who pays for unemployment insurance? A robot tax is merely replacing a shrinking tax base created by automation.",
        userRole: "MY TURN (반대 측 반박 중...)",
        userLine:
          "A domestic robot tax does not save revenue. It pushes corporate headquarters abroad and leaks total taxable profits. We should broaden corporate profit taxation, not machine ownership.",
      },
      {
        ...roundMeta[2],
        aiRole: "AI CONTENDER (찬성 측 결론)",
        aiLine:
          "Productivity gains must directly fund the workers they displace. If capital takes all the rewards while labor takes all the risks, democracy fails.",
        userRole: "MY TURN (반대 측 결론 중...)",
        userLine:
          "Fund worker transition from the broader economic growth that AI fosters, not by erecting tariffs on technology that will leave our nation behind in the global race.",
      },
    ],
  },
  {
    id: "open-source-ai",
    day: "화",
    clashLabel: "화요 테크",
    topic: "tech",
    topicEn: "TECH",
    topicKo: "테크",
    date: "2026.09.29",
    issueNo: 185,
    title: "초거대 AI 모델의 오픈소스 공개 규제 법안, 필요한가?",
    prompt:
      "공개가 보안 검증을 넓히는가, 아니면 위험 모델의 확산을 방치하는가?",
    proPercent: 48,
    conPercent: 52,
    proPoint: "독점 견제",
    conPoint: "위험 모델 확산",
    debateCount: 864,
    averageScore: 84.1,
    briefingTitle: "초거대 AI 오픈소스 공개 규제",
    summary: {
      B1: "큰 AI 모델을 누구나 받게 하면 점검이 쉬워진다는 쪽과, 위험한 기술이 퍼진다는 쪽이 맞섭니다.",
      B2: "오픈소스는 보안 감사를 민주화하지만, 가중치 공개는 악용 속도를 높일 수 있습니다. 공개 범위와 책임 주체가 쟁점입니다.",
      C1: "오픈소스는 보안 감사를 민주화하지만, 가중치 공개는 악용 속도를 높일 수 있습니다. 규제 문턱을 누구의 모델에 두느냐가 시장 구조를 바꿉니다.",
    },
    keywords: ["Model weights", "Security audit", "Incumbent monopoly"],
    conDefense:
      "“코드 공개 제한은 독점 기업의 해자만 높인다”는 반대 입장을 방어하세요!",
    statsEvidence:
      "MIT & Stanford AI Index: '오픈 웨이트 모델의 82%는 전 세계 비영리 연구진의 보안 취약점 선제 발견에 기여함. 빅테크 폐쇄형 모델의 독점적 시장 점유율은 이미 71%에 달해 개방형 생태계 없이는 기술 민주화 불가능.'",
    hintDirection:
      "발언 팁: '폐쇄가 능사가 아닙니다. 인터넷 프로토콜과 리눅스처럼 오픈소스를 통한 집단지성 감사가 보안 홀을 막는 최선의 방법'임을 부각하세요. (추천 표현: 'Closed models fail silently behind corporate NDAs. Open weights allow millions of researchers to stress-test vulnerabilities before attackers do.')",
    rounds: [
      {
        ...roundMeta[0],
        aiRole: "AI CONTENDER (규제 찬성)",
        aiLine:
          "Open weights let any malicious actor strip safety guardrails in minutes. A strict licensing wall is the only practical brake against cyber warfare.",
        userRole: "MY TURN (반대 측 발언 중...)",
        userLine:
          "Open-sourcing AI democratizes security audits. Restricting code only benefits monopolistic incumbents who want to construct artificial moats.",
      },
      {
        ...roundMeta[1],
        aiRole: "AI CONTENDER (규제 찬성)",
        aiLine:
          "Audits do not matter if a catastrophic bioweapon synthesis model is leaked on Torrent over a single weekend. Prevention must precede retrospective auditing.",
        userRole: "MY TURN (반대 측 반박 중...)",
        userLine:
          "History shows that security through obscurity always fails. The best defense against rogue AI is a global decentralized community equipped with open research tools.",
      },
      {
        ...roundMeta[2],
        aiRole: "AI CONTENDER (규제 찬성)",
        aiLine:
          "Draw the line at trillion-parameter frontier models. We can protect academia while preventing weapon-grade compute from walking out the front door.",
        userRole: "MY TURN (반대 측 결론 중...)",
        userLine:
          "Regulate harmful deployment and unlawful malicious use, never criminalize scientific knowledge and computational weights themselves.",
      },
    ],
  },
  {
    id: "night-hagwon",
    day: "수",
    clashLabel: "수요 사회",
    topic: "society",
    topicEn: "SOCIETY",
    topicKo: "사회",
    date: "2026.09.30",
    issueNo: 186,
    title: "아동 놀 권리를 위한 야간 학원 교습 제한, 정당한가?",
    prompt: "쉼의 권리를 지키는 규제인가, 사교육 선택을 막는 과잉 개입인가?",
    proPercent: 61,
    conPercent: 39,
    proPoint: "놀 권리 보장",
    conPoint: "교육 선택 제한",
    debateCount: 742,
    averageScore: 83.6,
    briefingTitle: "야간 학원 교습 제한 논쟁",
    summary: {
      B1: "밤늦게까지 학원에 가면 아이들이 쉴 시간이 없습니다. 제한해야 한다는 쪽과, 가족이 선택할 일이라는 쪽이 있습니다.",
      B2: "야간 교습 제한은 아동의 쉼과 수면을 지키자는 규제입니다. 반대는 부모의 교육권과 학원 시장의 선택을 침해한다고 봅니다.",
      C1: "야간 교습 제한은 아동의 쉼과 수면을 지키자는 규제입니다. 반대는 부모의 교육권과 학원 시장의 선택을 침해한다고 봅니다. 실효는 단속 범위와 예외 조항에 달려 있습니다.",
    },
    keywords: ["Right to play", "Curfew on tutoring", "Parental choice"],
    conDefense:
      "“교습 시간 제한은 공교육 공백을 메우는 선택까지 막는다”는 반대 입장을 방어하세요!",
    statsEvidence:
      "한국청소년정책연구원 설문: '밤 10시 학원 심야교습 제한 이후 고액 불법 음성 개인과외 및 스터디카페 심야학습 비율 29% 증가. 학원만 단속해서는 수면권이 확보되지 않는 풍선효과 입증.'",
    hintDirection:
      "발언 팁: '학원 셔터만 내린다고 아이들의 입시 불안이 사라지지 않습니다. 오히려 음성화된 불법 과외로 사교육비 격차만 커지므로, 공교육 정상화와 평가 체계 개편이 선행되어야 함'을 주장하세요.",
    rounds: [
      {
        ...roundMeta[0],
        aiRole: "AI CONTENDER (제한 찬성)",
        aiLine:
          "A 12-year-old child studying until 11 p.m. is not exercising personal choice. The hyper-competitive market is robbing their formative childhood.",
        userRole: "MY TURN (반대 측 발언 중...)",
        userLine:
          "A coercive curfew punishes hardworking families without addressing the root cause: an outdated university admissions bottleneck that forces parents to supplement inadequate school education.",
      },
      {
        ...roundMeta[1],
        aiRole: "AI CONTENDER (제한 찬성)",
        aiLine:
          "Sleep and psychological rest are fundamental human rights. Regulation is the only civilized tool to halt the mutually destructive tutoring arms race.",
        userRole: "MY TURN (반대 측 반박 중...)",
        userLine:
          "Arbitrary curfews merely trigger balloon effects—spurring expensive underground private tutoring that widens the inequality divide against working-class students.",
      },
      {
        ...roundMeta[2],
        aiRole: "AI CONTENDER (제한 찬성)",
        aiLine:
          "Protect the evening for our children. Healthy sleep is the foundation of cognitive development; ambition can wait until sunrise.",
        userRole: "MY TURN (반대 측 결론 중...)",
        userLine:
          "Protect children by reforming curriculum standards and expanding public extracurricular programs, not through police checks at hagwon doors.",
      },
    ],
  },
  {
    id: "k-content-levy",
    day: "목",
    clashLabel: "목요 문화",
    topic: "culture",
    topicEn: "CULTURE",
    topicKo: "문화",
    date: "2026.10.01",
    issueNo: 187,
    title: "글로벌 스트리밍의 K-콘텐츠 수익 국내 환수, 정당한가?",
    prompt: "창작 생태계의 재투자인가, 플랫폼 성장을 막는 이중 과세인가?",
    proPercent: 57,
    conPercent: 43,
    proPoint: "창작 재투자",
    conPoint: "플랫폼 위축",
    debateCount: 510,
    averageScore: 81.2,
    briefingTitle: "K-콘텐츠 수익 환수 논쟁",
    summary: {
      B1: "한국 작품으로 번 돈의 일부를 국내 창작에 다시 쓰게 하자는 주장과, 그렇게 하면 플랫폼이 투자를 줄일 수 있다는 주장이 있습니다.",
      B2: "글로벌 플랫폼 매출의 국내 환수는 창작 재원이라는 찬성론과, 투자 유인을 깎는 추가 부담이라는 반대론이 맞섭니다.",
      C1: "글로벌 플랫폼 매출의 국내 환수는 창작 재원이라는 찬성론과, 투자 유인을 깎는 추가 부담이라는 반대론이 맞섭니다. 과세 기준이 매출인지 현지 이익인지가 협상의 핵심입니다.",
    },
    keywords: ["Local reinvestment", "Platform levy", "Creative pipeline"],
    conDefense:
      "“수익 환수 의무는 다음 시즌 투자부터 줄인다”는 반대 입장을 방어하세요!",
    statsEvidence:
      "콘텐츠진흥원 조사: '글로벌 OTT 플랫폼의 국내 콘텐츠 총 투자액은 연간 8,000억 원 이상으로 전년 대비 22% 신장. 프랑스식 强制 부과금 도입 시 투자 편수를 최소 30% 감축 검토 중이라는 제작사 설문.'",
    hintDirection:
      "발언 팁: '강제 징수 형태의 부과금은 글로벌 자본을 다른 아시아 국가(일본, 대만)로 유출시키는 역효과를 낳습니다. IP 수익 공유 계약 협상권 보장이 정답'이라는 논리를 제시하세요.",
    rounds: [
      {
        ...roundMeta[0],
        aiRole: "AI CONTENDER (환수 찬성)",
        aiLine:
          "Blockbuster Korean shows generate billions abroad while local creators get paid flat production fees. A mandatory cultural levy must recycle profits into local creators.",
        userRole: "MY TURN (반대 측 발언 중...)",
        userLine:
          "Imposing a punitive levy on gross revenues rather than net profits will simply prompt global streaming services to shift their massive production budgets to rival Asian hubs.",
      },
      {
        ...roundMeta[1],
        aiRole: "AI CONTENDER (환수 찬성)",
        aiLine:
          "European nations like France already enforce strict local reinvestment quotas. Why should Korea allow its world-class creators to be treated as cheap subcontracted labor?",
        userRole: "MY TURN (반대 측 반박 중...)",
        userLine:
          "The solution lies in empowering writers and directors with statutory residual rights in contractual bargaining, not in creating a bureaucratic government fund that distorts market vitality.",
      },
      {
        ...roundMeta[2],
        aiRole: "AI CONTENDER (환수 찬성)",
        aiLine:
          "If the global audience is consuming Korean culture, the financial foundation sustaining our artistic community must be fortified by statute.",
        userRole: "MY TURN (반대 측 결론 중...)",
        userLine:
          "Sustainable creative growth is fueled by voluntary global capital and competitive intellectual property ownership, never by protectionist taxes.",
      },
    ],
  },
  {
    id: "cbam",
    day: "금",
    clashLabel: "금요 글로벌",
    topic: "global",
    topicEn: "GLOBAL",
    topicKo: "글로벌",
    date: "2026.10.02",
    issueNo: 188,
    title: "탄소국경세(CBAM), 공정한 기후 규칙인가?",
    prompt: "탄소 누출을 막는 장치인가, 신흥국 수출을 막는 무역장벽인가?",
    proPercent: 44,
    conPercent: 56,
    proPoint: "탄소 누출 방지",
    conPoint: "신흥국 장벽",
    debateCount: 933,
    averageScore: 85.0,
    briefingTitle: "탄소국경세 도입 논쟁",
    summary: {
      B1: "탄소를 많이 쓰는 수입품에 세금을 매기면 규제를 피한 생산이 줄어듭니다. 반대로 가난한 수출국에는 벽이 됩니다.",
      B2: "탄소국경세는 역외 이전으로 빠지는 배출을 가격에 넣자는 제도입니다. 신흥국은 같은 규칙을 발전 단계가 다른 나라에 적용하는 장벽으로 봅니다.",
      C1: "탄소국경세는 역외 이전으로 빠지는 배출을 가격에 넣자는 제도입니다. 신흥국은 같은 규칙을 발전 단계가 다른 나라에 적용하는 장벽으로 봅니다. 면제와 수익의 환류 방식이 정당성을 가릅니다.",
    },
    keywords: ["Carbon leakage", "Border adjustment", "Common but differentiated"],
    conDefense:
      "“탄소국경세는 기후 정책의 이름을 빌린 보호무역이다”라는 반대 입장을 방어하세요!",
    statsEvidence:
      "UNCTAD 보고서: 'EU 탄소국경조정제도(CBAM) 전면 시행 시 개발도상국의 대유럽 철강·알루미늄 수출 비용이 최대 18% 증가할 것으로 추산되며, 선진국 대비 녹색 전환 자금 지원은 미미함.'",
    hintDirection:
      "발언 팁: '기후 정의(Climate Justice)와 차등적 책임 원칙을 무시하고 국경세만 징수하는 것은 역사적 탄소 배출 주범국들의 사다리 걷어차기'임을 논증하세요.",
    rounds: [
      {
        ...roundMeta[0],
        aiRole: "AI CONTENDER (도입 찬성)",
        aiLine:
          "Without a border carbon tariff, heavy manufacturers will simply offshore dirty smokestacks to unregulated regions. Border adjustment is environmental integrity, not protectionism.",
        userRole: "MY TURN (반대 측 발언 중...)",
        userLine:
          "Western nations industrialized by burning coal for two centuries. Forcing developing countries to pay identical carbon costs without technology transfer is blatant green protectionism.",
      },
      {
        ...roundMeta[1],
        aiRole: "AI CONTENDER (도입 찬성)",
        aiLine:
          "The planet does not negotiate with historical grievances. Equal carbon pricing for equal products is the only mathematical way to reach net-zero by 2050.",
        userRole: "MY TURN (반대 측 반박 중...)",
        userLine:
          "Then return 100% of the collected border revenues back to the exporting nations as clean energy transition grants. Keeping those tariffs inside Europe proves it is fiscal opportunism.",
      },
      {
        ...roundMeta[2],
        aiRole: "AI CONTENDER (도입 찬성)",
        aiLine:
          "Global emissions demand universal pricing. A single standard compels every sovereign nation to decarbonize their industrial grid.",
        userRole: "MY TURN (반대 측 결론 중...)",
        userLine:
          "True climate leadership requires cooperative green financing, not unilateral economic sanctions disguised as environmental virtue.",
      },
    ],
  },
  {
    id: "remote-work",
    day: "월",
    clashLabel: "선택 토론 · 노동",
    topic: "labor",
    topicEn: "LABOR",
    topicKo: "노동",
    date: "2026.10.05",
    issueNo: 189,
    title: "주 2회 원격 재택근무권의 법적 의무화, 찬성하는가?",
    prompt: "근로자의 일-가정 양립과 생산성 제고인가, 기업의 경영권과 협업 저해인가?",
    proPercent: 58,
    conPercent: 42,
    proPoint: "삶의 질·통근 절감",
    conPoint: "협업 저하·업종 차별",
    debateCount: 620,
    averageScore: 87.1,
    briefingTitle: "재택근무 청구권 법제화 논쟁",
    summary: {
      B1: "사무직 근로자가 주 2회 집에서 일할 권리를 법으로 정하자는 주장과, 회사마다 상황이 다르니 강제하면 안 된다는 주장이 맞섭니다.",
      B2: "원격근무 청구권은 통근 피로를 줄이고 육아와 삶의 균형을 돕지만, 제조업 등 현장직과의 형평성 및 소통 효율 문제가 제기됩니다.",
      C1: "영국과 네덜란드식 유연근무 청구권을 도입할 것인가, 기업의 경영권 자율에 맡길 것인가가 쟁점입니다. 직무 특성과 보안 인프라가 관건입니다.",
    },
    keywords: ["Right to remote work", "Commuting penalty", "Workplace equity"],
    conDefense:
      "“업무 형태의 일률적 법제화는 제조업과의 상대적 박탈감과 협업 비효율을 부른다”는 입장을 방어하세요!",
    statsEvidence:
      "한국경영자총협회 조사: '국내 대기업 100개사 대상 설문 결과, 강제적 재택근무 도입 시 신입사원 온보딩 및 부서 간 즉흥적 협업 생산성이 평균 18% 감소했다고 응답.'",
    hintDirection:
      "발언 팁: '재택이 불가능한 현장 근로자 및 소상공인과의 위화감, 기업 자율성 침해를 지적하고 세제 지원을 통한 자율 유도가 바람직함'을 주장하세요.",
    rounds: [
      {
        ...roundMeta[0],
        aiRole: "AI CONTENDER (의무화 찬성)",
        aiLine:
          "Workers spend hours in congested commutes every day. Mandating a right to work remotely twice a week revitalizes family life and slashes carbon footprints.",
        userRole: "MY TURN (반대 측 발언 중...)",
        userLine:
          "Mandating remote work by state decree ignores organizational realities. Factory workers, healthcare personnel, and service staff cannot work from home, creating severe social friction.",
      },
      {
        ...roundMeta[1],
        aiRole: "AI CONTENDER (의무화 찬성)",
        aiLine:
          "Just because blue-collar jobs require presence does not justify holding office workers hostage at office desks. Flexibility improves mental retention and overall productivity.",
        userRole: "MY TURN (반대 측 반박 중...)",
        userLine:
          "Spontaneous innovation and mentorship occur when people share physical space. Companies should decide their own culture, not follow rigid statutory one-size-fits-all mandates.",
      },
      {
        ...roundMeta[2],
        aiRole: "AI CONTENDER (의무화 찬성)",
        aiLine:
          "Flexibility is the future of labor. The law must prevent toxic presenteeism from dragging modern societies backward.",
        userRole: "MY TURN (반대 측 결론 중...)",
        userLine:
          "Encourage flexibility through market incentives and infrastructure grants, never through inflexible legal mandates that tie managers' hands.",
      },
    ],
  },
  {
    id: "ai-admissions",
    day: "화",
    clashLabel: "선택 토론 · 교육",
    topic: "education",
    topicEn: "EDUCATION",
    topicKo: "교육",
    date: "2026.10.06",
    issueNo: 190,
    title: "대입 에세이 및 과제에 생성형 AI 활용 전면 허용, 타당한가?",
    prompt: "새로운 인지 도구의 조기 학습인가, 학생의 고유한 사고력 마비인가?",
    proPercent: 41,
    conPercent: 59,
    proPoint: "미래 역량 함양",
    conPoint: "사고력·공정성 훼손",
    debateCount: 780,
    averageScore: 88.5,
    briefingTitle: "입시 과제 생성형 AI 허용 논쟁",
    summary: {
      B1: "학교 과제에 AI를 쓰게 하면 AI 다루는 능력이 늘어난다는 쪽과, 글쓰기와 생각하는 힘을 잃게 된다는 쪽이 충돌합니다.",
      B2: "생성형 AI는 계산기처럼 필수 도구가 될 것이라는 찬성과, 평가의 공정성과 학생 본인의 비판적 사고력을 갉아먹는다는 반대가 팽팽합니다.",
      C1: "입시 서류에서 AI 작성 글을 완벽히 감별하는 기술이 부재한 상황에서, 활용 가이드라인과 구술 면접 비중 조정이 주요 쟁점으로 떠오릅니다.",
    },
    keywords: ["Cognitive crutch", "Prompt literacy", "Academic integrity"],
    conDefense:
      "“기초 사고 훈련 없이 AI에 의존하면 학생들의 비판적 사고력이 퇴화한다”는 입장을 방어하세요!",
    statsEvidence:
      "Nature Human Behaviour 2025: '초기 작문 교육 단계에서 LLM을 전면 허용한 학생 그룹은 스스로 반론을 구성하는 메타인지 테스트에서 비사용 그룹 대비 23% 낮은 성취도를 보임.'",
    hintDirection:
      "발언 팁: '계산기를 쓰기 전에 구구단을 배우듯, 자신의 뇌로 논리를 세우는 기초 문해력이 없으면 AI가 내놓은 거짓 정보(환각)도 검증하지 못함'을 핵심 골자로 삼으세요.",
    rounds: [
      {
        ...roundMeta[0],
        aiRole: "AI CONTENDER (허용 찬성)",
        aiLine:
          "Generative AI is the modern calculator. Banning AI essays in college admissions only disadvantages honest students while penalizing future-ready digital literacy.",
        userRole: "MY TURN (반대 측 발언 중...)",
        userLine:
          "College essays are designed to evaluate personal character, voice, and introspective reasoning. Outsourcing that cognitive struggle to an algorithm destroys the very purpose of admissions.",
      },
      {
        ...roundMeta[1],
        aiRole: "AI CONTENDER (허용 찬성)",
        aiLine:
          "The modern workplace already requires advanced AI prompting. Evaluating how effectively a teenager collaborates with AI is far more relevant than testing raw memorization.",
        userRole: "MY TURN (반대 측 반박 중...)",
        userLine:
          "Before students learn to use a calculator, they must learn fundamental arithmetic. Banning AI during formative evaluations protects their capacity for independent critical thought.",
      },
      {
        ...roundMeta[2],
        aiRole: "AI CONTENDER (허용 찬성)",
        aiLine:
          "Detection software is hopelessly unreliable and falsely accuses minority students. We must embrace the technology openly rather than policing ghostwriters.",
        userRole: "MY TURN (반대 측 결론 중...)",
        userLine:
          "Shift assessments to in-person oral defense and interactive Socratic dialogue, but never legitimize anonymous machine generated narratives as authentic personal truth.",
      },
    ],
  },
  {
    id: "space-mining",
    day: "수",
    clashLabel: "선택 토론 · 과학",
    topic: "global",
    topicEn: "GLOBAL",
    topicKo: "과학·글로벌",
    date: "2026.10.07",
    issueNo: 191,
    title: "민간 기업의 달·소행성 자원 소유권 인정, 정당한가?",
    prompt: "민간 자본의 우주 개척 가속인가, 우주 공유 자산의 약탈적 독점인가?",
    proPercent: 51,
    conPercent: 49,
    proPoint: "민간 투자 활성화",
    conPoint: "우주 자원 독점화",
    debateCount: 430,
    averageScore: 82.3,
    briefingTitle: "민간 우주 자원 채굴권 논쟁",
    summary: {
      B1: "우주선 보낸 회사가 달의 광물을 가질 수 있어야 투자가 는다는 쪽과, 우주는 인류 모두의 것이라는 쪽이 맞섭니다.",
      B2: "1967년 우주조약의 영유권 금지 조항과 2015년 미국 상업우주법의 자원 소유권 인정 조항 사이의 법적 충돌이 쟁점입니다.",
      C1: "희토류와 헬륨3 등 전략 자원을 선점하는 국가 및 메가코퍼레이션의 독점 패권이 미래 지정학적 갈등의 뇌관이 될 수 있습니다.",
    },
    keywords: ["Outer Space Treaty", "Asteroid extraction", "Commons heritage"],
    conDefense:
      "“선착순 우주 자원 소유권은 소수 독점 기업의 우주 식민지화로 이어진다”는 입장을 방어하세요!",
    statsEvidence:
      "NASA & 하버드 천체물리학 연구소: '소행성 16 프시케 하나에 매장된 철과 니켈의 가치만 10조 달러로 추정. 국제적 분배 협약 없이 소유권 인정 시 상위 3개 우주기업이 전 지구 금속 공급망의 65% 장악 가능.'",
    hintDirection:
      "발언 팁: '심해저 해양법 조약처럼 우주 자원은 인류 공동의 유산(Common Heritage of Mankind)으로 관리되어야 하며, 선착순 사유화는 우주 무기화와 신제국주의 경쟁을 부름'을 논증하세요.",
    rounds: [
      {
        ...roundMeta[0],
        aiRole: "AI CONTENDER (소유 인정 찬성)",
        aiLine:
          "Space exploration costs trillions. If private pioneers cannot legally own the water ice and rare earth metals they extract, no investor will fund our leap to Mars.",
        userRole: "MY TURN (반대 측 발언 중...)",
        userLine:
          "The Outer Space Treaty clearly states outer space is not subject to national appropriation. Granting private ownership creates an unregulated wild west where trillion-dollar corporations colonize planetary commons.",
      },
      {
        ...roundMeta[1],
        aiRole: "AI CONTENDER (소유 인정 찬성)",
        aiLine:
          "Fishing in international waters does not violate maritime law; you own the fish once caught. Mining an asteroid does not claim the celestial body itself, only the excavated minerals.",
        userRole: "MY TURN (반대 측 반박 중...)",
        userLine:
          "Fish reproduce organically; celestial asteroid reserves and lunar ice deposits are strictly finite. Unilateral ownership lets a handful of tech titans monopolize strategic resources essential for human survival.",
      },
      {
        ...roundMeta[2],
        aiRole: "AI CONTENDER (소유 인정 찬성)",
        aiLine:
          "Without private profit incentives, humanity will remain chained to a dying cradle on Earth. Ambition requires property rights.",
        userRole: "MY TURN (반대 측 결론 중...)",
        userLine:
          "Establish an equitable International Lunar Authority to license and distribute mining royalties universally, before billionaire cartels turn the cosmos into their private feudal estate.",
      },
    ],
  },
  {
    id: "vegan-cafeteria",
    day: "목",
    clashLabel: "선택 토론 · 환경",
    topic: "society",
    topicEn: "ENVIRONMENT",
    topicKo: "환경·사회",
    date: "2026.10.08",
    issueNo: 192,
    title: "공공기관 및 학교 급식의 '채식·대체육 선택제' 의무화, 찬성하는가?",
    prompt: "탄소 저감과 동물권 보장인가, 개인의 식습관 강제와 예산 낭비인가?",
    proPercent: 63,
    conPercent: 37,
    proPoint: "탄소 배출 저감",
    conPoint: "예산 부담·선택권 침해",
    debateCount: 512,
    averageScore: 84.7,
    briefingTitle: "공공 급식 비건 선택제 의무화",
    summary: {
      B1: "학교나 관공서에서 고기 없는 식단을 고를 수 있게 법으로 정하자는 주장과, 반찬 투정이나 예산 낭비라는 주장이 충돌합니다.",
      B2: "축산업의 탄소 배출을 줄이고 건강과 동물권을 지키자는 찬성과, 급식비 인상 및 대다수 비채식인의 기호 침해라는 반론이 맞섭니다.",
      C1: "대체 단백질 가공식품의 단가와 알레르기 안전성, 조리 인력의 부담이 지자체 조례 제정의 주요 쟁점입니다.",
    },
    keywords: ["Plant-based dining", "Dietary freedom", "Livestock emissions"],
    conDefense:
      "“획일적 채식 의무화는 급식 단가를 올리고 성장기 학생들의 영양 불균형을 부를 수 있다”는 입장을 방어하세요!",
    statsEvidence:
      "국립농업과학원 분석: '대체육 급식 시범학교 운영 결과, 고기 모방 가공육의 단가는 일반 돈육 대비 1.7배 비쌌으며, 학생 잔반율은 34% 증가해 오히려 음식물 쓰레기 탄소 배출이 상쇄됨.'",
    hintDirection:
      "발언 팁: '강제적 의무화보다 로컬푸드 기반 균형 잡힌 저탄소 식단 권장, 학생 자율 투표 존중'을 대안으로 제시하세요.",
    rounds: [
      {
        ...roundMeta[0],
        aiRole: "AI CONTENDER (의무화 찬성)",
        aiLine:
          "Livestock farming produces more greenhouse gases than all transportation combined. Ensuring a plant-based option in institutional cafeterias is a bare minimum ecological responsibility.",
        userRole: "MY TURN (반대 측 발언 중...)",
        userLine:
          "A mandatory legal decree drives up institutional catering budgets and often results in mass food waste from rejected ultra-processed imitation meat patties.",
      },
      {
        ...roundMeta[1],
        aiRole: "AI CONTENDER (의무화 찬성)",
        aiLine:
          "It is a choice option, not a compulsory diet for everyone. Vegetarians and climate-conscious citizens currently face dietary exclusion every single day in public spaces.",
        userRole: "MY TURN (반대 측 반박 중...)",
        userLine:
          "In small public schools with single kitchens, preparing dual bespoke menus stresses understaffed kitchen personnel and diverts critical funds away from primary educational resources.",
      },
      {
        ...roundMeta[2],
        aiRole: "AI CONTENDER (의무화 찬성)",
        aiLine:
          "Institutional procurement transforms supply chains. If public kitchens lead the way, healthy plant-based food becomes affordable for the entire community.",
        userRole: "MY TURN (반대 측 결론 중...)",
        userLine:
          "Promote climate education and seasonal local produce voluntarily, rather than legislating ideological dietary mandates across public cafeterias.",
      },
    ],
  },
  {
    id: "digital-forget",
    day: "금",
    clashLabel: "선택 토론 · 법률",
    topic: "society",
    topicEn: "SOCIETY",
    topicKo: "법률·디지털",
    date: "2026.10.09",
    issueNo: 193,
    title: "미성년 시절 SNS 기록의 '영구 삭제 의무화(디지털 잊힐 권리)', 정당한가?",
    prompt: "철없던 과오로부터의 구제인가, 표현의 자유와 공적 알 권리 침해인가?",
    proPercent: 67,
    conPercent: 33,
    proPoint: "청소년 낙인 방지",
    conPoint: "알 권리·역사 왜곡",
    debateCount: 890,
    averageScore: 89.2,
    briefingTitle: "미성년 디지털 잊힐 권리 강화",
    summary: {
      B1: "어릴 때 올린 글이나 사진 때문에 나중에 취업이나 인생에 불이익을 받지 않게 지워줘야 한다는 쪽과, 지우면 사기나 범죄 기록도 숨길 수 있다는 쪽이 맞섭니다.",
      B2: "청소년기 충동적인 게시글에 대한 플랫폼 삭제 의무 부과는 재기 기회를 주지만, 학교폭력 가해 기록 은폐나 알 권리 침해 논란이 공존합니다.",
      C1: "포털과 SNS 플랫폼에 본인 요청 시 제3자의 스크랩이나 댓글까지 강제 블라인드 처리하도록 할 경우, 표현의 자유와 검열 논쟁이 불붙습니다.",
    },
    keywords: ["Right to be forgotten", "Youth digital footprint", "Public record"],
    conDefense:
      "“무분별한 과거 영구 삭제는 학교폭력·디지털 범죄 기록 세탁으로 악용될 위험이 크다”는 입장을 방어하세요!",
    statsEvidence:
      "방송통신위원회 실태조사: '지우개 서비스(아동·청소년 디지털 잊힐 권리) 신청 건수의 18%가 타인에 대한 명예훼손, 악플, 학교폭력 관련 분쟁 게시글이었으며, 증거 인멸 및 기록 세탁 논란 빈발.'",
    hintDirection:
      "발언 팁: '철없던 개인 일상과 중대한 타인 가해 기록을 엄격히 구분해야 하며, 플랫폼에 일방적 삭제 권한을 주면 공익 고발과 언론 자유가 위축됨'을 주장하세요.",
    rounds: [
      {
        ...roundMeta[0],
        aiRole: "AI CONTENDER (삭제 의무화 찬성)",
        aiLine:
          "A rash tweet written by a 14-year-old child should not haunt their university admission or employment twenty years later. The internet never forgets, but humans must be allowed to mature.",
        userRole: "MY TURN (반대 측 발언 중...)",
        userLine:
          "Unconditional digital erasure can easily be weaponized to scrub records of severe cyberbullying, sexual harassment, and hate speech, denying victims their right to justice.",
      },
      {
        ...roundMeta[1],
        aiRole: "AI CONTENDER (삭제 의무화 찬성)",
        aiLine:
          "Underage minds lack complete prefrontal cortex maturity. Corporate algorithms monetize teenage vulnerability forever unless the law provides a clean digital slate.",
        userRole: "MY TURN (반대 측 반박 중...)",
        userLine:
          "Mandating platforms to delete third-party archives and journalistic reports grants corporations sweeping censorship powers, enabling powerful figures to rewrite their adolescent misconduct.",
      },
      {
        ...roundMeta[2],
        aiRole: "AI CONTENDER (삭제 의무화 찬성)",
        aiLine:
          "Redemption is a core principle of restorative juvenile justice. We must grant the next generation the freedom to start anew.",
        userRole: "MY TURN (반대 측 결론 중...)",
        userLine:
          "Protect personal privacy through de-indexing search engines, but preserve verifiable public accountability rather than enforcing historical amnesia.",
      },
    ],
  },
];

export const issues: ClashIssue[] = [...coreIssues, ...moreIssues];

export const feedPosts: FeedPost[] = [
  {
    id: "ken",
    initial: "K",
    name: "Ken_Debater",
    tier: "DIAMOND I",
    score: 94.2,
    stance: "pro",
    topic: "economy",
    topicKo: "경제",
    title: "로봇세 부과로 기본소득 펀드를 조성해야 합니다",
    duration: "00:48",
    quote:
      "Without taxing automation, labor income tax revenues will collapse by 30% within a decade...",
    agree: 342,
    disagree: 89,
    comments: 58,
  },
  {
    id: "sarah",
    initial: "S",
    name: "Sarah_Logic",
    tier: "PLATINUM II",
    score: 89.5,
    stance: "con",
    topic: "tech",
    topicKo: "테크",
    title: "초거대 AI 모델의 오픈소스 공개 규제 법안",
    duration: "00:36",
    quote:
      "Open-sourcing AI democratizes security audits. Restricting code only benefits monopolistic incumbents.",
    agree: 210,
    disagree: 145,
    comments: 34,
  },
  {
    id: "eunbin",
    initial: "E",
    name: "Eunbin_Ko",
    tier: "GOLD I",
    score: 91.0,
    stance: "pro",
    topic: "society",
    topicKo: "사회",
    title: "아동 놀 권리 보장을 위한 야간 학원 교습 제한",
    duration: "00:41",
    quote:
      "A nightly tutoring curfew gives children their evenings back. The market will not volunteer that hour.",
    agree: 188,
    disagree: 96,
    comments: 27,
  },
  {
    id: "mina",
    initial: "M",
    name: "Mina_Park",
    tier: "GOLD II",
    score: 86.7,
    stance: "con",
    topic: "culture",
    topicKo: "문화",
    title: "스트리밍 수익 환수는 다음 제작비부터 깎습니다",
    duration: "00:29",
    quote:
      "A revenue levy sounds like culture policy and lands as a smaller slate next year.",
    agree: 121,
    disagree: 133,
    comments: 19,
  },
  {
    id: "leo",
    initial: "L",
    name: "Leo_Han",
    tier: "PLATINUM I",
    score: 90.4,
    stance: "con",
    topic: "global",
    topicKo: "글로벌",
    title: "탄소국경세는 기후를 빙자한 관세입니다",
    duration: "00:52",
    quote:
      "Border carbon fees protect northern factories unless the money flows back to the exporters.",
    agree: 256,
    disagree: 174,
    comments: 41,
  },
];

export const weeklyRanks: RankRow[] = [
  { rank: 1, name: "Sophia_Deb", score: 98.8, tier: "마스터 I", record: "210전", winRate: "81.4%" },
  { rank: 2, name: "Arthur_K", score: 97.1, tier: "마스터 II", record: "188전", winRate: "79.6%" },
  { rank: 3, name: "David_Logic", score: 96.4, tier: "다이아몬드 I", record: "164전", winRate: "77.1%" },
  { rank: 4, name: "Marcus_A", score: 95.2, tier: "다이아몬드 III", record: "142전", winRate: "78.2%" },
  { rank: 12, name: "나 (Eunbin)", score: 91.4, tier: "골드 II", record: "38전 29승", winRate: "76.3%", isMe: true },
  { rank: 13, name: "Elena_R", score: 90.8, tier: "골드 II", record: "50전", winRate: "74.0%" },
];

export const allTimeRanks: RankRow[] = [
  { rank: 1, name: "Sophia_Deb", score: 99.2, tier: "마스터 I", record: "640전", winRate: "80.1%" },
  { rank: 2, name: "David_Logic", score: 97.8, tier: "마스터 II", record: "512전", winRate: "76.4%" },
  { rank: 3, name: "Arthur_K", score: 97.4, tier: "마스터 II", record: "498전", winRate: "78.0%" },
  { rank: 4, name: "Marcus_A", score: 96.1, tier: "다이아몬드 II", record: "430전", winRate: "75.5%" },
  { rank: 28, name: "나 (Eunbin)", score: 92.6, tier: "골드 II", record: "38전 29승", winRate: "76.3%", isMe: true },
  { rank: 29, name: "Elena_R", score: 92.1, tier: "골드 II", record: "50전", winRate: "74.0%" },
];

export const defaultProfile: DebaterProfile = {
  nameKo: "고은빈",
  nameEn: "Eunbin Ko",
  age: 24,
  initial: "EB",
  tier: "Gold II",
  mmr: 1420,
  streakDays: 4,
  played: 38,
  wins: 29,
  losses: 9,
  bestScore: 94.8,
  grade: "A+",
  level: "B2",
  isOnboarded: false,
  stats: [
    { label: "논리 전개력 (Logic)", value: 92 },
    { label: "즉흥 순발력 (Agility)", value: 88 },
    { label: "시사 어휘력 (Lexicon)", value: 95 },
  ],
  history: [
    { id: "h1", topicKo: "경제", title: "로봇세 도입 논쟁", result: "승리", score: 94, rp: 38 },
    { id: "h2", topicKo: "테크", title: "오픈소스 AI 규제", result: "승리", score: 88, rp: 21 },
    { id: "h3", topicKo: "글로벌", title: "탄소국경세", result: "패배", score: 79, rp: -12 },
  ],
  cards: [
    { id: "stat", icon: "📊", name: "자료 인용", unlocked: true, equipped: true, description: "토론 주제 맞춤 통계/보고서 인용" },
    { id: "hint", icon: "💡", name: "발언 힌트", unlocked: true, equipped: true, description: "핵심 반박 논리 및 추천 문장 가이드" },
    { id: "time", icon: "⏳", name: "시간 +15초", unlocked: true, equipped: true, description: "즉시 발언 제한 시간 15초 연장" },
  ],
  weakness:
    "2라운드에서 상대방의 세수 감소 주장에 대해 '해외 법인세 누수' 논리로 효과적인 카운터를 날렸습니다. 마무리 라운드 어휘 다양성만 더 보강하면 마스터 티어 진입이 가능합니다.",
};

export const profile = defaultProfile;

export const levels: Array<{ code: "B1" | "B2" | "C1"; label: string; desc: string }> = [
  { code: "B1", label: "초급", desc: "기본 핵심 논리와 표현 중심" },
  { code: "B2", label: "중급", desc: "실전 공방 및 통계/반박 활용" },
  { code: "C1", label: "고급", desc: "심층 논박 및 프레임 전환" },
];

export const topics: Array<{ id: string; label: string }> = [
  { id: "all", label: "전체" },
  { id: "economy", label: "경제" },
  { id: "tech", label: "테크" },
  { id: "society", label: "사회" },
  { id: "culture", label: "문화" },
  { id: "global", label: "글로벌" },
  { id: "labor", label: "노동" },
  { id: "education", label: "교육" },
  { id: "environment", label: "환경" },
];

export function issueByDay(day: Weekday) {
  const issue = issues.find((item) => item.day === day) ?? issues[0];
  return issue;
}

export function issueById(id: string) {
  const issue = issues.find((item) => item.id === id) ?? issues[0];
  return issue;
}
