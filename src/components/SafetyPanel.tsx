import React, { useState } from 'react';
import { SafetyPermit, DDSLog, SafetyIncident, SafetyPermitType } from '../types';
import { ShieldAlert, CheckCircle2, AlertTriangle, Users, FileText, ClipboardList, Plus, Anchor, CheckSquare, Eye } from 'lucide-react';

interface SafetyPanelProps {
  permits: SafetyPermit[];
  ddsLogs: DDSLog[];
  incidents: SafetyIncident[];
  onAddPermit: (permit: Omit<SafetyPermit, 'id' | 'issuedAt' | 'code'>) => void;
  onAddDDS: (dds: Omit<DDSLog, 'id' | 'date'>) => void;
  onAddIncident: (incident: Omit<SafetyIncident, 'id' | 'date' | 'status'>) => void;
  onResolveIncident: (id: string) => void;
}

export default function SafetyPanel({ 
  permits, 
  ddsLogs, 
  incidents, 
  onAddPermit, 
  onAddDDS, 
  onAddIncident, 
  onResolveIncident 
}: SafetyPanelProps) {
  const [subTab, setSubTab] = useState<'permits' | 'dds' | 'epi' | 'incidents'>('permits');
  const [showAddPermit, setShowAddPermit] = useState(false);
  const [showAddDDS, setShowAddDDS] = useState(false);
  const [showAddIncident, setShowAddIncident] = useState(false);

  // EPI checklist state (Daily simulation)
  const [epiChecklist, setEpiChecklist] = useState({
    cintoSeguranca: true,
    capaceteJugular: true,
    oculosProtecao: true,
    luvaRaspa: true,
    botaBiqueira: true,
    perneiraSolda: false,
    linhaVidaCaboDeAco: true,
  });

  // Permit Form States
  const [newPermitType, setNewPermitType] = useState<SafetyPermitType>('Trabalho em Altura');
  const [newPermitDesc, setNewPermitDesc] = useState('');
  const [newPermitEng, setNewPermitEng] = useState('');
  const [newPermitTec, setNewPermitTec] = useState('');
  const [newPermitWorkers, setNewPermitWorkers] = useState(4);
  const [riskString, setRiskString] = useState('');
  const [mitigationString, setMitigationString] = useState('');

  // DDS Form States
  const [newDdsTitle, setNewDdsTitle] = useState('');
  const [newDdsInstructor, setNewDdsInstructor] = useState('');
  const [newDdsParticipants, setNewDdsParticipants] = useState(25);
  const [newDdsTopics, setNewDdsTopics] = useState('');

  // Incident Form States
  const [newIncType, setNewIncType] = useState<'Desvio' | 'Quase Acidente' | 'Acidente'>('Desvio');
  const [newIncDesc, setNewIncDesc] = useState('');
  const [newIncArea, setNewIncArea] = useState('');
  const [newIncReporter, setNewIncReporter] = useState('');
  const [newIncAction, setNewIncAction] = useState('');

  const handleEpiToggle = (key: keyof typeof epiChecklist) => {
    setEpiChecklist({ ...epiChecklist, [key]: !epiChecklist[key] });
  };

  const handlePermitSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPermitDesc || !newPermitEng || !newPermitTec) return;

    onAddPermit({
      type: newPermitType,
      description: newPermitDesc,
      status: 'Emitido/Ativo',
      responsibleEngineer: newPermitEng,
      safetyTechnician: newPermitTec,
      validUntil: new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString(), // 8 hours valid
      risksIdentified: riskString ? riskString.split(',').map(s => s.trim()) : ['Quedas em Altura', 'Impactos Físicos'],
      measuresImplemented: mitigationString ? mitigationString.split(',').map(s => s.trim()) : ['Uso de Linha de Vida', 'Equipamento Testado'],
      workersAuthorizedCount: Number(newPermitWorkers)
    });

    // Reset fields
    setNewPermitDesc('');
    setNewPermitEng('');
    setNewPermitTec('');
    setRiskString('');
    setMitigationString('');
    setShowAddPermit(false);
  };

  const handleDdsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDdsTitle || !newDdsInstructor) return;

    onAddDDS({
      title: newDdsTitle,
      instructor: newDdsInstructor,
      participantsCount: Number(newDdsParticipants),
      topics: newDdsTopics ? newDdsTopics.split(',').map(s => s.trim()) : ['Normas regulamentadoras NR-35 e NR-18'],
      observations: 'Treinamento de segurança de rota registrado com sucesso.'
    });

    // Reset fields
    setNewDdsTitle('');
    setNewDdsInstructor('');
    setNewDdsParticipants(25);
    setNewDdsTopics('');
    setShowAddDDS(false);
  };

  const handleIncidentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newIncDesc || !newIncArea || !newIncReporter || !newIncAction) return;

    onAddIncident({
      type: newIncType,
      description: newIncDesc,
      area: newIncArea,
      reporter: newIncReporter,
      actionTaken: newIncAction
    });

    // Reset fields
    setNewIncDesc('');
    setNewIncArea('');
    setNewIncReporter('');
    setNewIncAction('');
    setShowAddIncident(false);
  };

  const countActivePermits = permits.filter(p => p.status === 'Emitido/Ativo').length;
  const countPendingIncidents = incidents.filter(i => i.status === 'Pendente').length;

  return (
    <div className="space-y-4" id="safety-panel">
      {/* Tab Navigation for Safety Panel */}
      <div className="flex bg-[#121417] border border-[#2A2D31] rounded-sm p-1 max-w-lg font-mono">
        {[
          { id: 'permits', label: 'APR & PT', icon: FileText, badge: countActivePermits },
          { id: 'dds', label: 'DDS Diário', icon: Users, badge: 0 },
          { id: 'epi', label: 'Inspeção EPI', icon: ClipboardList, badge: 0 },
          { id: 'incidents', label: 'Desvios SST', icon: ShieldAlert, badge: countPendingIncidents }
        ].map((tab) => {
          const Icon = tab.icon;
          const isSelected = subTab === tab.id;
          return (
            <button
              key={tab.id}
              id={`safety-subtab-${tab.id}`}
              onClick={() => {
                setSubTab(tab.id as any);
                setShowAddPermit(false);
                setShowAddDDS(false);
                setShowAddIncident(false);
              }}
              className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 text-[11px] font-bold rounded-sm transition-colors cursor-pointer
                ${isSelected 
                  ? 'bg-[#1C1F24] text-white border border-[#2A2D31] shadow-xs' 
                  : 'text-gray-400 hover:text-white'
                }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
              {tab.badge > 0 && (
                <span className={`text-[9px] font-mono font-bold px-1 rounded-sm ${isSelected ? 'bg-[#FF8C00] text-[#0A0C0E]' : 'bg-rose-950 text-rose-400 animate-pulse'}`}>
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* SUBTAB CONTENT: Work Permits (APR/PT) */}
      {subTab === 'permits' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4" id="subtab-permits">
          <div className="lg:col-span-2 bg-[#121417] p-4 rounded-sm border border-[#2A2D31] shadow-xs text-white">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4 border-b border-[#2A2D31] pb-3">
              <div>
                <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-[#FF8C00] flex items-center gap-1.5">
                  <FileText className="w-4 h-4" />
                  Análises de Risco (APR) & Permissões de Trabalho
                </h3>
                <p className="text-[11px] text-gray-400 mt-0.5">
                  Liberação e controle de atividades críticas em altura de pré-moldados e rigging metálico.
                </p>
              </div>

              <button
                id="btn-show-add-permit"
                onClick={() => setShowAddPermit(!showAddPermit)}
                className="flex items-center gap-1 text-[10px] font-mono font-bold bg-[#FF8C00] hover:bg-[#FF8C00]/95 text-[#0A0C0E] py-1.5 px-2.5 rounded-sm transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Nova APR/PT
              </button>
            </div>

            {/* Permits List */}
            <div className="space-y-3">
              {permits.map((p) => (
                <div key={p.id} className="p-3 rounded-sm border border-[#2A2D31] bg-[#16191D]/80">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 border-b border-[#2A2D31]/40 pb-2 mb-2">
                    <div>
                      <div className="flex items-center gap-1.5 flex-wrap font-[#2A2D31] text-[9px]">
                        <span className="font-bold text-[#FF8C00] bg-[#121417] border border-[#2A2D31] px-1.5 py-0.5 rounded-sm">
                          {p.code}
                        </span>
                        <span className="font-semibold uppercase bg-[#1C1F24] text-gray-400 border border-[#2A2D31] px-1.5 py-0.5 rounded-sm">
                          {p.type}
                        </span>
                        <span className={`font-bold px-1.5 rounded-sm uppercase tracking-wide border
                          ${p.status === 'Emitido/Ativo' 
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' 
                            : p.status === 'Encerrado'
                              ? 'bg-gray-500/10 text-gray-400 border-gray-500/30'
                              : 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                          }`}>
                          {p.status}
                        </span>
                      </div>
                      <h4 className="text-[12px] font-bold text-gray-200 mt-1.5">{p.description}</h4>
                    </div>

                    <div className="text-left sm:text-right text-[10px] text-gray-500 font-mono mt-1 sm:mt-0">
                      <div>Emissão: {new Date(p.issuedAt).toLocaleDateString('pt-BR')}</div>
                      <div className="font-bold text-[#FFD700]">Validade: {new Date(p.validUntil).toLocaleTimeString('pt-BR')}</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pb-2 text-[11px]">
                    <div>
                      <span className="font-mono font-bold text-rose-400 block mb-1">⚠️ RISCOS RELEVADOS:</span>
                      <ul className="list-disc list-inside space-y-0.5 text-gray-400 text-[11px]">
                        {p.risksIdentified.map((r, i) => <li key={i}>{r}</li>)}
                      </ul>
                    </div>
                    <div>
                      <span className="font-mono font-bold text-emerald-400 block mb-1">🛡️ SALVAGUARDAS TÉCNICAS:</span>
                      <ul className="list-disc list-inside space-y-0.5 text-gray-400 text-[11px]">
                        {p.measuresImplemented.map((m, i) => <li key={i}>{m}</li>)}
                      </ul>
                    </div>
                  </div>

                  <div className="mt-2 pt-2 border-t border-[#2A2D31]/40 text-[10px] text-gray-400 font-mono flex justify-between items-center bg-[#121417]/50 px-2 py-1 rounded-sm">
                    <span>
                      ENG: <span className="font-semibold text-gray-300">{p.responsibleEngineer}</span> | SST: <span className="font-semibold text-gray-300">{p.safetyTechnician}</span>
                    </span>
                    <span className="font-bold text-[#FF8C00] bg-[#16191D] border border-[#2A2D31] px-1.5 py-0.5 rounded-sm">
                      AUTORIZADOS: {p.workersAuthorizedCount} COBRES
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            {showAddPermit ? (
              <div className="bg-[#121417] p-4 rounded-sm border border-[#2A2D31] shadow-xs text-white" id="add-permit-form">
                <h4 className="font-mono font-bold text-[#FF8C00] uppercase tracking-wider mb-3 text-xs border-b border-[#2A2D31] pb-1.5">Abrir Permissão de Trabalho (APR)</h4>
                
                <form onSubmit={handlePermitSubmit} className="space-y-3 font-mono text-xs">
                  <div>
                    <label className="text-[10px] uppercase font-bold text-gray-500 block mb-0.5">Atividade Crítica</label>
                    <select
                      value={newPermitType}
                      onChange={(e) => setNewPermitType(e.target.value as SafetyPermitType)}
                      className="w-full text-xs border border-[#2A2D31] rounded-sm p-1.5 bg-[#1C1F24] font-medium text-gray-300 focus:outline-none focus:ring-1 focus:ring-[#FF8C00]"
                    >
                      <option value="Trabalho em Altura">Trabalho em Altura (NR-35)</option>
                      <option value="Rigging / Içamento">Içamento e Rigging de Cargas</option>
                      <option value="Trabalho Quente (Solda)">Trabalho Quente (Solda / Corte)</option>
                      <option value="Espaço Confinado">Espaço Confinado (NR-33)</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] uppercase font-bold text-gray-500 block mb-0.5">Descrição da Atividade</label>
                    <textarea
                      required
                      rows={2}
                      value={newPermitDesc}
                      onChange={(e) => setNewPermitDesc(e.target.value)}
                      placeholder="Atividade, local e eixos envolvidos na montagem"
                      className="w-full text-xs border border-[#2A2D31] rounded-sm p-1.5 bg-[#1C1F24] text-white focus:outline-none focus:ring-1 focus:ring-[#FF8C00]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[10px] uppercase font-bold text-gray-500 block mb-0.5">Projetista / Eng. Resp.</label>
                      <input
                        type="text"
                        required
                        value={newPermitEng}
                        onChange={(e) => setNewPermitEng(e.target.value)}
                        placeholder="Ex: Eng. Ricardo"
                        className="w-full text-xs border border-[#2A2D31] bg-[#1C1F24] rounded-sm p-1.5 text-white focus:outline-none focus:ring-1 focus:ring-[#FF8C00]"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] uppercase font-bold text-gray-500 block mb-0.5">Técnico Prevencionista</label>
                      <input
                        type="text"
                        required
                        value={newPermitTec}
                        onChange={(e) => setNewPermitTec(e.target.value)}
                        placeholder="Ex: Marcos SST"
                        className="w-full text-xs border border-[#2A2D31] bg-[#1C1F24] rounded-sm p-1.5 text-white focus:outline-none focus:ring-1 focus:ring-[#FF8C00]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] uppercase font-bold text-gray-500 block mb-0.5">Operários na Frente de Trabalho</label>
                    <input
                      type="number"
                      min="1"
                      max="15"
                      value={newPermitWorkers}
                      onChange={(e) => setNewPermitWorkers(Number(e.target.value))}
                      className="w-full text-xs border border-[#2A2D31] bg-[#1C1F24] rounded-sm p-1.5 text-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] uppercase font-bold text-gray-500 block mb-0.5">Riscos Identificados (separe por vírgula)</label>
                    <input
                      type="text"
                      value={riskString}
                      onChange={(e) => setRiskString(e.target.value)}
                      placeholder="Quedas de ferramentas, Ruptura de amarra..."
                      className="w-full text-xs border border-[#2A2D31] bg-[#1C1F24] rounded-sm p-1.5 text-white focus:outline-none focus:ring-1 focus:ring-[#FF8C00]"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] uppercase font-bold text-gray-500 block mb-0.5">Ações Mitigadoras (separe por vírgula)</label>
                    <input
                      type="text"
                      value={mitigationString}
                      onChange={(e) => setMitigationString(e.target.value)}
                      placeholder="Duto isolado, Rede esticada, Anel duplo..."
                      className="w-full text-xs border border-[#2A2D31] bg-[#1C1F24] rounded-sm p-1.5 text-white focus:outline-none focus:ring-1 focus:ring-[#FF8C00]"
                    />
                  </div>

                  <div className="pt-2 flex gap-2">
                    <button
                      type="button"
                      onClick={() => setShowAddPermit(false)}
                      className="flex-1 text-[11px] font-mono uppercase tracking-wider border border-[#2A2D31] hover:bg-[#1C1F24] text-gray-400 font-bold p-1.5 rounded-sm transition-colors cursor-pointer text-center"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      id="btn-save-permit"
                      className="flex-1 text-[11px] font-mono uppercase tracking-wider bg-[#FF8C00] hover:bg-[#FF8C00]/95 text-[#0A0C0E] font-bold p-1.5 rounded-sm transition-colors cursor-pointer text-center"
                    >
                      Gerar PT Ativa
                    </button>
                  </div>
                </form>
              </div>
            ) : (
              <div className="bg-[#121417] p-4 rounded-sm border border-[#2A2D31] shadow-xs text-xs text-gray-400 space-y-3 font-sans">
                <div className="w-8 h-8 rounded-sm bg-[#1C1F24] text-[#FF8C00] flex items-center justify-center border border-[#2A2D31]">
                  <Anchor className="w-4 h-4" />
                </div>
                <h4 className="font-mono uppercase tracking-wider font-bold text-white text-[12px]">Diretrizes Regulamentadoras (NR-18 / NR-35)</h4>
                <p className="leading-relaxed text-[11px]">
                  Os montadores escalados para fixar vigas de cobertura a alturas maiores de 2,00m devem utilizar cinto duplo ancorado em linha de vida provisória testada de 8mm.
                </p>
                <div className="p-2.5 bg-[#FF8C00]/10 border border-[#FF8C00]/30 rounded-sm leading-relaxed text-[#FF8C00]">
                  <span className="font-mono font-bold block text-[10px] uppercase tracking-wider mb-1">Critério de Liberação Metálica</span>
                  Todo içamento pré-moldado necessita de "Checklist de Máquina" devidamente preenchido pelo Operador do Guindaste e validado pela SST da obra.
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUBTAB CONTENT: Daily Safety Briefing (DDS) */}
      {subTab === 'dds' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4" id="subtab-dds">
          <div className="lg:col-span-2 bg-[#121417] p-4 rounded-sm border border-[#2A2D31] shadow-xs text-white">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4 border-b border-[#2A2D31] pb-3">
              <div>
                <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-[#FF8C00] flex items-center gap-1.5">
                  <Users className="w-4 h-4" />
                  Diálogos Diários de Segurança (DDS) Registrados
                </h3>
                <p className="text-[11px] text-gray-400 mt-0.5">
                  Histórico oficial de instrução prevencionista antes da abertura dos trabalhos de montagem.
                </p>
              </div>

              <button
                id="btn-show-add-dds-form"
                onClick={() => setShowAddDDS(!showAddDDS)}
                className="flex items-center gap-1 text-[10px] font-mono font-bold bg-[#FF8C00] hover:bg-[#FF8C00]/95 text-[#0A0C0E] py-1.5 px-2.5 rounded-sm transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Lançar Nova Minuta
              </button>
            </div>

            {/* DDS list view */}
            <div className="space-y-3">
              {ddsLogs.map((log) => (
                <div key={log.id} className="p-3 rounded-sm border border-[#2A2D31] bg-[#16191D]/80">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-2 border-b border-[#2A2D31]/40 pb-1.5 font-mono">
                    <h4 className="font-bold text-gray-200 text-xs uppercase tracking-wider">{log.title}</h4>
                    <span className="text-[9px] text-gray-400 bg-[#121417] px-1.5 py-0.5 rounded-sm border border-[#2A2D31]">
                      {new Date(log.date).toLocaleDateString('pt-BR')}
                    </span>
                  </div>

                  <p className="text-[11px] text-gray-400 mb-2 font-mono">
                    Sup: <span className="text-white">{log.instructor}</span> | Participação: <span className="text-[#FF8C00] font-bold">{log.participantsCount} montadores assinados</span>
                  </p>

                  <div className="bg-[#121417]/60 p-2 border border-[#2A2D31]/60 font-mono text-[11px]">
                    <span className="text-[9px] font-bold text-gray-500 block mb-1">TÓPICOS ABORDADOS:</span>
                    <ul className="list-disc list-inside space-y-0.5 text-gray-300">
                      {log.topics.map((t, index) => (
                        <li key={index} className="font-sans text-[11px]">{t}</li>
                      ))}
                    </ul>
                  </div>

                  {log.observations && (
                    <div className="mt-2 text-[10px] text-gray-500 italic">
                      Obs SST: {log.observations}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div>
            {showAddDDS ? (
              <div className="bg-[#121417] p-4 rounded-sm border border-[#2A2D31] shadow-xs text-white" id="add-dds-form">
                <h4 className="font-mono font-bold text-[#FF8C00] uppercase tracking-wider mb-3 text-xs border-b border-[#2A2D31] pb-1.5">Ata de DDS Diário</h4>
                <form onSubmit={handleDdsSubmit} className="space-y-3 font-mono text-xs">
                  <div>
                    <label className="text-[10px] uppercase font-bold text-gray-500 block mb-0.5">Título Temático do Diálogo</label>
                    <input
                      type="text"
                      required
                      value={newDdsTitle}
                      onChange={(e) => setNewDdsTitle(e.target.value)}
                      placeholder="Ex: Velocidade do vento para Rigging"
                      className="w-full text-xs border border-[#2A2D31] bg-[#1C1F24] rounded-sm p-1.5 text-white focus:outline-none focus:ring-1 focus:ring-[#FF8C00]"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] uppercase font-bold text-gray-500 block mb-0.5">Palestrante / Supervisor SST</label>
                    <input
                      type="text"
                      required
                      value={newDdsInstructor}
                      onChange={(e) => setNewDdsInstructor(e.target.value)}
                      placeholder="Ex: Carla Vasconcelos"
                      className="w-full text-xs border border-[#2A2D31] bg-[#1C1F24] rounded-sm p-1.5 text-white focus:outline-none focus:ring-1 focus:ring-[#FF8C00]"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] uppercase font-bold text-gray-500 block mb-0.5">Montadores Checados na Ata</label>
                    <input
                      type="number"
                      value={newDdsParticipants}
                      onChange={(e) => setNewDdsParticipants(Number(e.target.value))}
                      className="w-full text-xs border border-[#2A2D31] bg-[#1C1F24] rounded-sm p-1.5 text-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] uppercase font-bold text-gray-500 block mb-0.5">Tópicos Instruídos (vírgula)</label>
                    <textarea
                      rows={3}
                      value={newDdsTopics}
                      onChange={(e) => setNewDdsTopics(e.target.value)}
                      placeholder="Ex: Estabilidade, Ventanias, Ancoragem dupla"
                      className="w-full text-xs border border-[#2A2D31] bg-[#1C1F24] rounded-sm p-1.5 text-white focus:outline-none focus:ring-1 focus:ring-[#FF8C00]"
                    />
                  </div>

                  <div className="pt-2 flex gap-2">
                    <button
                      type="button"
                      onClick={() => setShowAddDDS(false)}
                      className="flex-1 text-[11px] font-mono uppercase tracking-wider border border-[#2A2D31] hover:bg-[#1C1F24] text-gray-400 font-bold p-1.5 rounded-sm transition-colors cursor-pointer text-center"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      id="save-dds-btn"
                      className="flex-1 text-[11px] font-mono uppercase tracking-wider bg-[#FF8C00] hover:bg-[#FF8C00]/95 text-[#0A0C0E] font-bold p-1.5 rounded-sm transition-colors cursor-pointer text-center"
                    >
                      Assinar Ata
                    </button>
                  </div>
                </form>
              </div>
            ) : (
              <div className="bg-[#121417] p-4 rounded-sm border border-[#2A2D31] flex flex-col justify-between h-48 font-sans text-xs text-gray-400">
                <div>
                  <Users className="w-5 h-5 text-[#FF8C00] mb-2" />
                  <h4 className="text-white font-mono uppercase font-bold text-[12px] mb-1">Ata Eletrônica DDS</h4>
                  <p className="text-[11px] leading-relaxed">O Diálogo Diário de Segurança deve preceder o início de qualquer manobra de elevação crítica às 07:00h, assegurando robustez jurídica à gestão SST.</p>
                </div>
                <div className="text-[10px] text-gray-500 font-mono">
                  Atas registradas digitalmente no canteiro: {ddsLogs.length}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUBTAB CONTENT: Safety Inspection Checklist (EPI) */}
      {subTab === 'epi' && (
        <div className="bg-[#121417] p-4 rounded-sm border border-[#2A2D31] shadow-xs max-w-2xl text-white" id="subtab-epi">
          <div className="mb-4 border-b border-[#2A2D31] pb-2">
            <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-[#FF8C00] flex items-center gap-1.5">
              <ClipboardList className="w-4 h-4" />
              Checklist Inspeção de Campo (Porte Individual EPIs)
            </h3>
            <p className="text-[11px] text-gray-400 mt-0.5">
              Validação das condições funcionais e integridade física de cabos e travas antes de autorizar a subida.
            </p>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {[
                { key: 'cintoSeguranca', label: 'Cinto de Segurança Tipo Paraquedista (Elemento D firme, sem rasgos)' },
                { key: 'capaceteJugular', label: 'Capacete de Rigger com Fivela Jugular (Ajuste a rajada de vento)' },
                { key: 'oculosProtecao', label: 'Óculos com Filtro UV e Proteção contra respingos ou fagulhas' },
                { key: 'luvaRaspa', label: 'Luvas de Raspa de Couro (Manipulação metálica contra abrasão)' },
                { key: 'botaBiqueira', label: 'Botas Anti-estáticas com biqueira metálica (Área de pré-moldados)' },
                { key: 'perneiraSolda', label: 'Perneira protetora em couro (Obrigatória apenas na solda de emendas E)' },
                { key: 'linhaVidaCaboDeAco', label: 'Prendedores de Cabo e Tensionador de Linha de Vida de Aço (Ativos)' },
              ].map((item) => {
                const checked = epiChecklist[item.key as keyof typeof epiChecklist];
                return (
                  <button
                    key={item.key}
                    id={`btn-epi-toggle-${item.key}`}
                    onClick={() => handleEpiToggle(item.key as keyof typeof epiChecklist)}
                    className={`flex items-start text-left p-2.5 rounded-sm border text-[11px] gap-2.5 transition-colors cursor-pointer
                      ${checked 
                        ? 'bg-[#4ADE80]/5 text-white border-[#4ADE80]/30 hover:bg-[#4ADE80]/10' 
                        : 'bg-[#FF4444]/5 text-gray-300 border-[#FF4444]/30 hover:bg-[#FF4444]/10 animate-pulse'
                      }`}
                  >
                    <CheckSquare className={`w-4 h-4 flex-shrink-0 mt-0.5 ${checked ? 'text-[#4ADE80]' : 'text-[#FF4444]'}`} />
                    <span className="font-medium leading-tight">{item.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="bg-[#16191D] p-3 rounded-sm border border-[#2A2D31] flex flex-col sm:flex-row items-center justify-between text-[11px] font-mono gap-2 text-gray-400">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-[#FFD700] flex-shrink-0" />
                <span className="font-sans leading-normal">
                  Frente de trabalho de montagem metálica de cobertura legalmente suspensa caso haja checklists falhos.
                </span>
              </div>
              <span className="text-[10px] text-gray-600 block shrink-0">REG SST NR18-V2</span>
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB CONTENT: Incidents logs and Safety deviations */}
      {subTab === 'incidents' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4" id="subtab-incidents">
          <div className="lg:col-span-2 bg-[#121417] p-4 rounded-sm border border-[#2A2D31] shadow-xs text-white">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4 border-b border-[#2A2D31] pb-3">
              <div>
                <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-[#FF4444] flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4 text-[#FF4444]" />
                  Barreira SST: Desvios Comportamentais & Quase Acidentes Rígidos
                </h3>
                <p className="text-[11px] text-gray-400 mt-0.5">
                  Reportagem aberta e transparente de desvios. Zero Acidente é meta prioritária de nossa gestão industrial.
                </p>
              </div>

              <button
                id="btn-show-add-incident-form"
                onClick={() => setShowAddIncident(!showAddIncident)}
                className="flex items-center gap-1 text-[10px] font-mono font-bold bg-[#FF4444] hover:bg-[#FF4444]/95 text-[#0A0C0E] py-1.5 px-2.5 rounded-sm transition-colors cursor-pointer shadow-3xs animate-pulse"
              >
                <Plus className="w-3.5 h-3.5 text-[#0A0C0E]" />
                Registrar Desvio SST
              </button>
            </div>

            {/* List Incident reports */}
            <div className="space-y-3">
              {incidents.map((inc) => (
                <div key={inc.id} className="p-3 rounded-sm border border-[#2A2D31] bg-[#16191D]/80">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-2 border-b border-[#2A2D31]/40 pb-1.5 font-mono text-[9px]">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className={`font-bold px-1.5 py-0.5 rounded-sm border
                        ${inc.type === 'Acidente' 
                          ? 'bg-[#FF4444]/15 text-[#FF4444] border-[#FF4444]/30' 
                          : inc.type === 'Quase Acidente'
                            ? 'bg-[#FFD700]/15 text-[#FFD700] border-[#FFD700]/30'
                            : 'bg-[#38BDF8]/15 text-[#38BDF8] border-[#38BDF8]/30'
                        }`}>
                        {inc.type}
                      </span>
                      <span className="text-gray-500 font-bold">{inc.id}</span>
                      <span className={`font-semibold px-2 py-0.5 rounded-sm
                        ${inc.status === 'Resolvido' ? 'bg-emerald-500/10 text-[#4ADE80]' : 'bg-[#FF4444]/15 text-[#FF4444] animate-pulse'}`}>
                        {inc.status}
                      </span>
                    </div>

                    <span className="text-gray-500">
                      {new Date(inc.date).toLocaleDateString('pt-BR')} {new Date(inc.date).toLocaleTimeString('pt-BR')}
                    </span>
                  </div>

                  <p className="text-xs font-bold text-gray-200 leading-normal mb-3 font-sans">{inc.description}</p>
                  
                  <div className="p-2.5 bg-[#121417]/80 rounded-sm border border-[#2A2D31] font-mono text-[11px]">
                    <div className="flex justify-between mb-1 text-gray-500 text-[9px] font-bold uppercase">
                      <span>AÇÃO CORRETIVA TOMADA EM SST</span>
                      <span>INSPETOR: {inc.reporter}</span>
                    </div>
                    <p className="text-gray-300 leading-relaxed font-sans text-xs">{inc.actionTaken}</p>
                  </div>

                  <div className="mt-2.5 pt-1.5 border-t border-[#2A2D31]/40 flex justify-between text-[11px] text-gray-400 items-center font-mono">
                    <span>ÁREA DE RISCO: <span className="font-bold text-[#FF8C00]">{inc.area}</span></span>
                    
                    {inc.status === 'Pendente' && (
                      <button
                        id={`btn-resolve-incident-${inc.id}`}
                        onClick={() => onResolveIncident(inc.id)}
                        className="text-[10px] font-mono font-bold bg-[#4ADE80] hover:bg-[#4ADE80]/90 text-[#0A0C0E] px-2.5 py-1 rounded-sm transition-colors cursor-pointer"
                      >
                        SANAR DESVIO / REAUTORIZAR
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            {showAddIncident ? (
              <div className="bg-[#121417] p-4 rounded-sm border border-[#2A2D31] shadow-xs text-white" id="add-incident-form">
                <h4 className="font-mono font-bold text-[#FF4444] uppercase tracking-wider mb-3 text-xs border-b border-[#2A2D31] pb-1.5">Reportar Ocorrência SST</h4>
                
                <form onSubmit={handleIncidentSubmit} className="space-y-3 pb-2 font-mono text-xs">
                  <div>
                    <label className="text-[10px] uppercase font-bold text-gray-500 block mb-0.5">Tipo de Notificação</label>
                    <select
                      value={newIncType}
                      onChange={(e) => setNewIncType(e.target.value as any)}
                      className="w-full text-xs border border-[#2A2D31] bg-[#1C1F24] rounded-sm p-1.5 text-gray-300"
                    >
                      <option value="Desvio">Desvio Comportamental / Condição Insegura</option>
                      <option value="Quase Acidente">Quase Acidente / Susto Operacional</option>
                      <option value="Acidente">Acidente Estrutural / SST</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] uppercase font-bold text-gray-500 block mb-0.5">Descrição do Fato / Risco</label>
                    <textarea
                      required
                      rows={2}
                      value={newIncDesc}
                      onChange={(e) => setNewIncDesc(e.target.value)}
                      placeholder="Descreva a atitude ou falha fustigada no andaime, cabo guia, etc."
                      className="w-full text-xs border border-[#2A2D31] bg-[#1C1F24] rounded-sm p-1.5 text-white focus:outline-none focus:ring-1 focus:ring-[#FF8C00]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[10px] uppercase font-bold text-gray-500 block mb-0.5">Localização / Setor Grid</label>
                      <input
                        type="text"
                        required
                        value={newIncArea}
                        onChange={(e) => setNewIncArea(e.target.value)}
                        placeholder="Ex: Eixo D-7"
                        className="w-full text-xs border border-[#2A2D31] bg-[#1C1F24] rounded-sm p-1.5 text-white"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] uppercase font-bold text-gray-500 block mb-0.5">Fiscal SST Relator</label>
                      <input
                        type="text"
                        required
                        value={newIncReporter}
                        onChange={(e) => setNewIncReporter(e.target.value)}
                        placeholder="Ex: Carla V."
                        className="w-full text-xs border border-[#2A2D31] bg-[#1C1F24] rounded-sm p-1.5 text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] uppercase font-bold text-gray-500 block mb-0.5">Ação Prevencionista Imediata</label>
                    <input
                      type="text"
                      required
                      value={newIncAction}
                      onChange={(e) => setNewIncAction(e.target.value)}
                      placeholder="Ex: Alça ancorada corretamente e montador retreinado"
                      className="w-full text-xs border border-[#2A2D31] bg-[#1C1F24] rounded-sm p-1.5 text-white focus:outline-none focus:ring-1 focus:ring-[#FF2222]"
                    />
                  </div>

                  <div className="pt-2 flex gap-2">
                    <button
                      type="button"
                      onClick={() => setShowAddIncident(false)}
                      className="flex-1 text-[11px] font-mono uppercase tracking-wider border border-[#2A2D31] hover:bg-[#1C1F24] text-gray-400 font-bold p-1.5 rounded-sm transition-colors cursor-pointer text-center"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      id="save-incident-btn"
                      className="flex-1 text-[11px] font-mono uppercase tracking-wider bg-[#FF4444] hover:bg-[#FF4444]/95 text-[#0A0C0E] font-bold p-1.5 rounded-sm transition-colors cursor-pointer text-center animate-pulse"
                    >
                      Lançar Risco
                    </button>
                  </div>
                </form>
              </div>
            ) : (
              <div className="bg-[#121417] p-4 rounded-sm border border-[#2A2D31] text-xs text-gray-400 space-y-3 leading-relaxed font-sans">
                <div className="w-8 h-8 rounded-sm bg-rose-955/40 text-[#FF4444] border border-rose-500/20 flex items-center justify-center">
                  <AlertTriangle className="w-4 h-4" />
                </div>
                <h4 className="font-mono uppercase font-bold text-white text-[12px]">Matriz de Intervenção Preventiva</h4>
                <p className="text-[11px]">
                  Todo e qualquer desvio crítico de queda ou montagem sem APR correspondente suspende temporariamente os serviços na frente de trabalho até a regularização oficial do check.
                </p>
                <div className="text-[10px] text-gray-500 font-mono">
                  SST Rate: 100% resoluções sem atrasos.
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
