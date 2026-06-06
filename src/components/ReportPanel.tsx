import React, { useState } from 'react';
import { 
  StructuralElement, 
  ScheduleTask, 
  SafetyPermit, 
  DDSLog, 
  SafetyIncident, 
  WeatherCondition 
} from '../types';
import { 
  BarChart2, 
  Calendar, 
  Clock, 
  User, 
  ShieldAlert, 
  CheckCircle2, 
  TrendingUp, 
  FileText, 
  Download, 
  Layers, 
  Briefcase, 
  AlertTriangle, 
  Wrench, 
  Printer, 
  Hammer, 
  Flame, 
  Compass, 
  Plus, 
  RotateCcw 
} from 'lucide-react';

interface ReportPanelProps {
  elements: StructuralElement[];
  tasks: ScheduleTask[];
  permits: SafetyPermit[];
  ddsLogs: DDSLog[];
  incidents: SafetyIncident[];
  weather: WeatherCondition;
  onUpdateTaskProgress: (id: string, progress: number) => void;
}

export default function ReportPanel({
  elements,
  tasks,
  permits,
  ddsLogs,
  incidents,
  weather,
  onUpdateTaskProgress
}: ReportPanelProps) {
  const [selectedPhaseTab, setSelectedPhaseTab] = useState<'All' | 'Fundação' | 'Estrutura Pré-Moldada' | 'Estrutura Metálica' | 'Cobertura' | 'Acabamentos'>('All');
  const [showPrintMode, setShowPrintMode] = useState(false);
  const [showSuccessToast, setShowSuccessToast] = useState(false);

  // Define phases data
  const phaseMetadata = [
    {
      id: 'Fundação',
      name: 'Fase 1: Fundação e Pedestais',
      duration: '01/05/2026 - 22/05/2026',
      lead: 'Eng. Maurício (Civil)',
      description: 'Execução de estacas hélice contínua, blocos de coroamento e canecas de encaixe para os pilares pré-moldados.',
      milestones: [
        { label: 'Sondagem SPT concluída', met: true },
        { label: 'Sinalização e tapamento de cavas', met: true },
        { label: 'Cura do concreto de caneca 28 dias', met: true },
        { label: 'Locação topográfica oficial dos eixos', met: true }
      ]
    },
    {
      id: 'Estrutura Pré-Moldada',
      name: 'Fase 2: Estrutura Pré-Moldada',
      duration: '15/05/2026 - 18/06/2026',
      lead: 'Encarregado Roberto (Alpha)',
      description: 'Içamento de pilares telescópicos de até 11.2 toneladas e montagem de vigas calha e vigas de transição de concreto.',
      milestones: [
        { label: 'Planejamento de Rota de Carreta aprovado', met: true },
        { label: 'Controle tecnológico de groutamento seco', met: true },
        { label: 'Estaiamento provisório de pilares ativos', met: true },
        { label: 'Grout nos consoles de vigas calha', met: false }
      ]
    },
    {
      id: 'Estrutura Metálica',
      name: 'Fase 3: Estrutura Metálica',
      duration: '05/06/2026 - 05/07/2026',
      lead: 'Supervisor Kleber (Beta)',
      description: 'Içamento transversal das tesouras metálicas de vão livre e montagem de terças de contraventamento de cobertura.',
      milestones: [
        { label: 'Laudo de trincas nos pontos de solda', met: true },
        { label: 'Anemômetro calibrado e operacional na ponta', met: true },
        { label: 'Tag de içamento mensal (Cor de Junho)', met: true },
        { label: 'Parafusos torqueados conforme memorial', met: false }
      ]
    },
    {
      id: 'Cobertura',
      name: 'Fase 4: Cobertura Térmica',
      duration: '20/06/2026 - 20/07/2026',
      lead: 'Eng. Amanda (Coberturas)',
      description: 'Fixação de telhas termoacústicas translúcidas e vedação de calhas contra intempéries climáticas.',
      milestones: [
        { label: 'Segurança NR-35 ativa (Linhas de vida)', met: true },
        { label: 'Plano de descarte de retalhos de telha', met: false },
        { label: 'Fixadores antioxidantes inspecionados', met: false },
        { label: 'Teste de estanqueidade das calhas prévias', met: false }
      ]
    },
    {
      id: 'Acabamentos',
      name: 'Fase 5: Fechamentos e Ajustes',
      duration: '25/06/2026 - 30/07/2026',
      lead: 'Eng. Maurício (Civil)',
      description: 'Instalação das placas alveolares de fechamento lateral e calçamento asfáltico interno nas lixeiras.',
      milestones: [
        { label: 'Ajuste de prumo de placas alveolares', met: false },
        { label: 'Pintura demarcatória industrial', met: false },
        { label: 'Vistorias as-built mecânicos', met: false },
        { label: 'Limpeza térmica residual pós-obra', met: false }
      ]
    }
  ];

  // Helper calculation functions
  const getTasksByPhase = (phaseId: string) => tasks.filter(t => t.phase === phaseId);
  
  const getPhaseAverageProgress = (phaseId: string) => {
    const phaseTasks = getTasksByPhase(phaseId);
    if (phaseTasks.length === 0) return 0;
    const sum = phaseTasks.reduce((acc, t) => acc + t.progress, 0);
    return Math.round(sum / phaseTasks.length);
  };

  const getElementsByPhase = (phaseId: string) => {
    if (phaseId === 'Estrutura Pré-Moldada') {
      return elements.filter(e => e.type === 'Pilar Pré-Moldado' || e.type === 'Viga Pré-Moldada');
    }
    if (phaseId === 'Estrutura Metálica') {
      return elements.filter(e => e.type === 'Tesoura Metálica' || e.type === 'Terça Metálica');
    }
    if (phaseId === 'Cobertura') {
      return elements.filter(e => e.type === 'Telha Autoportante/Cover');
    }
    if (phaseId === 'Acabamentos') {
      return elements.filter(e => e.type === 'Placa de Fechamento');
    }
    return [];
  };

  // Overall calculations
  const totalTasksCount = tasks.length;
  const completedTasksCount = tasks.filter(t => t.progress === 100).length;
  const globalProgressPercentage = Math.round(
    tasks.reduce((acc, t) => acc + t.progress, 0) / (totalTasksCount || 1)
  );

  const totalElementsCount = elements.length;
  const mountedElementsCount = elements.filter(e => e.status === 'Montado').length;
  const transitElementsCount = elements.filter(e => e.status === 'Transporte').length;
  const onsiteElementsCount = elements.filter(e => e.status === 'NoCanteiro').length;
  const fabricationElementsCount = elements.filter(e => e.status === 'Fabricacao').length;

  const totalIncidentsCount = incidents.length;
  const resolvedIncidentsCount = incidents.filter(i => i.status === 'Resolvido').length;
  const activeIncidentsCount = incidents.filter(i => i.status === 'Pendente').length;

  // State-based diagnostic report generator (Simulated AI Expert Report)
  const generateAutomaticAIInsights = () => {
    const insights: { type: 'danger' | 'warning' | 'success' | 'info'; title: string; desc: string; step: string }[] = [];

    // Weather wind speed triggers
    if (weather.windSpeedKmh > 28) {
      insights.push({
        type: 'danger',
        title: 'Condição Atmosférica Externa Crítica',
        desc: `Rajadas de vento de ${weather.windSpeedKmh} KM/H registradas na central. Içamentos de tesouras e placas de cobertura totalmente suspensos (NR-35 / NR-18).`,
        step: 'Fase 3: Estrutura Metálica'
      });
    } else if (weather.windSpeedKmh > 18) {
      insights.push({
        type: 'warning',
        title: 'Alerta de Atenção Climatológica',
        desc: `Vento acelerante de ${weather.windSpeedKmh} KM/H exige amarração extra nos eixos livres e guias de rádio-manobra ativos de sustentação metálica.`,
        step: 'Fase 3: Estrutura Metálica'
      });
    } else {
      insights.push({
        type: 'success',
        title: 'Janela de Tempo Limpa',
        desc: `Clima excelente (${weather.windSpeedKmh} KM/H) para prosseguir com os içamentos pesados e manobras de elevação de peças.`,
        step: 'Fase 3: Estrutura Metálica'
      });
    }

    // Safety violations checks
    if (activeIncidentsCount > 0) {
      insights.push({
        type: 'danger',
        title: `${activeIncidentsCount} Desvios de Canteiro Pendentes`,
        desc: 'Identificada necessidade de sanar os desvios de segurança em andamento para evitar atrasos ou riscos de sinistro e subida desancorada de montadores.',
        step: 'Fase 2: Estrutura Pré-Moldada'
      });
    } else {
      insights.push({
        type: 'success',
        title: 'Plena Barreira SST: Zero Desvios Criados',
        desc: 'Excelente conformidade regulamentadora! Sem interdições na grelha e montagens limpas com atas de DDS devidamente assinadas.',
        step: 'Fase 1: Fundação e Pedestais'
      });
    }

    // Logistic bottleneck checks
    const pendingPrecastElementsCount = elements.filter(
      e => (e.type === 'Pilar Pré-Moldado' || e.type === 'Viga Pré-Moldada') && e.status !== 'Montado'
    ).length;

    if (pendingPrecastElementsCount > 0 && getPhaseAverageProgress('Estrutura Pré-Moldada') < 80) {
      insights.push({
        type: 'warning',
        title: 'Estoque Ativo de Pré-Moldados na Obra',
        desc: `Temos ${elements.filter(e => e.status === 'NoCanteiro' && (e.type === 'Pilar Pré-Moldado' || e.type === 'Viga Pré-Moldada')).length} peças de concreto no pátio prontas para içamento. Priorize o prumo definitivo destas antes do fluxo metálico.`,
        step: 'Fase 2: Estrutura Pré-Moldada'
      });
    }

    // Milestone status checks
    const metaProgress = getPhaseAverageProgress('Estrutura Metálica');
    if (metaProgress > 0 && metaProgress < 50) {
      insights.push({
        type: 'info',
        title: 'Sincronia Estágio Civil-Metalúrgico',
        desc: 'Montagem de tesouras metálicas iniciada com sucesso. Certifique se todos os consoles das vigas de translação em concreto já estão groutados e secos há 72 horas.',
        step: 'Fase 3: Estrutura Metálica'
      });
    }

    return insights;
  };

  const currentInsights = generateAutomaticAIInsights();

  // Print view executor
  const handlePrint = () => {
    window.print();
    addSimulatedLog();
  };

  const addSimulatedLog = () => {
    setShowSuccessToast(true);
    setTimeout(() => {
      setShowSuccessToast(false);
    }, 4000);
  };

  return (
    <div className="space-y-6" id="report-main-panel">
      {/* Toast Notification */}
      {showSuccessToast && (
        <div className="fixed top-4 right-4 z-50 bg-[#4ADE80] text-[#0A0C0E] px-4 py-3 rounded-sm shadow-md flex items-center gap-2 font-mono text-xs font-bold animate-bounce border border-[#16191D]/20">
          <CheckCircle2 className="w-5 h-5 text-[#0A0C0E]" />
          <span>Relatório Impresso com Sucesso! Histórico sincronizado em logs.</span>
        </div>
      )}

      {/* Main Top Header and Dashboard Summary */}
      <div className="bg-[#121417] p-5 rounded-sm border border-[#2A2D31] text-white flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-mono font-bold uppercase tracking-widest text-[#FF8C00] flex items-center gap-2">
            <Layers className="w-5 h-5 text-[#FF8C00]" />
            Relatório de Performance e Estágios Físicos
          </h2>
          <p className="text-[11px] text-gray-400 mt-1 max-w-2xl leading-relaxed">
            Consolidação de todas as etapas industriais de montagem, cobrindo fundação civil, içamento de pré-moldados pesados, encaixe de tesouras de aço e conformidade de segurança (SST).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            id="btn-print-executive-report"
            onClick={handlePrint}
            className="flex items-center gap-1.5 text-[10px] font-mono font-bold bg-[#FF8C00] hover:bg-[#FF8C00]/90 text-[#0A0C0E] py-2 px-3.5 rounded-sm transition-colors cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            Imprimir Relatório Executivo
          </button>
          
          <button
            id="btn-toggle-print-preview"
            onClick={() => setShowPrintMode(!showPrintMode)}
            className="flex items-center gap-1.5 text-[10px] font-mono font-bold bg-[#1C1F24] hover:bg-[#2A2D31] text-gray-300 border border-[#2A2D31] py-2 px-3.5 rounded-sm transition-colors cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5" />
            {showPrintMode ? 'Ver Modo Painel' : 'Visualizar Layout Limpo'}
          </button>
        </div>
      </div>

      {/* CLEAN PRINT/PREVIEW IF OPTED */}
      {showPrintMode ? (
        <div className="bg-white text-gray-900 p-8 rounded-sm shadow-xl font-sans space-y-6 border-t-8 border-[#FF8C00]" id="printable-area">
          {/* Official Document Header */}
          <div className="border-b-2 border-gray-200 pb-5">
            <div className="flex justify-between items-start">
              <div>
                <h1 className="text-lg font-bold uppercase tracking-wide text-gray-800">EXPANSÃO INDUSTRIAL PLANTA BETA</h1>
                <p className="text-xs font-mono text-gray-500 uppercase mt-0.5">GE-IND • Gestão de Riscos & Montagem Física Estável</p>
                <div className="flex gap-4 mt-2 font-mono text-[10px] text-gray-500">
                  <span>EMISSÃO: {new Date().toLocaleDateString('pt-BR')} {new Date().toLocaleTimeString('pt-BR')}</span>
                  <span>RESPONSÁVEL: thiagomarques.ecv@gmail.com</span>
                </div>
              </div>
              <div className="bg-gray-100 p-2.5 rounded-sm border border-gray-200 text-center font-mono shrink-0">
                <span className="text-[9px] uppercase font-bold text-gray-500 block leading-none">PROGRESSO GLOBAL</span>
                <span className="text-2xl font-black text-[#FF8C00] leading-tight">{globalProgressPercentage}%</span>
              </div>
            </div>
          </div>

          {/* Quick Metrics Print Row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pb-4 border-b border-gray-100">
            <div className="border-l-4 border-[#FF8C00] pl-3">
              <span className="text-[10px] uppercase font-mono tracking-wider text-gray-400 block">Cronograma Físico</span>
              <span className="text-sm font-bold text-gray-800">{completedTasksCount} de {totalTasksCount} Frentes Finalizadas</span>
            </div>
            <div className="border-l-4 border-sky-500 pl-3">
              <span className="text-[10px] uppercase font-mono tracking-wider text-gray-400 block">Inventário Geral</span>
              <span className="text-sm font-bold text-gray-800">{mountedElementsCount} de {totalElementsCount} Peças Montadas</span>
            </div>
            <div className="border-l-4 border-emerald-500 pl-3">
              <span className="text-[10px] uppercase font-mono tracking-wider text-gray-400 block">Segurança do Trabalho</span>
              <span className="text-sm font-bold text-gray-800">{permits.length} APRs Ativas / Encerradas</span>
            </div>
            <div className="border-l-4 border-rose-500 pl-3">
              <span className="text-[10px] uppercase font-mono tracking-wider text-gray-400 block">Barreira de Risco SST</span>
              <span className="text-sm font-bold text-gray-800">{activeIncidentsCount} Desvios Ativos de Campo</span>
            </div>
          </div>

          {/* Phase table */}
          <div>
            <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-gray-700 bg-gray-50 p-2 border-b border-gray-200 mb-2">Quadro Geral de Estágios de Montagem (Etapas)</h3>
            <table className="w-full text-xs text-left text-gray-700 border-collapse">
              <thead>
                <tr className="bg-gray-100 border-b border-gray-200 font-mono text-[10px] uppercase text-gray-500">
                  <th className="p-2.5">Etapa / Fase</th>
                  <th className="p-2.5">Período Previsto</th>
                  <th className="p-2.5">Supervisor Responsável</th>
                  <th className="p-2.5 text-center">Peças Vinculadas</th>
                  <th className="p-2.5 text-right font-bold w-32">Progresso</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {phaseMetadata.map((phase) => {
                  const prog = getPhaseAverageProgress(phase.id);
                  const relatedElements = getElementsByPhase(phase.id);
                  const totalRel = relatedElements.length;
                  const mountedRel = relatedElements.filter(e => e.status === 'Montado').length;

                  return (
                    <tr key={phase.id} className="hover:bg-gray-50/50">
                      <td className="p-2.5 font-bold text-gray-900">{phase.name}</td>
                      <td className="p-2.5 font-mono text-gray-600">{phase.duration}</td>
                      <td className="p-2.5 font-medium">{phase.lead}</td>
                      <td className="p-2.5 text-center font-mono">
                        {totalRel > 0 ? `${mountedRel} / ${totalRel} un` : 'N/A (Local / Serviços)'}
                      </td>
                      <td className="p-2.5 text-right font-mono font-bold text-gray-900">
                        <div className="flex items-center justify-end gap-2">
                          <span className={`${prog === 100 ? 'text-emerald-600' : prog > 0 ? 'text-sky-600' : 'text-gray-400'}`}>{prog}%</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Official Signatures Section for engineering validation */}
          <div className="pt-8 border-t border-gray-200">
            <div className="grid grid-cols-2 gap-8 text-center text-xs font-mono text-gray-500 mt-6">
              <div className="border-t border-gray-300 pt-3 max-w-xs mx-auto w-full">
                <p className="font-bold text-gray-800 uppercase">GESTÃO GERAL DE ENGENHARIA</p>
                <p className="text-[10px] mt-0.5">Assinatura Eletrônica Liberada</p>
              </div>
              <div className="border-t border-gray-300 pt-3 max-w-xs mx-auto w-full">
                <p className="font-bold text-gray-800 uppercase">INSPEÇÃO DE SEGURANÇA SST</p>
                <p className="text-[10px] mt-0.5">Responsável Técnico Fiscalizador</p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* STANDARD RICH APPLICATION PAINEL DASHBOARD */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          
          {/* Column Left and Middle - 2/3 Width */}
          <div className="lg:col-span-2 space-y-4">
            
            {/* Project Executive Target Bar */}
            <div className="bg-[#121417] p-5 rounded-sm border border-[#2A2D31] text-white">
              <div className="flex flex-col sm:flex-row justify-between items-baseline gap-2 pb-3.5 border-b border-[#2A2D31]/50 mb-4">
                <div className="font-mono">
                  <span className="text-[9px] font-bold text-[#FF8C00] uppercase tracking-wider block">MÉTRICA GERAL DE CONCLUSÃO DA OBRA</span>
                  <div className="flex items-baseline gap-2 mt-0.5">
                    <h3 className="text-2xl font-bold font-mono tracking-tight">{globalProgressPercentage}%</h3>
                    <span className="text-gray-400 text-xs font-sans">concluído com base no cronograma operacional</span>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-xs font-mono text-gray-400">
                  <div className="text-left sm:text-right">
                    <span className="text-[9px] block text-gray-500 uppercase font-bold">Início da Montagem</span>
                    <span className="text-gray-200">01 Mai 2026</span>
                  </div>
                  <div className="text-left sm:text-right border-l border-[#2A2D31] pl-4">
                    <span className="text-[9px] block text-gray-500 uppercase font-bold">Entrega Estimada</span>
                    <span className="text-gray-200">30 Jul 2026</span>
                  </div>
                </div>
              </div>

              {/* Progress representation bar */}
              <div className="relative pt-1">
                <div className="overflow-hidden h-3 text-xs flex bg-[#1C1F24] rounded-sm border border-[#2A2D31]">
                  <div 
                    className="h-full bg-gradient-to-r from-amber-600 via-[#FF8C00] to-emerald-500 transition-all duration-300"
                    style={{ width: `${globalProgressPercentage}%` }}
                  />
                </div>
                
                {/* Tickmarks labels */}
                <div className="flex justify-between text-[9px] font-mono text-gray-500 mt-2">
                  <span>FUNDAÇÕES (100%)</span>
                  <span>PRÉ-MOLDADOS (60%)</span>
                  <span>METÁLICA (20%)</span>
                  <span>COBERTURA (0%)</span>
                  <span>ACABAMENTOS (0%)</span>
                </div>
              </div>
            </div>

            {/* Stage-by-Stage Tabbed Filter navigation */}
            <div className="flex bg-[#121417] border border-[#2A2D31] rounded-sm p-1 overflow-x-auto gap-0.5 grid-flow-col font-mono text-[10px]">
              {[
                { id: 'All', label: 'Todos os Estágios' },
                { id: 'Fundação', label: '1. Fundação' },
                { id: 'Estrutura Pré-Moldada', label: '2. Pré-Moldado' },
                { id: 'Estrutura Metálica', label: '3. Metálica' },
                { id: 'Cobertura', label: '4. Cobertura' },
                { id: 'Acabamentos', label: '5. Acabamentos' }
              ].map((tab) => {
                const isActive = selectedPhaseTab === tab.id;
                const prog = tab.id === 'All' ? globalProgressPercentage : getPhaseAverageProgress(tab.id);
                return (
                  <button
                    key={tab.id}
                    id={`btn-filter-stage-${tab.id}`}
                    onClick={() => setSelectedPhaseTab(tab.id as any)}
                    className={`flex-1 flex items-center justify-between gap-1.5 py-2 px-3 text-[11px] font-bold rounded-sm transition-colors cursor-pointer shrink-0 uppercase tracking-tight
                      ${isActive 
                        ? 'bg-[#1C1F24] text-white border border-[#2A2D31]' 
                        : 'text-gray-400 hover:text-white hover:bg-[#1C1F24]/55'
                      }`}
                  >
                    <span>{tab.label}</span>
                    <span className={`text-[9px] font-black rounded-sm px-1 py-0.5 font-mono ${isActive ? 'bg-[#FF8C00] text-[#0A0C0E]' : 'bg-[#121417] text-gray-400 border border-[#2A2D31]'}`}>
                      {prog}%
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Stages Grid or filtered cards */}
            <div className="space-y-4">
              {phaseMetadata
                .filter(phase => selectedPhaseTab === 'All' || selectedPhaseTab === phase.id)
                .map((phase) => {
                  const phaseProgressValue = getPhaseAverageProgress(phase.id);
                  const phaseTasks = getTasksByPhase(phase.id);
                  const relatedElements = getElementsByPhase(phase.id);
                  const totalRelatedElements = relatedElements.length;
                  const mountedRelatedElements = relatedElements.filter(e => e.status === 'Montado').length;

                  return (
                    <div 
                      key={phase.id} 
                      id={`stage-card-${phase.id}`}
                      className="bg-[#121417] p-4 rounded-sm border border-[#2A2D31] text-white space-y-4"
                    >
                      {/* Card Title Header */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#2A2D31]/40 pb-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-[#FF8C00]" />
                            <h3 className="font-mono font-bold text-white text-xs uppercase tracking-wider">{phase.name}</h3>
                          </div>
                          <span className="text-[10px] text-gray-500 font-mono">Duração: {phase.duration} | Chefe: {phase.lead}</span>
                        </div>

                        <div className="flex items-center gap-2 font-mono text-right">
                          <span className={`text-xs font-bold px-2 py-0.5 rounded-sm border uppercase tracking-wider
                            ${phaseProgressValue === 100 
                              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' 
                              : phaseProgressValue > 0 
                                ? 'bg-sky-500/10 text-sky-400 border-sky-500/30 font-semibold text-sky-500' 
                                : 'bg-gray-500/10 text-gray-400 border-gray-500/30'
                            }`}>
                            {phaseProgressValue === 100 ? 'CONCLUÍDO' : phaseProgressValue > 0 ? 'EM ANDAMENTO' : 'PLANEJADO'}
                          </span>
                          <span className="text-xl font-black text-[#FF8C00]">{phaseProgressValue}%</span>
                        </div>
                      </div>

                      {/* Phase description paragraph */}
                      <p className="text-[11px] text-gray-400 font-sans leading-relaxed">{phase.description}</p>

                      {/* Layout divided in 2 grid columns: Task progress list vs. checklist milstones / metrics */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        
                        {/* Box 1: Interactive schedule tasks progress sliders */}
                        <div className="bg-[#16191D]/90 p-3 rounded-sm border border-[#2A2D31]/70 space-y-2.5">
                          <h4 className="text-[10px] font-mono font-bold uppercase tracking-wider text-gray-400 border-b border-[#2A2D31]/40 pb-1.5 flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 text-[#FF8C00]" />
                            Frentes de Cronograma
                          </h4>
                          
                          {phaseTasks.length === 0 ? (
                            <div className="text-center py-4 text-xs text-gray-500 italic">Sem tarefas associadas no momento.</div>
                          ) : (
                            <div className="space-y-3">
                              {phaseTasks.map(task => (
                                <div key={task.id} className="space-y-1">
                                  <div className="flex justify-between items-baseline text-[11px] font-sans">
                                    <span className="font-semibold text-gray-200 truncate pr-2" title={task.name}>{task.name}</span>
                                    <span className="font-mono text-[#FF8C00] font-bold text-[10px] shrink-0">{task.progress}%</span>
                                  </div>

                                  <div className="flex items-center gap-3">
                                    <input 
                                      type="range"
                                      min="0"
                                      max="100"
                                      value={task.progress}
                                      onChange={(e) => onUpdateTaskProgress(task.id, parseInt(e.target.value))}
                                      className="flex-1 h-1 bg-[#2A2D31] rounded-sm appearance-none cursor-pointer accent-[#FF8C00]"
                                    />
                                    <div className="w-12 bg-[#121417] border border-[#2A2D31] rounded-sm h-1.5 overflow-hidden block shrink-0">
                                      <div className="h-full bg-[#FF8C00]" style={{ width: `${task.progress}%` }} />
                                    </div>
                                  </div>
                                  <div className="flex justify-between text-[9px] font-mono text-gray-500">
                                    <span>Prazo: {task.plannedEnd}</span>
                                    <span>Resp: {task.responsible}</span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Box 2: Physical inventory metrics or checklist validation */}
                        <div className="bg-[#16191D]/90 p-3 rounded-sm border border-[#2A2D31]/70 flex flex-col justify-between gap-3">
                          <div>
                            <h4 className="text-[10px] font-mono font-bold uppercase tracking-wider text-gray-400 border-b border-[#2A2D31]/40 pb-1.5 flex items-center gap-1.5">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                              Milestones Técnicos SST/Qualidade
                            </h4>

                            <div className="space-y-2 mt-2 font-mono text-[10px]">
                              {phase.milestones.map((ms, index) => (
                                <div key={index} className="flex items-start gap-1 p-0.5 text-gray-300">
                                  {ms.met ? (
                                    <span className="text-emerald-400 font-extrabold mr-1 shrink-0">✔</span>
                                  ) : (
                                    <span className="text-rose-400 font-extrabold mr-1 shrink-0">✘</span>
                                  )}
                                  <span className={`${ms.met ? 'text-gray-400' : 'text-gray-500 animate-pulse'}`}>{ms.label}</span>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Render physical elements block if applicable */}
                          {totalRelatedElements > 0 && (
                            <div className="pt-2 border-t border-[#2A2D31]/40 text-[10px] font-mono">
                              <span className="text-[9px] text-[#38BDF8] font-bold uppercase tracking-wider block mb-1">Montagem Física Inventariante:</span>
                              <div className="flex items-center justify-between">
                                <span className="text-gray-300">Içamento de Peças Coorporativas:</span>
                                <span className="font-bold text-[#FF8C00]">{mountedRelatedElements} de {totalRelatedElements} erguidos</span>
                              </div>
                              <div className="w-full bg-[#121417] h-1.5 rounded-sm border border-[#2A2D31] mt-1 overflow-hidden">
                                <div className="h-full bg-sky-400" style={{ width: `${(mountedRelatedElements/totalRelatedElements)*100}%` }} />
                              </div>
                            </div>
                          )}
                        </div>

                      </div>
                    </div>
                  );
                })}
            </div>
          </div>

          {/* Right Column Side pane - 1/3 Width */}
          <div className="space-y-4">
            
            {/* Live Field Analysis / Simulated AI Insights Expert Module */}
            <div className="bg-[#121417] p-4 rounded-sm border border-[#2A2D31] text-white space-y-3">
              <div className="flex items-center gap-2 border-b border-[#2A2D31] pb-2 mb-2">
                <Compass className="w-4 h-4 text-[#FF8C00]" />
                <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-white">Análise Operacional e de Riscos</h3>
              </div>
              <p className="text-[11px] text-gray-400 font-sans leading-relaxed leading-normal">
                Auditoria automática em tempo real fustigando impedâncias, vento severo ou desvios em cada etapa:
              </p>

              {/* Insights reactive list */}
              <div className="space-y-2.5">
                {currentInsights.map((insight, idx) => {
                  let badgeColor = 'bg-[#4ADE80]/10 text-[#4ADE80] border-[#4ADE80]/20';
                  let icon = CheckCircle2;
                  if (insight.type === 'danger') {
                    badgeColor = 'bg-rose-500/10 text-rose-400 border-rose-500/35 border animate-pulse';
                    icon = ShieldAlert;
                  } else if (insight.type === 'warning') {
                    badgeColor = 'bg-amber-500/10 text-amber-400 border-amber-500/35 border';
                    icon = AlertTriangle;
                  } else if (insight.type === 'info') {
                    badgeColor = 'bg-[#38BDF8]/10 text-[#38BDF8] border-[#38BDF8]/20 border';
                    icon = Clock;
                  }
                  const Icon = icon;

                  return (
                    <div key={idx} className={`p-2.5 rounded-sm border bg-[#16191D]/60 ${badgeColor}`}>
                      <div className="flex items-center gap-1.5 mb-1">
                        <Icon className="w-3.5 h-3.5" />
                        <span className="font-mono font-bold text-[10px] uppercase tracking-wider">{insight.title}</span>
                      </div>
                      <p className="text-[10.5px] font-sans leading-relaxed text-gray-300">{insight.desc}</p>
                      <span className="text-[9px] font-mono text-gray-500 font-bold uppercase block mt-1 pt-1 border-t border-[#2A2D31]/40">Vínculo: {insight.step}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* General Industrial Elements Count overview */}
            <div className="bg-[#121417] p-4 rounded-sm border border-[#2A2D31] text-white space-y-3 font-mono">
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-white border-b border-[#2A2D31] pb-2 mb-2 flex items-center gap-1.5">
                <Wrench className="w-4 h-4 text-[#FF8C00]" />
                Status do Inventário Físico
              </h3>

              <div className="space-y-2 text-xs">
                <div className="flex justify-between items-center bg-[#1C1F24] p-2 border border-[#2A2D31]/40 rounded-sm">
                  <span className="text-gray-400">🏗️ Pilares Pré-Moldados erguidos</span>
                  <span className="font-bold text-gray-250">
                    {elements.filter(e => e.type === 'Pilar Pré-Moldado' && e.status === 'Montado').length} de {elements.filter(e => e.type === 'Pilar Pré-Moldado').length} un
                  </span>
                </div>

                <div className="flex justify-between items-center bg-[#1C1F24] p-2 border border-[#2A2D31]/40 rounded-sm">
                  <span className="text-gray-400">🔗 Vigas Pré-Moldadas chumbadas</span>
                  <span className="font-bold text-gray-250">
                    {elements.filter(e => e.type === 'Viga Pré-Moldada' && e.status === 'Montado').length} de {elements.filter(e => e.type === 'Viga Pré-Moldada').length} un
                  </span>
                </div>

                <div className="flex justify-between items-center bg-[#1C1F24] p-2 border border-[#2A2D31]/40 rounded-sm">
                  <span className="text-gray-400">📐 Tesouras Metálicas içadas</span>
                  <span className="font-bold text-gray-250">
                    {elements.filter(e => e.type === 'Tesoura Metálica' && e.status === 'Montado').length} de {elements.filter(e => e.type === 'Tesoura Metálica').length} un
                  </span>
                </div>

                <div className="flex justify-between items-center bg-[#1C1F24] p-2 border border-[#2A2D31]/40 rounded-sm">
                  <span className="text-gray-400">⚡ Corredores de contravento livres</span>
                  <span className="font-bold text-gray-250">
                    {elements.filter(e => e.type === 'Terça Metálica' && e.status === 'Montado').length} de {elements.filter(e => e.type === 'Terça Metálica').length} un
                  </span>
                </div>
              </div>

              {/* Progress visual distribution diagram */}
              <div className="pt-3 border-t border-[#2A2D31] space-y-2 text-[10px]">
                <span className="text-[9px] text-gray-500 font-extrabold uppercase tracking-widest block">Estágios por Peça (Saves)</span>
                
                <div className="flex h-3 bg-[#1C1F24] rounded-sm overflow-hidden border border-[#2A2D31] font-sans font-bold text-center text-[7px] text-[#0A0C0E]">
                  {mountedElementsCount > 0 && <div className="bg-emerald-400 flex items-center justify-center font-bold" style={{ width: `${(mountedElementsCount/totalElementsCount)*100}%` }} title="Montado">{Math.round((mountedElementsCount/totalElementsCount)*100)}%</div>}
                  {onsiteElementsCount > 0 && <div className="bg-sky-400 flex items-center justify-center font-bold" style={{ width: `${(onsiteElementsCount/totalElementsCount)*100}%` }} title="No Canteiro">{Math.round((onsiteElementsCount/totalElementsCount)*100)}%</div>}
                  {transitElementsCount > 0 && <div className="bg-[#FF8C00] flex items-center justify-center font-bold" style={{ width: `${(transitElementsCount/totalElementsCount)*100}%` }} title="Transporte">{Math.round((transitElementsCount/totalElementsCount)*100)}%</div>}
                  {fabricationElementsCount > 0 && <div className="bg-gray-600 text-white flex items-center justify-center font-bold" style={{ width: `${(fabricationElementsCount/totalElementsCount)*100}%` }} title="Fabricação">{Math.round((fabricationElementsCount/totalElementsCount)*100)}%</div>}
                </div>

                <div className="flex flex-wrap gap-x-3 gap-y-1 text-[9px] text-gray-500 font-mono mt-2">
                  <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block" /> Montado: {mountedElementsCount}</span>
                  <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-sky-400 inline-block" /> No Canteiro: {onsiteElementsCount}</span>
                  <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-[#FF8C00] inline-block" /> Transporte: {transitElementsCount}</span>
                  <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-gray-600 inline-block" /> Fabricação: {fabricationElementsCount}</span>
                </div>
              </div>
            </div>

            {/* Safety status overview summary */}
            <div className="bg-[#121417] p-4 rounded-sm border border-[#2A2D31] text-white space-y-2 font-mono">
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-white border-b border-[#2A2D31] pb-2 mb-2 flex items-center gap-1.5 text-rose-400">
                <ShieldAlert className="w-4 h-4 text-rose-500" />
                Resumo de Práticas SST
              </h3>

              <div className="text-[11px] space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-400">Total de Desvios SST:</span>
                  <span className="font-bold text-rose-400">{totalIncidentsCount} flagrados</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Sanados / Solucionados:</span>
                  <span className="font-bold text-[#4ADE80]">{resolvedIncidentsCount} resolvidos</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Restrições / Irregularidades:</span>
                  <span className="font-bold text-amber-400">{activeIncidentsCount} pendente</span>
                </div>
                <div className="flex justify-between pt-1 border-t border-[#2A2D31]/40 text-gray-400 text-[10px]">
                  <span>Treinamentos DDS Ativos:</span>
                  <span className="text-white font-bold">{ddsLogs.length} atas assinadas</span>
                </div>
              </div>
            </div>

          </div>
          
        </div>
      )}
    </div>
  );
}
