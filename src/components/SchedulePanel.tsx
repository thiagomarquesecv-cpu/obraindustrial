import React, { useState } from 'react';
import { ScheduleTask } from '../types';
import { Calendar, Clock, User, Plus, Filter, RefreshCw, BarChart2 } from 'lucide-react';

interface SchedulePanelProps {
  tasks: ScheduleTask[];
  onUpdateTaskProgress: (id: string, progress: number) => void;
  onAddTask: (task: Omit<ScheduleTask, 'id'>) => void;
}

export default function SchedulePanel({ tasks, onUpdateTaskProgress, onAddTask }: SchedulePanelProps) {
  const [selectedPhase, setSelectedPhase] = useState<string>('Todas');
  const [showAddForm, setShowAddForm] = useState<boolean>(false);
  
  // Form state
  const [newName, setNewName] = useState('');
  const [newPhase, setNewPhase] = useState<ScheduleTask['phase']>('Estrutura Pré-Moldada');
  const [newStart, setNewStart] = useState('2026-06-05');
  const [newEnd, setNewEnd] = useState('2026-06-25');
  const [newResponsible, setNewResponsible] = useState('');

  const phases: string[] = ['Todas', 'Fundação', 'Estrutura Pré-Moldada', 'Estrutura Metálica', 'Cobertura', 'Acabamentos'];

  const filteredTasks = tasks.filter(
    (t) => selectedPhase === 'Todas' || t.phase === selectedPhase
  );

  const calculatePhaseAverages = (phaseName: string) => {
    const phaseTasks = tasks.filter(t => t.phase === phaseName);
    if (phaseTasks.length === 0) return 0;
    const sum = phaseTasks.reduce((acc, t) => acc + t.progress, 0);
    return Math.round(sum / phaseTasks.length);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newResponsible) return;

    onAddTask({
      name: newName,
      phase: newPhase,
      plannedStart: newStart,
      plannedEnd: newEnd,
      progress: 0,
      responsible: newResponsible
    });

    // Reset Form
    setNewName('');
    setNewResponsible('');
    setShowAddForm(false);
  };

  const getStatusBadge = (progress: number) => {
    if (progress === 100) return <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-[9px] font-mono font-bold uppercase px-1.5 py-0.5 rounded-sm">Finalizado</span>;
    if (progress > 0) return <span className="bg-[#38BDF8]/10 text-[#38BDF8] border border-[#38BDF8]/30 text-[9px] font-mono font-bold uppercase px-1.5 py-0.5 rounded-sm animate-pulse">Andamento</span>;
    return <span className="bg-gray-500/10 text-gray-400 border border-gray-500/30 text-[9px] font-mono font-bold uppercase px-1.5 py-0.5 rounded-sm">Planejado</span>;
  };

  return (
    <div className="space-y-4" id="schedule-panel">
      {/* Phases Progress KPI Grid */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {phases.slice(1).map((phase) => {
          const avg = calculatePhaseAverages(phase);
          let progColor = 'bg-[#FF8C00]';
          if (avg === 100) progColor = 'bg-emerald-500';
          else if (avg > 0) progColor = 'bg-sky-500';
          else progColor = 'bg-[#2A2D31]';

          return (
            <div key={phase} className="bg-[#121417] p-3 rounded-sm border border-[#2A2D31] flex flex-col justify-between text-white font-mono">
              <div>
                <span className="text-[9px] uppercase font-bold text-gray-500 block mb-0.5">FASE CRONOGRAMA</span>
                <h4 className="text-[11px] font-bold text-white truncate" title={phase}>{phase}</h4>
              </div>
              <div className="mt-3">
                <div className="flex justify-between items-baseline mb-1">
                  <span className="text-sm font-bold text-[#FF8C00]">{avg}%</span>
                  <span className="text-[9px] text-gray-500">Progresso</span>
                </div>
                <div className="w-full bg-[#1C1F24] rounded-sm h-1 border border-[#2A2D31]/40">
                  <div className={`h-full transition-all duration-300 ${progColor}`} style={{ width: `${avg}%` }} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Main List & Controls - 2/3 Width */}
        <div className="lg:col-span-2 bg-[#121417] p-4 rounded-sm border border-[#2A2D31] shadow-xs text-white">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4 border-b border-[#2A2D31] pb-3">
            <div>
              <h2 className="text-xs font-mono font-bold uppercase tracking-widest text-[#FF8C00] flex items-center gap-2">
                <BarChart2 className="w-4 h-4" />
                Acompanhamento Cronograma Industrial
              </h2>
              <p className="text-[11px] text-gray-400 mt-1">
                Monitore o andamento das frentes de trabalho. Ajuste os percentuais para refletir o progresso real em campo.
              </p>
            </div>

            {/* Filter tab buttons */}
            <div className="flex items-center gap-1 block shrink-0 font-mono">
              <select
                value={selectedPhase}
                onChange={(e) => setSelectedPhase(e.target.value)}
                className="text-xs border border-[#2A2D31] rounded-sm p-1.5 bg-[#1C1F24] font-medium text-gray-300 focus:outline-none"
              >
                {phases.map((p) => (
                  <option key={p} value={p}>{p === 'Todas' ? 'Todas as Fases' : p}</option>
                ))}
              </select>

              <button
                id="btn-trigger-add-task-form"
                onClick={() => setShowAddForm(!showAddForm)}
                className="flex items-center gap-1 text-[10px] font-bold bg-[#FF8C00] hover:bg-[#FF8C00]/95 text-[#0A0C0E] py-1.5 px-2.5 rounded-sm transition-colors ml-2 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 text-[#0A0C0E]" />
                Nova Atividade
              </button>
            </div>
          </div>

          {/* Table list of tasks with sliders */}
          <div className="space-y-3">
            {filteredTasks.length === 0 ? (
              <div className="text-center py-10 border border-dashed border-[#2A2D31] rounded-sm">
                <p className="text-gray-400 text-xs">Nenhuma frente de trabalho registrada nesta fase.</p>
              </div>
            ) : (
              filteredTasks.map((task) => (
                <div key={task.id} className="p-3 rounded-sm border border-[#2A2D31] bg-[#16191D]/80">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#2A2D31]/40 pb-2 mb-2 font-mono">
                    <div>
                      <div className="flex items-center gap-1.5 flex-wrap text-[9px]">
                        <span className="font-bold uppercase tracking-wide bg-[#1C1F24] text-gray-400 border border-[#2A2D31] px-1.5 py-0.5 rounded-sm">
                          {task.phase}
                        </span>
                        {getStatusBadge(task.progress)}
                        <span className="text-gray-500">ID: {task.id}</span>
                      </div>
                      <h4 className="font-bold text-gray-200 text-xs mt-1.5 font-sans">{task.name}</h4>
                    </div>

                    <div className="text-left sm:text-right text-[10px] text-gray-400">
                      <div className="flex items-center sm:justify-end gap-1 font-mono">
                        <Calendar className="w-3 h-3" />
                        <span>Previsão: {task.plannedStart} a {task.plannedEnd}</span>
                      </div>
                      <div className="flex items-center sm:justify-end gap-1 mt-0.5">
                        <User className="w-3 h-3 text-gray-550" />
                        <span>Resp: <span className="font-semibold text-gray-300">{task.responsible}</span></span>
                      </div>
                    </div>
                  </div>

                  {/* Interactive slider component */}
                  <div className="mt-2.5 flex flex-col sm:flex-row sm:items-center gap-4">
                    <div className="flex-1 font-mono">
                      <div className="flex justify-between text-[10px] font-bold text-gray-400 mb-1">
                        <span>AJUSTAR PROGRESSO FÍSICO (ATUAÇÃO SST)</span>
                        <span className="text-[#FF8C00]">{task.progress}%</span>
                      </div>
                      <input
                        type="range"
                        id={`task-slider-${task.id}`}
                        min="0"
                        max="100"
                        value={task.progress}
                        onChange={(e) => onUpdateTaskProgress(task.id, parseInt(e.target.value))}
                        className="w-full h-1 bg-[#2A2D31] rounded-sm appearance-none cursor-pointer accent-[#FF8C00] focus:outline-none"
                      />
                    </div>
                    
                    {/* Progress representation bar */}
                    <div className="w-28 hidden sm:block shrink-0">
                      <div className="w-full bg-[#1C1F24] rounded-sm h-1.5 border border-[#2A2D31]/40">
                        <div 
                          className="h-full rounded-sm bg-[#FF8C00] transition-all" 
                          style={{ width: `${task.progress}%` }} 
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Side Panel: Create Task or Guide Instructions - 1/3 Width */}
        <div className="space-y-4">
          {showAddForm ? (
            <div className="bg-[#121417] p-4 rounded-sm border border-[#2A2D31] shadow-xs text-white" id="add-task-form">
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[#FF8C00] mb-4 flex items-center gap-1.5 border-b border-[#2A2D31] pb-1.5">
                <Plus className="w-4 h-4 text-[#FF8C00]" />
                Adicionar Frente Campo
              </h3>
              <form onSubmit={handleFormSubmit} className="space-y-3 font-mono text-xs">
                <div>
                  <label className="text-[10px] uppercase font-bold text-gray-500 block mb-0.5">Nome do Eixo / Atividade</label>
                  <input
                    type="text"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="Montagem do Eixo C-5 Cobertura"
                    className="w-full text-xs border border-[#2A2D31] bg-[#1C1F24] rounded-sm p-1.5 text-white focus:outline-none focus:ring-1 focus:ring-[#FF8C00]"
                  />
                </div>

                <div>
                  <label className="text-[10px] uppercase font-bold text-gray-500 block mb-0.5">Fase Setorial</label>
                  <select
                    value={newPhase}
                    onChange={(e) => setNewPhase(e.target.value as ScheduleTask['phase'])}
                    className="w-full text-xs border border-[#2A2D31] bg-[#1C1F24] rounded-sm p-1.5 text-gray-300"
                  >
                    <option value="Fundação">Fundação</option>
                    <option value="Estrutura Pré-Moldada">Estrutura Pré-Moldada (Concreto)</option>
                    <option value="Estrutura Metálica">Estrutura Metálica</option>
                    <option value="Cobertura">Cobertura</option>
                    <option value="Acabamentos">Acabamentos / Paredes</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[10px] uppercase font-bold text-gray-500 block mb-0.5">Início</label>
                    <input
                      type="date"
                      required
                      value={newStart}
                      onChange={(e) => setNewStart(e.target.value)}
                      className="w-full text-xs border border-[#2A2D31] bg-[#1C1F24] rounded-sm p-1.5 text-white"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase font-bold text-gray-500 block mb-0.5">Estimado</label>
                    <input
                      type="date"
                      required
                      value={newEnd}
                      onChange={(e) => setNewEnd(e.target.value)}
                      className="w-full text-xs border border-[#2A2D31] bg-[#1C1F24] rounded-sm p-1.5 text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[10px] uppercase font-bold text-gray-500 block mb-0.5">Supervisor de Montagem</label>
                  <input
                    type="text"
                    required
                    value={newResponsible}
                    onChange={(e) => setNewResponsible(e.target.value)}
                    placeholder="Supervisor Cléber"
                    className="w-full text-xs border border-[#2A2D31] bg-[#1C1F24] rounded-sm p-1.5 text-white focus:outline-none"
                  />
                </div>

                <div className="pt-2 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="flex-1 text-[11px] font-mono uppercase tracking-wider border border-[#2A2D31] hover:bg-[#1C1F24] text-gray-400 font-bold p-1.5 rounded-sm transition-colors cursor-pointer text-center"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    id="btn-submit-task"
                    className="flex-1 text-[11px] font-mono uppercase tracking-wider bg-[#FF8C00] hover:bg-[#FF8C00]/95 text-[#0A0C0E] font-bold p-1.5 rounded-sm transition-colors cursor-pointer text-center"
                  >
                    Salvar Frente
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <div className="bg-[#121417] p-4 rounded-sm border border-[#2A2D31] text-white">
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[#FF8C00] mb-3 flex items-center gap-1.5 pb-1.5 border-b border-[#2A2D31]">
                <Clock className="w-4 h-4" />
                Interdependência Construtiva
              </h3>
              <div className="space-y-3 text-xs text-gray-400 leading-normal font-sans">
                <p className="text-[11px]">
                  O cronograma segue uma ordem sequencial física devido à dependência estrutural entre concreto e metal:
                </p>
                
                <ol className="list-decimal list-inside space-y-1.5 font-sans text-[11px] text-gray-300">
                  <li>
                    <span className="font-mono text-[10px] font-bold text-white block uppercase tracking-wide">1. Fundação e Consolidação:</span> Suporta as cargas gravitacionais iniciais.
                  </li>
                  <li>
                    <span className="font-mono text-[10px] font-bold text-white block uppercase tracking-wide">2. Içamento de Pilares Telescópicos:</span> Prumo regulado com macacos niveladores sob as canecas.
                  </li>
                  <li>
                    <span className="font-mono text-[10px] font-bold text-white block uppercase tracking-wide">3. Viga de Lixeiras & Consoles:</span> Requer groutamento seco definitivo validado antes de apoiar tesouras.
                  </li>
                  <li>
                    <span className="font-mono text-[10px] font-bold text-white block uppercase tracking-wide">4. Contraventamento Metálico:</span> Fixações soldadas impedem deformação lateral gerada pelo vento.
                  </li>
                </ol>

                <div className="bg-[#FF8C00]/10 rounded-sm p-3 border border-[#FF8C00]/30 text-[#FF8C00] text-[11px]">
                  <span className="font-bold block mb-1 font-mono uppercase tracking-widest text-[9px]">DIRETRIZ SST</span>
                  Suspender içamentos pesados de pré-moldados e telhas translúcidas em ventanias críticas superiores a <span className="font-black">35 km/h</span>.
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
