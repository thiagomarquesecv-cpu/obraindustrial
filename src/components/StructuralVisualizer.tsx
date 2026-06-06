import { useState } from 'react';
import { StructuralElement, ElementStatus, ElementType } from '../types';
import { Truck, CheckCircle2, Hammer, Factory, Info, Calendar, Anchor } from 'lucide-react';

interface StructuralVisualizerProps {
  elements: StructuralElement[];
  onUpdateElement: (id: string, status: ElementStatus) => void;
}

export default function StructuralVisualizer({ elements, onUpdateElement }: StructuralVisualizerProps) {
  const [selectedElement, setSelectedElement] = useState<StructuralElement | null>(null);
  const [filterType, setFilterType] = useState<string>('Todos');

  // Group elements for quicker lookup
  const getElementByCoord = (type: ElementType, sec: string, line: number) => {
    return elements.find(
      (e) => e.type === type && e.gridSection === sec && e.gridLine === line
    );
  };

  // Get Beams connecting line to line+1 in section sec
  const getBeamByCoord = (sec: string, line: number) => {
    return elements.find(
      (e) => e.type === 'Viga Pré-Moldada' && e.gridSection === sec && e.gridLine === line
    );
  };

  // Get Truss Span connecting sec-sec2 at line
  const getTrussByCoord = (span: string, line: number) => {
    return elements.find(
      (e) => e.type === 'Tesoura Metálica' && e.gridSection === span && e.gridLine === line
    );
  };  const statusColors: Record<ElementStatus, { bg: string; text: string; border: string; label: string; iconBg: string }> = {
    Fabricacao: { 
      bg: 'bg-[#1C1F24] hover:bg-[#252930]', 
      text: 'text-gray-400', 
      border: 'border-[#2A2D31]',
      label: 'Fabricação / Fábrica',
      iconBg: 'bg-[#1C1F24] text-gray-500'
    },
    Transporte: { 
      bg: 'bg-[#FFD700]/10 hover:bg-[#FFD700]/20 animate-pulse', 
      text: 'text-[#FFD700]', 
      border: 'border-[#FFD700]/30',
      label: 'Transporte / Carreta',
      iconBg: 'bg-[#FFD700]/10 text-[#FFD700]'
    },
    NoCanteiro: { 
      bg: 'bg-[#38BDF8]/10 hover:bg-[#38BDF8]/20', 
      text: 'text-[#38BDF8]', 
      border: 'border-[#38BDF8]/30',
      label: 'No Canteiro (Staging)',
      iconBg: 'bg-[#38BDF8]/10 text-[#38BDF8]'
    },
    Montado: { 
      bg: 'bg-[#4ADE80]/15 hover:bg-[#4ADE80]/25', 
      text: 'text-[#4ADE80]', 
      border: 'border-[#4ADE80]/30',
      label: 'Montado / Estaiado',
      iconBg: 'bg-[#4ADE80]/15 text-[#4ADE80]'
    },
  };

  const elementTypes = [
    'Todos',
    'Pilar Pré-Moldado',
    'Viga Pré-Moldada',
    'Tesoura Metálica',
    'Terça Metálica'
  ];

  const gridSections = ['A', 'B', 'C', 'D'];
  const gridLines = Array.from({ length: 10 }, (_, i) => i + 1);

  // Status summaries
  const totalCount = elements.length;
  const assembledCount = elements.filter(e => e.status === 'Montado').length;
  const siteCount = elements.filter(e => e.status === 'NoCanteiro').length;
  const transportCount = elements.filter(e => e.status === 'Transporte').length;
  const fabCount = elements.filter(e => e.status === 'Fabricacao').length;

  const handleStatusChange = (id: string, status: ElementStatus) => {
    onUpdateElement(id, status);
    // update current selected state
    if (selectedElement && selectedElement.id === id) {
      setSelectedElement({
        ...selectedElement,
        status,
        lastUpdated: new Date().toISOString()
      });
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-4" id="structural-visualizer">
      {/* Structural Interactive Layout - 3/4 Width */}
      <div className="lg:col-span-3 bg-[#121417] p-4 rounded-sm border border-[#2A2D31] shadow-xs flex flex-col justify-between text-[#E0E2E5]">
        <div>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4 border-b border-[#2A2D31] pb-3">
            <div>
              <h2 className="text-sm font-bold font-mono uppercase tracking-widest text-[#FF8C00] flex items-center gap-2">
                <Anchor className="w-4 h-4 text-[#FF8C00]" />
                Diorama de Montagem & Grelha de Eixos
              </h2>
              <p className="text-[11px] text-gray-400 mt-0.5">
                Mapa bidimensional do galpão industrial. Gerencie em tempo real os status físicos de cada pilar e viga de travamento.
              </p>
            </div>

            {/* Filter */}
            <div className="flex items-center gap-2 self-start sm:self-center font-mono">
              <span className="text-[10px] uppercase font-bold text-gray-500">Filtrar:</span>
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="text-[11px] border border-[#2A2D31] rounded-sm p-1.5 bg-[#1C1F24] font-medium text-gray-300 focus:outline-none focus:ring-1 focus:ring-[#FF8C00]"
              >
                {elementTypes.map((t) => (
                  <option key={t} value={t}>{t === 'Todos' ? 'Todas as Categorias' : t}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Color Key */}
          <div className="flex flex-wrap gap-4 mb-4 p-2 bg-[#16191D] rounded-sm border border-[#2A2D31] text-[10px] font-mono">
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-sm bg-[#1C1F24] border border-[#2A2D31]"></div>
              <span className="text-gray-400">Fabricação ({fabCount})</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-sm bg-[#FFD700]/10 border border-[#FFD700]/35 animate-pulse"></div>
              <span className="text-gray-400">Transporte ({transportCount})</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-sm bg-[#38BDF8]/10 border border-[#38BDF8]/35"></div>
              <span className="text-gray-400">No Canteiro / Estoque ({siteCount})</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-sm bg-[#4ADE80]/15 border border-[#4ADE80]/35"></div>
              <span className="text-gray-400">Montado ({assembledCount})</span>
            </div>
            <div className="ml-auto text-[#FF8C00] font-bold">
              Progresso Geral: {((assembledCount / totalCount) * 100).toFixed(0)}% ({assembledCount}/{totalCount})
            </div>
          </div>

          {/* Grid Layout Container */}
          <div className="overflow-x-auto pb-2">
            <div className="min-w-[800px] p-2 relative bg-[#0C0E11] rounded-sm border border-[#2A2D31]/40">
              {/* Lines Header (1 to 10) */}
              <div className="grid grid-cols-10 gap-x-2 ml-10 mb-2 text-center">
                {gridLines.map((num) => (
                  <div key={num} className="font-mono text-[10px] font-bold uppercase tracking-wider text-gray-500">
                    Eixo {num}
                  </div>
                ))}
              </div>

              {/* Grid Work Space */}
              <div className="space-y-4">
                {gridSections.map((sec) => (
                  <div key={sec} className="relative flex items-center">
                    {/* Section letter header (A, B, C, D) */}
                    <div className="w-8 font-mono text-xs font-bold text-[#FF8C00] flex justify-center items-center h-10 bg-[#16191D] rounded-sm mr-2 border border-[#2A2D31]">
                      {sec}
                    </div>

                    {/* Columns grid row */}
                    <div className="grid grid-cols-10 gap-x-2 flex-1 relative">
                      {gridLines.map((line) => {
                        const colElement = getElementByCoord('Pilar Pré-Moldado', sec, line);
                        const beamElement = getBeamByCoord(sec, line); // connecting line -> line+1 (lengthwise)

                        const colColor = colElement ? statusColors[colElement.status] : null;
                        const beamColor = beamElement ? statusColors[beamElement.status] : null;

                        // Is current element filtered?
                        const isColFiltered = filterType === 'Todos' || filterType === 'Pilar Pré-Moldado';
                        const isBeamFiltered = filterType === 'Todos' || filterType === 'Viga Pré-Moldada';

                        return (
                          <div key={line} className="relative h-12 flex items-center justify-center">
                            
                            {/* Column Pilar node button */}
                            {colElement && (
                              <button
                                id={`btn-node-${colElement.id}`}
                                onClick={() => setSelectedElement(colElement)}
                                className={`w-7 h-7 rounded-sm border flex items-center justify-center font-mono text-[10px] font-extrabold shadow-sm transition-all z-10 cursor-pointer
                                  ${colColor?.bg} ${colColor?.border} ${colColor?.text}
                                  ${selectedElement?.id === colElement.id ? 'ring-2 ring-[#FF8C00] scale-105 border-[#FF8C00]' : ''}
                                  ${!isColFiltered ? 'opacity-20' : 'opacity-100'}
                                `}
                                title={`${colElement.code} (${colElement.type}) - ${statusColors[colElement.status].label}`}
                              >
                                {sec}{line}
                              </button>
                            )}

                            {/* Beam (Viga) horizontal connector line (connects to next column rightwards) */}
                            {beamElement && line < 10 && (
                              <button
                                id={`btn-beam-${beamElement.id}`}
                                onClick={() => setSelectedElement(beamElement)}
                                className={`absolute left-[55%] w-[90%] h-2 rounded-sm border transition-all z-0 cursor-pointer
                                  ${beamColor?.bg} ${beamColor?.border}
                                  ${selectedElement?.id === beamElement.id ? 'ring-1 ring-[#FF8C00] scale-y-125 border-[#FF8C00]' : ''}
                                  ${!isBeamFiltered ? 'opacity-15' : 'opacity-100'}
                                `}
                                title={`${beamElement.code} (${beamElement.type}) - ${statusColors[beamElement.status].label}`}
                                style={{ transform: 'translateY(-0.5px)' }}
                              />
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              {/* Steel Trusses (Tesouras Metálicas) - Overlay transversal spans B1-C1, etc. */}
              {/* Let's render a summary of Trusses beneath the grid nodes to keep layout super neat */}
              <div className="mt-6 pt-4 border-t border-[#2A2D31]/70">
                <h3 className="text-[10px] font-mono tracking-widest font-bold text-gray-500 uppercase mb-2">
                  Transparência de Cobertura: Tesouras Metálicas de Vão (A-B / B-C / C-D)
                </h3>
                <div className="grid grid-cols-10 gap-x-2 ml-10">
                  {gridLines.map((line) => {
                    const ab = getTrussByCoord('A-B', line);
                    const bc = getTrussByCoord('B-C', line);
                    const cd = getTrussByCoord('C-D', line);
                    
                    return (
                      <div key={line} className="flex flex-col gap-1 items-center">
                        {/* A-B Span Truss */}
                        {ab && (
                          <button
                            id={`btn-truss-ab-${line}`}
                            onClick={() => setSelectedElement(ab)}
                            className={`w-full py-0.5 rounded-sm text-[9px] font-mono font-bold text-center border transition-all cursor-pointer
                              ${statusColors[ab.status].bg} ${statusColors[ab.status].border} ${statusColors[ab.status].text}
                              ${selectedElement?.id === ab.id ? 'ring-1 ring-[#FF8C00] border-[#FF8C00]' : ''}
                              ${(filterType !== 'Todos' && filterType !== 'Tesoura Metálica') ? 'opacity-20' : 'opacity-100'}
                            `}
                            title={`${ab.code} - Tesoura Metálica Vão A-B`}
                          >
                            T. AB
                          </button>
                        )}
                        {/* B-C Span Truss */}
                        {bc && (
                          <button
                            id={`btn-truss-bc-${line}`}
                            onClick={() => setSelectedElement(bc)}
                            className={`w-full py-0.5 rounded-sm text-[9px] font-mono font-bold text-center border transition-all cursor-pointer
                              ${statusColors[bc.status].bg} ${statusColors[bc.status].border} ${statusColors[bc.status].text}
                              ${selectedElement?.id === bc.id ? 'ring-1 ring-[#FF8C00] border-[#FF8C00]' : ''}
                              ${(filterType !== 'Todos' && filterType !== 'Tesoura Metálica') ? 'opacity-20' : 'opacity-100'}
                            `}
                            title={`${bc.code} - Tesoura Metálica Vão B-C`}
                          >
                            T. BC
                          </button>
                        )}
                        {/* C-D Span Truss */}
                        {cd && (
                          <button
                            id={`btn-truss-cd-${line}`}
                            onClick={() => setSelectedElement(cd)}
                            className={`w-full py-0.5 rounded-sm text-[9px] font-mono font-bold text-center border transition-all cursor-pointer
                              ${statusColors[cd.status].bg} ${statusColors[cd.status].border} ${statusColors[cd.status].text}
                              ${selectedElement?.id === cd.id ? 'ring-1 ring-[#FF8C00] border-[#FF8C00]' : ''}
                              ${(filterType !== 'Todos' && filterType !== 'Tesoura Metálica') ? 'opacity-20' : 'opacity-100'}
                            `}
                            title={`${cd.code} - Tesoura Metálica Vão C-D`}
                          >
                            T. CD
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Footnote helper */}
        <div className="mt-4 pt-3 border-t border-[#2A2D31]/70 flex items-center justify-between text-[11px] text-gray-400 font-mono">
          <div className="flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 text-[#FF8C00]" />
            <span>Nivelamento rigoroso requerido nos eixos antes do travamento integral.</span>
          </div>
          <span className="text-gray-500">Grid: 40x120 Metros</span>
        </div>
      </div>

      {/* Control Actions / Element Details - 1/4 Width */}
      <div className="bg-[#121417] p-4 rounded-sm border border-[#2A2D31] text-[#E0E2E5]">
        <h3 className="text-xs font-bold font-mono uppercase tracking-widest mb-3 pb-2 border-b border-[#2A2D31] text-[#FF8C05] flex items-center gap-2">
          <Hammer className="w-4 h-4" />
          Logística de Peça
        </h3>

        {selectedElement ? (
          <div className="space-y-4 font-mono text-xs" id="detail-card-panel">
            {/* Header info */}
            <div className={`p-3 rounded-sm border ${statusColors[selectedElement.status].border} ${statusColors[selectedElement.status].bg}`}>
              <div className="flex justify-between items-start">
                <span className="text-[10px] font-bold text-white bg-[#16191D]/90 border border-[#2A2D31] px-1.5 py-0.5 rounded-sm">
                  {selectedElement.code}
                </span>
                <span className="text-[9px] uppercase font-bold text-[#FF8C00] bg-[#16191D]/80 border border-[#2A2D31]/80 px-1.5 py-0.5 rounded-sm">
                  Grid: {selectedElement.gridSection}-{selectedElement.gridLine}
                </span>
              </div>
              <h4 className="font-bold text-white text-xs mt-2 font-sans">{selectedElement.type}</h4>
              <p className="text-[11px] text-gray-300 mt-1">
                Massa da Peça: <span className="font-bold text-[#FF8C00]">{selectedElement.weightTons} TONS</span>
              </p>
            </div>

            {/* Quick Status Setter */}
            <div>
              <label className="text-[10px] uppercase font-bold text-gray-500 block mb-1.5">Alterar Estágio Logístico:</label>
              <div className="grid grid-cols-2 gap-1.5">
                {[
                  { status: 'Fabricacao', label: 'Fabricação', icon: Factory },
                  { status: 'Transporte', label: 'Estrada', icon: Truck },
                  { status: 'NoCanteiro', label: 'Canteiro', icon: Info },
                  { status: 'Montado', label: 'Içado/Montado', icon: CheckCircle2 },
                ].map((item) => {
                  const Icon = item.icon;
                  const isCurrent = selectedElement.status === item.status;
                  return (
                    <button
                      key={item.status}
                      id={`set-status-${selectedElement.id}-${item.status}`}
                      onClick={() => handleStatusChange(selectedElement.id, item.status as ElementStatus)}
                      className={`flex flex-col items-center justify-center p-2 rounded-sm border transition-all text-center group cursor-pointer
                        ${isCurrent 
                          ? 'bg-[#FF8C00] border-[#FF8C00] text-[#0A0C0E] font-bold shadow-sm' 
                          : 'bg-[#1C1F24] hover:bg-[#252930] border-[#2A2D31] text-gray-300'
                        }
                      `}
                    >
                      <Icon className={`w-3.5 h-3.5 mb-1 ${isCurrent ? 'text-[#0A0C0E]' : 'text-gray-500 group-hover:scale-105'}`} />
                      <span className="text-[9px] uppercase tracking-tight">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Logistics Rigging Estimate */}
            <div className="bg-[#1C1F24] p-3 rounded-sm border border-[#2A2D31]">
              <h5 className="text-[10px] uppercase font-bold text-gray-400 flex items-center gap-1.5 mb-1.5">
                <Anchor className="w-3.5 h-3.5 text-[#FF8C00]" />
                Procedimento NR-18 / NR-35
              </h5>
              <div className="space-y-1.5 text-[11px] text-gray-405 font-sans leading-relaxed">
                <p>
                  Içamento de <span className="font-mono font-bold text-[#FF8C00]">{selectedElement.weightTons} T</span> exige fator de segurança mínimo 4:1 nos cabos de tração.
                </p>
                {selectedElement.type.startsWith('Pilar') ? (
                  <p className="bg-[#FF8C00]/10 text-[#FF8C00] p-2 rounded-sm border border-[#FF8C00]/25 font-mono text-[10px]">
                    <span className="font-bold">⚠️ TRAVAMENTO:</span> Pilares necessitam estaias de cabo tensionadas em 4 vias até a cura do graute vertical de base.
                  </p>
                ) : (
                  <p className="bg-[#38BDF8]/10 text-[#38BDF8] p-2 rounded-sm border border-[#38BDF8]/25 font-mono text-[10px]">
                    <span className="font-bold">ℹ️ NORMAS:</span> Tesouras metálicas exigem linha de vida suspensa e ancoragens duplas antes do desprendimento dos ganchos do guindaste.
                  </p>
                )}
              </div>
            </div>

            {/* Extra details fields */}
            <div className="space-y-1.5 text-[11px] text-gray-400 border-t border-[#2A2D31] pt-3">
              <div className="flex justify-between">
                <span>Responsável:</span>
                <span className="font-bold text-white text-[11px]">{selectedElement.responsible}</span>
              </div>
              <div className="flex justify-between">
                <span>Última atualização:</span>
                <span className="text-gray-300">
                  {new Date(selectedElement.lastUpdated).toLocaleTimeString('pt-BR')}
                </span>
              </div>
              {selectedElement.notes && (
                <div className="bg-[#1C1F24] rounded-sm p-2 mt-2 border border-[#2A2D31]">
                  <span className="text-[9px] uppercase font-bold text-gray-500 block mb-0.5">Notas de Campo:</span>
                  <span className="italic block leading-normal text-gray-300 font-sans">{selectedElement.notes}</span>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="h-[280px] flex flex-col items-center justify-center text-center p-3 border border-dashed border-[#2E3135] rounded-sm bg-[#16191D]/45 text-gray-400">
            <Info className="w-7 h-7 text-gray-500 mb-2" />
            <h4 className="text-xs font-bold uppercase tracking-wider text-gray-300">Diorama Inativo</h4>
            <p className="text-[11px] mt-1 pr-1 pl-1 leading-normal">
              Selecione qualquer Pilar, Viga ou Tesoura do diorama ao lado para visualizar e alterar status logísticos em tempo real.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
