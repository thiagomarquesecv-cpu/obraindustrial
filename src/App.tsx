import { useState, useEffect } from 'react';
import { 
  StructuralElement, 
  ScheduleTask, 
  SafetyPermit, 
  DDSLog, 
  SafetyIncident, 
  WeatherCondition, 
  LiveFeedMessage, 
  ElementStatus 
} from './types';
import { 
  initialElements, 
  initialTasks, 
  initialPermits, 
  initialDDS, 
  initialIncidents, 
  initialWeather, 
  initialFeed 
} from './data/mockData';
import StructuralVisualizer from './components/StructuralVisualizer';
import SchedulePanel from './components/SchedulePanel';
import LogisticsPanel from './components/LogisticsPanel';
import SafetyPanel from './components/SafetyPanel';
import ReportPanel from './components/ReportPanel';
import InternalWorkspace from './components/InternalWorkspace';
import ExternalWorkspace from './components/ExternalWorkspace';
import { 
  ShieldAlert, 
  Anchor, 
  BarChart2, 
  Settings, 
  Clock, 
  CloudSun, 
  Users, 
  Activity, 
  Truck, 
  ShieldCheck, 
  Hammer, 
  Play, 
  RotateCcw,
  Zap
} from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'internal' | 'external' | 'grid' | 'logistics' | 'safety' | 'report'>('dashboard');

  // Core States (loaded from localStorage or fallback)
  const [elements, setElements] = useState<StructuralElement[]>(() => {
    const saved = localStorage.getItem('goi_elements');
    return saved ? JSON.parse(saved) : initialElements;
  });

  const [tasks, setTasks] = useState<ScheduleTask[]>(() => {
    const saved = localStorage.getItem('goi_tasks');
    return saved ? JSON.parse(saved) : initialTasks;
  });

  const [permits, setPermits] = useState<SafetyPermit[]>(() => {
    const saved = localStorage.getItem('goi_permits');
    return saved ? JSON.parse(saved) : initialPermits;
  });

  const [ddsLogs, setDdsLogs] = useState<DDSLog[]>(() => {
    const saved = localStorage.getItem('goi_ddsLogs');
    return saved ? JSON.parse(saved) : initialDDS;
  });

  const [incidents, setIncidents] = useState<SafetyIncident[]>(() => {
    const saved = localStorage.getItem('goi_incidents');
    return saved ? JSON.parse(saved) : initialIncidents;
  });

  const [feed, setFeed] = useState<LiveFeedMessage[]>(() => {
    const saved = localStorage.getItem('goi_feed');
    return saved ? JSON.parse(saved) : initialFeed;
  });

  const [weather, setWeather] = useState<WeatherCondition>(() => {
    const saved = localStorage.getItem('goi_weather');
    return saved ? JSON.parse(saved) : initialWeather;
  });

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem('goi_elements', JSON.stringify(elements));
  }, [elements]);

  useEffect(() => {
    localStorage.setItem('goi_tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('goi_permits', JSON.stringify(permits));
  }, [permits]);

  useEffect(() => {
    localStorage.setItem('goi_ddsLogs', JSON.stringify(ddsLogs));
  }, [ddsLogs]);

  useEffect(() => {
    localStorage.setItem('goi_incidents', JSON.stringify(incidents));
  }, [incidents]);

  useEffect(() => {
    localStorage.setItem('goi_feed', JSON.stringify(feed));
  }, [feed]);

  useEffect(() => {
    localStorage.setItem('goi_weather', JSON.stringify(weather));
  }, [weather]);

  // Real-Time Simulator Engine
  useEffect(() => {
    const interval = setInterval(() => {
      // 1. Simulate mild weather changes
      const windFlux = (Math.random() - 0.5) * 4; // change by max 2 km/h
      const newWind = Math.max(8, Math.min(48, parseFloat((weather.windSpeedKmh + windFlux).toFixed(1))));
      let status: WeatherCondition['windStatus'] = 'Seguro';
      if (newWind > 35) status = 'Crítico (Paralisar Tudo)';
      else if (newWind > 28) status = 'Perigo (Paralisar Montagem de Metal)';
      else if (newWind > 20) status = 'Alerta (Atenção)';

      setWeather(prev => ({
        ...prev,
        windSpeedKmh: newWind,
        windStatus: status,
        lastUpdated: new Date().toISOString()
      }));

      // Send critical wind warning to feed if it crosses threshold
      if (newWind > 28 && Math.random() > 0.6) {
        addFeedItem('Clima', `Alerta de Rigging: Ventos elevados de ${newWind} km/h detectados na lança do guindaste. Montagem de tesouras metálicas suspensa temporariamente por precaução de SST.`, 'danger');
      }

      // 2. Occasional automatic progress simulation (15% chance every 30 seconds)
      if (Math.random() < 0.15) {
        simulateRandomFieldProgress();
      }

    }, 30000);

    return () => clearInterval(interval);
  }, [elements, weather]);

  // Helper to append a notification to the real-time activity feed
  const addFeedItem = (category: LiveFeedMessage['category'], message: string, severity: LiveFeedMessage['severity']) => {
    const newItem: LiveFeedMessage = {
      id: `F-${Date.now()}`,
      timestamp: new Date().toISOString(),
      category,
      message,
      severity
    };
    setFeed(prev => [newItem, ...prev.slice(0, 24)]); // limit feed memory to 25 items
  };

  // Automated Progress Simulator logic
  const simulateRandomFieldProgress = () => {
    // Find an item that can progress to the next status
    const candidates = elements.filter(e => e.status !== 'Montado');
    if (candidates.length === 0) return;

    const randomItem = candidates[Math.floor(Math.random() * candidates.length)];
    
    let nextStatus: ElementStatus = 'Fabricacao';
    let msg = '';
    let category: LiveFeedMessage['category'] = 'Logística';
    let severity: LiveFeedMessage['severity'] = 'info';

    if (randomItem.status === 'Fabricacao') {
      nextStatus = 'Transporte';
      msg = `Fábrica finalizou controle dimensional de ${randomItem.code} (${randomItem.type}). Carregado em carreta e despachado em rota para a obra.`;
      category = 'Logística';
      severity = 'info';
    } else if (randomItem.status === 'Transporte') {
      nextStatus = 'NoCanteiro';
      msg = `Caminhão transportando ${randomItem.code} chegou pelo Portão B. Conferência fiscal autorizada, peça descarregada no estoque de campo.`;
      category = 'Logística';
      severity = 'success';
    } else if (randomItem.status === 'NoCanteiro') {
      const activeHeightPermit = permits.some(p => p.status === 'Emitido/Ativo' && p.type === 'Rigging / Içamento');
      if (!activeHeightPermit) {
        msg = `Sinaleiro de Rigging tentou içar ${randomItem.code}, mas a operação foi cancelada por ausência de APR/PT ativa para içamento pesado.`;
        category = 'Segurança';
        severity = 'danger';
        addFeedItem(category, msg, severity);
        return;
      }
      nextStatus = 'Montado';
      msg = `Guindaste de 220 T posicionou com sucesso a estrutura ${randomItem.code}! Parafusamento concluído e alinhamento inspecionado.`;
      category = 'Montagem';
      severity = 'success';

      // Dynamically advance the progress of associated task on the Gantt list
      updateGanttTaskProgress(randomItem.type);
    }

    setElements(prev => prev.map(e => e.id === randomItem.id ? { ...e, status: nextStatus, lastUpdated: new Date().toISOString() } : e));
    addFeedItem(category, msg, severity);
  };

  const updateGanttTaskProgress = (elementType: string) => {
    // Find the task that corresponds to this element type and advance its progress by 2%
    let taskId = '';
    if (elementType.startsWith('Pilar')) taskId = 'TSK-003';
    else if (elementType.startsWith('Viga')) taskId = 'TSK-004';
    else if (elementType.startsWith('Tesoura')) taskId = 'TSK-005';
    else if (elementType.startsWith('Terça')) taskId = 'TSK-006';

    if (taskId) {
      setTasks(prev => prev.map(t => {
        if (t.id === taskId) {
          const nextProg = Math.min(100, t.progress + 3);
          return { ...t, progress: nextProg };
        }
        return t;
      }));
    }
  };

  // State mutation actions passed downwards to sub-components
  const handleUpdateElementStatus = (id: string, status: ElementStatus) => {
    let oldStatus = 'Fabricação';
    const original = elements.find(e => e.id === id);
    if (original) oldStatus = original.status;

    setElements(prev => prev.map(e => e.id === id ? { ...e, status, lastUpdated: new Date().toISOString() } : e));
    
    const code = original?.code || id;
    const type = original?.type || 'Estrutura';
    
    // Log event in Portuguese
    let text = `Status de ${code} alterado manualmente para `;
    let severity: LiveFeedMessage['severity'] = 'info';
    
    if (status === 'Fabricacao') text += 'Fabricação';
    else if (status === 'Transporte') {
      text += 'Em Transporte / Carreta';
      severity = 'warning';
    }
    else if (status === 'NoCanteiro') {
      text = `Recebimento Gate: ${code} (${type}) descarregado fisicamente na área logística do canteiro.`;
      severity = 'info';
    }
    else if (status === 'Montado') {
      text = `Montagem: ${code} (${type}) içada, fixada nos eixos e chumbada definitivamente!`;
      severity = 'success';
      updateGanttTaskProgress(type);
    }

    addFeedItem('Montagem', text, severity);
  };

  const handleUpdateTaskProgress = (id: string, progress: number) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, progress } : t));
  };

  const handleAddTask = (task: Omit<ScheduleTask, 'id'>) => {
    const newTask: ScheduleTask = {
      ...task,
      id: `TSK-0${tasks.length + 1}`
    };
    setTasks(prev => [...prev, newTask]);
    addFeedItem('Montagem', `Nova frente de montagem planejada: ${task.name} sob encargo de ${task.responsible}.`, 'info');
  };

  const handleAddElementFromLogistics = (element: Omit<StructuralElement, 'id' | 'lastUpdated'>) => {
    const newElement: StructuralElement = {
      ...element,
      id: element.code,
      lastUpdated: new Date().toISOString()
    };
    setElements(prev => [...prev, newElement]);
    addFeedItem('Logística', `Nova peça cadastrada no acervo de pré-fabricados: Código ${newElement.code} (${newElement.type}).`, 'info');
  };

  const handleAddPermit = (permit: Omit<SafetyPermit, 'id' | 'issuedAt' | 'code'>) => {
    const newPermit: SafetyPermit = {
      ...permit,
      id: `PMT-00${permits.length + 1}`,
      code: `APR-2026-10${permits.length + 1}`,
      issuedAt: new Date().toISOString()
    };
    setPermits(prev => [newPermit, ...prev]);
    addFeedItem('Segurança', `Atenção SST: Nova Análise de Risco emitida e ativada para ${newPermit.type}. Descrição: ${permit.description}`, 'success');
  };

  const handleAddDDS = (dds: Omit<DDSLog, 'id' | 'date'>) => {
    const newDDS: DDSLog = {
      ...dds,
      id: `DDS-00${ddsLogs.length + 1}`,
      date: new Date().toISOString().split('T')[0]
    };
    setDdsLogs(prev => [newDDS, ...prev]);
    addFeedItem('Segurança', `DDS Diário Concluído: "${newDDS.title}" ministrado por ${newDDS.instructor}. ${newDDS.participantsCount} assinaturas registradas.`, 'info');
  };

  const handleAddIncident = (incident: Omit<SafetyIncident, 'id' | 'date' | 'status'>) => {
    const newInc: SafetyIncident = {
      ...incident,
      id: `INC-00${incidents.length + 1}`,
      date: new Date().toISOString(),
      status: 'Pendente'
    };
    setIncidents(prev => [newInc, ...prev]);
    addFeedItem('Segurança', `RISCO REPORTADO: Desvio flagrado no setor ${incident.area}. Descrição: ${incident.description}`, 'danger');
  };

  const handleResolveIncident = (id: string) => {
    setIncidents(prev => prev.map(inc => inc.id === id ? { ...inc, status: 'Resolvido' } : inc));
    const target = incidents.find(i => i.id === id);
    addFeedItem('Segurança', `Risco Mitigado: Desvio no setor ${target?.area || id} foi solucionado pelas equipes de fiscalização SST com sucesso.`, 'success');
  };

  const handleResetData = () => {
    if (confirm("Deseja realmente redefinir todos os dados para os valores originais da obra? Isso apagará o progresso salvo.")) {
      setElements(initialElements);
      setTasks(initialTasks);
      setPermits(initialPermits);
      setDdsLogs(initialDDS);
      setIncidents(initialIncidents);
      setFeed(initialFeed);
      setWeather(initialWeather);
      setActiveTab('dashboard');
    }
  };

  const triggerManualEventSimulation = () => {
    simulateRandomFieldProgress();
  };

  // High-level statistics
  const percentageComplete = Math.round(
    (elements.filter(e => e.status === 'Montado').length / elements.length) * 100
  );

  return (
    <div className="min-h-screen text-[#E0E2E5] bg-[#0A0C0E] font-sans antialiased flex flex-col justify-between border border-[#2A2D31]/40">
      
      {/* Visual System Header */}
      <header className="bg-[#16191D] border-b border-[#2A2D31] sticky top-0 z-30 shadow-md" id="app-header">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between py-3 gap-4">
            
            {/* Project Title and Branding */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-[#FF8C00] flex items-center justify-center rounded-sm text-[#0A0C0E] font-black text-xl font-display">
                I-M
              </div>
              <div>
                <h1 className="text-sm font-bold uppercase tracking-widest text-white leading-tight">
                  Gestão Industrial em Tempo Real
                </h1>
                <p className="text-[10px] text-gray-400 font-mono mt-0.5">
                  PROJETO: EXPANSÃO PLANTA BETA - ESTRUTURA METÁLICA V4
                </p>
              </div>
            </div>

            {/* Quick Metrics Header Widget */}
            <div className="flex flex-wrap items-center gap-3 sm:gap-6 md:self-center font-mono text-[11px]">
              {/* Weather Status */}
              <div className="text-right">
                <p className="text-[9px] uppercase text-gray-500 font-mono tracking-wider">Clima / Vento</p>
                <p className={`text-xs font-mono font-bold ${weather.windSpeedKmh > 28 ? 'text-[#FF4444]' : 'text-[#4ADE80]'}`}>
                  {weather.windSpeedKmh} KM/H ({weather.windSpeedKmh > 28 ? 'VENTO CRÍTICO' : 'OK PARA IÇAMENTO'})
                </p>
              </div>

              {/* Workers count widget */}
              <div className="text-right pl-4 border-l border-[#2A2D31]">
                <p className="text-[9px] uppercase text-gray-500 font-mono tracking-wider">Status do Turno</p>
                <p className="text-xs font-mono text-gray-300">TURNO A: 07:00 - 17:00</p>
              </div>

              {/* Progress counter */}
              <div className="flex items-center gap-2 pl-4 border-l border-[#2A2D31]">
                <div className="w-2 h-2 rounded-full bg-[#FF4444] animate-pulse"></div>
                <span className="text-[11px] font-bold uppercase tracking-widest text-white">LIVE DATA</span>
              </div>
            </div>
            
          </div>

          {/* Sub Navigation Tabs */}
          <div className="flex border-t border-[#2A2D31] bg-[#16191D] overflow-x-auto gap-1">
            {[
              { id: 'dashboard', label: 'Painel Geral', icon: Activity },
              { id: 'internal', label: 'Área Interna (Fábrica)', icon: Settings },
              { id: 'external', label: 'Área Externa (Campo/Montagem)', icon: Hammer },
              { id: 'grid', label: 'Diorama de Eixos (Grelha)', icon: Anchor },
              { id: 'logistics', label: 'Logística & Suprimentos', icon: Truck },
              { id: 'safety', label: 'Segurança do Trabalho (SST)', icon: ShieldAlert },
              { id: 'report', label: 'Relatório de Etapas', icon: BarChart2 },
            ].map((tab) => {
              const Icon = tab.icon;
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`main-nav-tab-${tab.id}`}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center gap-2 py-2.5 px-3.5 text-xs font-bold border-b-2 transition-all cursor-pointer flex-shrink-0 font-mono uppercase tracking-wider
                    ${isSelected 
                      ? 'border-[#FF8C00] text-white bg-[#1A1D21]' 
                      : 'border-transparent text-gray-400 hover:text-white hover:bg-[#121417]/40'
                    }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isSelected ? 'text-[#FF8C00]' : 'text-gray-500'}`} />
                  <span>{tab.label}</span>
                </button>
              );
            })}

            {/* Quick Simulation Trigger Tool on Right aligned */}
            <div className="ml-auto hidden md:flex items-center gap-2 py-1.5 px-1">
              <button
                id="btn-trigger-manual-event"
                onClick={triggerManualEventSimulation}
                className="flex items-center gap-1.5 text-[10px] font-mono font-bold bg-[#FF8C00]/10 hover:bg-[#FF8C00]/20 text-[#FF8C00] border border-[#FF8C00]/30 px-2.5 py-1 rounded-sm transition cursor-pointer"
                title="Simula a conclusão imediata de um status de peça (Fábrica -> Transporte -> Canteiro -> Montagem)"
              >
                <Zap className="w-3 h-3 text-[#FF8C00] animate-bounce" />
                Avançar Passo
              </button>
              
              <button
                id="btn-global-reset"
                onClick={handleResetData}
                placeholder="Resetar Progresso"
                className="p-1 text-gray-500 hover:text-[#FF4444] hover:bg-[#FF4444]/10 rounded-sm transition border border-transparent hover:border-[#FF4444]/20 cursor-pointer"
                title="Resetar todos os dados"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Core Workframe Layout */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex-grow w-full bg-[#1A1D21]/30">
        
        {/* VIEW: DASHBOARD TAB / PAINEL GERAL */}
        {activeTab === 'dashboard' && (
          <div className="space-y-4" id="view-dashboard">
            {/* Quick Warning Bar */}
            {weather.windSpeedKmh > 28 && (
              <div className="bg-[#FF4444]/10 border border-[#FF4444]/30 rounded-sm p-3 flex items-center justify-between animate-pulse">
                <div className="flex items-center gap-3">
                  <div className="p-1.5 rounded-sm bg-[#FF4444]/20 text-[#FF4444]">
                    <ShieldAlert className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold font-mono tracking-wider text-[#FF4444] uppercase">Alerta de Rajadas de Vento Extremo: {weather.windSpeedKmh} KM/H</h4>
                    <p className="text-[11px] text-gray-400 mt-0.5">
                      Guindastes de alta tonelagem devem travar as coroas de giro e estacionar as carretas. Içamentos suspensos sob norma NR-35 / NR-18.
                    </p>
                  </div>
                </div>
                <span className="text-[9px] uppercase font-mono font-bold text-[#FF4444] tracking-wider border border-[#FF4444]/30 bg-[#FF4444]/10 px-2 py-0.5 rounded-sm">Altos Ventos</span>
              </div>
            )}

            {/* Bento KPI Matrix */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
              
              {/* Precast Pillars Assembly */}
              <div className="bg-[#121417] p-4 rounded-sm border border-[#2A2D31] flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-[10px] uppercase font-bold text-gray-400 font-mono tracking-wider">Pilares Pré-Moldados</span>
                    <span className="text-[9px] font-mono text-[#FF8C00] bg-[#FF8C00]/10 border border-[#FF8C00]/25 px-1.5 py-0.5 rounded-sm">CONCRETO</span>
                  </div>
                  <h4 className="text-2xl font-mono font-bold text-white leading-tight">
                    {elements.filter(e => e.type === 'Pilar Pré-Moldado' && e.status === 'Montado').length} / {elements.filter(e => e.type === 'Pilar Pré-Moldado').length}
                  </h4>
                  <p className="text-[11px] text-gray-400 mt-1">Pilares de travamento erguidos nos eixos da planta.</p>
                </div>
                <div className="mt-4 pt-3 border-t border-[#2A2D31]">
                  <div className="flex justify-between text-[11px] font-bold font-mono text-gray-400 mb-1">
                    <span>Instalação</span>
                    <span className="text-[#4ADE80]">
                      {Math.round((elements.filter(e => e.type === 'Pilar Pré-Moldado' && e.status === 'Montado').length / elements.filter(e => e.type === 'Pilar Pré-Moldado').length) * 100)}%
                    </span>
                  </div>
                  <div className="w-full bg-[#1C1F24] border border-[#2A2D31]/70 h-2 rounded-sm overflow-hidden">
                    <div className="h-full bg-[#FF8C00] transition-all" style={{ width: `${(elements.filter(e => e.type === 'Pilar Pré-Moldado' && e.status === 'Montado').length / elements.filter(e => e.type === 'Pilar Pré-Moldado').length) * 100}%` }} />
                  </div>
                </div>
              </div>

              {/* Steel roof trusses */}
              <div className="bg-[#121417] p-4 rounded-sm border border-[#2A2D31] flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-[10px] uppercase font-bold text-gray-400 font-mono tracking-wider">Tesouras Metálicas</span>
                    <span className="text-[9px] font-mono text-[#4ADE80] bg-[#4ADE80]/10 border border-[#4ADE80]/25 px-1.5 py-0.5 rounded-sm">AÇO METÁLICO</span>
                  </div>
                  <h4 className="text-2xl font-mono font-bold text-white leading-tight">
                    {elements.filter(e => e.type === 'Tesoura Metálica' && e.status === 'Montado').length} / {elements.filter(e => e.type === 'Tesoura Metálica').length}
                  </h4>
                  <p className="text-[11px] text-gray-400 mt-1">Grades transversais e contraventos suspensos.</p>
                </div>
                <div className="mt-4 pt-3 border-t border-[#2A2D31]">
                  <div className="flex justify-between text-[11px] font-bold font-mono text-gray-400 mb-1">
                    <span>Içamentos concluídos</span>
                    <span className="text-[#4ADE80]">
                      {Math.round((elements.filter(e => e.type === 'Tesoura Metálica' && e.status === 'Montado').length / elements.filter(e => e.type === 'Tesoura Metálica').length) * 100)}%
                    </span>
                  </div>
                  <div className="w-full bg-[#1C1F24] border border-[#2A2D31]/70 h-2 rounded-sm overflow-hidden">
                    <div className="h-full bg-[#4ADE80] transition-all" style={{ width: `${(elements.filter(e => e.type === 'Tesoura Metálica' && e.status === 'Montado').length / elements.filter(e => e.type === 'Tesoura Metálica').length) * 100}%` }} />
                  </div>
                </div>
              </div>

              {/* Active Risk Permits */}
              <div className="bg-[#121417] p-4 rounded-sm border border-[#2A2D31] flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-[10px] uppercase font-bold text-gray-400 font-mono tracking-wider">APR / PT Ativas</span>
                    <span className="text-[9px] font-mono text-[#4ade80] bg-[#4ade80]/10 border border-[#4ade80]/25 px-1.5 py-0.5 rounded-sm">NORMAS</span>
                  </div>
                  <h4 className="text-2xl font-mono font-bold text-white leading-tight">
                    {permits.filter(p => p.status === 'Emitido/Ativo').length} Ativas
                  </h4>
                  <p className="text-[11px] text-gray-400 mt-1">Alvarás de altura e riggings ativos para o turno de trabalho.</p>
                </div>
                <div className="mt-4 pt-3 border-t border-[#2A2D31] flex items-center gap-2 text-gray-400 text-xs font-mono">
                  <ShieldCheck className="w-4 h-4 text-[#4ADE80] flex-shrink-0" />
                  <span className="uppercase text-[9.5px] font-semibold text-[#4ADE80]">Canteiro Regular e Seguro</span>
                </div>
              </div>

              {/* Active safety incident counter */}
              <div className="bg-[#121417] p-4 rounded-sm border border-[#2A2D31] flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-[10px] uppercase font-bold text-gray-400 font-mono tracking-wider">Vistorias & Desvios</span>
                    <span className="text-[9px] font-mono text-[#FF4444] bg-[#FF4444]/10 border border-[#FF4444]/25 px-1.5 py-0.5 rounded-sm">SST</span>
                  </div>
                  <h4 className="text-2xl font-mono font-bold text-white leading-tight">
                    {incidents.filter(i => i.status === 'Pendente').length} Ativos
                  </h4>
                  <p className="text-[11px] text-gray-400 mt-1">Registros de desvios comportamentais sob correção rápida.</p>
                </div>
                <div className="mt-4 pt-2.5 border-t border-[#2A2D31] flex items-center gap-1.5 text-[10px] font-mono font-bold text-[#FF4444] bg-[#FF4444]/10 p-1.5 border border-[#FF4444]/20 rounded-sm leading-relaxed">
                  <ShieldAlert className="w-3.5 h-3.5 text-[#FF4444] flex-shrink-0" />
                  <span>METAS METÁLICAS DO DIA: DESVIO ZERO</span>
                </div>
              </div>

            </div>

            {/* Middle Section: Live Radioterminal Feed & Quick guide instructions */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-2">
              
              {/* Radio Live Feed Feed - 2/3 Width */}
              <div className="lg:col-span-2 bg-[#121417] p-4 rounded-sm border border-[#2A2D31] text-[#E0E2E5] flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4 border-b border-[#2A2D31] pb-3">
                    <div className="flex items-center gap-2.5">
                      <span className="w-2 h-2 rounded-full bg-[#4ADE80] animate-pulse" />
                      <h3 className="text-xs font-bold font-mono uppercase tracking-wider text-white flex items-center gap-1.5">
                        <Activity className="w-4 h-4 text-[#FF8C00]" />
                        Histórico e logs do Canteiro
                      </h3>
                    </div>
                    <span className="font-mono text-[9px] text-[#FF8C00] font-extrabold uppercase bg-[#1C1F24] border border-[#2A2D31] px-2.5 py-1 rounded-sm">Mód. UHF-900</span>
                  </div>

                  {/* Feed container boxes */}
                  <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
                    {feed.map((item) => {
                      let colorClass = 'border-l-[#38BDF8] bg-[#1C1F24] text-gray-300';
                      if (item.severity === 'danger') colorClass = 'border-l-[#FF4444] bg-[#FF4444]/5 text-gray-200';
                      else if (item.severity === 'warning') colorClass = 'border-l-[#FFD700] bg-[#FFD700]/5 text-gray-200';
                      else if (item.severity === 'success') colorClass = 'border-l-[#4ADE80] bg-[#4ADE80]/5 text-gray-200';

                      return (
                        <div key={item.id} className={`p-2.5 rounded-sm border border-[#2A2D31] border-l-2 text-xs transition-transform ${colorClass}`}>
                          <div className="flex justify-between items-center mb-1 font-bold font-mono">
                            <span className="uppercase text-[9px] tracking-wider text-gray-400">
                              [{item.category}]
                            </span>
                            <span className="text-[10px] text-gray-500 font-medium">
                              {new Date(item.timestamp).toLocaleTimeString('pt-BR')}
                            </span>
                          </div>
                          <p className="leading-relaxed font-sans">{item.message}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Simulated trigger block at base */}
                <div className="mt-4 pt-3 border-t border-[#2A2D31] flex items-center justify-between text-[11px] text-gray-400 font-mono">
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#4ADE80]" />
                    <span>CONEXÃO DE CAMPO: ESTÁVEL (SST OK)</span>
                  </div>
                  <button
                    id="btn-trigger-simulator-dash"
                    onClick={triggerManualEventSimulation}
                    className="flex items-center gap-1 text-[10px] font-mono tracking-tight font-bold bg-[#FF8C00] hover:bg-[#FF8C00]/90 text-[#0A0C0E] px-3 py-1 rounded-sm transition cursor-pointer"
                  >
                    <Play className="w-3 h-3 fill-current" />
                    Simular Nova Atividade
                  </button>
                </div>
              </div>

              {/* Industrial blueprint overview cards */}
              <div className="space-y-2">
                
                {/* Weather guidelines warning */}
                <div className="bg-[#121417] p-4 rounded-sm border border-[#2A2D31]">
                  <h3 className="text-[11px] font-bold text-gray-400 uppercase mb-3 font-mono tracking-widest">Gráfico Térmico & Climatologia</h3>
                  <div className="space-y-2.5 font-mono text-xs">
                    <div className="flex justify-between">
                      <span className="text-gray-400">Temperatura no Canteiro:</span>
                      <span className="font-bold text-white">{weather.temperatureC} ºC</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Possibilidade de Chuva:</span>
                      <span className="font-bold text-white">{weather.rainPossibilityPercentage}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Velocidade do Vento Seguro:</span>
                      <span className="font-bold text-[#4ADE80]">Limites &lt; 24 km/h</span>
                    </div>

                    <div className="border-t border-[#2A2D31] pt-3 text-[11px] text-gray-400 leading-normal font-sans">
                      <p className="bg-[#FFD700]/10 p-2.5 rounded-sm border border-[#FFD700]/25 text-[#FFD700]">
                        <span className="font-bold font-mono">⚠️ LIMITES NR-18:</span> O vento é a principal ameaça para içamentos. O sinaleiro com anemômetro deve interromper as manobras caso as rajadas cheguem a <span className="font-bold font-mono border-b border-[#FFD700]">30 km/h</span>.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Fast access shortcuts */}
                <div className="bg-[#121417] p-4 rounded-sm border border-[#2A2D31]">
                  <h3 className="text-[11px] font-bold text-gray-400 uppercase mb-3 font-mono tracking-widest">Atalhos Operacionais</h3>
                  <div className="grid grid-cols-1 gap-1.5 font-mono">
                    <button
                      id="shortcut-grid"
                      onClick={() => setActiveTab('grid')}
                      className="w-full text-left p-2.5 rounded-sm border border-[#2A2D31] bg-[#1C1F24] hover:bg-[#1A1D21] text-gray-300 hover:text-[#FF8C00] text-[11px] font-bold transition flex items-center justify-between cursor-pointer"
                    >
                      <span>Grelha & Nivelamento Eixos</span>
                      <span className="text-[#FF8C00]">→</span>
                    </button>
                    <button
                      id="shortcut-logistics"
                      onClick={() => setActiveTab('logistics')}
                      className="w-full text-left p-2.5 rounded-sm border border-[#2A2D31] bg-[#1C1F24] hover:bg-[#1A1D21] text-gray-300 hover:text-[#FF8C00] text-[11px] font-bold transition flex items-center justify-between cursor-pointer"
                    >
                      <span>Despachar Carretas Fábrica</span>
                      <span className="text-[#FF8C00]">→</span>
                    </button>
                    <button
                      id="shortcut-safety"
                      onClick={() => setActiveTab('safety')}
                      className="w-full text-left p-2.5 rounded-sm border border-[#2A2D31] bg-[#1C1F24] hover:bg-[#1A1D21] text-gray-300 hover:text-[#FF4444] text-[11px] font-bold transition flex items-center justify-between cursor-pointer"
                    >
                      <span>Emitir APR / Permissão</span>
                      <span className="text-[#FF4444]">→</span>
                    </button>
                  </div>
                </div>

              </div>

            </div>
          </div>
        )}

        {/* VIEW: INTERNAL SYSTEM WORKSPACE */}
        {activeTab === 'internal' && (
          <div id="view-internal">
            <InternalWorkspace 
              elements={elements}
              onAddElement={handleAddElementFromLogistics}
              onUpdateElement={handleUpdateElementStatus}
              addFeedItem={addFeedItem}
            />
          </div>
        )}

        {/* VIEW: EXTERNAL SYSTEM WORKSPACE */}
        {activeTab === 'external' && (
          <div id="view-external">
            <ExternalWorkspace 
              elements={elements}
              weather={weather}
              onUpdateElement={handleUpdateElementStatus}
              addFeedItem={addFeedItem}
            />
          </div>
        )}

        {/* VIEW: STRUCTURAL GRIDS/DIORAMA TAB */}
        {activeTab === 'grid' && (
          <div id="view-grid">
            <StructuralVisualizer 
              elements={elements} 
              onUpdateElement={handleUpdateElementStatus} 
            />
          </div>
        )}

        {/* VIEW: LOGISTICS CATALOG PANEL */}
        {activeTab === 'logistics' && (
          <div id="view-logistics">
            <LogisticsPanel 
              elements={elements} 
              onUpdateElement={handleUpdateElementStatus}
              onAddElement={handleAddElementFromLogistics}
            />
          </div>
        )}

        {/* VIEW: OCCUPATIONAL SAFETY WORKFLOW */}
        {activeTab === 'safety' && (
          <div id="view-safety">
            <SafetyPanel 
              permits={permits}
              ddsLogs={ddsLogs}
              incidents={incidents}
              onAddPermit={handleAddPermit}
              onAddDDS={handleAddDDS}
              onAddIncident={handleAddIncident}
              onResolveIncident={handleResolveIncident}
            />
          </div>
        )}

        {/* VIEW: EXECUTIVE PERFORMANCE REPORT */}
        {activeTab === 'report' && (
          <div id="view-report">
            <ReportPanel 
              elements={elements}
              tasks={tasks}
              permits={permits}
              ddsLogs={ddsLogs}
              incidents={incidents}
              weather={weather}
              onUpdateTaskProgress={handleUpdateTaskProgress}
            />
          </div>
        )}

      </main>

      {/* Visual System Footer */}
      <footer className="h-10 bg-[#16191D] border-t border-[#2A2D31] flex items-center justify-between px-6 text-[9px] font-mono text-gray-500" id="app-footer">
        <div>SISTEMA DE GESTÃO ESTRUTURAL I-METAL V1.2.0 • © 2026 GE-IND</div>
        <div className="flex gap-4">
          <span>DB LATENCY: 14ms</span>
          <span>SYNC: STABLE</span>
          <span>LAST UPDATE: {new Date().toLocaleTimeString('pt-BR')}</span>
        </div>
      </footer>

    </div>
  );
}
