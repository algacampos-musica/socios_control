
export interface Participant {
  id: string;
  name: string;
  cpf: string;
  email: string;
  birthDate: string;
  registrationDate: string;
  password?: string;
  isProfileComplete: boolean;
  // Novos campos solicitados
  numVidas?: number;
  margem?: string; // Alterado para string para aceitar qualquer texto
  valorAverb?: number;
  valorBoleto?: number;
  telefone?: string;
  lastAccess?: string;
}

export enum AppView {
  Login = 'login',
  RegisterPassword = 'register-password',
  Profile = 'profile',
  Admin = 'admin'
}

export enum AppSection {
  Home = 'home',
  Builder = 'builder',
  Resources = 'resources'
}

export interface AppFeature {
  title: string;
  description: string;
  complexity: 'Low' | 'Medium' | 'High';
}

export interface RoadmapStep {
  phase: string;
  tasks: string[];
}

export interface AppProposal {
  name: string;
  concept: string;
  targetAudience: string;
  features: AppFeature[];
  stack: string[];
  roadmap: RoadmapStep[];
}
