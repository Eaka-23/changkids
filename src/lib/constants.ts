import type {
  AgentId,
  CreativeProfile,
  CreativeRole,
  ReferenceItem,
  ShowProject,
} from '../types/changkid';

export const EAKA_STAGE_IMAGES = {
  hero: '/src/assets/images/eaka_hero_stage_1797308506348.jpg',
  thaiFuturePop: '/src/assets/images/thai_future_pop_ref_1797308506686.jpg',
  ensembleBlocking: '/src/assets/images/ensemble_blocking_ref_1797308506510.jpg',
  scrimProjection: '/src/assets/images/scrim_projection_ref_1797308505938.jpg',
};

export const CREATIVE_ROLES: { role: CreativeRole; subtitle: string; desc: string }[] = [
  { role: 'อาจารย์', subtitle: 'Educator & Mentor', desc: 'วางโจทย์ ให้คำปรึกษา และอนุมัติผลงานผ่าน Human Gate' },
  { role: 'นักเรียน / นักศึกษา', subtitle: 'Student Creator', desc: 'พัฒนาไอเดียจากเรฟสู่บทแสดงจริงพร้อมนำเสนอ' },
  { role: 'Choreographer', subtitle: 'Movement & Blocking', desc: 'ออกแบบภาษาท่าทาง จังหวะ และผังจุดยืนบนเวที' },
  { role: 'Creative Show', subtitle: 'Show Conceiver', desc: 'สร้าง Concept หลัก เชื่อมเรฟและประสบการณ์ผู้ชม' },
  { role: 'Creative Producer', subtitle: 'Executive Producer', desc: 'คุมภาพรวมแนวคิด งบประมาณ และความเป็นไปได้' },
  { role: 'Show Director', subtitle: 'Stage Director', desc: 'กำกับภาพรวมเวที แสง เสียง คิว และการเล่าเรื่อง' },
  { role: 'Artist / Performer', subtitle: 'Stage Artist', desc: 'ค้นหาตัวตนบนเวทีและสร้าง Signature Moment' },
];

export const REFERENCE_CATEGORIES = [
  'All Categories',
  'Concert',
  'Music Performance',
  'Dance Performance',
  'Musical Theatre',
  'Opening Show',
  'Award Show',
  'Fashion Show',
  'Cultural Performance',
  'Digital Performance',
  'Experimental Performance',
  'Stage Design',
  'Choreography',
  'Costume',
  'Lighting',
  'Visual & Multimedia',
  'Music & Sound',
  'Special Effects',
  'Storytelling',
  'Audience Interaction',
];

export const PERFORMANCE_SKILLS = [
  'ร้องเพลง',
  'เต้น / Choreography',
  'การแสดง / Acting',
  'เล่นดนตรี',
  'พิธีกร / MC',
  'กำกับโชว์',
  'ออกแบบเวที',
  'ออกแบบแสง & Visual',
];

export const STUDIO_WORKFLOW_STEPS = [
  { step: 1, code: '01', title: 'Creative Brief', th: 'กำหนดโจทย์และขอบเขต', agent: 'master' as AgentId },
  { step: 2, code: '02', title: 'Artist DNA', th: 'ตัวตนและจุดแข็งศิลปิน', agent: 'dna' as AgentId },
  { step: 3, code: '03', title: 'Reference Board', th: 'รวบรวมเรฟตั้งต้น', agent: 'reference' as AgentId },
  { step: 4, code: '04', title: 'Reference Analysis', th: 'ถอดรหัสองค์ประกอบเรฟ', agent: 'insight' as AgentId },
  { step: 5, code: '05', title: 'Transform & Big Idea', th: 'แปลงร่างสู่ 3 Big Ideas', agent: 'bigIdea' as AgentId },
  { step: 6, code: '06', title: 'Show Design', th: 'Concept Book & Cue Sheet', agent: 'showDesign' as AgentId },
  { step: 7, code: '07', title: 'Production Plan', th: 'แผนผลิตและงบประมาณ', agent: 'production' as AgentId },
  { step: 8, code: '08', title: 'Human Approval', th: 'ตรวจสอบ อนุมัติ และส่งออก', agent: 'master' as AgentId },
];

export const SEVEN_AGENTS: {
  id: AgentId;
  code: string;
  name: string;
  role: string;
  outputLabel: string;
}[] = [
  { id: 'master', code: '01', name: 'Master Agent', role: 'Creative Showrunner & Orchestrator', outputLabel: 'Master Creative Plan' },
  { id: 'dna', code: '02', name: 'DNA Agent', role: 'Creative Identity & Artist Analyst', outputLabel: 'Creative DNA Report' },
  { id: 'reference', code: '03', name: 'Reference Agent', role: 'Creative Researcher (Google Search)', outputLabel: 'Curated Reference Board' },
  { id: 'insight', code: '04', name: 'Insight Agent', role: 'Creative Reference Analyst', outputLabel: 'Reference Breakdown' },
  { id: 'bigIdea', code: '05', name: 'Big Idea Agent', role: 'Creative Transformation Engine', outputLabel: '3 Big Idea Proposals' },
  { id: 'showDesign', code: '06', name: 'Show Design Agent', role: 'Creative Show Director', outputLabel: 'Show Concept Book' },
  { id: 'production', code: '07', name: 'Production Agent', role: 'Show Production Planner', outputLabel: 'Master Production Book' },
];

export const DEMO_REFERENCES: ReferenceItem[] = [
  {
    id: 'demo_ref_thai_future_pop',
    ownerId: 'demo',
    authorName: 'ChangKid Demo Curated',
    authorRole: 'Show Director',
    title: 'Neo-Siam Laser Architecture & Metallic Armor Silhouette',
    category: 'Concert',
    platform: 'Demo Curated',
    sourceUrl: '',
    imageUrl: EAKA_STAGE_IMAGES.thaiFuturePop,
    folder: 'Thai Future Pop',
    moodNotes: 'ตัวอย่างงานสาธิต: การใช้โครงสร้างลายไทยเรขาคณิตผสานม่านเลเซอร์สีแดง-เงิน สร้างพลังการเปิดตัวศิลปินหญิงระดับ Arena',
    tags: ['ThaiFuturePop', 'LaserCurtain', 'OpeningShow'],
    visibility: 'public',
    likesCount: 42,
    isDemo: true,
    aiAnalysis: {
      whyItWorks: 'การตัดกันของชุดโครงสร้างสีเงินสะท้อนแสงกับพื้นหลังสีแดงเข้มและดำ ช่วยขับให้ศิลปินโดดเด่นเป็นจุดศูนย์กลางทันที',
      visualElements: 'โครงชุดลายไทยประยุกต์ ตัดขอบเส้นสายคมชัด ม่านเลเซอร์ทรงเรขาคณิตแนวตั้งเพิ่มความสูงให้เวที',
      movementAndStaging: 'ศิลปินยืนบนแท่นยกระดับกลางเวที รายล้อมด้วยแดนเซอร์แนวทแยงซ้าย-ขวาเพื่อสร้างฐานสามเหลี่ยมแห่งพลัง',
      soundAndPacing: 'เหมาะกับการเปิดด้วยเสียงเครื่องดนตรีไทยสังเคราะห์ (Synthesized Ranat) แล้วดรอปเข้าบีท Pop/Trap หนักแน่น',
      remixIdeas: 'นำเส้นสายเลเซอร์มาซิงค์กับจังหวะสะบัดแขนแบบนาฏศิลป์ร่วมสมัยในท่อน Intro 16 ห้อง',
    },
  },
  {
    id: 'demo_ref_monochrome_beam',
    ownerId: 'demo',
    authorName: 'ChangKid Demo Curated',
    authorRole: 'Lighting Designer',
    title: 'Single Overhead Beam & Haze Silhouette Tension',
    category: 'Lighting',
    platform: 'Demo Curated',
    sourceUrl: '',
    imageUrl: EAKA_STAGE_IMAGES.hero,
    folder: 'Minimalist Lighting',
    moodNotes: 'ตัวอย่างงานสาธิต: ลำแสงเดี่ยวจากมุมสูงตัดหมอกบนเวทีดำ ใช้ความเงียบและความว่างสร้างแรงดึงดูดก่อนเสียงแรกจะดัง',
    tags: ['SingleBeam', 'Silhouette', 'BlackBox'],
    visibility: 'public',
    likesCount: 31,
    isDemo: true,
    aiAnalysis: {
      whyItWorks: 'ความมืดรอบด้าน 90% บังคับสายตาผู้ชมให้จดจ่อที่ลำแสงเดียว สร้างความคาดหวังสูงสุดก่อนการระเบิดพลัง',
      visualElements: 'แสง Monochrome เข้มข้น ทะลุ Haze ระดับกลาง ไม่มีฉากหลังรบกวน',
      movementAndStaging: 'Solo Movement เน้นการหักมุมลำตัวและเงยหน้ารับลำแสงเพื่อขับรูปทรงประติมากรรมมนุษย์',
      soundAndPacing: 'ใช้เสียงลมหายใจและ Sub-bass ต่ำ 8 วินาที ก่อนเข้าท่วงทำนองหลัก',
      remixIdeas: 'ใช้เป็นช่วง Transition ก่อนเปลี่ยนอารมณ์เข้าสู่ Climax เพื่อให้ความต่างของแสงและเสียงกระแทกใจที่สุด',
    },
  },
  {
    id: 'demo_ref_diagonal_ensemble',
    ownerId: 'demo',
    authorName: 'ChangKid Demo Curated',
    authorRole: 'Choreographer',
    title: 'Diagonal Architectural Ensemble & Shadow Geometry',
    category: 'Choreography',
    platform: 'Demo Curated',
    sourceUrl: '',
    imageUrl: EAKA_STAGE_IMAGES.ensembleBlocking,
    folder: 'Ensemble Blocking',
    moodNotes: 'ตัวอย่างงานสาธิต: การจัดแถวแนวทแยงและองศาการก้าวที่เท่ากันทั้งทีม ใช้เงาข้างเสริมมิติความยาวของขบวน',
    tags: ['DiagonalVector', 'Unison', 'ShadowGeometry'],
    visibility: 'public',
    likesCount: 27,
    isDemo: true,
    aiAnalysis: {
      whyItWorks: 'การจัดแถวแนวทแยงช่วยให้ผู้ชมเห็นนักแสดงทุกคนพร้อมกันและรับรู้ความเร็วเชิงลึกของเวที',
      visualElements: 'เครื่องแต่งกายโทน Monochrome เรียบง่าย เน้นเห็นสรีระและแนวแขนขาชัดเจน',
      movementAndStaging: 'Unison 100% ตามด้วย Canon ไล่จังหวะจากหน้าไปหลังเหมือนโดมิโน',
      soundAndPacing: 'Percussion จังหวะชัดเจน 120 BPM เน้นจังหวะหยุดนิ่งพร้อมกัน (Freeze Cue)',
      remixIdeas: 'ให้ศิลปินหลักเคลื่อนสวนทิศทางแนวทแยงของแดนเซอร์เพื่อเล่าเรื่องการทวนกระแส',
    },
  },
  {
    id: 'demo_ref_scrim_grid',
    ownerId: 'demo',
    authorName: 'ChangKid Demo Curated',
    authorRole: 'Visual & Multimedia',
    title: 'Multi-Layer Sheer Scrim & AI Wireframe Projection',
    category: 'Visual & Multimedia',
    platform: 'Demo Curated',
    sourceUrl: '',
    imageUrl: EAKA_STAGE_IMAGES.scrimProjection,
    folder: 'AI Visual & Scrim',
    moodNotes: 'ตัวอย่างงานสาธิต: การฉาย AI Generative Wireframe ลงบนผ้าโปร่งซ้อน 3 ระยะ ทำให้ภาพดิจิทัลโอบล้อมตัวศิลปินจริง',
    tags: ['ScrimProjection', 'AIVisual', 'DepthLayer'],
    visibility: 'public',
    likesCount: 38,
    isDemo: true,
    aiAnalysis: {
      whyItWorks: 'ผ้าโปร่งหลายชั้นสร้างมิติ Hologram ทางกายภาพโดยไม่พึ่งพาจอ LED แพงๆ และปล่อยให้นักแสดงเดินทะลุเลเยอร์ได้',
      visualElements: 'ลายเส้นสถาปัตยกรรมขาว-ดำบนพื้นมืด จับคู่กับไฟ Top-down สีขาวบริสุทธิ์ตรงกลาง',
      movementAndStaging: 'นักแสดงเริ่มต้นหลังผ้าโปร่งชั้นแรก แล้วเดินทะลุเข้าสู่พื้นที่จริงเมื่อเส้นกริดแตกสลาย',
      soundAndPacing: 'เสียง Digital Glitch ผสมเครื่องสายสด สร้างความขัดแย้งระหว่างโลกเสมือนกับมนุษย์',
      remixIdeas: 'เปลี่ยนลายเส้น Wireframe จากลายสถาปัตยกรรมสากลให้ค่อยๆ กลายร่างเป็นลายเส้นกนกดิจิทัล',
    },
  },
];

export function createDemoThaiFuturePopProject(ownerId = 'demo', ownerName = 'Demo Creative Director'): ShowProject {
  return {
    id: 'demo_thai_future_pop_show',
    ownerId,
    ownerName,
    ownerRole: 'Creative Show',
    reviewerEmail: '',
    visibility: 'private',
    title: 'THAI FUTURE POP SHOW (Demo)',
    currentStage: 5,
    approvalStatus: 'draft',
    approvalNotes: '',
    approvedBy: '',
    isDemo: true,
    humanGates: {
      gate1BigIdeaApproved: false,
      gate2ShowDesignApproved: false,
      gate3FinalApproved: false,
    },
    projectMeta: {
      projectType: 'Artist Debut Showcase (Demo)',
      clientOrBrand: 'EAKA Future Entertainment (Demo)',
      artistOrPerformer: 'KANYA (ศิลปินหญิงเดี่ยว + 8 Dancers)',
      venueType: 'Arena / Hall Stage (Demo)',
      stageSize: '18m x 12m + Center Runway',
      durationMinutes: 5,
      castSize: 9,
      budgetEstimateLabel: 'ค่าประมาณการเบื้องต้น ~450,000 - 650,000 บาท (แก้ไขได้)',
      targetAudience: 'Gen Z, แฟนเพลง T-Pop / K-Pop และสื่อมวลชน',
      performanceDate: 'Q4 2026 (Demo Schedule)',
    },
    briefData: {
      objective: 'สร้างโชว์เปิดตัวศิลปินหญิงเดี่ยวที่นำอัตลักษณ์ความเป็นไทยมาตีความใหม่ร่วมกับการแสดงแบบ K-Pop และเทคโนโลยี AI Visual',
      theme: 'Neo-Siam Cyber Ritual — เมื่อรากเหง้าความอ่อนช้อยผสานความแม่นยำแห่งโลกอนาคต',
      coreMessage: 'ความเป็นไทยไม่จำเป็นต้องหยุดอยู่ในกรอบเดิม แต่สามารถขับเคลื่อนสู่เวทีโลกได้อย่างล้ำสมัย',
      emotionalArc: 'ลึกลับชวนค้นหา -> ก่อตัวด้วยจังหวะแม่นยำ -> ระเบิดพลังผสานอดีตและอนาคต -> ทิ้งภาพจำระดับไอคอนิก',
      mandatoryElements: 'ต้องมีท่อน Solo Intro, ท่าจำ (Signature Hook), การเปลี่ยนอารมณ์ด้วยแสง และ AI Visual บนฉาก',
      constraints: 'ความยาวไม่เกิน 5 นาที เวลาเปลี่ยนฉากจำกัด ต้องรองรับการถ่ายทอดสดและกล้อง Close-up',
      painPointSpark: 'ปัญหาเดิมคือกลัวใส่ความเป็นไทยแล้วดูเชย หรือใส่ K-Pop แล้วกลืนหายไปกับวงทั่วไป',
      useOwnerDna: true,
    },
    referenceStage: {
      attachedRefIds: [
        'demo_ref_thai_future_pop',
        'demo_ref_monochrome_beam',
        'demo_ref_diagonal_ensemble',
        'demo_ref_scrim_grid',
      ],
      synthesisNotes: 'ผสานลำแสงเดี่ยวชวนค้นหา + แถวทแยงแม่นยำแบบ K-Pop + ม่านโปร่งฉายเส้นสายสถาปัตยกรรม + ซิลูเอตชุดไทยอนาคต',
    },
    bigIdeaStage: {
      selectedIdeaIndex: 1,
      transformationSteps: {
        decode: 'ถอดรหัสการตั้งวงและจีบของนาฏศิลป์ (Angular Geometry) + ความเฉียบคมแบบ K-Pop Unison + เลเซอร์/Scrim',
        extract: 'สกัดหลัก "ความนิ่งก่อนระเบิดพลัง" และ "เส้นสายเรขาคณิตของร่างกายมนุษย์"',
        connect: 'เชื่อมเส้นสายสถาปัตยกรรมดิจิทัลเข้ากับจังหวะรำไทยร่วมสมัยและบีทอิเล็กทรอนิกส์',
        reimagine: 'แปลงพิธีกรรมเปิดม่านแบบไทยให้กลายเป็น Cyber Awakening กลางม่านเลเซอร์',
      },
      ideas: [
        {
          tier: 'OPTION A — MATCHING IDEA',
          title: 'SIAM POP FREQUENCY',
          conceptStatement: 'โชว์เปิดตัวพลังป๊อปร่วมสมัยที่ใช้จังหวะกลองยาวสังเคราะห์ขับเคลื่อนท่าเต้น Unison และจอ LED ลายไทยโมเดิร์น',
          creativeRationale: 'ตรงตามโจทย์เปิดตัวศิลปิน ผลิตง่าย ควบคุมคิวกล้องและซาวด์ได้แม่นยำ',
          visualMetaphor: 'คลื่นเสียงทองคำและแดงที่เต้นตามจังหวะการตบมือของผู้ชม',
          referenceConnections: 'ต่อยอดจาก Demo Ref 1 (Laser Curtain) และ Demo Ref 3 (Diagonal Blocking)',
          audienceHook: 'ท่อน Chorus ที่ใช้ท่าจำผสมมุทรา (Hand Gesture) พร้อมแสงแฟลชซิงค์บีท',
        },
        {
          tier: 'OPTION B — TRANSFORMATION IDEA',
          title: 'THE SILK & GRID AWAKENING',
          conceptStatement: 'การแปลงร่างจากกรอบสถาปัตยกรรมดิจิทัลที่เยือกเย็น สู่การปลดปล่อยพลังความอ่อนช้อยที่เฉียบคมผ่านม่านโปร่ง 3 ชั้น',
          creativeRationale: 'หลีกเลี่ยงการแปะลายไทยตรงๆ แต่ใช้ "หลักการเคลื่อนไหวและสัดส่วน" แปลงร่างร่วมกับ AI Wireframe',
          visualMetaphor: 'ศิลปินเดินทะลุม่านเส้นกริดสีขาวออกมาภายใต้ลำแสงเดี่ยวสีแดง-เงิน',
          referenceConnections: 'หลอมรวม Ref 1 + Ref 2 (Single Beam) + Ref 4 (Sheer Scrim AI Projection)',
          audienceHook: 'วินาทีที่ผ้าโปร่งตกลงพร้อมเสียงพิณไฟฟ้าและศิลปินก้าวสู่ Center Runway',
        },
        {
          tier: 'OPTION C — BREAKTHROUGH IDEA',
          title: 'ZERO-GRAVITY RAMAKIEN',
          conceptStatement: 'ตีความการเผชิญหน้าของแสงและเงาเป็นคู่ขนานระหว่างศิลปินตัวจริงกับอวตาร AI แบบเรียลไทม์บนเวที',
          creativeRationale: 'ท้าทายกรอบคอนเสิร์ตทั่วไปด้วยการสร้างตัวตนคู่ขนานที่ตอบโต้ท่าเต้นกับศิลปินสดๆ',
          visualMetaphor: 'เงา AI ขนาดยักษ์ด้านหลังที่เคลื่อนไหวช้ากว่าตัวจริง 0.5 วินาทีเป็นเสมือนจิตวิญญาณ',
          referenceConnections: 'ต่อยอดจาก Ref 2 (Silhouette Tension) และ Ref 4 (Multi-layer Projection)',
          audienceHook: 'ช่วง Climax ที่เงา AI แตกออกเป็นฝูงนกแสงโอบล้อมฮอลล์',
        },
      ],
      customDirection: '',
    },
    developmentStage: {
      movementMotif: 'Sharp Wrist-Lock & Diagonal Spine — ผสานการหักข้อมือแบบไทยเข้ากับ Isolation แบบ Urban/K-Pop',
      stagingPrinciple: 'ใช้ความลึก 3 ระยะ (Upstage Scrim / Center Arena / Downstage Runway) เพื่อขยายพื้นที่ให้ดูใหญ่ขึ้น',
      acts: [
        {
          actNumber: 1,
          phase: 'Opening',
          name: 'Breath in the Grid',
          durationShare: '00:00 - 01:00',
          emotionalGoal: 'ตรึงสายตาและสร้างความลึกลับน่าค้นหา',
          keyAction: 'ศิลปินยืนเดี่ยวหลังม่าน Scrim ภายใต้ไฟ Top Beam และเส้นกริด AI',
          stagingNotes: 'นักแสดงสมทบซ่อนตัวในเงาข้างเวที รอคิวไฟเปลี่ยนสี',
        },
        {
          actNumber: 2,
          phase: 'Development',
          name: 'Diagonal Pulse',
          durationShare: '01:00 - 02:30',
          emotionalGoal: 'ไต่ระดับความตื่นเต้นด้วยความพร้อมเพรียง',
          keyAction: 'แดนเซอร์ 8 คนเปิดแถวทแยง Canon เข้าซิงค์กับศิลปินตรงกลาง',
          stagingNotes: 'เน้นการแปรขบวนรูปตัว V และเส้นทแยงคมชัดรับกล้องมุมสูง',
        },
        {
          actNumber: 3,
          phase: 'Climax',
          name: 'Crimson Transformation',
          durationShare: '02:30 - 04:00',
          emotionalGoal: 'ระเบิดพลังสูงสุดของดนตรีไทยผสมอิเล็กทรอนิกส์',
          keyAction: 'ม่านเลเซอร์สีแดงเปิดเต็มความสูงเวที พร้อม Dance Break ท่าจำหลัก',
          stagingNotes: 'ผลักบล็อกกิ้งออกมายัง Downstage Runway ใกล้ผู้ชมมากที่สุด',
        },
        {
          actNumber: 4,
          phase: 'Ending',
          name: 'Iconic Stillness',
          durationShare: '04:00 - 05:00',
          emotionalGoal: 'สร้างภาพจำติดตา (Signature Ending Pose)',
          keyAction: 'ทุกคนหยุดนิ่งในรูปทรงประติมากรรมสมมาตร ทิ้งไฟ Rim Light สีขาวดวงเดียว',
          stagingNotes: 'Blackout ทันทีหลังเสียงโน้ตสุดท้ายจบ 1.5 วินาที',
        },
      ],
    },
    showDesignStage: {
      directions: {
        showConcept: 'การเดินทางจากโลกเสมือนอันเยือกเย็นสู่การตื่นรู้ของศิลปะร่วมสมัยไทยผ่านจังหวะป๊อประดับสากล',
        storytelling: 'เล่าเรื่องผ่าน 4 สภาวะ: การถูกตีกรอบ -> การรวมพลัง -> การทลายกรอบ -> การสถาปนาตัวตนใหม่',
        moodAndTone: 'High-Contrast Monochrome, Architectural, Sharp, Sacred Futurism',
        musicDirection: 'ผสมพิณอีสานและระนาดสังเคราะห์เข้ากับ 808 Bass และ Synth Pop จังหวะ 124 BPM',
        choreographyDirection: 'ผสานท่าจีบ/ตั้งวงแบบเหลี่ยมมุมเข้ากับ Tutting, Locking และ K-Pop Formation Switching',
        performanceDirection: 'ควบคุมสายตา (Eye Focus) สู่กล้อง Steadycam สลับการสื่อสารกับคนดูรอบฮอลล์',
        costumeDirection: 'โครงชุดตัดต่อสีดำด้าน-เงินเมทัลลิก ประยุกต์ชายสไบอัดพลีทเรขาคณิต',
        stageDirection: 'เวที 2 ระดับเชื่อม Runway กลาง มีม่านโปร่ง Scrim ด้านหลังซ้อนจอ Visual',
        lightingDirection: 'คุมโทนขาว-ดำ-แดง EAKA Signature ใช้ Beam แนวตั้งและ Strobe เฉพาะจุด Climax',
        visualMultimediaDirection: 'AI Wireframe เส้นสถาปัตยกรรมที่ค่อยๆ แปลงเป็นลายไทยเรขาคณิตตาม BPM',
        specialEffects: 'Low-lying Haze ช่วงเปิด และ Laser Curtain สีแดง-ขาว ช่วง Dance Break',
        audienceExperience: 'ผู้ชมรู้สึกเหมือนอยู่ในพิธีกรรมดิจิทัลที่ค่อยๆ ดึงอารมณ์ขึ้นจนถึงจุดระเบิด',
        signatureMoment: 'ช็อตศิลปินเดินทะลุม่านโปร่งออกมาพร้อมจังหวะเพลงดรอปและม่านเลเซอร์แดงเปิดเต็มพื้นที่',
      },
      techSummary: 'ต้องการระบบ Moving Head Beam 16 ตัว, Laser Projector 2 ชุด, Translucent Scrim + Motorized Drop, Timecode Audio Sync',
      cues: [
        {
          cueNumber: 'CUE 01',
          timecode: '00:00',
          actName: 'Breath in the Grid',
          actionAndBlocking: 'ศิลปินเดี่ยวยืนกลางเวทีหลังม่าน Scrim ขยับเพียงข้อมือและศีรษะช้าๆ',
          lightingAndVisual: 'Top Beam ขาวดวงเดียว + AI Wireframe Grid สีขาวบน Scrim',
          soundAndMusic: 'Ambient Sub-bass + เสียงพิณสังเคราะห์ก้อง',
          propsAndTech: 'เปิด Haze ระดับ 30%',
          lightingZone: 'silhouette',
          stageFormation: [{ x: 50, y: 32, label: 'K' }],
        },
        {
          cueNumber: 'CUE 02',
          timecode: '01:05',
          actName: 'Diagonal Pulse',
          actionAndBlocking: 'แดนเซอร์ 8 คนเดินเข้าตั้งแถวแนวทแยง 2 ฝั่ง ขนาบศิลปินที่ก้าวสู่กลางเวที',
          lightingAndVisual: 'Side Wash ขาวคมชัดเน้นเงายาวบนพื้นเวที',
          soundAndMusic: 'เข้า Verse 1 บีทกลองชัดเจน 124 BPM',
          propsAndTech: 'ม่าน Scrim เลื่อนขึ้น 50%',
          lightingZone: 'split',
          stageFormation: [
            { x: 50, y: 50, label: 'K' },
            { x: 22, y: 28, label: 'D1' },
            { x: 32, y: 40, label: 'D2' },
            { x: 40, y: 56, label: 'D3' },
            { x: 28, y: 70, label: 'D4' },
            { x: 78, y: 28, label: 'D5' },
            { x: 68, y: 40, label: 'D6' },
            { x: 60, y: 56, label: 'D7' },
            { x: 72, y: 70, label: 'D8' },
          ],
        },
        {
          cueNumber: 'CUE 03',
          timecode: '02:35',
          actName: 'Crimson Transformation',
          actionAndBlocking: 'Breakdance รูป V-Formation กลางเวที ศิลปินเดินนำหน้าสู่ Downstage',
          lightingAndVisual: 'ม่านเลเซอร์แดง-ขาว + Backlight สีแดงเข้มเต็มเวที',
          soundAndMusic: 'Drop Climax ผสานระนาดสังเคราะห์และ Trap Beat',
          propsAndTech: 'Drop ม่าน Scrim ลงพื้นทั้งหมดเพื่อเปิดพื้นที่เต็ม',
          lightingZone: 'wash',
          stageFormation: [
            { x: 50, y: 78, label: 'K' },
            { x: 38, y: 62, label: 'D1' },
            { x: 62, y: 62, label: 'D2' },
            { x: 28, y: 48, label: 'D3' },
            { x: 72, y: 48, label: 'D4' },
            { x: 20, y: 34, label: 'D5' },
            { x: 80, y: 34, label: 'D6' },
            { x: 44, y: 38, label: 'D7' },
            { x: 56, y: 38, label: 'D8' },
          ],
        },
        {
          cueNumber: 'CUE 04',
          timecode: '04:45',
          actName: 'Iconic Stillness',
          actionAndBlocking: 'หยุดนิ่งในท่าจบสมมาตร ศิลปินชูมือซ้ายตั้งวงประยุกต์ค้างไว้ 3 วินาที',
          lightingAndVisual: 'ตัดทุกดวงเหลือเพียง Center Pin Spot ขาวบริสุทธิ์ แล้ว Blackout',
          soundAndMusic: 'เสียงโน้ตสังเคราะห์ลากยาว + ตัดจบเฉียบขาด',
          propsAndTech: 'Standby ทีมเคลียร์เวที',
          lightingZone: 'center',
          stageFormation: [
            { x: 50, y: 55, label: 'K' },
            { x: 35, y: 55, label: 'D1' },
            { x: 65, y: 55, label: 'D2' },
            { x: 42, y: 44, label: 'D3' },
            { x: 58, y: 44, label: 'D4' },
          ],
        },
      ],
    },
    productionPlan: {
      feasibilityNotes: 'โครงสร้างเวทีและม่านโปร่งสามารถติดตั้งภายในเวลา Load-in 6 ชั่วโมง ตัวเลขงบประมาณด้านล่างเป็นค่าประมาณการเบื้องต้นสำหรับวางแผน สามารถแก้ไขตามใบเสนอราคาจริงของซัพพลายเออร์ได้',
      equipmentList: [
        'Moving Head Beam 16 Units + Spot 8 Units',
        'Laser Curtain System (Red/White Dual Diode) 2 Sets',
        'Motorized Translucent Scrim (12m x 6m)',
        'Projector 20,000 Lumens for Wireframe Mapping',
        'Low-lying Haze Machine + Fan Controller',
      ],
      budgetItems: [
        { category: 'Stage & Scrim', item: 'ระบบม่านโปร่งพร้อมรอกไฟฟ้าและแท่นยกระดับ (ประมาณการ)', estimatedCostThb: 140000, notes: 'แก้ไขได้ตามขนาดฮอลล์จริง' },
        { category: 'Lighting & Laser', item: 'ชุดไฟ Beam, Spot และม่านเลเซอร์พร้อมคอนโทรล (ประมาณการ)', estimatedCostThb: 185000, notes: 'รวมค่า Operator 1 วัน' },
        { category: 'Visual & AI Content', item: 'ผลิตไฟล์ AI Wireframe Visual และ Timecode Sync (ประมาณการ)', estimatedCostThb: 85000, notes: 'ปรับลดได้หากใช้ทีมในสตูดิโอ' },
        { category: 'Costume & Styling', item: 'ชุดศิลปิน 1 ชุด + แดนเซอร์ 8 ชุด (ประมาณการ)', estimatedCostThb: 95000, notes: 'เน้นผ้าโครงสร้างและวัสดุสะท้อนแสง' },
      ],
      rehearsalPlan: [
        { phase: 'Week 1: Movement & DNA', focus: 'ซ้อมท่าจำหลัก (Signature Hook) และ Movement Motif ให้เข้ากับสรีระศิลปิน', duration: '3 วัน' },
        { phase: 'Week 2: Ensemble Blocking', focus: 'ซ้อมแปรขบวน 8 แดนเซอร์ตามผัง 2D Stage Blocking และจังหวะ Canon', duration: '4 วัน' },
        { phase: 'Week 3: Tech & Timecode Run', focus: 'รันคิวแสง เลเซอร์ ม่าน Scrim และกล้องถ่ายทอดสดบนเวทีจริง', duration: '2 วัน' },
      ],
      safetyAndRisks: 'ตรวจสอบระยะปลอดภัยของลำแสงเลเซอร์ไม่ให้ส่องเข้าตาผู้ชมและกล้องโดยตรง; ตรวจความลื่นของพื้น Marley หลังใช้ Haze; ซ้อมคิวปลดม่าน Scrim เพื่อป้องกันการพันตัวนักแสดง',
    },
  };
}

export function createEmptyProfile(uid: string, displayName: string): Omit<CreativeProfile, 'createdAt' | 'updatedAt'> {
  return {
    uid,
    displayName: displayName.slice(0, 80) || 'Creative Director',
    stageName: '',
    role: 'Creative Show',
    studioName: '',
    educationOrCareer: '',
    favoriteGenres: '',
    idolArtists: '',
    threeWords: '',
    creativeStyle: '',
    skills: [],
    strengths: [],
    dreamShow: '',
    consentAiAnalysis: true,
    consentCommunity: false,
    dnaReport: {
      creativeIdentity: '',
      creativePersonality: '',
      creativeStyle: '',
      performanceDna: '',
      visualDna: '',
      creativeStrengths: '',
      creativeInterests: '',
      creativePotential: '',
      recommendedReferenceDirection: '',
    },
  };
}

export function createBlankProject(
  id: string,
  ownerId: string,
  ownerName: string,
  ownerRole: string,
  title = 'โปรเจกต์โชว์ใหม่'
): Omit<ShowProject, 'createdAt' | 'updatedAt'> {
  return {
    id,
    ownerId,
    ownerName: ownerName.slice(0, 80) || 'Creator',
    ownerRole,
    reviewerEmail: '',
    visibility: 'private',
    title: title.slice(0, 140),
    currentStage: 1,
    approvalStatus: 'draft',
    approvalNotes: '',
    approvedBy: '',
    humanGates: {
      gate1BigIdeaApproved: false,
      gate2ShowDesignApproved: false,
      gate3FinalApproved: false,
    },
    projectMeta: {
      projectType: 'Contemporary Show',
      clientOrBrand: '',
      artistOrPerformer: '',
      venueType: 'Black Box Theater',
      stageSize: '12m x 8m',
      durationMinutes: 5,
      castSize: 6,
      budgetEstimateLabel: 'ค่าประมาณการเบื้องต้น (รอระบุ)',
      targetAudience: 'ผู้ชมทั่วไป',
      performanceDate: '',
    },
    briefData: {
      objective: '',
      theme: '',
      coreMessage: '',
      emotionalArc: '',
      mandatoryElements: '',
      constraints: '',
      painPointSpark: '',
      useOwnerDna: true,
    },
    referenceStage: {
      attachedRefIds: [],
      synthesisNotes: '',
    },
    bigIdeaStage: {
      selectedIdeaIndex: -1,
      ideas: [],
      transformationSteps: {
        decode: '',
        extract: '',
        connect: '',
        reimagine: '',
      },
      customDirection: '',
    },
    developmentStage: {
      acts: [],
      movementMotif: '',
      stagingPrinciple: '',
    },
    showDesignStage: {
      directions: {
        showConcept: '',
        storytelling: '',
        moodAndTone: '',
        musicDirection: '',
        choreographyDirection: '',
        performanceDirection: '',
        costumeDirection: '',
        stageDirection: '',
        lightingDirection: '',
        visualMultimediaDirection: '',
        specialEffects: '',
        audienceExperience: '',
        signatureMoment: '',
      },
      cues: [],
      techSummary: '',
    },
    productionPlan: {
      feasibilityNotes: '',
      equipmentList: [],
      budgetItems: [],
      rehearsalPlan: [],
      safetyAndRisks: '',
    },
  };
}

export function generateProjectMarkdown(project: ShowProject): string {
  const selectedIdea = project.bigIdeaStage.ideas[project.bigIdeaStage.selectedIdeaIndex];
  const totalBudget = project.productionPlan.budgetItems.reduce((sum, item) => sum + (item.estimatedCostThb || 0), 0);

  return `# ${project.title}
> ChangKid — จากเรฟที่ชอบ สู่โชว์ที่ใช่ | Status: ${project.approvalStatus.toUpperCase()}

## 01. PROJECT BRIEF
- **Type:** ${project.projectMeta.projectType}
- **Artist / Cast:** ${project.projectMeta.artistOrPerformer || '-'} (${project.projectMeta.castSize} performers)
- **Venue & Stage:** ${project.projectMeta.venueType} (${project.projectMeta.stageSize})
- **Duration:** ${project.projectMeta.durationMinutes} mins
- **Objective:** ${project.briefData.objective || '-'}
- **Theme:** ${project.briefData.theme || '-'}
- **Core Message:** ${project.briefData.coreMessage || '-'}
- **Emotional Arc:** ${project.briefData.emotionalArc || '-'}

## 02. SELECTED BIG IDEA
${selectedIdea ? `### ${selectedIdea.tier}: ${selectedIdea.title}
- **Concept:** ${selectedIdea.conceptStatement}
- **Rationale:** ${selectedIdea.creativeRationale}
- **Visual Metaphor:** ${selectedIdea.visualMetaphor}
- **Reference Connections:** ${selectedIdea.referenceConnections}` : '_No Big Idea selected yet._'}

## 03. SHOW CONCEPT BOOK
- **Show Concept:** ${project.showDesignStage.directions.showConcept || '-'}
- **Storytelling:** ${project.showDesignStage.directions.storytelling || '-'}
- **Mood & Tone:** ${project.showDesignStage.directions.moodAndTone || '-'}
- **Music Direction:** ${project.showDesignStage.directions.musicDirection || '-'}
- **Choreography Direction:** ${project.showDesignStage.directions.choreographyDirection || '-'}
- **Stage & Lighting:** ${project.showDesignStage.directions.stageDirection || '-'} / ${project.showDesignStage.directions.lightingDirection || '-'}
- **Visual & Multimedia:** ${project.showDesignStage.directions.visualMultimediaDirection || '-'}
- **Signature Moment:** ${project.showDesignStage.directions.signatureMoment || '-'}

## 04. SHOW TIMELINE & CUE SHEET
${project.showDesignStage.cues.map((c) => `- **${c.cueNumber} (${c.timecode}) — ${c.actName}**: ${c.actionAndBlocking} | Light: ${c.lightingAndVisual} | Sound: ${c.soundAndMusic}`).join('\n') || '_No cues generated._'}

## 05. MASTER PRODUCTION PLAN (ESTIMATED)
- **Feasibility:** ${project.productionPlan.feasibilityNotes || '-'}
- **Estimated Total Budget:** ${totalBudget.toLocaleString()} THB (Editable Estimate)
- **Safety & Risks:** ${project.productionPlan.safetyAndRisks || '-'}
`;
}

export function sanitizeString(val: string | undefined | null, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

export function sanitizeStringList(arr: string[] | undefined | null, maxItems: number, maxItemLen = 64): string[] {
  if (!Array.isArray(arr)) return [];
  return arr
    .map((item) => (typeof item === 'string' ? item.trim().slice(0, maxItemLen) : ''))
    .filter(Boolean)
    .slice(0, maxItems);
}
