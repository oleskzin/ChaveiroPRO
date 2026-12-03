import React, { useState } from 'react';
import {
  X,
  ClipboardCheck,
  Copy,
  Share2,
  Save,
  Trash2,
  History,
  ChevronDown,
  ChevronUp,
  Calendar
} from 'lucide-react';

export default function ModalFechamento({
  aberto,
  onFechar,
  hojeStr,
  hojeISO,
  dataFechamentoISO,
  setDataFechamentoISO,
  totalGavetaFisica,
  dinheiroContado,
  setDinheiroContado,
  obsFechamento,
  setObsFechamento,
  textoRelatorio,
  onSalvar,
  historico = [],
  onExcluirHistorico,
  mostrarToast
}) {
  const [mostrarHistorico, setMostrarHistorico] = useState(false);

  if (!aberto) return null;

  const dataAtivaISO = dataFechamentoISO || hojeISO || '';
  const partesData = dataAtivaISO.split('-');
  const dataReferenciaFormatada =
    partesData.length === 3 ? `${partesData[2]}/${partesData[1]}/${partesData[0]}` : hojeStr;

  const contadoNum = dinheiroContado !== '' ? Number(dinheiroContado) : null;
  const diferenca = contadoNum !== null ? contadoNum - Number(totalGavetaFisica || 0) : null;

  const copiarRelatorio = async () => {
    try {
      await navigator.clipboard.writeText(textoRelatorio);
      mostrarToast('Relatório copiado para a área de transferência!');
    } catch {
      mostrarToast('Não foi possível copiar automaticamente.', 'erro');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-2xl w-full p-4 sm:p-5 space-y-4 my-8 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="bg-teal-500/20 text-teal-400 p-2 rounded-xl border border-teal-500/30">
              <ClipboardCheck size={20} />
            </div>
            <div>
              <h3 className="font-bold text-base text-slate-100">
                Fechamento de Caixa — {dataReferenciaFormatada}
              </h3>
              <p className="text-xs text-slate-400">
                Fechamento diário ou retroativo, conferência da gaveta e histórico salvo
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onFechar}
            className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800"
          >
            <X size={20} />
          </button>
        </div>

        <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs text-slate-300">
            <Calendar size={15} className="text-teal-400" />
            <span className="font-semibold">Data do fechamento:</span>
            <input
              type="date"
              max={hojeISO || undefined}
              value={dataAtivaISO}
              onChange={(e) => setDataFechamentoISO && setDataFechamentoISO(e.target.value || hojeISO)}
              className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-bold text-slate-100"
            />
          </div>
          {hojeISO && dataAtivaISO && dataAtivaISO !== hojeISO && (
            <button
              type="button"
              onClick={() => setDataFechamentoISO && setDataFechamentoISO(hojeISO)}
              className="text-xs font-bold text-teal-400 hover:underline"
            >
              Voltar para Hoje ({hojeStr})
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
            <span className="text-xs text-slate-400 block">Gaveta Esperada</span>
            <strong className="text-lg font-bold text-emerald-400 mt-1 block">
              R$ {Number(totalGavetaFisica || 0).toFixed(2)}
            </strong>
          </div>

          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
            <label className="text-xs text-slate-400 block mb-1">Dinheiro Contado (R$)</label>
            <input
              type="number"
              step="0.01"
              min="0"
              placeholder="0,00"
              value={dinheiroContado}
              onChange={(e) => setDinheiroContado(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-sm font-bold text-amber-300"
            />
          </div>

          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
            <span className="text-xs text-slate-400 block">Diferença (Quebra/Sobra)</span>
            <strong
              className={`text-lg font-bold mt-1 block ${
                diferenca === null
                  ? 'text-slate-500'
                  : diferenca >= 0
                  ? 'text-emerald-400'
                  : 'text-red-400'
              }`}
            >
              {diferenca === null ? '—' : `${diferenca >= 0 ? '+' : ''}R$ ${diferenca.toFixed(2)}`}
            </strong>
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-400 block mb-1">
            Observações do Fechamento (opcional)
          </label>
          <input
            type="text"
            placeholder="Ex.: Fechamento retroativo de ontem, troco conferido..."
            value={obsFechamento}
            onChange={(e) => setObsFechamento(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100"
          />
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-3">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase text-teal-400">
              Prévia do Relatório ({dataReferenciaFormatada})
            </span>
            <button
              type="button"
              onClick={copiarRelatorio}
              className="text-xs text-slate-300 hover:text-white flex items-center gap-1 bg-slate-900 px-2.5 py-1 rounded-lg border border-slate-700"
            >
              <Copy size={12} /> Copiar
            </button>
          </div>
          <pre className="text-[11px] text-slate-300 whitespace-pre-wrap font-mono max-h-60 overflow-y-auto leading-relaxed">
            {textoRelatorio}
          </pre>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onSalvar('salvar')}
              className="bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold px-3.5 py-2.5 rounded-xl flex items-center gap-1.5"
            >
              <Save size={14} /> Salvar Fechamento ({dataReferenciaFormatada})
            </button>
            <button
              type="button"
              onClick={() => onSalvar('whatsapp')}
              className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold px-3.5 py-2.5 rounded-xl flex items-center gap-1.5"
            >
              <Share2 size={14} /> Enviar WhatsApp
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMostrarHistorico((prev) => !prev)}
            className="bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold px-3 py-2.5 rounded-xl flex items-center gap-1.5 border border-slate-700"
          >
            <History size={14} /> Histórico ({historico.length})
            {mostrarHistorico ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
        </div>

        {mostrarHistorico && (
          <div className="border-t border-slate-800 pt-3 space-y-2 max-h-56 overflow-y-auto">
            {historico.length === 0 ? (
              <p className="text-xs text-slate-500">Nenhum fechamento salvo ainda.</p>
            ) : (
              historico.map((item) => (
                <div
                  key={item.id}
                  className="bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="font-bold text-slate-200">
                      {item.data} às {item.hora} • <span className="text-teal-400">{item.unidade}</span>
                    </div>
                    {onExcluirHistorico && (
                      <button
                        type="button"
                        onClick={() => onExcluirHistorico(item.id)}
                        className="text-red-400 hover:text-red-300 p-1"
                        title="Excluir fechamento"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                  <pre className="text-[11px] text-slate-400 whitespace-pre-wrap font-mono">
                    {item.texto}
                  </pre>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}