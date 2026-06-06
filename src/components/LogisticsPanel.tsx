import React, { useState } from 'react';
import { StructuralElement, ElementStatus, ElementType } from '../types';
import { ListFilter, Search, Truck, Download, QrCode, Hammer, Scale, Check, Plus, AlertCircle } from 'lucide-react';

interface LogisticsPanelProps {
  elements: StructuralElement[];
  onUpdateElement: (id: string, status: ElementStatus) => void;
  onAddElement: (element: Omit<StructuralElement, 'id' | 'lastUpdated'>) => void;
}

export default function LogisticsPanel({ elements, onUpdateElement, onAddElement }: LogisticsPanelProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('Todos');
  const [statusFilter, setStatusFilter] = useState<string>('Todos');
  const [selectedLogisticsItem, setSelectedLogisticsItem] = useState<StructuralElement | null>(null);

  // Dispatch Simulator State
  const [showDispatchSimulator, setShowDispatchSimulator] = useState<boolean>(false);
  const [truckCarrierName, setTruckCarrierName] = useState('');
  const [truckPlate, setTruckPlate] = useState('');
  const [selectedPartsForTruck, setSelectedPartsForTruck] = useState<string[]>([]);

  // Add Part State
  const [showAddPart, setShowAddPart] = useState<boolean>(false);
  const [partCode, setPartCode] = useState('');
  const [partType, setPartType] = useState<ElementType>('Pilar Pré-Moldado');
  const [partSection, setPartSection] = useState('A');
  const [partLine, setPartLine] = useState(1);
  const [partWeight, setPartWeight] = useState(8.5);

  const elementTypes: ElementType[] = [
    'Pilar Pré-Moldado',
    'Viga Pré-Moldada',
    'Tesoura Metálica',
    'Terça Metálica',
    'Placa de Fechamento',
    'Telha Autoportante/Cover'
  ];

  const filteredElements = elements.filter((item) => {
    const matchesSearch = item.code.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          item.gridSection.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = typeFilter === 'Todos' || item.type === typeFilter;
    const matchesStatus = statusFilter === 'Todos' || item.status === statusFilter;
    return matchesSearch && matchesType && matchesStatus;
  });

  // Calculate stats
  const totalTonnage = Math.round(elements.reduce((acc, el) => acc + el.weightTons, 0));
  const assembledTonnage = Math.round(elements.filter(e => e.status === 'Montado').reduce((acc, el) => acc + el.weightTons, 0));
  const inTransitCount = elements.filter(e => e.status === 'Transporte').length;
  const onSiteUnassigned = elements.filter(e => e.status === 'NoCanteiro').length;

  const handleAddPartSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!partCode) return;

    onAddElement({
      code: partCode.toUpperCase(),
      type: partType,
      gridSection: partSection,
      gridLine: Number(partLine),
      weightTons: Number(partWeight),
      status: 'Fabricacao',
      responsible: 'Suprimentos Fábrica',
      notes: 'Peça adicionada via painel administrativo de logística.'
    });

    setPartCode('');
    setShowAddPart(false);
  };

  // Dispatch selected parts
  const handleDispatchTruck = () => {
    if (selectedPartsForTruck.length === 0 || !truckPlate) return;

    selectedPartsForTruck.forEach((id) => {
      onUpdateElement(id, 'Transporte');
    });

    setSelectedPartsForTruck([]);
    setTruckPlate('');
    setTruckCarrierName('');
    setShowDispatchSimulator(false);
  };

  const togglePartForTruck = (id: string, weight: number) => {
    if (selectedPartsForTruck.includes(id)) {
      setSelectedPartsForTruck(selectedPartsForTruck.filter(p => p !== id));
    } else {
      // Limit truck load to 24 tons for regulatory safety (Lei da Balança standard in BR)
      const currentTruckWeightVal = elements
        .filter(e => selectedPartsForTruck.includes(e.id))
        .reduce((sum, el) => sum + el.weightTons, 0);

      if (currentTruckWeightVal + weight > 24.0) {
        alert("⚠️ ATENÇÃO: Carregamento excederá o limite de 24 Toneladas permitido para esta configuração de carreta (Lei da Balança).");
        return;
      }
      setSelectedPartsForTruck([...selectedPartsForTruck, id]);
    }
  };

  const currentTruckWeight = elements
    .filter(e => selectedPartsForTruck.includes(e.id))
    .reduce((sum, el) => sum + el.weightTons, 0);

  const statusMeta: Record<ElementStatus, { bg: string; text: string; label: string }> = {
    Fabricacao: { bg: 'bg-[#1C1F24] border-[#2A2D31]', text: 'text-gray-400', label: 'Na Fábrica' },
    Transporte: { bg: 'bg-[#FFD700]/10 border-[#FFD700]/30', text: 'text-[#FFD700]', label: 'Transportando' },
    NoCanteiro: { bg: 'bg-[#38BDF8]/10 border-[#38BDF8]/30', text: 'text-[#38BDF8]', label: 'Entregue Canteiro' },
    Montado: { bg: 'bg-[#4ADE80]/15 border-[#4ADE80]/30', text: 'text-[#4ADE80]', label: 'Posicionado' },
  };

  return (
    <div className="space-y-4" id="logistics-panel">
      {/* Logistics KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
        <div className="bg-[#121417] p-3 rounded-sm border border-[#2A2D31] flex items-center justify-between font-mono">
          <div>
            <span className="text-[9px] uppercase tracking-wider font-bold text-gray-500 block mb-0.5">Massa Bruta Total</span>
            <span className="text-lg font-bold text-white">{totalTonnage} TONS</span>
          </div>
          <div className="w-8 h-8 rounded-sm bg-[#1C1F24] border border-[#2A2D31] flex items-center justify-center text-[#FF8C00]">
            <Scale className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-[#121417] p-3 rounded-sm border border-[#2A2D31] flex items-center justify-between font-mono">
          <div>
            <span className="text-[9px] uppercase tracking-wider font-bold text-gray-500 block mb-0.5">Montado & Soldado</span>
            <span className="text-lg font-bold text-[#4ADE80]">{assembledTonnage} TONS</span>
          </div>
          <div className="w-8 h-8 rounded-sm bg-[#1C1F24] border border-[#2A2D31] flex items-center justify-center text-[#4ADE80]">
            <Hammer className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-[#121417] p-3 rounded-sm border border-[#2A2D31] flex items-center justify-between font-mono">
          <div>
            <span className="text-[9px] uppercase tracking-wider font-bold text-gray-500 block mb-0.5">Cargas em Trânsito</span>
            <span className="text-lg font-bold text-[#FFD700]">{inTransitCount} CARRETAS</span>
          </div>
          <div className="w-8 h-8 rounded-sm bg-[#1C1F24] border border-[#2A2D31] flex items-center justify-center text-[#FFD700]">
            <Truck className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-[#121417] p-3 rounded-sm border border-[#2A2D31] flex items-center justify-between font-mono">
          <div>
            <span className="text-[9px] uppercase tracking-wider font-bold text-gray-500 block mb-0.5">Estoque de Entrada</span>
            <span className="text-lg font-bold text-[#38BDF8]">{onSiteUnassigned} PEÇAS</span>
          </div>
          <div className="w-8 h-8 rounded-sm bg-[#1C1F24] border border-[#2A2D31] flex items-center justify-center text-[#38BDF8]">
            <QrCode className="w-4 h-4" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Logistics Table of Parts - 2/3 Width */}
        <div className="lg:col-span-2 bg-[#121417] p-4 rounded-sm border border-[#2A2D31] shadow-xs text-[#E0E2E5]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4 border-b border-[#2A2D31] pb-3">
            <div>
              <h2 className="text-xs font-mono font-bold uppercase tracking-widest text-[#FF8C00]">Catálogo de Rastreamento de Estruturas</h2>
              <p className="text-[11px] text-gray-400 mt-0.5 font-sans">
                Rastreabilidade de fabricação e remessa de pilares e vigas pelo sensor RFID ativo.
              </p>
            </div>

            <div className="flex items-center gap-1.5 self-start sm:self-center flex-wrap">
              <button
                id="btn-show-add-part"
                onClick={() => {
                  setShowAddPart(!showAddPart);
                  setShowDispatchSimulator(false);
                }}
                className="flex items-center gap-1 text-[10px] font-mono font-bold border border-[#2A2D31] bg-[#1C1F24] hover:bg-[#252930] text-[#FF8C00] p-1.5 rounded-sm transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Nova Peça
              </button>

              <button
                id="btn-show-dispatch-simulator"
                onClick={() => {
                  setShowDispatchSimulator(!showDispatchSimulator);
                  setShowAddPart(false);
                }}
                className="flex items-center gap-1.5 text-[10px] font-mono font-bold bg-[#FF8C00] hover:bg-[#FF8C00]/95 text-[#0A0C0E] p-1.5 rounded-sm transition-colors cursor-pointer shadow-3xs"
              >
                <Truck className="w-3.5 h-3.5" />
                Despachar Carreta
              </button>
            </div>
          </div>

          {/* Search Filter Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mb-4 p-2 bg-[#1C1F24]/60 rounded-sm border border-[#2A2D31] font-mono">
            {/* Search Input */}
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-2.5 text-gray-500 pointer-events-none">
                <Search className="w-3.5 h-3.5" />
              </span>
              <input
                type="text"
                placeholder="Código ou Eixo..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full text-[11px] pl-8 pr-2 py-1.5 border border-[#2A2D31] rounded-sm bg-[#121417] text-gray-300 focus:outline-none focus:ring-1 focus:ring-[#FF8C00]"
              />
            </div>

            {/* Type Option */}
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-2.5 text-gray-500 pointer-events-none">
                <ListFilter className="w-3.5 h-3.5" />
              </span>
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="w-full text-[11px] pl-8 pr-2 py-1.5 border border-[#2A2D31] rounded-sm bg-[#121417] text-gray-300 focus:outline-none focus:ring-1 focus:ring-[#FF8C00]"
              >
                <option value="Todos">Estrutura: Todas</option>
                {elementTypes.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>

            {/* Status Option */}
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-2.5 text-gray-500 pointer-events-none">
                <ListFilter className="w-3.5 h-3.5" />
              </span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full text-[11px] pl-8 pr-2 py-1.5 border border-[#2A2D31] rounded-sm bg-[#121417] text-gray-300 focus:outline-none focus:ring-1 focus:ring-[#FF8C00]"
              >
                <option value="Todos">Status: Todos</option>
                <option value="Fabricacao">Na Fábrica</option>
                <option value="Transporte">Em Transporte</option>
                <option value="NoCanteiro">No Canteiro (Estoque)</option>
                <option value="Montado">Montado / Fixado</option>
              </select>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse" id="logistics-table">
              <thead>
                <tr className="border-b border-[#2A2D31] text-gray-500 text-[10px] font-mono uppercase tracking-wider font-bold">
                  <th className="py-2.5 px-2">Código</th>
                  <th className="py-2.5 px-2">Estrutura</th>
                  <th className="py-2.5 px-2 text-center">Eixo Grid</th>
                  <th className="py-2.5 px-2 text-right">Peso</th>
                  <th className="py-2.5 px-3 text-center">Status</th>
                  <th className="py-2.5 px-2 text-right">Rastreamento</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2A2D31]/40 text-[11px] font-mono">
                {filteredElements.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-8 text-gray-500">
                      Nenhuma peça listada sob esses filtros.
                    </td>
                  </tr>
                ) : (
                  filteredElements.map((item) => (
                    <tr
                      key={item.id}
                      onClick={() => setSelectedLogisticsItem(item)}
                      className={`hover:bg-[#1C1F24]/50 cursor-pointer transition-colors ${selectedLogisticsItem?.id === item.id ? 'bg-[#1C1F24] font-medium text-white border-y border-[#2A2D31]' : ''}`}
                    >
                      <td className="py-2.5 px-2 font-bold text-[#FF8C00]">{item.code}</td>
                      <td className="py-2.5 px-2 text-gray-300 font-sans">{item.type}</td>
                      <td className="py-2.5 px-2 text-center font-bold text-gray-400">
                        {item.gridSection}-{item.gridLine}
                      </td>
                      <td className="py-2.5 px-2 text-right font-bold text-[#FF8C00]">{item.weightTons} T</td>
                      <td className="py-2.5 px-3 text-center">
                        <span className={`px-2 py-0.5 rounded-sm text-[9px] font-bold uppercase border ${statusMeta[item.status].bg} ${statusMeta[item.status].text}`}>
                          {statusMeta[item.status].label}
                        </span>
                      </td>
                      <td className="py-2.5 px-2 text-right">
                        <button
                          id={`btn-rfid-${item.id}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedLogisticsItem(item);
                          }}
                          className="text-[9px] font-bold font-mono text-[#FF8C00] hover:text-white bg-[#1C1F24] hover:bg-[#252930] px-2 py-1 rounded-sm border border-[#2A2D31] transition"
                        >
                          UHF-TAG
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* 1/3 Width Context Panel (QR Simulator, Overload limits, Dispatch Simulator) */}
        <div className="space-y-4">
          {/* Dispatch simulator view */}
          {showDispatchSimulator && (
            <div className="bg-[#121417] p-4 rounded-sm border border-[#2A2D31] shadow-xs text-[#E0E2E5]" id="dispatch-simulator-form">
              <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-[#FF8C00] mb-2 flex items-center gap-2 border-b border-[#2A2D31] pb-2">
                <Truck className="w-4 h-4" />
                Despacho de Nova Carreta
              </h3>
              <p className="text-[11px] text-gray-400 mb-3 leading-relaxed">
                Preencha os dados e escolha as pilastras prontas na fábrica para o carregamento. Carga máxima útil autorizada de 24.0 T.
              </p>

              <div className="space-y-3 font-mono text-xs">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[10px] font-bold uppercase text-gray-500 block mb-1">Placa Cavalo / Semirreboque</label>
                    <input
                      type="text"
                      required
                      placeholder="ABC-1234"
                      value={truckPlate}
                      onChange={(e) => setTruckPlate(e.target.value.toUpperCase())}
                      className="w-full text-xs border border-[#2A2D31] bg-[#1C1F24] rounded-sm p-1.5 font-bold tracking-wider text-white focus:outline-none focus:ring-1 focus:ring-[#FF8C00]"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-gray-500 block mb-1">Empresa / Frota</label>
                    <input
                      type="text"
                      required
                      placeholder="Ex: Rodometal"
                      value={truckCarrierName}
                      onChange={(e) => setTruckCarrierName(e.target.value)}
                      className="w-full text-xs border border-[#2A2D31] bg-[#1C1F24] rounded-sm p-1.5 font-bold text-white focus:outline-none focus:ring-1 focus:ring-[#FF8C00]"
                    />
                  </div>
                </div>

                {/* Parts available in manufacturing to dispatch */}
                <div>
                  <label className="text-[10px] font-bold uppercase text-gray-500 block mb-1.5">
                    Selecione Pilares na Fábrica ({elements.filter(e => e.status === 'Fabricacao').length} prontos):
                  </label>
                  <div className="max-h-[140px] overflow-y-auto border border-[#2A2D31] rounded-sm p-1.5 space-y-1 bg-[#16191D]/80">
                    {elements.filter(e => e.status === 'Fabricacao').map((part) => {
                      const isSelected = selectedPartsForTruck.includes(part.id);
                      return (
                        <button
                          key={part.id}
                          id={`select-truck-part-${part.id}`}
                          onClick={() => togglePartForTruck(part.id, part.weightTons)}
                          className={`w-full text-left p-1.5 rounded-sm flex justify-between items-center text-[11px] transition-colors cursor-pointer
                            ${isSelected 
                              ? 'bg-[#FF8C00] text-[#0A0C0E] font-bold' 
                              : 'bg-[#1C1F24] hover:bg-[#252930] text-gray-300'
                            }`}
                        >
                          <span>{part.code} ({part.type.split(' ')[0]})</span>
                          <span className="text-[9px] bg-[#0A0C0E]/40 text-gray-300 px-1 py-0.5 rounded-sm font-bold font-mono">
                            {part.weightTons} T
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Overload calculator display */}
                <div className={`p-2.5 rounded-sm border flex items-center justify-between font-mono
                  ${currentTruckWeight > 24.0 
                    ? 'bg-[#FF4444]/10 border-[#FF4444]/30 text-[#FF4444]' 
                    : currentTruckWeight > 0 
                      ? 'bg-[#FFD700]/10 border-[#FFD700]/30 text-[#FFD700]' 
                      : 'bg-[#1C1F24] border-[#2A2D31] text-gray-500'
                  }`}>
                  <div>
                    <span className="text-[9px] uppercase font-bold block mb-0.5">Massa Carregada útil</span>
                    <span className="text-sm font-bold">{currentTruckWeight.toFixed(1)} / 24.0 TONS (MÁX)</span>
                  </div>
                  {currentTruckWeight > 24.0 ? (
                    <AlertCircle className="w-4 h-4 text-[#FF4444]" />
                  ) : currentTruckWeight > 0 ? (
                    <Check className="w-4 h-4 text-[#FFD700] animate-pulse" />
                  ) : null}
                </div>

                <button
                  type="button"
                  id="btn-confirm-truck-dispatch"
                  disabled={selectedPartsForTruck.length === 0 || !truckPlate}
                  onClick={handleDispatchTruck}
                  className="w-full text-[11px] font-mono uppercase tracking-wider font-bold text-center bg-[#FF8C00] hover:bg-[#FF8C00]/95 disabled:bg-[#1C1F24] disabled:text-gray-600 disabled:cursor-not-allowed text-[#0A0C0E] p-2 rounded-sm transition-all cursor-pointer shadow-3xs"
                >
                  Reg. Embarque & Imprimir Guia
                </button>
              </div>
            </div>
          )}

          {/* New Part Form view */}
          {showAddPart && (
            <div className="bg-[#121417] p-4 rounded-sm border border-[#2A2D31] shadow-xs text-[#E0E2E5]" id="add-part-form">
              <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-[#FF8C00] mb-3 pb-2 border-b border-[#2A2D31] flex items-center gap-1.5">
                <Plus className="w-4 h-4" />
                Registrar Nova Peça Estrutural
              </h3>

              <form onSubmit={handleAddPartSubmit} className="space-y-3 font-mono text-xs">
                <div>
                  <label className="text-[10px] uppercase font-bold text-gray-500 block mb-1">Código Identificador Único</label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: PIL-A11 ou TES-AB-11"
                    value={partCode}
                    onChange={(e) => setPartCode(e.target.value)}
                    className="w-full text-xs font-bold uppercase border border-[#2A2D31] bg-[#1C1F24] rounded-sm p-1.5 text-white focus:outline-none focus:ring-1 focus:ring-[#FF8C00]"
                  />
                </div>

                <div>
                  <label className="text-[10px] uppercase font-bold text-gray-500 block mb-1">Classificação do Componente</label>
                  <select
                    value={partType}
                    onChange={(e) => setPartType(e.target.value as ElementType)}
                    className="w-full text-xs border border-[#2A2D31] bg-[#1C1F24] rounded-sm p-1.5 text-gray-300 focus:outline-none focus:ring-1 focus:ring-[#FF8C00]"
                  >
                    {elementTypes.map(t => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="text-[10px] uppercase font-bold text-gray-500 block mb-1">Eixo Letra</label>
                    <input
                      type="text"
                      required
                      placeholder="A"
                      value={partSection}
                      onChange={(e) => setPartSection(e.target.value.toUpperCase())}
                      className="w-full text-xs text-center border border-[#2A2D31] bg-[#1C1F24] rounded-sm p-1 text-white font-bold focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase font-bold text-gray-500 block mb-1">Linha (1-10)</label>
                    <input
                      type="number"
                      required
                      min="1"
                      max="12"
                      value={partLine}
                      onChange={(e) => setPartLine(Number(e.target.value))}
                      className="w-full text-xs text-center border border-[#2A2D31] bg-[#1C1F24] rounded-sm p-1 text-white font-bold focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase font-bold text-gray-500 block mb-1">Peso (T)</label>
                    <input
                      type="number"
                      required
                      step="0.1"
                      placeholder="8.5"
                      value={partWeight}
                      onChange={(e) => setPartWeight(Number(e.target.value))}
                      className="w-full text-xs text-center border border-[#2A2D31] bg-[#1C1F24] rounded-sm p-1 text-white font-bold focus:outline-none"
                    />
                  </div>
                </div>

                <div className="pt-2 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddPart(false)}
                    className="flex-1 text-[11px] font-mono uppercase tracking-wider border border-[#2A2D31] hover:bg-[#1C1F24] text-gray-400 font-bold p-1.5 rounded-sm transition-colors cursor-pointer text-center"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    id="btn-save-part"
                    className="flex-1 text-[11px] font-mono uppercase tracking-wider bg-[#FF8C00] hover:bg-[#FF8C00]/95 text-[#0A0C0E] font-bold p-1.5 rounded-sm transition-colors cursor-pointer text-center"
                  >
                    Salvar Peça
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* RFID details display (Default sidecard) */}
          {!showAddPart && !showDispatchSimulator && (
            <div className="bg-[#121417] p-4 rounded-sm border border-[#2A2D31] text-[#E0E2E5]">
              <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-[#FF8C00] mb-3 pb-2 border-b border-[#2A2D31] flex items-center gap-1.5">
                <QrCode className="w-4 h-4" />
                Interação RFID Canteiro
              </h3>

              {selectedLogisticsItem ? (
                <div className="space-y-4 font-mono text-xs" id="rfid-asset-detail">
                  <div className="flex flex-col items-center justify-center p-3 bg-[#1C1F24] rounded-sm border border-[#2A2D31]">
                    {/* Simulated RFID Scanner Barcode */}
                    <div className="w-36 h-8 bg-white/10 border border-[#2A2D31] rounded-sm flex flex-col justify-between p-1 bg-[repeating-linear-gradient(90deg,transparent,transparent_4px,#E0E2E5_4px,#E0E2E5_8px)] opacity-50 mb-1.5" />
                    <span className="font-mono text-[9px] text-[#FF8C00] font-extrabold block">TAG ID: {selectedLogisticsItem.id.toUpperCase()}-RF7</span>
                  </div>

                  <div className="space-y-2 text-[11px]">
                    <div className="flex justify-between border-b border-[#2A2D31]/40 pb-1">
                      <span className="text-gray-500 text-[10px] uppercase font-sans">Elemento:</span>
                      <span className="font-bold text-white">{selectedLogisticsItem.code}</span>
                    </div>
                    <div className="flex justify-between border-b border-[#2A2D31]/40 pb-1">
                      <span className="text-gray-500 text-[10px] uppercase font-sans">Classificação:</span>
                      <span className="font-semibold text-gray-300 font-sans">{selectedLogisticsItem.type}</span>
                    </div>
                    <div className="flex justify-between border-b border-[#2A2D31]/40 pb-1 font-sans">
                      <span className="text-gray-500 text-[10px] uppercase">Coordenada:</span>
                      <span className="font-semibold text-[#FF8C00] font-mono text-[11px]">Eixo {selectedLogisticsItem.gridSection} - {selectedLogisticsItem.gridLine}</span>
                    </div>
                    <div className="flex justify-between border-b border-[#2A2D31]/40 pb-1">
                      <span className="text-gray-500 text-[10px] uppercase font-sans">Massa Bruta:</span>
                      <span className="font-bold text-[#FF8C00]">{selectedLogisticsItem.weightTons} TONS</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-500 text-[10px] uppercase font-sans">Estágio Atual:</span>
                      <span className={`px-2 py-0.5 rounded-sm text-[9px] font-bold uppercase border ${statusMeta[selectedLogisticsItem.status].bg} ${statusMeta[selectedLogisticsItem.status].text}`}>
                        {statusMeta[selectedLogisticsItem.status].label}
                      </span>
                    </div>
                  </div>

                  {/* Move quick action inside RFID card */}
                  <div className="bg-[#1C1F24] p-2.5 rounded-sm border border-[#2A2D31] flex flex-col justify-center gap-1.5 font-sans">
                    <span className="text-[10px] uppercase font-bold text-gray-500 block mb-0.5">Leitor de Portaria (Gate Obra):</span>
                    <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#16191D] rounded-sm border border-[#2A2D31]">
                      <button
                        id="gate-status-site"
                        type="button"
                        onClick={() => handleUpdateStatusInLogistics(selectedLogisticsItem.id, 'NoCanteiro')}
                        className={`text-[9px] uppercase font-mono py-1 rounded-sm cursor-pointer transition text-center font-bold ${selectedLogisticsItem.status === 'NoCanteiro' ? 'bg-[#38BDF8] text-[#0A0C0E]' : 'bg-[#1C1F24] text-gray-400 hover:bg-[#252930]'}`}
                      >
                        Receber Solo
                      </button>
                      <button
                        id="gate-status-erect"
                        type="button"
                        onClick={() => handleUpdateStatusInLogistics(selectedLogisticsItem.id, 'Montado')}
                        className={`text-[9px] uppercase font-mono py-1 rounded-sm cursor-pointer transition text-center font-bold ${selectedLogisticsItem.status === 'Montado' ? 'bg-[#4ADE80] text-[#0A0C0E]' : 'bg-[#1C1F24] text-gray-400 hover:bg-[#252930]'}`}
                      >
                        Içado/Fixo
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="h-[200px] flex flex-col items-center justify-center text-center p-3 border border-dashed border-[#2E3135] rounded-sm bg-[#16191D]/45 text-gray-400 font-sans">
                  <QrCode className="w-6 h-6 text-gray-500 mb-2" />
                  <p className="text-[11px] leading-normal px-1">
                    Selecione uma peça na tabela para simular o escaneamento UHF RFID ativo de portaria.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  function handleUpdateStatusInLogistics(id: string, newStatus: ElementStatus) {
    onUpdateElement(id, newStatus);
    if (selectedLogisticsItem && selectedLogisticsItem.id === id) {
      setSelectedLogisticsItem({
        ...selectedLogisticsItem,
        status: newStatus
      });
    }
  }
}
