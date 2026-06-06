import { StructuralElement, ScheduleTask, SafetyPermit, DDSLog, SafetyIncident, WeatherCondition, LiveFeedMessage } from '../types';

// Let's programmatically generate structural elements for an industrial warehouse
const generateElements = (): StructuralElement[] => {
  const list: StructuralElement[] = [];
  const gridSections = ['A', 'B', 'C', 'D'];
  const totalGridLines = 10;

  // 1. Columns (Pilares) - 1 per section per line (40 total)
  for (const sec of gridSections) {
    for (let line = 1; line <= totalGridLines; line++) {
      const id = `PIL-${sec}${line}`;
      const isInternal = sec === 'B' || sec === 'C';
      const weight = isInternal ? 11.2 : 7.8; // Internal columns are heavier
      
      // Progress distribution (lines 1-5 already erected, 6-7 on site, 8 in transport, 9-10 in fabrication)
      let status: StructuralElement['status'] = 'Fabricacao';
      if (line <= 5) status = 'Montado';
      else if (line <= 7) status = 'NoCanteiro';
      else if (line === 8) status = 'Transporte';

      list.push({
        id,
        code: `PIL-${sec}${line}`,
        type: 'Pilar Pré-Moldado',
        gridSection: sec,
        gridLine: line,
        weightTons: weight,
        status,
        lastUpdated: '2026-06-06T09:30:00Z',
        responsible: status === 'Montado' ? 'Equipe Alpha (Precast)' : 'Logística Central',
        notes: status === 'Montado' ? 'Nivelado e estaiado conforme folga e prumo.' : undefined
      });
    }
  }

  // 2. Beams (Vigas) - connecting lengthwise columns (mostly A-A, B-B, C-C, D-D)
  for (const sec of gridSections) {
    for (let line = 1; line < totalGridLines; line++) {
      const id = `VIG-${sec}${line}-${line+1}`;
      
      let status: StructuralElement['status'] = 'Fabricacao';
      if (line <= 4) status = 'Montado';
      else if (line <= 6) status = 'NoCanteiro';
      else if (line === 7) status = 'Transporte';

      list.push({
        id,
        code: `VIG-${sec}${line}-${line+1}`,
        type: 'Viga Pré-Moldada',
        gridSection: sec,
        gridLine: line,
        weightTons: 6.5,
        status,
        lastUpdated: '2026-06-06T10:15:00Z',
        responsible: status === 'Montado' ? 'Equipe Alpha (Precast)' : 'Logística Central',
        notes: status === 'Montado' ? 'Grout de solidarização aplicado nos apoios.' : undefined
      });
    }
  }

  // 3. Steel Trusses (Tesouras Metálicas) - transversally connecting grid spans: A-B, B-C, C-D
  const spans = [
    { from: 'A', to: 'B' },
    { from: 'B', to: 'C' },
    { from: 'C', to: 'D' }
  ];
  for (let line = 1; line <= totalGridLines; line++) {
    spans.forEach((span, sIndex) => {
      const id = `TES-${span.from}${span.to}-${line}`;
      
      let status: StructuralElement['status'] = 'Fabricacao';
      if (line <= 4) status = 'Montado';
      else if (line === 5) status = 'NoCanteiro';
      else if (line === 6) status = 'Transporte';

      list.push({
        id,
        code: `TES-${span.from}${span.to}-${line}`,
        type: 'Tesoura Metálica',
        gridSection: `${span.from}-${span.to}`,
        gridLine: line,
        weightTons: 4.8,
        status,
        lastUpdated: '2026-06-06T11:00:00Z',
        responsible: status === 'Montado' ? 'Equipe Beta (Metálicas)' : 'Montagem Coordenação'
      });
    });
  }

  // 4. Roof Purlins (Terças Metálicas) - per bay span
  for (let line = 1; line < totalGridLines; line++) {
    const id = `TER-VAO-${line}-${line+1}`;
    
    let status: StructuralElement['status'] = 'Fabricacao';
    if (line <= 3) status = 'Montado';
    else if (line === 4) status = 'NoCanteiro';
    else if (line === 5) status = 'Transporte';

    list.push({
      id,
      code: id,
      type: 'Terça Metálica',
      gridSection: 'Cobertura',
      gridLine: line,
      weightTons: 1.2,
      status,
      lastUpdated: '2026-06-06T11:45:00Z',
      responsible: status === 'Montado' ? 'Equipe Beta (Metálicas)' : 'Logística'
    });
  }

  return list;
};

export const initialElements = generateElements();

export const initialTasks: ScheduleTask[] = [
  {
    id: 'TSK-001',
    name: 'Fundação e Pedestais de Concreto',
    plannedStart: '2026-05-01',
    plannedEnd: '2026-05-20',
    actualStart: '2026-05-01',
    actualEnd: '2026-05-22',
    progress: 100,
    responsible: 'Eng. Maurício (Civil)',
    phase: 'Fundação'
  },
  {
    id: 'TSK-002',
    name: 'Logística de Recebimento de Pilares',
    plannedStart: '2026-05-15',
    plannedEnd: '2026-06-15',
    actualStart: '2026-05-14',
    progress: 85,
    responsible: 'Coordenador Juliano (Suprimentos)',
    phase: 'Estrutura Pré-Moldada'
  },
  {
    id: 'TSK-003',
    name: 'Montagem de Pilares Pré-Moldados (Grid 1 a 10)',
    plannedStart: '2026-05-20',
    plannedEnd: '2026-06-12',
    actualStart: '2026-05-22',
    progress: 65,
    responsible: 'Encarregado Roberto (Alpha)',
    phase: 'Estrutura Pré-Moldada'
  },
  {
    id: 'TSK-004',
    name: 'Montagem das Vigas de Solidarização',
    plannedStart: '2026-05-28',
    plannedEnd: '2026-06-18',
    actualStart: '2026-05-29',
    progress: 50,
    responsible: 'Encarregado Roberto (Alpha)',
    phase: 'Estrutura Pré-Moldada'
  },
  {
    id: 'TSK-005',
    name: 'Içamento de Tesouras Metálicas',
    plannedStart: '2026-06-05',
    plannedEnd: '2026-06-25',
    actualStart: '2026-06-05',
    progress: 25,
    responsible: 'Supervisor Kleber (Beta)',
    phase: 'Estrutura Metálica'
  },
  {
    id: 'TSK-006',
    name: 'Fixação de Terças Metálicas e Contraventamento',
    plannedStart: '2026-06-10',
    plannedEnd: '2026-07-05',
    progress: 10,
    responsible: 'Supervisor Kleber (Beta)',
    phase: 'Estrutura Metálica'
  },
  {
    id: 'TSK-007',
    name: 'Cobertura com Telha Termoacústica',
    plannedStart: '2026-06-20',
    plannedEnd: '2026-07-20',
    progress: 0,
    responsible: 'Eng. Amanda (Coberturas)',
    phase: 'Cobertura'
  },
  {
    id: 'TSK-008',
    name: 'Fixação das Placas de Fechamento Lateral',
    plannedStart: '2026-06-25',
    plannedEnd: '2026-07-30',
    progress: 0,
    responsible: 'Eng. Maurício (Civil)',
    phase: 'Acabamentos'
  }
];

export const initialPermits: SafetyPermit[] = [
  {
    id: 'PMT-001',
    code: 'APR-2026-104',
    type: 'Rigging / Içamento',
    description: 'Içamento e posicionamento de pilar pré-moldado de 11.2 toneladas no Eixo B-6 utilizando guindaste Grove de 220 toneladas.',
    status: 'Emitido/Ativo',
    responsibleEngineer: 'Eng. Ricardo Silveira (Lifting)',
    safetyTechnician: 'Marcos Pontes (SST)',
    issuedAt: '2026-06-06T07:00:00Z',
    validUntil: '2026-06-06T17:00:00Z',
    risksIdentified: [
      'Ruptura de cabo ou acessório de içamento',
      'Desestabilização/tombamento do guindaste',
      'Prensagem de membros na aproximação do pilar',
      'Vento lateral excessivo'
    ],
    measuresImplemented: [
      'Teste de sonorização das patolas e placas de apoio completas',
      'Isolamento de raio de 15m com fita zebrada e cones',
      'Anemômetro instalado na lança com alarme sonoro',
      'Inspeção prévia certificada de manilhas, cintas e cabos (Tag de cor do mês)',
      'Uso de rádio de comunicação em canal dedicado exclusivo'
    ],
    workersAuthorizedCount: 6
  },
  {
    id: 'PMT-002',
    code: 'APR-2026-105',
    type: 'Trabalho em Altura',
    description: 'Fixação de travas e contraventamentos na tesoura de cobertura metálica - Vão C-D, Linhas 4 e 5. Uso de plataformas elevatórias articuladas (PTAs).',
    status: 'Emitido/Ativo',
    responsibleEngineer: 'Eng. Amanda Reis (Mecânica)',
    safetyTechnician: 'Carla Vasconcelos (SST)',
    issuedAt: '2026-06-06T07:30:00Z',
    validUntil: '2026-06-06T17:30:00Z',
    risksIdentified: [
      'Queda de operário em altura diferente',
      'Queda de ferramentas e parafusos sobre equipes de solo',
      'Colisão da plataforma elevatória com vigas instaladas',
      'Trabalho próximo à rede elétrica provisória'
    ],
    measuresImplemented: [
      'Uso de cinto de segurança tipo paraquedista com duplo talabarte ancorado na cesta',
      'Fixação de porta-ferramentas amarrado ao pulso de todos os montadores',
      'Isolamento total da projeção vertical da montagem',
      'Operadores de PTA habilitados e portando crachá de NR-35 e NR-18'
    ],
    workersAuthorizedCount: 4
  },
  {
    id: 'PMT-003',
    code: 'APR-2026-101',
    type: 'Trabalho Quente (Solda)',
    description: 'Soldagem do console de apoio metálico para as terças no topo das vigas de transição - Linha 3.',
    status: 'Encerrado',
    responsibleEngineer: 'Eng. Amanda Reis (Mecânica)',
    safetyTechnician: 'Carla Vasconcelos (SST)',
    issuedAt: '2026-06-05T08:00:00Z',
    validUntil: '2026-06-05T17:00:00Z',
    risksIdentified: [
      'Fagulhas/Partículas incandescentes caindo no solo (incêndio)',
      'Queimadura do soldador por respingos',
      'Choque elétrico na máquina de solda'
    ],
    measuresImplemented: [
      'Uso de manta antichama resistente para contenção de faíscas',
      'Extintor de água e pó químico ao lado da área de solda',
      'Perneira, luva de raspa comprida e máscara com filtro ativo eletrônico'
    ],
    workersAuthorizedCount: 2
  }
];

export const initialDDS: DDSLog[] = [
  {
    id: 'DDS-001',
    date: '2026-06-06',
    title: 'Ancoragem NR-35 & Cuidados Especiais com Ventos para Montagem de Metais',
    instructor: 'Coordenadora Carla Vasconcelos',
    participantsCount: 28,
    topics: [
      'Exigência de 100% de tempo ancorado ao se deslocar sobre vigas de pré-moldado.',
      'Uso da linha de vida temporária de cabo de aço instalada nos pilares.',
      'Velocidade limite do vento: Içamento proibido para vento sustentado > 35 km/h.',
      'Manter canais de rádio limpos durante a descida e encaixe da peça.'
    ],
    observations: 'Todos os montadores assinaram a lista física de presença antes do início do expediente de hoje.'
  },
  {
    id: 'DDS-002',
    date: '2026-06-05',
    title: 'Logística de Cargas Pesadas e Isolamento de Raio de Giro dos Guindastes',
    instructor: 'Téc. Marcos Pontes',
    participantsCount: 31,
    topics: [
      'Proibido cruzar o percurso da carga suspensa sob qualquer pretexto.',
      'A função do sinaleiro/rigger de campo com colete laranja de alta visibilidade.',
      'Isolamento físico do perímetro usando limitadores plásticos rígidos nos cantoneiros.'
    ]
  }
];

export const initialIncidents: SafetyIncident[] = [
  {
    id: 'INC-001',
    date: '2026-06-06T09:15:00Z',
    type: 'Desvio',
    description: 'Montador da Equipe Beta flagrado trabalhando na plataforma da PTA sem o talabarte conectado ao ponto de ancoragem interno da cesta.',
    area: 'Setor de Montagem Metálica (Eixo C-4)',
    reporter: 'Téc. Carla Vasconcelos',
    actionTaken: 'Atividade imediatamente paralisada, operário advertido e reorientado sobre o procedimento correto. O ponto de ancoragem foi reafirmado e o trabalho reiniciado.',
    status: 'Resolvido'
  },
  {
    id: 'INC-002',
    date: '2026-06-05T14:20:00Z',
    type: 'Quase Acidente',
    description: 'Ao erguer a viga de solidarização VIG-A6-7, um dos cabos guia de nylon rompeu. A viga girou levemente de forma brusca no ar. Ninguém estava no raio de ação.',
    area: 'Área de Rigging Geral (Eixo A)',
    reporter: 'Eng. Ricardo Silveira',
    actionTaken: 'Substituição imediata por cabo guia de poliéster de alta resistência de 1/2 polegada. Redobrada a distância mínima das barreiras físicas de isolamento.',
    status: 'Resolvido'
  },
  {
    id: 'INC-003',
    date: '2026-06-06T11:40:00Z',
    type: 'Desvio',
    description: 'Caminhão de entrega de telhas estacionou em área de manobra do guindaste principal, impedindo o avanço e reduzindo o espaço de giro seguro.',
    area: 'Rua Interna - Setor Oeste',
    reporter: 'Coord. Roberto',
    actionTaken: 'Sinalização de trânsito provisória reforçada e recolocação física do caminhão para o pátio de estoque de materiais secundários.',
    status: 'Resolvido'
  }
];

export const initialWeather: WeatherCondition = {
  windSpeedKmh: 14.2,
  windStatus: 'Seguro',
  temperatureC: 24.5,
  rainPossibilityPercentage: 10,
  lastUpdated: '2026-06-06T13:45:00Z'
};

export const initialFeed: LiveFeedMessage[] = [
  {
    id: 'F-1',
    timestamp: '2026-06-06T13:45:00Z',
    category: 'Clima',
    message: 'Boletim de Clima atualizado: Vento calmo (14.2 km/h). Condição excelente para içamento de estruturas metálicas e pilares pré-moldados.',
    severity: 'success'
  },
  {
    id: 'F-2',
    timestamp: '2026-06-06T13:10:00Z',
    category: 'Montagem',
    message: 'Pilar PIL-D5 montado com sucesso! Nivelamento finalizado e contraventado provisoriamente com cabos extensores.',
    severity: 'success'
  },
  {
    id: 'F-3',
    timestamp: '2026-06-06T11:40:00Z',
    category: 'Segurança',
    message: 'Desvio registrado: Caminhão paralisado em local incorreto de manobra resolvido e área liberada.',
    severity: 'info'
  },
  {
    id: 'F-4',
    timestamp: '2026-06-06T10:30:00Z',
    category: 'Logística',
    message: 'Carreta nº 4 (Placa ABC-1D23) com Vigas de Fechamento VIG-D6-7 e VIG-D7-8 chegou ao porto seco da obra. Iniciada conferência de notas corporativas.',
    severity: 'info'
  },
  {
    id: 'F-5',
    timestamp: '2026-06-06T09:15:00Z',
    category: 'Segurança',
    message: 'Alerta SST: Colaborador instruído devido à ancoragem ausente na PTA. Desvio classificado e resolvido.',
    severity: 'warning'
  }
];
