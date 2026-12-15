export type CreativeRole =
  | 'อาจารย์'
  | 'นักเรียน / นักศึกษา'
  | 'Choreographer'
  | 'Creative Show'
  | 'Creative Producer'
  | 'Show Director'
  | 'Artist / Performer';

export type VisibilityLevel = 'private' | 'team' | 'public';

export type ApprovalStatus =
  | 'draft'
  | 'in_review'
  | 'revision_requested'
  | 'approved';

export type AgentId =
  | 'master'
  | 'dna'
  | 'reference'
  | 'insight'
  | 'bigIdea'
  | 'showDesign'
  | 'production';

export type AgentOperationalStatus =
  | 'Waiting'
  | 'Working'
  | 'Completed'
  | 'Requires Human Approval'
  | 'Failed';

export interface DnaReport {
  creativeIdentity: string;
  creativePersonality: string;
  creativeStyle: string;
  performanceDna: string;
  visualDna: string;
  creativeStrengths: string;
  creativeInterests: string;
  creativePotential: string;
  recommendedReferenceDirection: string;
}

export interface CreativeProfile {
  uid: string;
  displayName: string;
  stageName: string;
  role: CreativeRole;
  studioName: string;
  educationOrCareer: string;
  favoriteGenres: string;
  idolArtists: string;
  threeWords: string;
  creativeStyle: string;
  skills: string[];
  strengths: string[];
  dreamShow: string;
  consentAiAnalysis: boolean;
  consentCommunity: boolean;
  dnaReport: DnaReport;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ReferenceAiAnalysis {
  whyItWorks: string;
  visualElements: string;
  movementAndStaging: string;
  soundAndPacing: string;
  remixIdeas: string;
}

export interface ReferenceItem {
  id: string;
  ownerId: string;
  authorName: string;
  authorRole: string;
  title: string;
  category: string;
  platform: string;
  sourceUrl: string;
  imageUrl: string;
  folder: string;
  moodNotes: string;
  tags: string[];
  visibility: VisibilityLevel;
  likesCount: number;
  isDemo?: boolean;
  aiAnalysis: ReferenceAiAnalysis;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SearchRefResult {
  title: string;
  sourceName: string;
  url: string;
  platform: string;
  category: string;
  keywords: string[];
  creativeInsight: string;
  verificationStatus: 'Google Search Grounded' | 'Demo Curated';
}

export interface ProjectMeta {
  projectType: string;
  clientOrBrand: string;
  artistOrPerformer: string;
  venueType: string;
  stageSize: string;
  durationMinutes: number;
  castSize: number;
  budgetEstimateLabel: string;
  targetAudience: string;
  performanceDate: string;
}

export interface BriefData {
  objective: string;
  theme: string;
  coreMessage: string;
  emotionalArc: string;
  mandatoryElements: string;
  constraints: string;
  painPointSpark: string;
  useOwnerDna: boolean;
}

export interface ReferenceStageData {
  attachedRefIds: string[];
  synthesisNotes: string;
}

export interface BigIdeaOption {
  tier: 'OPTION A — MATCHING IDEA' | 'OPTION B — TRANSFORMATION IDEA' | 'OPTION C — BREAKTHROUGH IDEA';
  title: string;
  conceptStatement: string;
  creativeRationale: string;
  visualMetaphor: string;
  referenceConnections: string;
  audienceHook: string;
}

export interface BigIdeaStageData {
  selectedIdeaIndex: number;
  ideas: BigIdeaOption[];
  transformationSteps: {
    decode: string;
    extract: string;
    connect: string;
    reimagine: string;
  };
  customDirection: string;
}

export interface ShowAct {
  actNumber: number;
  phase: 'Opening' | 'Development' | 'Climax' | 'Ending';
  name: string;
  durationShare: string;
  emotionalGoal: string;
  keyAction: string;
  stagingNotes: string;
}

export interface DevelopmentStageData {
  acts: ShowAct[];
  movementMotif: string;
  stagingPrinciple: string;
}

export interface StagePerformerPoint {
  x: number;
  y: number;
  label: string;
}

export interface ShowCue {
  cueNumber: string;
  timecode: string;
  actName: string;
  actionAndBlocking: string;
  lightingAndVisual: string;
  soundAndMusic: string;
  propsAndTech: string;
  lightingZone: 'center' | 'wash' | 'silhouette' | 'split' | 'blackout';
  stageFormation: StagePerformerPoint[];
}

export interface ShowConceptDirections {
  showConcept: string;
  storytelling: string;
  moodAndTone: string;
  musicDirection: string;
  choreographyDirection: string;
  performanceDirection: string;
  costumeDirection: string;
  stageDirection: string;
  lightingDirection: string;
  visualMultimediaDirection: string;
  specialEffects: string;
  audienceExperience: string;
  signatureMoment: string;
}

export interface ShowDesignStageData {
  directions: ShowConceptDirections;
  cues: ShowCue[];
  techSummary: string;
}

export interface BudgetLineItem {
  category: string;
  item: string;
  estimatedCostThb: number;
  notes: string;
}

export interface RehearsalStep {
  phase: string;
  focus: string;
  duration: string;
}

export interface ProductionPlanData {
  feasibilityNotes: string;
  equipmentList: string[];
  budgetItems: BudgetLineItem[];
  rehearsalPlan: RehearsalStep[];
  safetyAndRisks: string;
}

export interface HumanGatesState {
  gate1BigIdeaApproved: boolean;
  gate2ShowDesignApproved: boolean;
  gate3FinalApproved: boolean;
}

export interface ShowProject {
  id: string;
  ownerId: string;
  ownerName: string;
  ownerRole: string;
  reviewerEmail: string;
  visibility: VisibilityLevel;
  title: string;
  currentStage: number; // 1..8
  approvalStatus: ApprovalStatus;
  approvalNotes: string;
  approvedBy: string;
  humanGates: HumanGatesState;
  projectMeta: ProjectMeta;
  briefData: BriefData;
  referenceStage: ReferenceStageData;
  bigIdeaStage: BigIdeaStageData;
  developmentStage: DevelopmentStageData;
  showDesignStage: ShowDesignStageData;
  productionPlan: ProductionPlanData;
  isDemo?: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}
