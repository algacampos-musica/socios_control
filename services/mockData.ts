
import { Participant } from "../types";

export const initialParticipants: Participant[] = [
  {
    id: '1',
    name: 'João Silva',
    cpf: '12345678901',
    email: 'joao@email.com',
    birthDate: '1990-05-15',
    registrationDate: '2025-01-10',
    isProfileComplete: true,
    numVidas: 2,
    margem: '1500.50',
    valorAverb: 350.00,
    valorBoleto: 120.00,
    telefone: '11988887777',
    lastAccess: '2025-03-20T14:30:00Z'
  },
  {
    id: '2',
    name: 'Maria Oliveira',
    cpf: '98765432100',
    email: 'maria@email.com',
    birthDate: '1985-08-22',
    registrationDate: '2025-02-12',
    isProfileComplete: false,
    numVidas: 1,
    margem: '2800.00',
    valorAverb: 0,
    valorBoleto: 450.00,
    telefone: '21977776666'
  }
];
