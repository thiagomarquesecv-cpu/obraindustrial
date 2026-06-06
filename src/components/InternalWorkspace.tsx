import React, { useState } from 'react';
import { 
  Briefcase, 
  DollarSign, 
  FileText, 
  Layers, 
  ShieldCheck, 
  Truck, 
  ClipboardCheck, 
  Plus, 
  Trash2, 
  CheckCircle2, 
  AlertTriangle, 
  Search, 
  FileSpreadsheet, 
  Download, 
  Activity, 
  ArrowRight, 
  TrendingUp, 
  Cpu 
} from 'lucide-react';
import { StructuralElement } from '../types';

interface InternalWorkspaceProps {
  elements: StructuralElement[];
  onAddElement: (element: Omit<StructuralElement, 'id' | 'lastUpdated'>) => void;
  onUpdateElement: (id: string, status: any) => void;
  addFeedItem?: (category: 'Logística' | 'Montagem' | 'Segurança' | 'Clima', message: string, severity: 'info' | 'warning' | 'danger' | 'success') => void;
}

// Sub-interfaces for Internal state
interface ConstructionProject {
  id: string;
  name: string;
  client: string;
  location: string;
  areaSqm: number;
  estimatedBudget: number;
  deliveryDeadline: string;
  leadEngineer: string;
  status: 'Iniciada' | 'Planejamento' | 'Estudo de Viabilidade';
  totalWeightTons: number;
}

interface BudgetItem {
  id: string;
  category: string;
  description: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  usedCount: number;
}

interface ProjectDrawing {
  id: string;
  code: string;
  title: string;
  category: 'Fundação' | 'Estrutura Concreto' | 'Estrutura Metálica' | 'Cobertura' | 'Acabamento';
  author: string;
  version: string;
  approved: boolean;
  approvalDate: string;
  sizeMB: number;
}

interface FabricationLog {
  id: string;
  elementCode: string;
  elementType: string;
  concreteMixGrade?: string; // MPA
  castingDate: string;
  curingDays: number;
  weldTestPassed?: boolean;
  inspectorId: string;
  status: 'Aguardando' | 'Cura' | 'Finalizado';
}

interface QualityCheck {
  id: string;
  elementCode: string;
  elementType: string;
  axisDeviationMm: number;
  heightDeviationMm: number;
  crackInspection: 'Conforme' | 'Não Conforme';
  surfaceTest: 'Conforme' | 'Não Conforme';
  stampApproved: boolean;
  dateInspec: string;
}

interface CaravanTrailer {
  id: string;
  trailerPlate: string;
  driverName: string;
  carrierCompany: string;
  assignedElements: string[]; // Codes
  maxWeightLimitTons: number;
  departureTime?: string;
  dispatched: boolean;
  driverDocsOk: boolean;
}

export default function InternalWorkspace({
  elements,
  onAddElement,
  onUpdateElement,
  addFeedItem
}: InternalWorkspaceProps) {
  // Navigation tabs of internal workspace
  const [innerTab, setInnerTab] = useState<'project' | 'budget' | 'drawings' | 'manufacturing' | 'quality' | 'loading' | 'delivery'>('project');

  // --- STATE FOR 1. NOVA OBRA ---
  const [projects, setProjects] = useState<ConstructionProject[]>([
    {
      id: 'PRJ-2026-01',
      name: 'Expansão Planta Beta West',
      client: 'LogisAliança S/A',
      location: 'Distrito Industrial, Londrina - PR',
      areaSqm: 14500,
      estimatedBudget: 4200000,
      deliveryDeadline: '30/07/2026',
      leadEngineer: 'Eng. Maurício Ribeiro (Civil)',
      status: 'Iniciada',
      totalWeightTons: 380,
    },
    {
      id: 'PRJ-2026-02',
      name: 'Galpão Logístico Gama-3',
      client: 'Moderna Log Importações',
      location: 'Rodovia RS-118, Cachoeirinha - RS',
      areaSqm: 8200,
      estimatedBudget: 2800000,
      deliveryDeadline: '15/10/2026',
      leadEngineer: 'Eng. Amanda Reis (Coberturas)',
      status: 'Planejamento',
      totalWeightTons: 195,
    }
  ]);

  // Project form states
  const [prjName, setPrjName] = useState('');
  const [prjClient, setPrjClient] = useState('');
  const [prjLocation, setPrjLocation] = useState('');
  const [prjArea, setPrjArea] = useState(0);
  const [prjBudget, setPrjBudget] = useState(0);
  const [prjDeadline, setPrjDeadline] = useState('');
  const [prjEngineer, setPrjEngineer] = useState('');

  const handleCreateProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prjName || !prjClient) return;

    const newPrj: ConstructionProject = {
      id: `PRJ-2026-0${projects.length + 1}`,
      name: prjName,
      client: prjClient,
      location: prjLocation || 'Área Industrial',
      areaSqm: prjArea || 5000,
      estimatedBudget: prjBudget || 1500000,
      deliveryDeadline: prjDeadline || '12/12/2026',
      leadEngineer: prjEngineer || 'Eng. Maurício Ribeiro',
      status: 'Planejamento',
      totalWeightTons: Math.round((prjArea || 5000) * 0.035), // approximate tonnage coefficient
    };

    setProjects([...projects, newPrj]);
    if (addFeedItem) {
      addFeedItem('Logística', `Nova obra corporativa cadastrada: "${prjName}" de ${prjClient}.`, 'success');
    }

    // Reset Form
    setPrjName('');
    setPrjClient('');
    setPrjLocation('');
    setPrjArea(0);
    setPrjBudget(0);
    setPrjDeadline('');
    setPrjEngineer('');
  };

  // --- STATE FOR 2. ORÇAMENTO ---
  const [budgetItems, setBudgetItems] = useState<BudgetItem[]>([
    { id: 'B-01', category: 'Fundação', description: 'Concreto Autoadensável fck=30MPa p/ Estacas', quantity: 180, unit: 'm³', unitPrice: 420.00, usedCount: 180 },
    { id: 'B-02', category: 'Fundação', description: 'Armadura CA-50 Cortada/Dobrada p/ Estacas', quantity: 12.5, unit: 'Toneladas', unitPrice: 6500.00, usedCount: 12.5 },
    { id: 'B-03', category: 'Pré-Moldados', description: 'Pilares Telescópicos Concreto fck=50MPa', quantity: 40, unit: 'unidades', unitPrice: 4800.00, usedCount: 20 },
    { id: 'B-04', category: 'Pré-Moldados', description: 'Viga de Transição / Braço Concreto Protendido', quantity: 36, unit: 'unidades', unitPrice: 3200.00, usedCount: 18 },
    { id: 'B-05', category: 'Estrutura Metálica', description: 'Tesouras Metálicas Vão Livre de Aço Sac-41', quantity: 30, unit: 'unidades', unitPrice: 7100.00, usedCount: 12 },
    { id: 'B-06', category: 'Estrutura Metálica', description: 'Terças de Contraventamento Dobradas Galvanizadas', quantity: 180, unit: 'barras', unitPrice: 360.00, usedCount: 45 },
    { id: 'B-07', category: 'Cobertura', description: 'Telhas Termoacústicas PU Translúcidas 0.50mm', quantity: 14500, unit: 'm²', unitPrice: 85.00, usedCount: 0 },
    { id: 'B-08', category: 'Cobertura & Acabamentos', description: 'Calhas, Rufos e Acessórios de Escoamento', quantity: 512, unit: 'metros', unitPrice: 120.00, usedCount: 110 },
    { id: 'B-09', category: 'Serviços', description: 'Diária Guindaste Hidráulico Grove 220 Tons', quantity: 30, unit: 'Diárias', unitPrice: 7800.00, usedCount: 12 },
  ]);

  const [filterCategory, setFilterCategory] = useState<string>('All');

  // Interactive price simulation state
  const handleModifyQuantity = (id: string, delta: number) => {
    setBudgetItems(prev => prev.map(item => {
      if (item.id === id) {
        const nextQty = Math.max(0, item.quantity + delta);
        return { ...item, quantity: nextQty };
      }
      return item;
    }));
  };

  const handleModifyUnitPrice = (id: string, nextPriceStr: string) => {
    const val = parseFloat(nextPriceStr);
    if (!isNaN(val)) {
      setBudgetItems(prev => prev.map(item => item.id === id ? { ...item, unitPrice: val } : item));
    }
  };

  const totalBudgetCost = budgetItems.reduce((acc, item) => acc + (item.quantity * item.unitPrice), 0);
  const totalExecutedCost = budgetItems.reduce((acc, item) => acc + (item.usedCount * item.unitPrice), 0);

  // --- STATE FOR 3. PROJETO (ENGINEERING DESIGN) ---
  const [projectDrawings, setProjectDrawings] = useState<ProjectDrawing[]>([
    { id: 'D-01', code: 'PROJ-CIV-FD-001', title: 'Planta de Locação dos Pedestais e Estacas de Fundação', category: 'Fundação', author: 'Eng. Maurício Ribeiro', version: 'R3_Refletida', approved: true, approvalDate: '12/04/2026', sizeMB: 18.2 },
    { id: 'D-02', code: 'PROJ-CON-PR-002', title: 'Forma e Armação de Pilares Pré-Moldados Seção H', category: 'Estrutura Concreto', author: 'Eng. Maurício Ribeiro', version: 'R1_Oficial', approved: true, approvalDate: '24/04/2026', sizeMB: 14.5 },
    { id: 'D-03', code: 'PROJ-CON-VT-003', title: 'Viga de Transição e Apoio do Braço de Escoramento', category: 'Estrutura Concreto', author: 'Eng. Maurício Ribeiro', version: 'R2_Ajuste', approved: true, approvalDate: '28/04/2026', sizeMB: 9.80 },
    { id: 'D-04', code: 'PROJ-MET-TS-001', title: 'Estrutural de Tesouras Metálicas Treliçadas de Vão Livre', category: 'Estrutura Metálica', author: 'Eng. Amanda Reis', version: 'R5_Definitiva', approved: true, approvalDate: '02/05/2026', sizeMB: 26.4 },
    { id: 'D-05', code: 'PROJ-MET-TR-002', title: 'Esquema de Montagem de Terças e Tirantes Rigificadores em Aço', category: 'Estrutura Metálica', author: 'Eng. Amanda Reis', version: 'R3_Aprovada', approved: true, approvalDate: '10/05/2026', sizeMB: 11.1 },
    { id: 'D-06', code: 'PROJ-COB-TL-001', title: 'Modulação de Telhas Termoacústicas e Detalhe de Vedação Calhas/Rufos', category: 'Cobertura', author: 'Arq. Mariana Mendes', version: 'R1_Estudo', approved: false, approvalDate: 'Aguardando', sizeMB: 33.7 },
  ]);

  const toggleApproveDrawing = (id: string) => {
    setProjectDrawings(prev => prev.map(dwg => {
      if (dwg.id === id) {
        const approved = !dwg.approved;
        return {
          ...dwg,
          approved,
          approvalDate: approved ? new Date().toLocaleDateString('pt-BR') : 'Aguardando'
        };
      }
      return dwg;
    }));
  };

  // --- STATE FOR 4. CONTROLE DE FABRICAÇÃO ---
  const [manufacturingLogs, setManufacturingLogs] = useState<FabricationLog[]>([
    { id: 'MFG-001', elementCode: 'PIL-A6', elementType: 'Pilar Pré-Moldado', concreteMixGrade: 'C-50 MPa', castingDate: '2026-05-18', curingDays: 28, inspectorId: 'Ins. Roberto S.', status: 'Finalizado' },
    { id: 'MFG-002', elementCode: 'PIL-A9', elementType: 'Pilar Pré-Moldado', concreteMixGrade: 'C-50 MPa', castingDate: '2026-05-28', curingDays: 14, inspectorId: 'Ins. Roberto S.', status: 'Cura' },
    { id: 'MFG-003', elementCode: 'VIG-B4-5', elementType: 'Viga de Transição', concreteMixGrade: 'C-40 MPa', castingDate: '2026-05-30', curingDays: 12, inspectorId: 'Ins. Roberto S.', status: 'Cura' },
    { id: 'MFG-004', elementCode: 'TES-BC-8', elementType: 'Tesoura Metálica', castingDate: '2026-06-01', curingDays: 0, weldTestPassed: true, inspectorId: 'Sub. Carlos M.', status: 'Finalizado' },
    { id: 'MFG-005', elementCode: 'TES-CD-9', elementType: 'Tesoura Metálica', castingDate: '2026-06-03', curingDays: 0, weldTestPassed: false, inspectorId: 'Sub. Carlos M.', status: 'Aguardando' },
  ]);

  // Handle concrete curing day simulation
  const handleIncrementCure = (id: string) => {
    setManufacturingLogs(prev => prev.map(log => {
      if (log.id === id) {
        const days = log.curingDays + 1;
        const status = days >= 28 ? 'Finalizado' : log.status;
        return { ...log, curingDays: days, status };
      }
      return log;
    }));
  };

  const handleVerifyWeld = (id: string, outcome: boolean) => {
    setManufacturingLogs(prev => prev.map(log => {
      if (log.id === id) {
        return { ...log, weldTestPassed: outcome, status: outcome ? 'Finalizado' : log.status };
      }
      return log;
    }));
  };

  // --- STATE FOR 5. INSPEÇÃO DE QUALIDADE DE PEÇAS ---
  const [qualityChecks, setQualityChecks] = useState<QualityCheck[]>([
    { id: 'QC-001', elementCode: 'PIL-B3', elementType: 'Pilar Pré-Moldado', axisDeviationMm: 2, heightDeviationMm: -3, crackInspection: 'Conforme', surfaceTest: 'Conforme', stampApproved: true, dateInspec: '02/06/2026' },
    { id: 'QC-002', elementCode: 'VIG-A4-5', elementType: 'Viga Pré-Moldada', axisDeviationMm: 7, heightDeviationMm: 4, crackInspection: 'Conforme', surfaceTest: 'Conforme', stampApproved: false, dateInspec: '04/06/2026' },
    { id: 'QC-003', elementCode: 'TES-AB-5', elementType: 'Tesoura Metálica', axisDeviationMm: -1, heightDeviationMm: 2, crackInspection: 'Conforme', surfaceTest: 'Conforme', stampApproved: true, dateInspec: '05/06/2026' },
  ]);

  const [inputCode, setInputCode] = useState('');
  const [inputType, setInputType] = useState('Pilar Pré-Moldado');
  const [axialDev, setAxialDev] = useState(0);
  const [heightDev, setHeightDev] = useState(0);
  const [cracks, setCracks] = useState<'Conforme' | 'Não Conforme'>('Conforme');
  const [surface, setSurface] = useState<'Conforme' | 'Não Conforme'>('Conforme');

  const handleRegisterQualityCheck = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputCode) return;

    // Check tolerances
    const limitsPassed = Math.abs(axialDev) <= 5 && Math.abs(heightDev) <= 10 && cracks === 'Conforme' && surface === 'Conforme';

    const newQC: QualityCheck = {
      id: `QC-00${qualityChecks.length + 1}`,
      elementCode: inputCode.toUpperCase(),
      elementType: inputType,
      axisDeviationMm: axialDev,
      heightDeviationMm: heightDev,
      crackInspection: cracks,
      surfaceTest: surface,
      stampApproved: limitsPassed,
      dateInspec: new Date().toLocaleDateString('pt-BR'),
    };

    setQualityChecks([newQC, ...qualityChecks]);

    if (limitsPassed) {
      // Find element and allow it to go to transport or just announce
      if (addFeedItem) {
        addFeedItem('Logística', `Inspeção Qualidade: ${newQC.elementCode} passou nos testes dimensionais. Carimbo APR-QUALIDADE emitido.`, 'success');
      }
    } else {
      if (addFeedItem) {
        addFeedItem('Segurança', `Inspeção Qualidade FALHA: Peça ${newQC.elementCode} rejeitada. Desvio axial (${axialDev}mm) fora dos limites!`, 'danger');
      }
    }

    setInputCode('');
    setAxialDev(0);
    setHeightDev(0);
  };

  // --- STATE FOR 6. CARREGAMENTO & DESPACHO ---
  const [trailers, setTrailers] = useState<CaravanTrailer[]>([
    { id: 'TR-1', trailerPlate: 'LND-9I12', driverName: 'Carlos Silveira', carrierCompany: 'Express Log Pré-Moldados', assignedElements: ['PIL-B7', 'VIG-C6-7'], maxWeightLimitTons: 25, dispatched: false, driverDocsOk: true },
    { id: 'TR-2', trailerPlate: 'SPB-4G88', driverName: 'Marcos de Souza', carrierCompany: 'Metalúrgica Transportes', assignedElements: ['TES-CD-5', 'TES-BC-6'], maxWeightLimitTons: 18, dispatched: false, driverDocsOk: true },
  ]);

  const [inputPlate, setInputPlate] = useState('');
  const [inputDriver, setInputDriver] = useState('');
  const [selectedLoadCodes, setSelectedLoadCodes] = useState<string[]>([]);

  const handleDispatchTrailer = (id: string) => {
    setTrailers(prev => prev.map(tr => {
      if (tr.id === id) {
        // Automatically dispatch all assigned elements to transit
        tr.assignedElements.forEach(code => {
          const matched = elements.find(e => e.code === code);
          if (matched) {
            onUpdateElement(matched.id, 'Transporte');
          }
        });

        if (addFeedItem) {
          addFeedItem('Logística', `Carregamento Concluído: Carreta ${tr.trailerPlate} despachada rumo ao canteiro. Carga útil: ${tr.assignedElements.join(', ')}`, 'warning');
        }

        return { ...tr, dispatched: true, departureTime: new Date().toLocaleTimeString('pt-BR') };
      }
      return tr;
    }));
  };

  // --- STATE FOR 7. ENTREGA & RECEBIMENTO ---
  const handleAcknowledgeArrival = (itemCode: string) => {
    const el = elements.find(e => e.code === itemCode);
    if (el) {
      onUpdateElement(el.id, 'NoCanteiro');
      if (addFeedItem) {
        addFeedItem('Logística', `Portaria Gates: Recebido e descarregado o componente estrutural ${itemCode}. Ingressado na área de staging.`, 'success');
      }
    }
  };

  return (
    <div className="bg-[#121417]/35 border border-[#2A2D31] rounded-sm p-5 space-y-6">
      
      {/* Top Domain Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start gap-4 pb-4 border-b border-[#2A2D31]/70">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1 px-2.5 bg-gradient-to-r from-teal-500 to-cyan-500 text-[#0A0C0E] font-black text-xs uppercase font-mono rounded-sm">
              Escritório & Fábrica
            </span>
            <span className="text-xs text-gray-500 font-mono">SISTEMA INTEGRADO</span>
          </div>
          <h2 className="text-lg font-bold font-mono text-white mt-1 uppercase tracking-wider">
            Janela de Trabalho Interno (Ações Administrativas)
          </h2>
          <p className="text-[11px] text-gray-400 mt-0.5 leading-relaxed font-sans max-w-4xl">
            Modulo corporativo de retaguarda. Gerencie orçamentos do projeto, desenhos e revisões AutoCAD, controle de fabricação na concretaria, inspeção de qualidade de componentes, pesagem de carretas nos gates de expedição industrial.
          </p>
        </div>
      </div>

      {/* Internal Navigation Tabs */}
      <div className="flex flex-wrap p-1 bg-[#121417] rounded-sm border border-[#2A2D31] gap-1 font-mono text-xs">
        {[
          { id: 'project', label: '1. Nova Obra', icon: Briefcase },
          { id: 'budget', label: '2. Orçamento', icon: DollarSign },
          { id: 'drawings', label: '3. Projeto & CAD', icon: FileText },
          { id: 'manufacturing', label: '4. Fabricação', icon: Cpu },
          { id: 'quality', label: '5. Inspeção Peças', icon: ClipboardCheck },
          { id: 'loading', label: '6. Carregamento', icon: Truck },
          { id: 'delivery', label: '7. Entrega Gates', icon: CheckCircle2 }
        ].map((tab) => {
          const isActive = innerTab === tab.id;
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setInnerTab(tab.id as any)}
              className={`flex items-center gap-1.5 py-2 px-3 rounded-sm font-semibold transition-colors uppercase tracking-tight text-[10.5px] cursor-pointer
                ${isActive 
                  ? 'bg-[#FF8C00] text-[#0A0C0E]' 
                  : 'text-gray-400 hover:text-white hover:bg-[#1C1F24]'
                }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* RENDER DYNAMIC SUB-WORKSPACE */}
      <div className="bg-[#121417] p-5 rounded-sm border border-[#2A2D31] text-white">
        
        {/* TAB 1: NOVA OBRA */}
        {innerTab === 'project' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b border-[#2A2D31]/50 pb-3">
              <div className="flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-[#FF8C00]" />
                <h3 className="font-mono font-bold text-sm text-white uppercase">[Estudo e Cadastro de Nova Obra]</h3>
              </div>
              <span className="text-[10px] text-gray-500 font-mono">2 Obras Ativas</span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Form Input */}
              <form onSubmit={handleCreateProject} className="space-y-3 bg-[#1C1F24] p-4 border border-[#2A2D31] rounded-sm lg:col-span-1">
                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-300 font-mono border-b border-[#2A2D31] pb-2 mb-3">
                  Configurar Novo Empreendimento
                </h4>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-gray-400 uppercase">Nome da Obra *</label>
                  <input
                    type="text"
                    required
                    value={prjName}
                    onChange={(e) => setPrjName(e.target.value)}
                    placeholder="Ex: Armazém Logístico Norte"
                    className="w-full bg-[#121417] border border-[#2A2D31] rounded-sm p-1.5 text-xs focus:ring-1 focus:ring-[#FF8C00] outline-none text-white"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-gray-400 uppercase">Cliente Contratante *</label>
                  <input
                    type="text"
                    required
                    value={prjClient}
                    onChange={(e) => setPrjClient(e.target.value)}
                    placeholder="Ex: Coca-Cola Distribuição"
                    className="w-full bg-[#121417] border border-[#2A2D31] rounded-sm p-1.5 text-xs focus:ring-1 focus:ring-[#FF8C00] outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-gray-400 uppercase">Cidade / UF</label>
                  <input
                    type="text"
                    value={prjLocation}
                    onChange={(e) => setPrjLocation(e.target.value)}
                    placeholder="Ex: Maringá - PR"
                    className="w-full bg-[#121417] border border-[#2A2D31] rounded-sm p-1.5 text-xs focus:ring-1 focus:ring-[#FF8C00] outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-gray-400 uppercase">Área Total M²</label>
                    <input
                      type="number"
                      value={prjArea || ''}
                      onChange={(e) => setPrjArea(parseInt(e.target.value) || 0)}
                      placeholder="12000"
                      className="w-full bg-[#121417] border border-[#2A2D31] rounded-sm p-1.5 text-xs text-white uppercase outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-gray-400 uppercase">Orçamento R$</label>
                    <input
                      type="number"
                      value={prjBudget || ''}
                      onChange={(e) => setPrjBudget(parseInt(e.target.value) || 0)}
                      placeholder="3500000"
                      className="w-full bg-[#121417] border border-[#2A2D31] rounded-sm p-1.5 text-xs text-white outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-gray-400 uppercase">Engenheiro Gestor</label>
                  <input
                    type="text"
                    value={prjEngineer}
                    onChange={(e) => setPrjEngineer(e.target.value)}
                    placeholder="Ex: Eng. Maurício (Civil)"
                    className="w-full bg-[#121417] border border-[#2A2D31] rounded-sm p-1.5 text-xs text-white"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-gray-400 uppercase">Prazo de Entrega Estimado</label>
                  <input
                    type="text"
                    value={prjDeadline}
                    onChange={(e) => setPrjDeadline(e.target.value)}
                    placeholder="Ex: 30/12/2026"
                    className="w-full bg-[#121417] border border-[#2A2D31] rounded-sm p-1.5 text-xs text-white"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-[#FF8C00] hover:bg-[#FF8C00]/90 text-[#0A0C0E] py-2 px-3 text-xs font-mono font-bold rounded-sm mt-2 transition-colors cursor-pointer text-center"
                >
                  <Plus className="inline-block w-3.5 h-3.5 mr-1" />
                  Cadastrar Projeto de Obra
                </button>
              </form>

              {/* Active Projects List */}
              <div className="lg:col-span-2 space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-300 font-mono flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4 text-[#FF8C00]" />
                  Portfólio de Obras Estruturadas
                </h4>

                {projects.map((p) => (
                  <div key={p.id} className="p-4 rounded-sm border border-[#2A2D31] bg-[#16191D]/80 grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-1">
                      <span className="text-[9px] font-mono bg-cyan-900/40 text-cyan-400 px-1.5 py-0.5 rounded-sm border border-cyan-800/30">
                        {p.id}
                      </span>
                      <h4 className="text-xs font-bold text-white uppercase mt-1">{p.name}</h4>
                      <p className="text-[10px] text-gray-400">Cliente: {p.client}</p>
                      <p className="text-[10px] text-gray-500 italic mt-0.5">{p.location}</p>
                    </div>

                    <div className="space-y-1 font-mono text-xs text-gray-300">
                      <div>📐 Área Construída: <span className="font-bold text-white">{p.areaSqm.toLocaleString()} m²</span></div>
                      <div>⛓️ Peso Total Aço/Concreto: <span className="font-bold text-[#FF8C00]">{p.totalWeightTons} Toneladas</span></div>
                      <div>🏁 Prazo Entrega: <span className="font-semibold text-emerald-400">{p.deliveryDeadline}</span></div>
                    </div>

                    <div className="flex flex-col justify-between items-start md:items-end font-mono">
                      <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-sm border
                        ${p.status === 'Iniciada' 
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' 
                          : 'bg-amber-500/10 text-amber-500 border-amber-500/30'
                        }`}>
                        {p.status}
                      </span>
                      <div className="text-[11px] text-gray-400 mt-2 text-right">
                        <div>Orçamento Total Previsto:</div>
                        <div className="font-bold text-[#FF8C00] text-sm">R$ {p.estimatedBudget.toLocaleString('pt-BR')}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

            </div>
          </div>
        )}

        {/* TAB 2: ORÇAMENTO */}
        {innerTab === 'budget' && (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row justify-between items-baseline gap-2 border-b border-[#2A2D31]/40 pb-3">
              <div className="flex items-center gap-1.5">
                <FileSpreadsheet className="w-4 h-4 text-[#FF8C00]" />
                <h3 className="font-mono font-bold text-sm text-white uppercase">Gestão e Orçamento de Insumos Industriais</h3>
              </div>
              <div className="flex items-center gap-3 font-mono text-xs">
                <span>Filtrar:</span>
                <select 
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                  className="bg-[#1C1F24] border border-[#2A2D31] text-xs text-gray-200 outline-none p-1 rounded-sm"
                >
                  <option value="All">Todos Insumos</option>
                  <option value="Fundação">Serviços e Fundação</option>
                  <option value="Pré-Moldados">Peças Pré-Moldadas</option>
                  <option value="Estrutura Metálica">Estrutura Metálica</option>
                  <option value="Cobertura">Cobertura & Forros</option>
                  <option value="Serviços">Logística & Maquinários</option>
                </select>
              </div>
            </div>

            {/* Simulated Live Budget Indicators */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-[#1C1F24] p-4 border border-[#2A2D31] rounded-sm font-mono text-xs">
              <div className="border-l-4 border-[#FF8C00] pl-3">
                <span className="text-gray-400 block text-[10px] uppercase font-bold">Orçamento Total Planejado</span>
                <span className="text-lg font-bold text-white">R$ {totalBudgetCost.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
              </div>
              <div className="border-l-4 border-teal-400 pl-3">
                <span className="text-gray-400 block text-[10px] uppercase font-bold">Investimento Executado em Fábrica/Campo</span>
                <span className="text-lg font-bold text-[#4ADE80]">R$ {totalExecutedCost.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
              </div>
              <div className="border-l-4 border-cyan-400 pl-3">
                <span className="text-gray-400 block text-[10px] uppercase font-bold">Saldo Financeiro de Contingência</span>
                <span className="text-lg font-bold text-cyan-400">R$ {(totalBudgetCost - totalExecutedCost).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
              </div>
            </div>

            {/* Budget list */}
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left text-gray-300 font-mono border-collapse">
                <thead>
                  <tr className="bg-[#1C1F24] border-b border-[#2A2D31] text-gray-400 uppercase text-[9px]">
                    <th className="p-2.5">Código / Categoria</th>
                    <th className="p-2.5">Descrição Técnica do Insumo</th>
                    <th className="p-2.5 text-center">Quantidade</th>
                    <th className="p-2.5 text-right">Preço Unitário</th>
                    <th className="p-2.5 text-right font-bold">Despesa Prevista</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#2A2D31]/40">
                  {budgetItems
                    .filter(item => filterCategory === 'All' || item.category === filterCategory || (filterCategory === 'Cobertura' && item.category.includes('Cobertura')))
                    .map((item) => (
                      <tr key={item.id} className="hover:bg-[#1C1F24]/40">
                        <td className="p-2.5">
                          <span className="text-[10px] text-gray-500 font-bold mr-2">{item.id}</span>
                          <span className="bg-gray-800 text-gray-300 px-1.5 py-0.5 rounded-sm border border-gray-700/50 text-[9px] uppercase">
                            {item.category}
                          </span>
                        </td>
                        <td className="p-2.5 text-white font-sans">{item.description}</td>
                        <td className="p-2.5 text-center">
                          <div className="flex items-center justify-center gap-2">
                            <button 
                              onClick={() => handleModifyQuantity(item.id, -1)}
                              className="w-5 h-5 bg-[#1C1F24] hover:bg-[#2A2D31] text-[#FF8C00] font-black border border-[#2A2D31] rounded-sm flex items-center justify-center cursor-pointer"
                            >
                              -
                            </button>
                            <span className="text-white font-bold w-12 text-center">{item.quantity} <span className="text-[9px] text-gray-500 font-normal">{item.unit}</span></span>
                            <button
                              onClick={() => handleModifyQuantity(item.id, 1)}
                              className="w-5 h-5 bg-[#1C1F24] hover:bg-[#2A2D31] text-teal-400 font-black border border-[#2A2D31] rounded-sm flex items-center justify-center cursor-pointer"
                            >
                              +
                            </button>
                          </div>
                        </td>
                        <td className="p-2.5 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <span className="text-gray-500">R$</span>
                            <input
                              type="text"
                              value={item.unitPrice}
                              onChange={(e) => handleModifyUnitPrice(item.id, e.target.value)}
                              className="bg-[#121417] border border-[#2A2D31] w-16 text-right text-xs p-0.5 text-emerald-400 font-bold rounded-sm outline-none"
                            />
                          </div>
                        </td>
                        <td className="p-2.5 text-right font-bold text-white">
                          R$ {(item.quantity * item.unitPrice).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: PROJETO & DESENHOS AUTOCAD/REVIT */}
        {innerTab === 'drawings' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-[#2A2D31]/40 pb-3">
              <div className="flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-[#FF8C00]" />
                <h3 className="font-mono font-bold text-sm text-white uppercase">Revisões de Projetos e Detalhes de Engenharia (CAD/BIM)</h3>
              </div>
              <span className="text-[10px] text-gray-400 font-mono">6 Desenhos de Engenharia Cadastrados</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {projectDrawings.map((dwg) => (
                <div key={dwg.id} className="p-4 bg-[#1C1F24] rounded-sm border border-[#2A2D31]/80 space-y-3 relative flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start mb-1 font-mono text-[9px]">
                      <span className="text-[#FF8C00] font-bold">{dwg.code}</span>
                      <span className="bg-gray-800 text-gray-400 border border-gray-700 px-1 py-0.5 rounded-sm">V-{dwg.version}</span>
                    </div>

                    <h4 className="text-xs font-bold text-white uppercase leading-tight font-sans h-8 line-clamp-2" title={dwg.title}>
                      {dwg.title}
                    </h4>

                    <div className="pt-2 grid grid-cols-2 gap-2 text-[10px] font-mono text-gray-400">
                      <div>Autor: <span className="text-gray-200 block truncate">{dwg.author}</span></div>
                      <div>Categoria: <span className="text-[#38BDF8] block truncate">{dwg.category}</span></div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#2A2D31] flex items-center justify-between font-mono text-[10px]">
                    <span className="text-gray-500">{dwg.sizeMB} MB (.dwg)</span>
                    <button 
                      onClick={() => toggleApproveDrawing(dwg.id)}
                      className={`px-2 py-1 rounded-sm border text-[9.5px] uppercase font-bold cursor-pointer transition
                        ${dwg.approved 
                          ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/25' 
                          : 'bg-rose-500/10 text-rose-400 border-rose-500/30 hover:bg-rose-500/20'
                        }`}
                    >
                      {dwg.approved ? '✔ Aprovado / Válido' : '✘ Pendente Aprovação'}
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Quick Preview Area for AutoCAD layout */}
            <div className="bg-[#16191D] p-5 border border-[#2A2D31] rounded-sm text-center">
              <h4 className="text-left text-xs font-bold uppercase font-mono tracking-wider text-gray-400 border-b border-[#2A2D31]/40 pb-2 mb-3 flex items-center justify-between">
                <span>Simulador de Vista Técnica Cad 2D (Modulação Geral)</span>
                <span className="text-[10px] text-[#38BDF8]">PLANTA_ESTRUTURAL_EXPANSÃO_BETA.DWG</span>
              </h4>
              <div className="bg-[#0A0C0E] h-48 border border-teal-500/20 rounded-sm relative overflow-hidden flex items-center justify-center font-mono text-xs">
                {/* Simulated grid lines */}
                <div className="absolute inset-0 bg-grid-[#2A2D31]/40 opacity-30 bg-[size:20px_20px]"></div>
                <div className="absolute top-2 left-2 text-emerald-400 text-[10px]">VER: 17.0X • ORTHO • SNAP ON</div>
                <div className="absolute bottom-2 right-2 text-gray-500 text-[9px]">S: 1:75 • COORD: {new Date().toLocaleTimeString('pt-BR')}</div>

                {/* Drawn abstract shape */}
                <div className="border border-sky-500 h-24 w-72 rounded-sm relative flex items-center justify-center opacity-70">
                  <span className="absolute top-0 text-[8px] text-sky-400">- Eixo A - P1 a P10 (Comprimento 120m) -</span>
                  <div className="h-20 w-0.5 bg-yellow-500 absolute left-4 border-dashed"></div>
                  <div className="h-20 w-0.5 bg-yellow-500 absolute left-24 border-dashed"></div>
                  <div className="h-20 w-0.5 bg-yellow-500 absolute left-48 border-dashed"></div>
                  <div className="h-20 w-0.5 bg-yellow-500 absolute right-4 border-dashed"></div>
                  <div className="border border-green-500 rounded-full w-8 h-8 flex items-center justify-center text-[9px] text-green-400">P-1</div>
                  <div className="border border-green-500 rounded-full w-8 h-8 flex items-center justify-center text-[9px] text-green-400 ml-12">P-2</div>
                  <div className="border border-green-500 rounded-full w-8 h-8 flex items-center justify-center text-[9px] text-green-400 ml-12">P-3</div>
                </div>

                <div className="absolute bg-[#1C1F24]/90 p-4 border border-[#2A2D31] rounded-sm max-w-sm">
                  <h5 className="text-[11px] font-bold text-[#FF8C00] uppercase mb-1">Cálculo de Carga e Dimensionamento</h5>
                  <p className="text-[10px] text-gray-300 font-sans leading-relaxed">
                    A resistência requerida dos pilares do galpão foi projetada para suportar ventos de até 120 km/h (Classe IV de Sobrecarga NBR-6123) com concreto especial C-50.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: CONTROLE DE FABRICAÇÃO (FACTORY CONCRETING / CASTING QUEUE) */}
        {innerTab === 'manufacturing' && (
          <div className="space-y-4 font-mono">
            <div className="flex items-center justify-between border-b border-[#2A2D31]/40 pb-3">
              <div className="flex items-center gap-1.5">
                <Cpu className="w-4 h-4 text-[#FF8C00]" />
                <h3 className="font-mono font-bold text-sm text-white uppercase">Controle de Produção de Pré-Fabricados</h3>
              </div>
              <span className="text-[10px] text-gray-500">Módulo Concretaria & Soldas</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* Fabrication Queue List */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-300 flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-cyan-400 animate-ping"></div>
                  Lotes Ativos de Moldagem & Cura
                </h4>

                {manufacturingLogs.map((log) => (
                  <div key={log.id} className="p-3 bg-[#1C1F24] border border-[#2A2D31] rounded-sm space-y-2">
                    <div className="flex justify-between items-center text-xs">
                      <div>
                        <span className="text-[10px] text-gray-500 font-bold mr-1">{log.id}</span>
                        <span className="font-bold text-white text-xs">{log.elementCode}</span>
                        <span className="text-[10px] text-gray-400 block">{log.elementType}</span>
                      </div>
                      
                      <span className={`text-[9.5px] font-bold px-2 py-0.5 rounded-sm border uppercase
                        ${log.status === 'Finalizado' 
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/35' 
                          : log.status === 'Cura' 
                            ? 'bg-amber-500/10 text-amber-500 border-amber-500/35 border animate-pulse'
                            : 'bg-gray-550/15 text-gray-400 border-gray-700'
                        }`}>
                        {log.status === 'Finalizado' ? 'Cura Concluída' : log.status === 'Cura' ? `Cura Física (${log.curingDays}/28d)` : 'Aguardando Molde'}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-[10.5px] text-gray-400">
                      <div>Lançado em: <span className="text-gray-300 font-sans block">{log.castingDate}</span></div>
                      {log.concreteMixGrade && <div>Fck Traço: <span className="text-sky-400 block font-bold">{log.concreteMixGrade}</span></div>}
                      {log.weldTestPassed !== undefined && (
                        <div className="col-span-2">Teste de Solda Ultrassônica: 
                          <span className={`font-bold ml-1.5 ${log.weldTestPassed ? 'text-emerald-400' : 'text-rose-400 animate-pulse'}`}>
                            {log.weldTestPassed ? 'Aprovado (Zero Fissuras)' : 'Pendente Ajustes / Refazer'}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Simulation buttons */}
                    <div className="pt-2 border-t border-[#2A2D31]/40 flex items-center justify-end gap-2 text-[10px]">
                      {log.status === 'Cura' && (
                        <button
                          onClick={() => handleIncrementCure(log.id)}
                          className="bg-sky-500/10 hover:bg-sky-500/20 text-[#38BDF8] border border-sky-500/25 py-1 px-2.5 rounded-sm transition cursor-pointer"
                        >
                          + Avançar Cura (+1 dia)
                        </button>
                      )}
                      
                      {log.elementType === 'Tesoura Metálica' && log.weldTestPassed === false && (
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleVerifyWeld(log.id, true)}
                            className="bg-emerald-500/10 hover:bg-emerald-500/25 text-emerald-400 border border-emerald-500/25 py-1 px-2.5 rounded-sm transition cursor-pointer"
                          >
                            Passar Teste Solda
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Manufacturing Instructions & Standardizations */}
              <div className="bg-[#16191D] p-4 border border-[#2A2D31] rounded-sm space-y-3 text-[11px] font-sans">
                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-300 font-mono border-b border-[#2A2D31]/40 pb-2 flex items-center gap-1 text-teal-400">
                  <ShieldCheck className="w-4 h-4 text-teal-400" />
                  Padrões Técnicos Globais (Concreteficação)
                </h4>

                <div className="space-y-2 text-gray-300 text-xs">
                  <p className="leading-relaxed">
                    <span className="font-mono text-amber-500 font-bold block mb-0.5">I. RESISTÊNCIA DE PROJETO (fck):</span> Pilares principais exigem concreto autoadensável fck=50MPa para permitir alta velocidade de desmoldagem (72 horas) sem fissuração estrutural.
                  </p>
                  <p className="leading-relaxed">
                    <span className="font-mono text-amber-500 font-bold block mb-0.5">II. ESTAIAMENTO EM CURA:</span> Peças de concreto permanecem estaiadas sob gotejamento de água constante por 7 dias (cura úmida mecânica) para prevenir perda de água rápida.
                  </p>
                  <p className="leading-relaxed">
                    <span className="font-mono text-amber-500 font-bold block mb-0.5">III. CONFORMIDADE SOLDURA:</span> Todas as juntas soldadas de perfis de aço estruturais devem ter laudo assinado de líquido penetrante para detecção de trincas invisíveis antes de serem liberadas de fábrica.
                  </p>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* TAB 5: INSPEÇÃO DE QUALIDADE DE PEÇAS */}
        {innerTab === 'quality' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b border-[#2A2D31]/40 pb-3">
              <div className="flex items-center gap-1.5">
                <ClipboardCheck className="w-4 h-4 text-[#FF8C00]" />
                <h3 className="font-mono font-bold text-sm text-white uppercase">[Estação de Inspeção Técnica Dimensional de Peças]</h3>
              </div>
              <span className="text-[10px] text-gray-500 font-mono">Tolerâncias: +/- 5mm axial</span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Checklist inspection form */}
              <form onSubmit={handleRegisterQualityCheck} className="space-y-3 bg-[#1C1F24] p-4 border border-[#2A2D31] rounded-sm lg:col-span-1 font-mono text-xs text-gray-300">
                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-250 border-b border-[#2A2D31] pb-2 mb-3">
                  Inspeção Logística de Peça
                </h4>

                <div className="space-y-1">
                  <label className="text-[10px] text-gray-400">CÓDIGO DE PEÇA EXPEDIDA</label>
                  <input
                    type="text"
                    required
                    value={inputCode}
                    onChange={(e) => setInputCode(e.target.value)}
                    placeholder="Ex: PIL-B4 ou TES-AB-7"
                    className="w-full bg-[#121417] border border-[#2A2D31] rounded-sm p-1.5 text-xs text-white uppercase outline-none focus:ring-1 focus:ring-[#FF8C00]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] text-gray-400">CATEGORIA ESTRUTURAL</label>
                  <select
                    value={inputType}
                    onChange={(e) => setInputType(e.target.value)}
                    className="w-full bg-[#121417] border border-[#2A2D31] rounded-sm p-1.5 text-xs text-white outline-none"
                  >
                    <option value="Pilar Pré-Moldado">Pilar Pré-Moldado</option>
                    <option value="Viga de Transição">Viga de Transição</option>
                    <option value="Viga Braço">Viga Braço</option>
                    <option value="Tesoura Metálica">Tesoura Metálica</option>
                    <option value="Terça Metálica">Terça Metálica</option>
                    <option value="Placa de Fechamento">Placa de Fechamento</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-[9px] text-gray-400">DESVIO AXIAL (MM)</label>
                    <input
                      type="number"
                      required
                      value={axialDev}
                      onChange={(e) => setAxialDev(parseInt(e.target.value) || 0)}
                      className="w-full bg-[#121417] border border-[#2A2D31] rounded-sm p-1.5 text-xs text-white outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] text-gray-400">DESVIO ALTURA (MM)</label>
                    <input
                      type="number"
                      required
                      value={heightDev}
                      onChange={(e) => setHeightDev(parseInt(e.target.value) || 0)}
                      className="w-full bg-[#121417] border border-[#2A2D31] rounded-sm p-1.5 text-xs text-white outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] text-gray-400 block mt-1">INSPEÇÃO VISUAL DE TRINCAS</label>
                  <div className="flex gap-4 mt-1">
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input 
                        type="radio" 
                        name="cracks" 
                        checked={cracks === 'Conforme'} 
                        onChange={() => setCracks('Conforme')}
                        className="accent-[#FF8C00]"
                      />
                      <span>Inexistente (Conforme)</span>
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input 
                        type="radio" 
                        name="cracks" 
                        checked={cracks === 'Não Conforme'} 
                        onChange={() => setCracks('Não Conforme')}
                        className="accent-rose-500"
                      />
                      <span className="text-rose-400 font-bold">Fissura Detectada</span>
                    </label>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] text-gray-400 block mt-1">TEXTURA DA SUPERFÍCIE (NINHOS)</label>
                  <div className="flex gap-4 mt-1">
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input 
                        type="radio" 
                        name="surface" 
                        checked={surface === 'Conforme'} 
                        onChange={() => setSurface('Conforme')}
                        className="accent-[#FF8C00]"
                      />
                      <span>Liso (Conforme)</span>
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input 
                        type="radio" 
                        name="surface" 
                        checked={surface === 'Não Conforme'} 
                        onChange={() => setSurface('Não Conforme')}
                        className="accent-rose-500"
                      />
                      <span className="text-rose-400 font-bold">Segregação/Falha</span>
                    </label>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full bg-[#FF8C00] hover:bg-[#FF8C00]/90 text-[#0A0C0E] py-2 px-3 text-xs font-mono font-bold rounded-sm mt-3 transition cursor-pointer text-center uppercase"
                >
                  Garantir & Selar Qualidade
                </button>
              </form>

              {/* Quality checks history */}
              <div className="lg:col-span-2 space-y-3 font-mono text-xs">
                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-300">
                  Histórico Recente de Laudos Dimensionais (Peças Controladas)
                </h4>

                <div className="space-y-2">
                  {qualityChecks.map((qc) => (
                    <div key={qc.id} className="p-3 rounded-sm border border-[#2A2D31] bg-[#16191D] flex justify-between items-center">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[9px] text-gray-500 font-bold">{qc.id}</span>
                          <span className="font-bold text-white uppercase text-xs">{qc.elementCode}</span>
                          <span className="text-[9px] bg-gray-800 text-gray-400 px-1 py-0.2 rounded-sm">{qc.elementType}</span>
                        </div>
                        <p className="text-[10.5px] text-gray-400 mt-1">Desvios: Axial <span className="font-bold text-white">{qc.axisDeviationMm}mm</span> | Altura <span className="font-bold text-white">{qc.heightDeviationMm}mm</span></p>
                        <p className="text-[9.5px] text-gray-500 mt-0.5">Fissuras: {qc.crackInspection} | Textura: {qc.surfaceTest} | Vistoria: {qc.dateInspec}</p>
                      </div>

                      <div className="text-right">
                        <span className={`text-[10px] font-black uppercase tracking-wider border rounded-sm px-2.5 py-1 block
                          ${qc.stampApproved 
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' 
                            : 'bg-rose-500/10 text-rose-400 border-rose-500/35'
                          }`}>
                          {qc.stampApproved ? '✔ LIBERADA P/ EMBARQUE' : '✘ REJEITADA / VETO'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>
        )}

        {/* TAB 6: CARREGAMENTO DE CARRETAS DE EMBARQUE */}
        {innerTab === 'loading' && (
          <div className="space-y-4 font-mono text-xs">
            <div className="flex items-center justify-between border-b border-[#2A2D31]/40 pb-3">
              <div className="flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-[#FF8C00]" />
                <h3 className="font-mono font-bold text-sm text-white uppercase">Terminal de Carregamento e Despacho de Carretas</h3>
              </div>
              <span className="text-[10px] text-gray-500">Logística de Saída (Fábrica)</span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Carrier assignment form */}
              <div className="bg-[#1C1F24] p-4 border border-[#2A2D31] rounded-sm space-y-3 lg:col-span-1">
                <h4 className="text-xs font-bold text-white uppercase border-b border-[#2A2D31] pb-2 mb-2">Cadastrar Novo Envio Rápido</h4>
                
                <p className="text-[10.5px] font-sans text-gray-400 leading-relaxed mb-1">
                  Preste atenção nos limites de peso da rodovia. O pilar pré-moldado possui até 11.2 toneladas e vigas possuem até 6.5 toneladas. Não ultrapasse os limites regulamentares de DENTRAN.
                </p>

                <div className="space-y-3">
                  <div className="space-y-1 mt-1">
                    <label className="text-[10px] text-gray-400">PLACA DA CARRETA / TRAILER</label>
                    <input
                      type="text"
                      placeholder="Ex: XYZ-4E22"
                      className="w-full bg-[#121417] border border-[#2A2D31] rounded-sm p-1.5 text-xs text-white outline-none focus:ring-1 focus:ring-[#FF8C00]"
                      id="input-trailer-plate"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] text-gray-400">MOTORISTA RESPONSÁVEL</label>
                    <input
                      type="text"
                      placeholder="Ex: Juliano Barbosa"
                      className="w-full bg-[#121417] border border-[#2A2D31] rounded-sm p-1.5 text-xs text-white outline-none"
                      id="input-trailer-driver"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] text-gray-400">VÍNCULO PEÇA ESTRUTURAL</label>
                    <select
                      className="w-full bg-[#121417] border border-[#2A2D31] rounded-sm p-1.5 text-xs text-white"
                      id="input-trailer-piece"
                    >
                      {elements.filter(e => e.status === 'Fabricacao').slice(0, 10).map((el) => (
                        <option key={el.id} value={el.code}>{el.code} - {el.type} ({el.weightTons} T)</option>
                      ))}
                    </select>
                  </div>

                  <button
                    onClick={() => {
                      const plate = (document.getElementById('input-trailer-plate') as HTMLInputElement)?.value;
                      const driver = (document.getElementById('input-trailer-driver') as HTMLInputElement)?.value;
                      const codeSelected = (document.getElementById('input-trailer-piece') as HTMLSelectElement)?.value;
                      if (!plate || !driver || !codeSelected) return;

                      const newTrailer: CaravanTrailer = {
                        id: `TR-${trailers.length + 1}`,
                        trailerPlate: plate.toUpperCase(),
                        driverName: driver,
                        carrierCompany: 'VeloVia Sul Caminhões',
                        assignedElements: [codeSelected],
                        maxWeightLimitTons: 20,
                        dispatched: false,
                        driverDocsOk: true
                      };

                      setTrailers([...trailers, newTrailer]);

                      // Trigger update of element status to transportation
                      const targetEl = elements.find(e => e.code === codeSelected);
                      if (targetEl) {
                        onUpdateElement(targetEl.id, 'Transporte');
                      }

                      if (addFeedItem) {
                        addFeedItem('Logística', `Saída Logística: Componente ${codeSelected} carregado e despachado com motorista ${driver} na placa ${plate}.`, 'info');
                      }
                      
                      alert("Carreta registrada com sucesso e acoplada no frete!");
                    }}
                    className="w-full bg-[#FF8C00] hover:bg-[#FF8C00]/90 text-[#0A0C0E] py-2 px-3 text-xs font-bold rounded-sm mt-1 cursor-pointer text-center uppercase"
                  >
                    Despachar Carga Imediata
                  </button>
                </div>
              </div>

              {/* Caravan Loading status panel */}
              <div className="lg:col-span-2 space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-300">
                  Despachos no Pátio de Carga de Saída (Fábrica Concretaria para o Canteiro)
                </h4>

                <div className="space-y-3">
                  {trailers.map((tr) => (
                    <div key={tr.id} className="p-4 rounded-sm border border-[#2A2D31] bg-[#16191D]/80 grid grid-cols-1 md:grid-cols-3 gap-4 justify-between items-center">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[9px] text-gray-500 font-bold">{tr.id}</span>
                          <span className="bg-[#FF8C00] text-[#0A0C0E] font-black font-mono text-[10.5px] px-2 py-0.5 rounded-sm">
                            🚚 {tr.trailerPlate}
                          </span>
                        </div>
                        <h4 className="text-xs font-bold text-white uppercase mt-2 font-mono">Plataforma: {tr.carrierCompany}</h4>
                        <p className="text-[10.5px] text-gray-400">Condutor: {tr.driverName}</p>
                        <p className="text-[10.5px] text-gray-500 mt-1">Status CNH & APR Motorista: <span className="text-emerald-400 font-bold">REGULAR</span></p>
                      </div>

                      <div className="space-y-2 font-mono text-xs">
                        <div>
                          <span className="text-gray-500 text-[10px] block font-bold uppercase">Carga Acocada / Componentes:</span>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {tr.assignedElements.map((code) => (
                              <span key={code} className="bg-gray-800 text-teal-400 border border-gray-700/50 px-2 py-0.5 rounded-sm text-[10px] font-bold">
                                {code}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="text-[10px] text-gray-400 pt-1 border-t border-[#2A2D31]/40">
                          Peso Carregado estimado: <span className="font-bold text-[#FF8C00]">{tr.assignedElements.length * 8.5} Toneladas</span>
                        </div>
                      </div>

                      <div className="text-right font-mono">
                        {tr.dispatched ? (
                          <div className="text-right">
                            <span className="text-emerald-400 font-bold block text-xs">✔ DESPACHADO</span>
                            <span className="text-[9.5px] text-gray-500 block mt-1">Expedição: {tr.departureTime}</span>
                          </div>
                        ) : (
                          <button
                            onClick={() => handleDispatchTrailer(tr.id)}
                            className="bg-emerald-500 hover:bg-emerald-600 text-[#0A0C0E] py-1.5 px-3 rounded-sm text-xs font-black transition cursor-pointer"
                          >
                            Autorizar Saída & Despacho
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>
        )}

        {/* TAB 7: ENTREGA / RECEBIMENTO GATES (INBOUND GATES) */}
        {innerTab === 'delivery' && (
          <div className="space-y-4 font-mono text-xs text-gray-300">
            <div className="flex items-center justify-between border-b border-[#2A2D31]/40 pb-3">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#FF8C00]" />
                <h3 className="font-mono font-bold text-sm text-white uppercase">Portaria de Entrada (Recebimento de Carga no Canteiro)</h3>
              </div>
              <span className="text-[10px] text-gray-500">Staging de Materiais</span>
            </div>

            <p className="text-[11px] text-gray-400 font-sans leading-relaxed">
              O caminhão que despachou as peças da fábrica entra por este terminal portuário no canteiro de obras. Clique no botão de recebimento para transferir as peças para a fase de estocagem de canteiro ("No Canteiro"), deixando-as prontas para o guindaste içar na grelha física externa.
            </p>

            <div className="space-y-3 mt-2">
              <h4 className="text-xs font-bold text-[#FF8C00] uppercase border-b border-[#2A2D31]/30 pb-1.5">Peças Atualmente em ROTA DE TRANSPORTE (Trânsito Ativo)</h4>
              
              {elements.filter(e => e.status === 'Transporte').length === 0 ? (
                <div className="p-6 text-center border border-dashed border-[#2A2D31] text-gray-500 italic rounded-sm">
                  Não existem carretas em rota de transporte ativo no momento. Use a aba de Carregamento para despachar peças de fábrica!
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {elements.filter(e => e.status === 'Transporte').map((el) => (
                    <div key={el.id} className="p-4 bg-[#1C1F24] border border-[#2A2D31] rounded-sm flex justify-between items-center transition hover:border-[#FF8C00]/40">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-white text-xs">{el.code}</span>
                          <span className="text-[9px] bg-sky-950/40 text-[#38BDF8] border border-sky-800/20 px-1 rounded-sm">{el.type}</span>
                        </div>
                        <p className="text-[10.5px] text-gray-400 mt-2">Peso Içamento: <span className="font-semibold text-[#FF8C00]">{el.weightTons} T</span></p>
                        <p className="text-[10px] text-gray-500 italic">Despachado sob responsabilidade de: {el.responsible || 'Logística'}</p>
                      </div>

                      <button
                        onClick={() => handleAcknowledgeArrival(el.code)}
                        className="bg-emerald-500 hover:bg-emerald-600 text-[#0A0C0E] py-2 px-3.5 rounded-sm text-xs font-bold transition flex items-center gap-1 cursor-pointer font-mono"
                      >
                        Confrontar NFe & Receber no Canteiro
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
