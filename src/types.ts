export type ElementType = 
  | 'Pilar Pré-Moldado' 
  | 'Viga Pré-Moldada' 
  | 'Tesoura Metálica' 
  | 'Terça Metálica' 
  | 'Placa de Fechamento' 
  | 'Telha Autoportante/Cover';

export type ElementStatus = 
  | 'Fabricacao'  // In fabrication
  | 'Transporte'  // In transit / shipment
  | 'NoCanteiro'  // Delivered to jobsite / staging area
  | 'Montado';    // Fully assembled/erected

export interface StructuralElement {
  id: string;
  code: string; // e.g. PIL-A1, VIG-12, TES-B3
  type: ElementType;
  gridSection: string; // e.g. Eixo A, Eixo B
  gridLine: number;    // e.g. 1, 2, 3... 10
  weightTons: number;  // weight for rigging calculations
  status: ElementStatus;
  lastUpdated: string;
  responsible: string;
  notes?: string;
}

export interface ScheduleTask {
  id: string;
  name: string;
  plannedStart: string;
  plannedEnd: string;
  actualStart?: string;
  actualEnd?: string;
  progress: number; // 0 to 100
  responsible: string;
  phase: 'Fundação' | 'Estrutura Pré-Moldada' | 'Estrutura Metálica' | 'Cobertura' | 'Acabamentos';
}

export type SafetyPermitType = 'Trabalho em Altura' | 'Rigging / Içamento' | 'Trabalho Quente (Solda)' | 'Espaço Confinado';
export type SafetyPermitStatus = 'Pendente' | 'Emitido/Ativo' | 'Encerrado' | 'Suspenso';

export interface SafetyPermit {
  id: string;
  code: string; // e.g. APR-2026-001
  type: SafetyPermitType;
  description: string;
  status: SafetyPermitStatus;
  responsibleEngineer: string;
  safetyTechnician: string;
  issuedAt: string;
  validUntil: string;
  risksIdentified: string[];
  measuresImplemented: string[];
  workersAuthorizedCount: number;
}

export interface DDSLog {
  id: string;
  date: string;
  title: string;
  instructor: string;
  participantsCount: number;
  topics: string[];
  observations?: string;
}

export interface SafetyIncident {
  id: string;
  date: string;
  type: 'Desvio' | 'Quase Acidente' | 'Acidente';
  description: string;
  area: string;
  reporter: string;
  actionTaken: string;
  status: 'Pendente' | 'Resolvido';
}

export interface WeatherCondition {
  windSpeedKmh: number;
  windStatus: 'Seguro' | 'Alerta (Atenção)' | 'Perigo (Paralisar Montagem de Metal)' | 'Crítico (Paralisar Tudo)';
  temperatureC: number;
  rainPossibilityPercentage: number;
  lastUpdated: string;
}

export interface LiveFeedMessage {
  id: string;
  timestamp: string;
  category: 'Logística' | 'Montagem' | 'Segurança' | 'Clima';
  message: string;
  severity: 'info' | 'warning' | 'danger' | 'success';
}
