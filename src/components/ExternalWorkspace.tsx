import React, { useState } from 'react';
import { 
  Hammer, 
  MapPin, 
  Anchor, 
  Compass, 
  Layers, 
  CheckCircle2, 
  ShieldAlert, 
  AlertTriangle, 
  TrendingUp, 
  RotateCcw, 
  Wind, 
  UserCheck, 
  Maximize, 
  Sliders, 
  Calendar, 
  Activity, 
  Construction 
} from 'lucide-react';
import { StructuralElement } from '../types';

interface ExternalWorkspaceProps {
  elements: StructuralElement[];
  weather: {
    windSpeedKmh: number;
    windStatus: string;
    temperatureC: number;
    rainPossibilityPercentage: number;
  };
  onUpdateElement: (id: string, status: any) => void;
  addFeedItem?: (category: 'Logística' | 'Montagem' | 'Segurança' | 'Clima', message: string, severity: 'info' | 'warning' | 'danger' | 'success') => void;
}

// Stage representation for structural civil works
interface CivilInboundStage {
  id: string;
  name: string;
  description: string;
  progress: number;
  targetDate: string;
  supervisor: string;
  auditorApproved: boolean;
  checkedPoints: string[];
}

export default function ExternalWorkspace({
  elements,
  weather,
  onUpdateElement,
  addFeedItem
}: ExternalWorkspaceProps) {
  // Navigation for external workspace
  const [activeExternalSubTab, setActiveExternalSubTab] = useState<'civil' | 'assembly_diorama'>('civil');

  // --- CIVIL STAGES STATE (Fundação, Reaterro, Nivelamento, Reaterro 2) ---
  const [civilStages, setCivilStages] = useState<CivilInboundStage[]>([
    {
      id: 'CIV-01',
      name: 'Fundação (Estacas e Pedestais)',
      description: 'Perfuração de estacas hélice contínua, posicionamento de blocos de coroamento e canecas de encaixe.',
      progress: 100,
      targetDate: '15/05/2026',
      supervisor: 'Eng. Maurício Ribeiro',
      auditorApproved: true,
      checkedPoints: [
        'Sondagem SPT de solo validada',
        'Cura do concreto com cura úmida 28d concluída',
        'Locação topográfica oficial homologada por eixos'
      ]
    },
    {
      id: 'CIV-02',
      name: 'Reaterro Integrado - Fase I',
      description: 'Lançamento de solo argiloso local, espalhamento e compactação hidráulica ao redor dos blocos estruturais.',
      progress: 90,
      targetDate: '28/05/2026',
      supervisor: 'Encarregado Roberto (Alpha)',
      auditorApproved: true,
      checkedPoints: [
        'Camadas sucessivas espessura max 20cm',
        'Grau de compactação Proctor de solo alcançou 95%',
        'Testes de umidade rápida em campo validados'
      ]
    },
    {
      id: 'CIV-03',
      name: 'Nivelamento Topográfico',
      description: 'Inspeção de prumo milimétrico de pedestais e controle de elevação por laser de alta precisão nos eixos e canecas.',
      progress: 80,
      targetDate: '05/06/2026',
      supervisor: 'Eng. Ricardo Silveira',
      auditorApproved: false,
      checkedPoints: [
        'Alinhamento do laser de varredura verificado',
        'Medições de offset de cota fustigados',
        'Correção de cota das canecas mediante aplicação de calços metálicos'
      ]
    },
    {
      id: 'CIV-04',
      name: 'Reaterro Integrado - Fase II / Final',
      description: 'Preparo da sub-base do piso principal, impermeabilização de valas e pavimentação asfáltica de trânsito pesado.',
      progress: 25,
      targetDate: '22/06/2026',
      supervisor: 'Eng. Maurício Ribeiro',
      auditorApproved: false,
      checkedPoints: [
        'Brita graduada espalhada uniformemente',
        'Instalação de tubos de drenagem pluvial periférica',
        'Estanqueidade de caixas de escoamento'
      ]
    }
  ]);

  const handleUpdateCivilProgress = (id: string, progress: number) => {
    setCivilStages(prev => prev.map(stage => {
      if (stage.id === id) {
        const approved = progress === 100 ? true : stage.auditorApproved;
        return { ...stage, progress, auditorApproved: approved };
      }
      return stage;
    }));
  };

  const handleToggleStageAudit = (id: string) => {
    setCivilStages(prev => prev.map(stage => {
      if (stage.id === id) {
        const nextApproved = !stage.auditorApproved;
        if (addFeedItem) {
          addFeedItem('Montagem', `Vistoria de Canteiro: Estágio "${stage.name}" teve aprovação técnica alterada para ${nextApproved ? 'APROVADO' : 'RETIDO'}`, nextApproved ? 'success' : 'warning');
        }
        return { ...stage, auditorApproved: nextApproved };
      }
      return stage;
    }));
  };

  // --- EXTERNAL STRUCTURAL PHASES STATE (Pilares, placas, viga transição, viga braço, terças, telhas, calhas, rufos e acabamentos) ---
  const structuralPhases = [
    { key: 'pilar', label: '1. Pilares Pré-Moldados', colClass: 'bg-amber-500', isConcrete: true },
    { key: 'placas', label: '2. Placas de Fechamento', colClass: 'bg-emerald-500', isConcrete: true },
    { key: 'transicao', label: '3. Vigas de Transição', colClass: 'bg-sky-500', isConcrete: true },
    { key: 'braco', label: '4. Vigas Braço / Consoles', colClass: 'bg-indigo-500', isConcrete: true },
    { key: 'tercas', label: '5. Terças Metálicas', colClass: 'bg-violet-500', isConcrete: false },
    { key: 'telhas', label: '6. Telhas Termoacústicas', colClass: 'bg-pink-500', isConcrete: false },
    { key: 'calhas', label: '7. Calhas Cobertura', colClass: 'bg-cyan-500', isConcrete: false },
    { key: 'rufos', label: '8. Rufos Metálicos', colClass: 'bg-teal-500', isConcrete: false },
    { key: 'acabamento', label: '9. Acabamento Geral', colClass: 'bg-slate-400', isConcrete: false },
  ];

  const [selectedAssemblyPhase, setSelectedAssemblyPhase] = useState<string>('pilar');
  const [selectedGridSection, setSelectedGridSection] = useState<'A' | 'B' | 'C' | 'D'>('A');

  // Let's create virtual elements in the local storage list of components 
  // corresponding to these specific stages if not present.
  // We can simulate an interactive grid 1 to 10 for the selected structural phase
  // and section of grid - which is extremely tactical!
  const [assemblyStore, setAssemblyStore] = useState<Record<string, 'Fabricacao' | 'Transporte' | 'NoCanteiro' | 'Montado'>>(() => {
    const saved = localStorage.getItem('assembly_store_v2');
    if (saved) return JSON.parse(saved);

    // Initial state generation for the 9 phases Across 4 eixos (A,B,C,D) and 10 lines
    const initialStore: Record<string, 'Fabricacao' | 'Transporte' | 'NoCanteiro' | 'Montado'> = {};
    const phases = ['pilar', 'placas', 'transicao', 'braco', 'tercas', 'telhas', 'calhas', 'rufos', 'acabamento'];
    
    phases.forEach(phase => {
      ['A', 'B', 'C', 'D'].forEach(sec => {
        for (let line = 1; line <= 10; line++) {
          const key = `${phase}-${sec}-${line}`;
          // Set some mounted as history, some in transition, etc.
          let status: 'Fabricacao' | 'Transporte' | 'NoCanteiro' | 'Montado' = 'Fabricacao';
          if (line <= 4) status = 'Montado';
          else if (line <= 6) status = 'NoCanteiro';
          else if (line === 7) status = 'Transporte';

          initialStore[key] = status;
        }
      });
    });
    return initialStore;
  });

  const saveAssemblyStore = (newStore: typeof assemblyStore) => {
    setAssemblyStore(newStore);
    localStorage.setItem('assembly_store_v2', JSON.stringify(newStore));
  };

  const handleUpdateStoreStatus = (phase: string, sec: string, line: number, status: 'Fabricacao' | 'Transporte' | 'NoCanteiro' | 'Montado') => {
    // RIGGING SAFETY GUARD CHECK:
    if (status === 'Montado' && weather.windSpeedKmh > 28) {
      if (addFeedItem) {
        addFeedItem('Segurança', `IÇAMENTO SUSPENSO: Vento severo de ${weather.windSpeedKmh} KM/H impede a montagem de peças no Eixo ${sec}-${line}!`, 'danger');
      }
      alert(`OPERAÇÃO BLOQUEADA SST: Vento de ${weather.windSpeedKmh} KM/H ultrapassa o limite seguro de 28 KM/H para trabalho e içamento em altura (norma NR-18 / NR-35).`);
      return;
    }

    const key = `${phase}-${sec}-${line}`;
    const nextStore = { ...assemblyStore, [key]: status };
    saveAssemblyStore(nextStore);

    // Sync back to system elements if applicable
    if (addFeedItem) {
      const pLabel = structuralPhases.find(p => p.key === phase)?.label || phase;
      let statusStr = 'Fabricação';
      if (status === 'Transporte') statusStr = 'Transporte / Carreta';
      else if (status === 'NoCanteiro') statusStr = 'No Canteiro / Pronta p/ Içamento';
      else if (status === 'Montado') statusStr = 'Montada e Chumbada definitivamente';

      addFeedItem('Montagem', `Campo Externo: Fase "${pLabel}" no Eixo ${sec}-${line} atualizada para [${statusStr}].`, status === 'Montado' ? 'success' : 'info');
    }
  };

  const handleResetPhase = () => {
    if (confirm("Deseja redefinir todo o grid de montagem desta fase para as configurações originais?")) {
      const nextStore = { ...assemblyStore };
      ['A', 'B', 'C', 'D'].forEach(sec => {
        for (let line = 1; line <= 10; line++) {
          const key = `${selectedAssemblyPhase}-${sec}-${line}`;
          nextStore[key] = line <= 3 ? 'Montado' : 'Fabricacao';
        }
      });
      saveAssemblyStore(nextStore);
    }
  };

  // Calculations for assembly completion percentage
  const getPhaseCompletionStats = (phaseKey: string) => {
    let total = 0;
    let mounted = 0;
    ['A', 'B', 'C', 'D'].forEach(sec => {
      for (let line = 1; line <= 10; line++) {
        total++;
        const key = `${phaseKey}-${sec}-${line}`;
        if (assemblyStore[key] === 'Montado') {
          mounted++;
        }
      }
    });
    return {
      total,
      mounted,
      percent: Math.round((mounted / total) * 100)
    };
  };

  const currentPhaseStats = getPhaseCompletionStats(selectedAssemblyPhase);

  return (
    <div className="bg-[#121417]/35 border border-[#2A2D31] rounded-sm p-4 space-y-6">
      
      {/* External Workspace Head */}
      <div className="flex flex-col sm:flex-row justify-between items-start gap-4 pb-4 border-b border-[#2A2D31]/70">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1 px-2.5 bg-gradient-to-r from-amber-500 to-orange-550 text-[#0A0C0E] font-black text-xs uppercase font-mono rounded-sm">
              Canteiro de Obras & Rigging
            </span>
            <span className="text-xs text-gray-400 font-mono">EXECUÇÃO EXTERNA CONSTITUINTE</span>
          </div>
          <h2 className="text-lg font-bold font-mono text-white mt-1 uppercase tracking-wider">
            Janela de Trabalho Externa (Frentes de Campo)
          </h2>
          <p className="text-[11px] text-gray-400 mt-0.5 leading-relaxed font-sans max-w-4xl">
            Painel operacional para o sinaleiro e encarregados das frentes civis. Controle as etapas prévias de terraplanagem (fundações e reaterro), níveis a laser e o diorama dinâmico de montagem física de pilares, placas de concreto, vigas e cobertura metálica.
          </p>
        </div>

        {/* Live Weather Widget inside Panel Header */}
        <div className="bg-[#1C1F24] p-3 rounded-sm border border-[#2A2D31] font-mono text-xs flex items-center gap-3 shrink-0">
          <Wind className={`w-5 h-5 ${weather.windSpeedKmh > 28 ? 'text-rose-450 animate-spin' : 'text-teal-400'}`} />
          <div>
            <span className="text-[9px] uppercase text-gray-500 block">Velocidade Vento</span>
            <span className={`font-bold ${weather.windSpeedKmh > 28 ? 'text-[#FF4444]' : 'text-teal-400'}`}>
              {weather.windSpeedKmh} KM/H
            </span>
          </div>
          <span className={`text-[9px] font-black px-1.5 py-0.5 rounded-sm uppercase
            ${weather.windSpeedKmh > 28 
              ? 'bg-rose-500/10 text-rose-400 border border-rose-500/30' 
              : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
            }`}>
            {weather.windSpeedKmh > 28 ? 'BLOQUEAR IÇAMENTO' : 'IÇAMENTOS SEGUROS'}
          </span>
        </div>
      </div>

      {/* Primary Sub Tabs of External Workspace */}
      <div className="flex border-b border-[#2A2D31] font-mono text-xs">
        <button
          onClick={() => setActiveExternalSubTab('civil')}
          className={`py-2 px-4 border-b-2 font-bold transition-colors cursor-pointer uppercase tracking-tight
            ${activeExternalSubTab === 'civil' 
              ? 'border-[#FF8C00] text-white bg-[#1C1F24]' 
              : 'border-transparent text-gray-450 hover:text-white'
            }`}
        >
          I. Etapas de Fundação & Terraplenagem (Civil)
        </button>
        <button
          onClick={() => setActiveExternalSubTab('assembly_diorama')}
          className={`py-2 px-4 border-b-2 font-bold transition-colors cursor-pointer uppercase tracking-tight
            ${activeExternalSubTab === 'assembly_diorama' 
              ? 'border-[#FF8C00] text-white bg-[#1C1F24]' 
              : 'border-transparent text-gray-455 hover:text-white'
            }`}
          id="btn-assembly-diorama-tab"
        >
          II. Painel de Montagem de Peças (Pilares, Placas, Cobertura)
        </button>
      </div>

      {/* MAIN DYNAMIC MODULE */}
      
      {/* MODULE 1: CIVIL INFRASTRUCTURE STAGES */}
      {activeExternalSubTab === 'civil' && (
        <div className="space-y-6">
          <div className="bg-[#1C1F24] p-4.5 rounded-sm border border-[#2A2D31]/80">
            <h3 className="text-xs font-bold font-mono uppercase tracking-wider text-gray-300 flex items-center gap-1.5 border-b border-[#2A2D31]/40 pb-2 mb-3">
              <Construction className="w-4 h-4 text-[#FF8C00]" />
              Cronograma de Liberação de Base Física (Frentes Preliminares)
            </h3>
            <p className="text-[11px] font-sans text-gray-400 leading-relaxed mb-4">
              Cada etapa civil deve ser rigorosamente executada, compactada e aferida topograficamente antes de assentarmos as bases de pilares telescópicos de até 11.2 toneladas. Altere o progresso clicando nos trilhos ou mude o carimbo de vistoria.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {civilStages.map((stage) => (
                <div key={stage.id} className="p-4 rounded-sm border border-[#2A2D31] bg-[#121417]/80 space-y-3">
                  <div className="flex justify-between items-start border-b border-[#2A2D31]/40 pb-2">
                    <div>
                      <span className="text-[9px] font-mono text-gray-500 font-bold block">{stage.id}</span>
                      <h4 className="text-xs font-bold text-white uppercase">{stage.name}</h4>
                    </div>
                    <span className="text-[10px] font-mono text-[#FF8C00] font-bold">Prazo: {stage.targetDate}</span>
                  </div>

                  <p className="text-[10.5px] font-sans text-gray-400 leading-relaxed">{stage.description}</p>

                  {/* Interactive Slider */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-[10px] font-mono">
                      <span className="text-gray-400">Progresso Executado:</span>
                      <span className="font-bold text-[#FF8C00]">{stage.progress}%</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <input 
                        type="range"
                        min="0"
                        max="100"
                        value={stage.progress}
                        onChange={(e) => handleUpdateCivilProgress(stage.id, parseInt(e.target.value))}
                        className="flex-1 h-1 bg-[#2A2D31] rounded-sm appearance-none cursor-pointer accent-[#FF8C00]"
                      />
                      <div className="w-12 bg-[#121417] border border-[#2A2D31] rounded-sm h-1.5 overflow-hidden">
                        <div className="h-full bg-[#FF8C00]" style={{ width: `${stage.progress}%` }} />
                      </div>
                    </div>
                  </div>

                  {/* Checklist metadata */}
                  <div className="bg-[#1C1F24] p-2.5 border border-[#2A2D31]/50 rounded-sm font-mono text-[9.5px] text-gray-400 space-y-1">
                    <span className="text-gray-500 font-extrabold block uppercase tracking-wider mb-1">Pontos de Controle Obrigatórios:</span>
                    {stage.checkedPoints.map((pt, i) => (
                      <div key={i} className="flex items-start gap-1">
                        <span className="text-emerald-400">✔</span>
                        <span>{pt}</span>
                      </div>
                    ))}
                  </div>

                  {/* Audit Checkbox toggle */}
                  <div className="flex justify-between items-center pt-2 border-t border-[#2A2D31]/40 text-[10.5px] font-mono">
                    <span className="text-gray-500">Resp: {stage.supervisor}</span>
                    <button
                      onClick={() => handleToggleStageAudit(stage.id)}
                      className={`px-2 py-0.5 rounded-sm border uppercase text-[9.5px] font-black cursor-pointer transition
                        ${stage.auditorApproved 
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/35' 
                          : 'bg-rose-500/10 text-rose-400 border-rose-500/35 animate-pulse'
                        }`}
                    >
                      {stage.auditorApproved ? '✔ LAUDO DE CAMPO EMITIDO' : '✘ VISTORIA PENDENTE'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* MODULE 2: DYNAMIC INDUSTRIAL ASSEMBLY DIORAMA */}
      {activeExternalSubTab === 'assembly_diorama' && (
        <div className="space-y-5">
          
          {/* Phase progress grid dashboard summary (Tally indicators) */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-9 gap-1.5">
            {structuralPhases.map((phase) => {
              const stats = getPhaseCompletionStats(phase.key);
              const isActive = selectedAssemblyPhase === phase.key;
              return (
                <button
                  key={phase.key}
                  onClick={() => setSelectedAssemblyPhase(phase.key)}
                  className={`p-2 rounded-sm border text-left transition relative overflow-hidden flex flex-col justify-between h-20 cursor-pointer
                    ${isActive 
                      ? 'bg-[#1C1F24] border-[#FF8C00] shadow-sm' 
                      : 'bg-[#121417] border-[#2A2D31] hover:bg-[#1C1F24]/50'
                    }`}
                >
                  <span className="text-[9px] font-mono font-bold text-gray-450 block truncate leading-tight">
                    {phase.label}
                  </span>
                  
                  <div className="mt-1">
                    <span className="text-md font-mono font-bold text-white block">
                      {stats.mounted}/{stats.total}
                    </span>
                    <div className="flex items-center gap-1">
                      <span className="text-[9.5px] font-mono font-bold text-[#FF8C00]">{stats.percent}%</span>
                      <div className="w-full bg-[#1A1D21] h-1 rounded-full overflow-hidden block">
                        <div className={`h-full ${phase.colClass}`} style={{ width: `${stats.percent}%` }} />
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Sub menu controls */}
          <div className="bg-[#1C1F24] p-4 border border-[#2A2D31] rounded-sm space-y-4 font-mono text-xs">
            
            <div className="flex flex-col sm:flex-row justify-between items-baseline sm:items-center gap-2 border-b border-[#2A2D31]/40 pb-3">
              <div>
                <h4 className="text-xs font-bold text-white uppercase flex items-center gap-2">
                  <span className={`w-3 h-3 rounded-full ${structuralPhases.find(p => p.key === selectedAssemblyPhase)?.colClass}`} />
                  Filtro Físico Lateral: {structuralPhases.find(p => p.key === selectedAssemblyPhase)?.label}
                </h4>
                <p className="text-[10px] text-gray-400 font-sans mt-0.5 leading-relaxed">
                  Monitoramento eixo por eixo. Mude o status do diorama clicando nos botões ou modifique a seção do canteiro.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5 bg-[#121417] px-2.5 py-1 rounded-sm border border-[#2A2D31] text-[11px]">
                  <span>Visualizar Seção:</span>
                  {['A', 'B', 'C', 'D'].map(sec => (
                    <button
                      key={sec}
                      onClick={() => setSelectedGridSection(sec as any)}
                      className={`w-5 h-5 rounded-full font-black text-xs cursor-pointer text-center flex items-center justify-center transition-colors
                        ${selectedGridSection === sec 
                          ? 'bg-[#FF8C00] text-[#0A0C0E]' 
                          : 'text-gray-400 hover:text-white'
                        }`}
                    >
                      {sec}
                    </button>
                  ))}
                </div>

                <button
                  onClick={handleResetPhase}
                  className="bg-[#121417] hover:bg-[#2A2D31]/60 border border-[#2A2D31] p-1 px-2.5 rounded-sm text-[10.5px] text-gray-400 hover:text-rose-455 cursor-pointer text-center"
                >
                  Resetar Grid
                </button>
              </div>
            </div>

            {/* Interactive Grid Map representing the 10 structural portal frames of the warehouse */}
            <div className="space-y-3">
              <span className="text-[9.5px] uppercase text-gray-500 font-bold block">Pórticos do Galpão (Linha 1 a 10) • Section Grid Seletor</span>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3">
                {Array.from({ length: 10 }).map((_, index) => {
                  const line = index + 1;
                  const key = `${selectedAssemblyPhase}-${selectedGridSection}-${line}`;
                  const status = assemblyStore[key] || 'Fabricacao';

                  let statusText = 'Fabricação';
                  let bgClass = 'border-l-gray-600';
                  let badge = 'bg-gray-800 text-gray-400 border-gray-700/50';

                  if (status === 'Transporte') {
                    statusText = 'Transporte (Carreta)';
                    bgClass = 'border-l-[#FF8C00] bg-[#FF8C00]/5';
                    badge = 'bg-[#FF8C00]/10 text-[#FF8C00] border-[#FF8C00]/20';
                  } else if (status === 'NoCanteiro') {
                    statusText = 'No Canteiro (Staging)';
                    bgClass = 'border-l-sky-500 bg-sky-500/5';
                    badge = 'bg-sky-500/10 text-sky-400 border-sky-500/20';
                  } else if (status === 'Montado') {
                    statusText = 'Montado e Chumbado';
                    bgClass = 'border-l-emerald-500 bg-emerald-500/5';
                    badge = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
                  }

                  return (
                    <div 
                      key={line} 
                      className={`p-3 rounded-sm border border-[#2A2D31] border-l-4 ${bgClass} space-y-2.5 flex flex-col justify-between`}
                    >
                      <div className="flex justify-between items-baseline font-mono">
                        <span className="font-bold text-white text-xs">Apoio {selectedGridSection}-{line}</span>
                        <span className="text-[10px] text-gray-500 font-medium">Porta {line}</span>
                      </div>

                      <div className="flex justify-between items-center">
                        <span className={`text-[9.5px] font-black px-1.5 py-0.5 rounded-sm border ${badge}`}>
                          {statusText}
                        </span>
                      </div>

                      {/* Manual Action Controller */}
                      <div className="pt-2 border-t border-[#2A2D31]/40 space-y-1">
                        <span className="text-[9px] text-gray-500 uppercase tracking-widest block font-bold">Mudar Status Técnico:</span>
                        <div className="grid grid-cols-2 gap-1 text-[9px] font-bold">
                          <button
                            onClick={() => handleUpdateStoreStatus(selectedAssemblyPhase, selectedGridSection, line, 'Transporte')}
                            className={`py-1 rounded-sm border cursor-pointer text-center transition
                              ${status === 'Transporte' 
                                ? 'bg-[#FF8C00] text-[#0A0C0E] border-transparent' 
                                : 'bg-[#121417] hover:bg-[#121417]/90 text-gray-400 border-[#2A2D31]'
                              }`}
                          >
                            🚚 Transp
                          </button>
                          <button
                            onClick={() => handleUpdateStoreStatus(selectedAssemblyPhase, selectedGridSection, line, 'NoCanteiro')}
                            className={`py-1 rounded-sm border cursor-pointer text-center transition
                              ${status === 'NoCanteiro' 
                                ? 'bg-sky-500 text-[#0A0C0E] border-transparent' 
                                : 'bg-[#121417] hover:bg-[#121417]/90 text-gray-400 border-[#2A2D31]'
                              }`}
                          >
                            🏗️ Canteiro
                          </button>
                          <button
                            onClick={() => handleUpdateStoreStatus(selectedAssemblyPhase, selectedGridSection, line, 'Montado')}
                            className={`col-span-2 py-1 relative rounded-sm border cursor-pointer text-center transition font-semibold
                              ${status === 'Montado' 
                                ? 'bg-emerald-500 text-[#0A0C0E] border-transparent' 
                                : 'bg-[#121417] hover:bg-[#121417]/90 hover:text-emerald-400 border-[#2A2D31]'
                              }`}
                          >
                            ✔ Içar & Montar
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Core Rigging Guidance alerts */}
            <div className="p-3 bg-[#121417] border border-[#2A2D31]/80 rounded-sm text-xs text-gray-300 font-sans leading-relaxed">
              <span className="font-mono text-[9px] text-[#FF8C05] block font-bold uppercase tracking-wider mb-1">Nota de Segurança e Içamento de Rigging:</span>
              Estacas e pedras de nível possuem prumos que variam milimetricamente. Ao chubar os consoles das vigas transições, certifique que as chapas de fixação estão perfeitamente escovadas e isentas de oxidações residuais de canteiro. Não içar terças metálicas sem o respectivo estaiamento de contravento já preso.
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
