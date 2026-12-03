import React, { useState, useRef } from 'react';
import {
  ClipboardCheck,
  Receipt,
  ExternalLink,
  Download,
  Edit2,
  Plus,
  X,
  Check,
  Trash2,
  Vault,
  Send,
  Calendar,
  ArrowLeftRight,
  Banknote
} from 'lucide-react';

export default function AbaCaixa({
  temaUnidade,
  unidadeAtiva,
  infoUnidadeAtual,
  fundoTrocoBase,
  filtroPeriodoCaixa,
  setFiltroPeriodoCaixa,
  periodoPersonalizado,
  setPeriodoPersonalizado,
  totalAReceber,
  setModalFechamentoCaixa,
  abrirPortalNFSe,
  exportarCSVRelatorio,
  diferencaReposicaoTroco,
  saldoTrocoAtual,
  reporTrocoAutomatico,
  totalEntradas,
  totalSaidasFaturado,
  saldoOperacionalFaturado,
  lucroRealPeriodo,
  custoInsumosPeriodo,
  setModalConfigUnidades,
  totalGavetaFisica,
  entradasPix = 0,
  entradasDebito = 0,
  entradasCredito = 0,
  entradasContaDigital = 0,
  saidasContaDigital = 0,
  saldoContaDigital = 0,
  liquidoDinheiroFaturado = 0,
  entradasCartao = 0,
  transacoesFiltradas,
  isMovimentacaoTroco,
  formAberto,
  toggleForm,
  novaTransacao,
  setNovaTransacao,
  adicionarTransacaoManual,
  transacaoEditando,
  setTransacaoEditando,
  salvarEdicaoTransacao,
  quitarPendenciaReceber,
  excluirTransacao,
  contasUnidade,
  novaConta,
  setNovaConta,
  criarContaPagar,
  darBaixaBoleto,
  reabrirBoleto,
  excluirContaPagar,
  hojeISO,
  cofresManuaisFixos = [
    { id: 'cartao_credito', label: 'Cartão de Crédito' },
    { id: 'contas_mensais', label: 'Contas Mensais' },
    { id: 'outro_cofre', label: 'Outro Cofre' }
  ],
  identificarCofreManual = () => null,
  baseElegivelCofre5 = 0,
  valorCofreAutomatico5 = 0,
  guardadoCofreCartao = 0,
  guardadoCofreContas = 0,
  guardadoCofreOutro = 0,
  totalReservadoCofresManuais = 0,
  transacoesCofreManual = []
}) {
  const [disparoManual, setDisparoManual] = useState({
    cofre_id: 'cartao_credito',
    forma: 'Pix',
    motivo: '',
    valor: '',
    tipo: 'saida',
    dataISO: ''
  });

  const [filtroFormaCaixa, setFiltroFormaCaixa] = useState('todas');

  const inputDiaRef = useRef(null);

  const isDataEspecifica =
    typeof filtroPeriodoCaixa === 'string' && filtroPeriodoCaixa.startsWith('data:');
  const dataEspecificaSelecionada = isDataEspecifica
    ? filtroPeriodoCaixa.replace('data:', '')
    : '';
  const isPeriodoSelecionado = filtroPeriodoCaixa === 'periodo';

  const dataInicio = periodoPersonalizado?.inicio || '';
  const dataFim = periodoPersonalizado?.fim || '';

  const formatarDataBR = (iso = '') => {
    const partes = String(iso).split('-');
    if (partes.length !== 3) return iso;
    return `${partes[2]}/${partes[1]}/${partes[0]}`;
  };

  const converterBRParaISO = (dataBR = '') => {
    const limpo = String(dataBR).trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(limpo)) return limpo;
    const partes = limpo.split('/');
    if (partes.length === 3) {
      const dia = partes[0].padStart(2, '0');
      const mes = partes[1].padStart(2, '0');
      const ano = partes[2];
      return `${ano}-${mes}-${dia}`;
    }
    return hojeISO || '';
  };

  const dataLancamentoAtualISO =
    novaTransacao.dataISO ||
    (isDataEspecifica ? dataEspecificaSelecionada : hojeISO) ||
    '';

  const dataDisparoCofreISO =
    disparoManual.dataISO ||
    (isDataEspecifica ? dataEspecificaSelecionada : hojeISO) ||
    '';

  const obterEstiloFormaPagamento = (forma = '') => {
    const f = String(forma || '').toLowerCase();
    if (f.includes('pix')) {
      return {
        badge: 'bg-emerald-950/90 text-emerald-300 border-emerald-500/50',
        bordaCard: 'border-l-4 border-l-emerald-500'
      };
    }
    if (f.includes('dinheiro')) {
      return {
        badge: 'bg-amber-950/90 text-amber-300 border-amber-500/50',
        bordaCard: 'border-l-4 border-l-amber-500'
      };
    }
    if (f.includes('débito') || f.includes('debito')) {
      return {
        badge: 'bg-cyan-950/90 text-cyan-300 border-cyan-500/50',
        bordaCard: 'border-l-4 border-l-cyan-500'
      };
    }
    if (f.includes('crédito') || f.includes('credito') || f.includes('cartão') || f.includes('cartao')) {
      return {
        badge: 'bg-sky-950/90 text-sky-300 border-sky-500/50',
        bordaCard: 'border-l-4 border-l-sky-500'
      };
    }
    if (f.includes('fiado') || f.includes('receber')) {
      return {
        badge: 'bg-purple-950/90 text-purple-300 border-purple-500/50',
        bordaCard: 'border-l-4 border-l-purple-500'
      };
    }
    if (f.includes('boleto')) {
      return {
        badge: 'bg-rose-950/90 text-rose-300 border-rose-500/50',
        bordaCard: 'border-l-4 border-l-rose-500'
      };
    }
    return {
      badge: 'bg-slate-800 text-slate-200 border-slate-700',
      bordaCard: ''
    };
  };

  const bateFiltroForma = (forma = '') => {
    if (filtroFormaCaixa === 'todas') return true;
    const f = String(forma || '').toLowerCase();
    if (filtroFormaCaixa === 'Pix') return f.includes('pix');
    if (filtroFormaCaixa === 'Dinheiro') return f.includes('dinheiro');
    if (filtroFormaCaixa === 'Crédito') return f.includes('crédito') || f.includes('credito');
    if (filtroFormaCaixa === 'Débito') return f.includes('débito') || f.includes('debito');
    if (filtroFormaCaixa === 'Boleto') return f.includes('boleto');
    if (filtroFormaCaixa === 'Fiado') return f.includes('fiado') || f.includes('receber');
    return true;
  };

  const transacoesExibidas = (transacoesFiltradas || []).filter((t) => bateFiltroForma(t.forma));

  const registrarDisparoManualCofre = async (e) => {
    e.preventDefault();
    const valorNum = Number(disparoManual.valor);
    if (!valorNum || valorNum <= 0) return;

    const cofreSelecionado =
      cofresManuaisFixos.find((c) => c.id === disparoManual.cofre_id) || cofresManuaisFixos[0];

    const descTexto = disparoManual.motivo.trim()
      ? `${cofreSelecionado.label} (${disparoManual.forma}) - ${disparoManual.motivo.trim()}`
      : `${cofreSelecionado.label} (${disparoManual.forma})`;

    await adicionarTransacaoManual(e, {
      tipo: disparoManual.tipo,
      origem_caixa: 'cofre',
      cofre_id: cofreSelecionado.id,
      desc: descTexto,
      valor: valorNum.toFixed(2),
      forma: disparoManual.forma,
      dataISO: dataDisparoCofreISO
    });

    setDisparoManual({
      cofre_id: disparoManual.cofre_id,
      forma: disparoManual.forma,
      motivo: '',
      valor: '',
      tipo: 'saida',
      dataISO: ''
    });
  };

  const aplicarAtalhoRapidoCaixa = (preset) => {
    toggleForm('caixa', true);
    if (preset === 'separar_troco') {
      setNovaTransacao({
        ...novaTransacao,
        origem_caixa: 'troco',
        tipo: 'entrada',
        forma: 'Dinheiro',
        cofre_id: '',
        desc: 'Reforço / Separação para Caixa de Troco',
        dataISO: dataLancamentoAtualISO
      });
    } else if (preset === 'sangria_gaveta') {
      setNovaTransacao({
        ...novaTransacao,
        origem_caixa: 'faturado',
        tipo: 'saida',
        forma: 'Dinheiro',
        cofre_id: '',
        desc: 'Sangria / Retirada da Gaveta',
        dataISO: dataLancamentoAtualISO
      });
    }
  };

  const formatarDescricaoLimpa = (desc = '') =>
    desc
      .replace(/^\[TROCO\]\s*/i, '')
      .replace(/^\[COFRE(?::[^\]]+)?\]\s*/i, '')
      .trim();

  const atualizarIntervaloData = (campo, novoValor) => {
    const proximo = {
      inicio: campo === 'inicio' ? novoValor : dataInicio,
      fim: campo === 'fim' ? novoValor : dataFim
    };
    if (setPeriodoPersonalizado) {
      setPeriodoPersonalizado(proximo);
    }
    if (proximo.inicio || proximo.fim) {
      setFiltroPeriodoCaixa('periodo');
    }
  };

  const abrirCalendarioDia = () => {
    try {
      inputDiaRef.current?.showPicker?.();
    } catch {}
    inputDiaRef.current?.focus();
  };

  return (
    <div className="space-y-5">
      <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'hoje', label: 'Hoje' },
              { id: '7dias', label: '7 Dias' },
              { id: 'mes', label: 'Mês Atual' },
              { id: 'troco', label: 'Só Caixa Troco' },
              { id: 'cofres', label: `Cofres (5% R$ ${valorCofreAutomatico5.toFixed(0)})` },
              { id: 'areceber', label: `Fiado (R$ ${totalAReceber.toFixed(0)})` },
              { id: 'todos', label: 'Tudo' }
            ].map((periodo) => (
              <button
                key={periodo.id}
                type="button"
                onClick={() => setFiltroPeriodoCaixa(periodo.id)}
                className={`px-3 py-2 rounded-lg text-xs font-bold transition ${
                  filtroPeriodoCaixa === periodo.id
                    ? temaUnidade.botaoAtivo
                    : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'
                }`}
              >
                {periodo.label}
              </button>
            ))}

            <div
              onClick={abrirCalendarioDia}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-bold cursor-pointer transition ${
                isDataEspecifica
                  ? `${temaUnidade.botaoAtivo} border-transparent`
                  : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-600'
              }`}
              title="Visualizar e editar lançamentos de um dia específico"
            >
              <Calendar size={13} className="shrink-0" />
              <span className="whitespace-nowrap">Dia:</span>
              <input
                ref={inputDiaRef}
                type="date"
                max={hojeISO || undefined}
                value={dataEspecificaSelecionada}
                onClick={(e) => {
                  e.stopPropagation();
                  try {
                    e.currentTarget.showPicker?.();
                  } catch {}
                }}
                onChange={(e) => {
                  const valorData = e.target.value;
                  setFiltroPeriodoCaixa(valorData ? `data:${valorData}` : 'hoje');
                }}
                style={{ colorScheme: 'dark' }}
                className="bg-transparent text-xs font-bold focus:outline-none cursor-pointer"
              />
              {isDataEspecifica && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setFiltroPeriodoCaixa('hoje');
                  }}
                  className="ml-0.5 p-0.5 rounded hover:bg-black/20"
                  title="Voltar para Hoje"
                >
                  <X size={13} />
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setModalFechamentoCaixa(true)}
              className="bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold px-3 py-2 rounded-lg flex items-center gap-1.5 shadow"
            >
              <ClipboardCheck size={14} /> Fechar Caixa
            </button>
            <button
              type="button"
              onClick={() => abrirPortalNFSe()}
              className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold px-3 py-2 rounded-lg flex items-center gap-1.5"
            >
              <Receipt size={14} /> NFS-e <ExternalLink size={11} />
            </button>
            <button
              type="button"
              onClick={exportarCSVRelatorio}
              className="bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold px-3 py-2 rounded-lg flex items-center gap-1.5 border border-slate-700"
            >
              <Download size={14} /> CSV
            </button>
          </div>
        </div>

        <div className="bg-slate-950/90 border border-slate-800 rounded-xl px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-bold text-slate-300 flex items-center gap-1">
              <Calendar size={13} className="text-amber-400" /> Período (De / Até):
            </span>
            <label className="flex items-center gap-1 text-slate-400">
              <span>De:</span>
              <input
                type="date"
                value={dataInicio}
                onChange={(e) => atualizarIntervaloData('inicio', e.target.value)}
                style={{ colorScheme: 'dark' }}
                className="bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-xs text-slate-100 font-semibold"
              />
            </label>
            <label className="flex items-center gap-1 text-slate-400">
              <span>Até:</span>
              <input
                type="date"
                min={dataInicio || undefined}
                value={dataFim}
                onChange={(e) => atualizarIntervaloData('fim', e.target.value)}
                style={{ colorScheme: 'dark' }}
                className="bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-xs text-slate-100 font-semibold"
              />
            </label>
          </div>

          <div className="flex items-center gap-2">
            {isPeriodoSelecionado && (
              <button
                type="button"
                onClick={() => {
                  if (setPeriodoPersonalizado) setPeriodoPersonalizado({ inicio: '', fim: '' });
                  setFiltroPeriodoCaixa('hoje');
                }}
                className="text-amber-400 hover:underline font-bold"
              >
                Limpar Período
              </button>
            )}
          </div>
        </div>
      </div>

      {isDataEspecifica && (
        <div className="bg-sky-950/30 border border-sky-700/60 px-3.5 py-2.5 rounded-xl flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="text-sky-200">
            Visualizando e editando o dia <strong>{formatarDataBR(dataEspecificaSelecionada)}</strong> ({dataEspecificaSelecionada}) — toque no lápis de qualquer item para corrigir dados, valores ou data.
          </span>
          <button
            type="button"
            onClick={() => setFiltroPeriodoCaixa('hoje')}
            className="text-sky-300 hover:underline font-bold"
          >
            Voltar para Hoje
          </button>
        </div>
      )}

      {isPeriodoSelecionado && (
        <div className="bg-amber-950/30 border border-amber-700/60 px-3.5 py-2.5 rounded-xl flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="text-amber-200">
            Filtro por período ativo:{' '}
            <strong>{dataInicio ? formatarDataBR(dataInicio) : 'Início'}</strong> até{' '}
            <strong>{dataFim ? formatarDataBR(dataFim) : 'Hoje'}</strong>
          </span>
          <button
            type="button"
            onClick={() => {
              if (setPeriodoPersonalizado) setPeriodoPersonalizado({ inicio: '', fim: '' });
              setFiltroPeriodoCaixa('hoje');
            }}
            className="text-amber-300 hover:underline font-bold"
          >
            Voltar para Hoje
          </button>
        </div>
      )}

      {filtroPeriodoCaixa === 'cofres' && (
        <div className="bg-slate-900 p-4 rounded-xl border border-amber-500/40 space-y-4 shadow-lg">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <div className="bg-amber-500/20 text-amber-400 p-2 rounded-lg border border-amber-500/30">
                <Vault size={18} />
              </div>
              <div>
                <h3 className="font-bold text-sm text-amber-300">
                  Sub-aba de Cofres — {infoUnidadeAtual.nome}
                </h3>
                <p className="text-[11px] text-slate-400">
                  Cofre Automático (5% sobre Pix, Débito e Crédito; taxas da máquina à parte) + 3 Cofres Manuais conectados ao caixa de fluxo e ao fechamento.
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <div className="bg-amber-950/30 p-3.5 rounded-xl border border-amber-500/40">
              <span className="text-xs text-amber-300 font-semibold block">Cofre Automático (5%)</span>
              <p className="text-xl font-bold text-amber-400 mt-1">R$ {valorCofreAutomatico5.toFixed(2)}</p>
              <span className="text-[10px] text-amber-200/70">Base Pix/Déb/Créd: R$ {baseElegivelCofre5.toFixed(2)}</span>
            </div>

            <div className="bg-slate-950 p-3.5 rounded-xl border border-sky-800/70">
              <span className="text-xs text-sky-300 font-semibold block">1. Cartão de Crédito</span>
              <p className="text-lg font-bold text-sky-400 mt-1">R$ {guardadoCofreCartao.toFixed(2)}</p>
              <span className="text-[10px] text-slate-500">Reservado no cofre</span>
            </div>

            <div className="bg-slate-950 p-3.5 rounded-xl border border-emerald-800/70">
              <span className="text-xs text-emerald-300 font-semibold block">2. Contas Mensais</span>
              <p className="text-lg font-bold text-emerald-400 mt-1">R$ {guardadoCofreContas.toFixed(2)}</p>
              <span className="text-[10px] text-slate-500">Reservado no cofre</span>
            </div>

            <div className="bg-slate-950 p-3.5 rounded-xl border border-purple-800/70">
              <span className="text-xs text-purple-300 font-semibold block">3. Outro Cofre</span>
              <p className="text-lg font-bold text-purple-400 mt-1">R$ {guardadoCofreOutro.toFixed(2)}</p>
              <span className="text-[10px] text-slate-500">Reservado no cofre</span>
            </div>

            <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
              <span className="text-xs text-slate-400 block">Total em Cofres Manuais</span>
              <p className="text-lg font-bold text-slate-100 mt-1">R$ {totalReservadoCofresManuais.toFixed(2)}</p>
              <span className="text-[10px] text-slate-500">{transacoesCofreManual.length} lançamento(s)</span>
            </div>
          </div>

          <form onSubmit={registrarDisparoManualCofre} className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-3">
            <span className="text-xs font-bold uppercase text-sky-400 flex items-center gap-1.5">
              <Send size={13} /> Disparo Manual para um dos 3 Cofres (Retira/Devolve ao Caixa de Fluxo)
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
              <select
                value={disparoManual.cofre_id}
                onChange={(e) => setDisparoManual({ ...disparoManual, cofre_id: e.target.value })}
                className="bg-slate-900 border border-amber-600/60 rounded-lg px-3 py-2 text-xs text-amber-300 font-bold"
              >
                {cofresManuaisFixos.map((c) => (
                  <option key={c.id} value={c.id}>
                    Cofre: {c.label}
                  </option>
                ))}
              </select>

              <select
                value={disparoManual.forma}
                onChange={(e) => setDisparoManual({ ...disparoManual, forma: e.target.value })}
                className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 font-semibold"
              >
                <option value="Pix">Origem: Pix</option>
                <option value="Cartão de Débito">Origem: Cartão de Débito</option>
                <option value="Cartão de Crédito">Origem: Cartão de Crédito</option>
                <option value="Dinheiro">Origem: Dinheiro</option>
              </select>

              <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5">
                <span className="text-[11px] text-slate-400 font-semibold whitespace-nowrap">Data:</span>
                <input
                  type="date"
                  value={dataDisparoCofreISO}
                  onChange={(e) => setDisparoManual({ ...disparoManual, dataISO: e.target.value })}
                  style={{ colorScheme: 'dark' }}
                  className="bg-transparent text-xs font-bold text-amber-300 outline-none w-full"
                />
              </div>

              <input
                type="number"
                step="0.01"
                min="0.01"
                placeholder="Valor R$ *"
                required
                value={disparoManual.valor}
                onChange={(e) => setDisparoManual({ ...disparoManual, valor: e.target.value })}
                className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-amber-300 font-bold"
              />

              <input
                type="text"
                placeholder="Observação / Detalhe (opcional)"
                value={disparoManual.motivo}
                onChange={(e) => setDisparoManual({ ...disparoManual, motivo: e.target.value })}
                className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setDisparoManual({ ...disparoManual, tipo: 'saida' })}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${
                    disparoManual.tipo === 'saida'
                      ? 'bg-red-950/60 border-red-500 text-red-300'
                      : 'bg-slate-900 border-slate-800 text-slate-400'
                  }`}
                >
                  Guardar no Cofre / Retirar do Fluxo (-)
                </button>
                <button
                  type="button"
                  onClick={() => setDisparoManual({ ...disparoManual, tipo: 'entrada' })}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${
                    disparoManual.tipo === 'entrada'
                      ? 'bg-emerald-950/60 border-emerald-500 text-emerald-300'
                      : 'bg-slate-900 border-slate-800 text-slate-400'
                  }`}
                >
                  Resgatar do Cofre / Voltar p/ Fluxo (+)
                </button>
              </div>
              <button
                type="submit"
                className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-4 py-2 rounded-lg text-xs"
              >
                Confirmar Disparo ({dataDisparoCofreISO ? formatarDataBR(dataDisparoCofreISO) : 'Hoje'})
              </button>
            </div>
          </form>
        </div>
      )}

      {diferencaReposicaoTroco > 0 && unidadeAtiva !== 'todas' && (
        <div className="bg-amber-950/50 border border-amber-600/70 p-3 rounded-xl flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs text-amber-200">
            <strong>Caixa de Troco desfalcado:</strong> Saldo atual em <strong>R$ {saldoTrocoAtual.toFixed(2)}</strong> (Faltam <strong>R$ {diferencaReposicaoTroco.toFixed(2)}</strong> para completar a base de R$ {fundoTrocoBase.toFixed(2)}).
          </div>
          <button
            type="button"
            onClick={() => reporTrocoAutomatico(diferencaReposicaoTroco)}
            className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs px-3 py-1.5 rounded-lg"
          >
            Repor R$ {diferencaReposicaoTroco.toFixed(2)} do Faturado
          </button>
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-6 gap-3">
        <div className="bg-slate-900 p-3.5 rounded-xl border border-slate-800">
          <span className="text-xs text-slate-400">Faturado Bruto</span>
          <p className="text-lg sm:text-xl font-bold text-emerald-400 mt-1">R$ {totalEntradas.toFixed(2)}</p>
        </div>
        <div className="bg-slate-900 p-3.5 rounded-xl border border-slate-800">
          <span className="text-xs text-slate-400">Saídas Faturado</span>
          <p className="text-lg sm:text-xl font-bold text-red-400 mt-1">R$ {totalSaidasFaturado.toFixed(2)}</p>
        </div>
        <div className="bg-slate-900 p-3.5 rounded-xl border border-slate-800">
          <span className="text-xs text-slate-400">Saldo Faturado</span>
          <p className={`text-lg sm:text-xl font-bold mt-1 ${saldoOperacionalFaturado >= 0 ? 'text-amber-400' : 'text-red-400'}`}>
            R$ {saldoOperacionalFaturado.toFixed(2)}
          </p>
        </div>
        <div className="bg-slate-900 p-3.5 rounded-xl border border-slate-800">
          <span className="text-xs text-slate-400">Lucro Líquido Real</span>
          <p className={`text-lg sm:text-xl font-bold mt-1 ${lucroRealPeriodo >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
            R$ {lucroRealPeriodo.toFixed(2)}
          </p>
          <span className="text-[10px] text-slate-500">Insumos: R$ {custoInsumosPeriodo.toFixed(2)}</span>
        </div>
        <div
          onClick={() => setModalConfigUnidades(true)}
          className="cursor-pointer bg-sky-950/30 hover:border-sky-500/60 transition p-3.5 rounded-xl border border-sky-800/70"
          title="Toque para configurar o valor base do Caixa de Troco"
        >
          <span className="text-xs text-sky-300 font-semibold flex items-center justify-between">
            Caixa de Troco <Edit2 size={11} />
          </span>
          <p className={`text-lg sm:text-xl font-bold mt-1 ${saldoTrocoAtual < fundoTrocoBase ? 'text-amber-400' : 'text-sky-400'}`}>
            R$ {saldoTrocoAtual.toFixed(2)}
          </p>
          <span className="text-[10px] text-slate-400">Base: R$ {fundoTrocoBase.toFixed(0)}</span>
        </div>
        <div className="bg-emerald-950/30 p-3.5 rounded-xl border border-emerald-800/70">
          <span className="text-xs text-emerald-300 font-semibold block">Gaveta Física</span>
          <p className="text-lg sm:text-xl font-bold text-emerald-400 mt-1">R$ {totalGavetaFisica.toFixed(2)}</p>
          <span className="text-[10px] text-slate-400">Troco + Dinheiro Vendas</span>
        </div>
      </div>

      <div className="bg-slate-900/80 p-3.5 rounded-xl border border-sky-800/60 space-y-2.5 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2">
          <div>
            <span className="font-bold text-sky-300 uppercase tracking-wide block">
              Conta Bancária / Digital (Pix + Débito + Crédito)
            </span>
            <span className="text-[11px] text-slate-400">
              Entradas: +R$ {Number(entradasContaDigital || 0).toFixed(2)} • Saídas/Cofres: -R$ {Number(saidasContaDigital || 0).toFixed(2)} (Cartão total: R$ {Number(entradasCartao || 0).toFixed(2)})
            </span>
          </div>
          <div className="text-right">
            <span className="text-[10px] text-slate-400 block">Saldo na Conta</span>
            <strong className={`text-base font-extrabold ${Number(saldoContaDigital || 0) >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
              R$ {Number(saldoContaDigital || 0).toFixed(2)}
            </strong>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <div>
            <span className="text-slate-400 block">Pix (Entradas):</span>
            <strong className="text-emerald-400">R$ {Number(entradasPix || 0).toFixed(2)}</strong>
          </div>
          <div>
            <span className="text-slate-400 block">Débito (Entradas):</span>
            <strong className="text-cyan-400">R$ {Number(entradasDebito || 0).toFixed(2)}</strong>
          </div>
          <div>
            <span className="text-slate-400 block">Crédito (Entradas):</span>
            <strong className="text-sky-400">R$ {Number(entradasCredito || 0).toFixed(2)}</strong>
          </div>
          <div>
            <span className="text-slate-400 block">Dinheiro (Líquido):</span>
            <strong className="text-amber-400">R$ {Number(liquidoDinheiroFaturado || 0).toFixed(2)}</strong>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className={`font-bold text-sm ${temaUnidade.textoDestaque}`}>
              Movimentações ({transacoesExibidas.length}) — {infoUnidadeAtual.nome}
            </h3>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => aplicarAtalhoRapidoCaixa('separar_troco')}
                className="bg-sky-950/80 hover:bg-sky-900 text-sky-300 border border-sky-700/70 text-[11px] font-bold px-2.5 py-1.5 rounded-lg flex items-center gap-1"
                title="Preencher atalho rápido para separar troco"
              >
                <ArrowLeftRight size={12} /> Separar Troco
              </button>
              <button
                type="button"
                onClick={() => aplicarAtalhoRapidoCaixa('sangria_gaveta')}
                className="bg-amber-950/70 hover:bg-amber-900/80 text-amber-300 border border-amber-700/60 text-[11px] font-bold px-2.5 py-1.5 rounded-lg flex items-center gap-1"
                title="Preencher atalho rápido para sangria da gaveta"
              >
                <Banknote size={12} /> Sangria
              </button>
              <button
                type="button"
                onClick={() => toggleForm('caixa')}
                className={`${temaUnidade.botaoAtivo} text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1`}
              >
                {formAberto.caixa ? <><X size={13} /> Fechar</> : <><Plus size={13} /> Movimentar Caixa</>}
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1 bg-slate-950/90 p-1.5 rounded-lg border border-slate-800 text-[11px]">
            {[
              { id: 'todas', label: 'Todas Formas' },
              { id: 'Pix', label: 'Pix' },
              { id: 'Dinheiro', label: 'Dinheiro' },
              { id: 'Débito', label: 'Débito' },
              { id: 'Crédito', label: 'Crédito' },
              { id: 'Boleto', label: 'Boleto' },
              { id: 'Fiado', label: 'Fiado' }
            ].map((formaOpt) => (
              <button
                key={formaOpt.id}
                type="button"
                onClick={() => setFiltroFormaCaixa(formaOpt.id)}
                className={`px-2 py-1 rounded-md font-bold transition ${
                  filtroFormaCaixa === formaOpt.id
                    ? 'bg-slate-800 text-amber-300 border border-amber-500/40'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {formaOpt.label}
              </button>
            ))}
          </div>

          {formAberto.caixa && (
            <form onSubmit={adicionarTransacaoManual} className="space-y-2.5 bg-slate-950 p-3 rounded-xl border border-slate-700">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <select
                  value={novaTransacao.origem_caixa}
                  onChange={(e) => {
                    const novoModo = e.target.value;
                    setNovaTransacao({
                      ...novaTransacao,
                      origem_caixa: novoModo,
                      forma: novoModo === 'troco' ? 'Dinheiro' : novaTransacao.forma,
                      cofre_id: novoModo === 'cofre' ? (novaTransacao.cofre_id || 'cartao_credito') : ''
                    });
                  }}
                  className="bg-slate-900 border border-sky-700 rounded-lg px-3 py-2 text-xs font-bold text-sky-300"
                >
                  <option value="faturado">Caixa: Faturado (Vendas)</option>
                  <option value="cofre">Cofre Manual (3 Cofres)</option>
                  <option value="troco">Caixa: Troco (R$ {fundoTrocoBase})</option>
                </select>

                {novaTransacao.origem_caixa === 'cofre' ? (
                  <select
                    value={novaTransacao.cofre_id || 'cartao_credito'}
                    onChange={(e) => setNovaTransacao({ ...novaTransacao, cofre_id: e.target.value })}
                    className="bg-slate-900 border border-amber-600/60 rounded-lg px-3 py-2 text-xs font-bold text-amber-300"
                  >
                    {cofresManuaisFixos.map((c) => (
                      <option key={c.id} value={c.id}>
                        Cofre: {c.label}
                      </option>
                    ))}
                  </select>
                ) : (
                  <select
                    value={novaTransacao.tipo}
                    onChange={(e) => setNovaTransacao({ ...novaTransacao, tipo: e.target.value })}
                    className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs font-bold"
                  >
                    <option value="saida">Retirada / Saída (-)</option>
                    <option value="entrada">Entrada / Reposição (+)</option>
                  </select>
                )}

                <select
                  value={novaTransacao.origem_caixa === 'troco' ? 'Dinheiro' : novaTransacao.forma}
                  disabled={novaTransacao.origem_caixa === 'troco'}
                  onChange={(e) => setNovaTransacao({ ...novaTransacao, forma: e.target.value })}
                  className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs disabled:opacity-60"
                >
                  <option>Dinheiro</option>
                  <option>Pix</option>
                  <option>Cartão de Débito</option>
                  <option>Cartão de Crédito</option>
                  {novaTransacao.origem_caixa !== 'cofre' && <option>A Receber (Fiado)</option>}
                </select>
              </div>

              <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs">
                <Calendar size={13} className="text-amber-400 shrink-0" />
                <span className="text-slate-400 font-semibold whitespace-nowrap">Data do lançamento:</span>
                <input
                  type="date"
                  value={dataLancamentoAtualISO}
                  onChange={(e) => setNovaTransacao({ ...novaTransacao, dataISO: e.target.value })}
                  style={{ colorScheme: 'dark' }}
                  className="bg-transparent text-xs font-bold text-amber-300 outline-none w-full"
                />
              </div>

              {novaTransacao.origem_caixa === 'cofre' && (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setNovaTransacao({ ...novaTransacao, tipo: 'saida' })}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-bold border ${
                      novaTransacao.tipo === 'saida'
                        ? 'bg-red-950/60 border-red-500 text-red-300'
                        : 'bg-slate-900 border-slate-800 text-slate-400'
                    }`}
                  >
                    Guardar no Cofre (-)
                  </button>
                  <button
                    type="button"
                    onClick={() => setNovaTransacao({ ...novaTransacao, tipo: 'entrada' })}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-bold border ${
                      novaTransacao.tipo === 'entrada'
                        ? 'bg-emerald-950/60 border-emerald-500 text-emerald-300'
                        : 'bg-slate-900 border-slate-800 text-slate-400'
                    }`}
                  >
                    Resgatar do Cofre (+)
                  </button>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  placeholder={
                    novaTransacao.origem_caixa === 'cofre'
                      ? 'Detalhe da reserva (Ex: Fatura / Reserva)'
                      : novaTransacao.origem_caixa === 'troco'
                      ? 'Motivo (Ex: Troco p/ cliente / Sangria troco)'
                      : 'Descrição (Ex: Compra de chaves / Almoço)'
                  }
                  required={novaTransacao.origem_caixa !== 'cofre'}
                  value={novaTransacao.desc}
                  onChange={(e) => setNovaTransacao({ ...novaTransacao, desc: e.target.value })}
                  className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm"
                />
                <div className="flex gap-2">
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    placeholder="Valor R$"
                    required
                    value={novaTransacao.valor}
                    onChange={(e) => setNovaTransacao({ ...novaTransacao, valor: e.target.value })}
                    className="w-28 bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm"
                  />
                  <button type="submit" className={`${temaUnidade.botaoAtivo} font-bold px-4 py-2 rounded-lg text-xs`}>
                    Salvar
                  </button>
                </div>
              </div>
            </form>
          )}

          <div className="space-y-2.5 max-h-[460px] overflow-y-auto">
            {transacoesExibidas.map((t) => {
              const ehTrocoItem = isMovimentacaoTroco(t);
              const cofreIdItem = identificarCofreManual(t);
              const cofreLabelItem = cofreIdItem
                ? (cofresManuaisFixos.find((c) => c.id === cofreIdItem)?.label || 'Cofre')
                : null;
              const estiloPgto = obterEstiloFormaPagamento(t.forma);

              return (
                <div
                  key={t.id}
                  className={`bg-slate-950 p-3 rounded-xl border text-xs space-y-2 ${estiloPgto.bordaCard} ${
                    cofreIdItem ? 'border-amber-700/60' : ehTrocoItem ? 'border-sky-800/70' : 'border-slate-800'
                  }`}
                >
                  {transacaoEditando && transacaoEditando.id === t.id ? (
                    <div className="space-y-2.5">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <select
                          value={transacaoEditando.origem_caixa || (isMovimentacaoTroco(transacaoEditando) ? 'troco' : 'faturado')}
                          onChange={(e) => setTransacaoEditando({
                            ...transacaoEditando,
                            origem_caixa: e.target.value,
                            forma: e.target.value === 'troco' ? 'Dinheiro' : transacaoEditando.forma
                          })}
                          className="bg-slate-900 border border-sky-700 rounded-lg px-2.5 py-2 text-xs text-sky-300 font-bold"
                        >
                          <option value="faturado">Caixa: Faturado</option>
                          <option value="troco">Caixa: Troco</option>
                        </select>
                        <select
                          value={transacaoEditando.tipo}
                          onChange={(e) => setTransacaoEditando({ ...transacaoEditando, tipo: e.target.value })}
                          className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-2 text-xs"
                        >
                          <option value="entrada">Entrada (+)</option>
                          <option value="saida">Saída (-)</option>
                        </select>
                        <select
                          value={(transacaoEditando.origem_caixa === 'troco') ? 'Dinheiro' : transacaoEditando.forma}
                          disabled={transacaoEditando.origem_caixa === 'troco'}
                          onChange={(e) => setTransacaoEditando({ ...transacaoEditando, forma: e.target.value })}
                          className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-2 text-xs disabled:opacity-60"
                        >
                          <option>Pix</option>
                          <option>Dinheiro</option>
                          <option>Cartão de Crédito</option>
                          <option>Cartão de Débito</option>
                          <option>Boleto</option>
                          <option>A Receber (Fiado)</option>
                        </select>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={formatarDescricaoLimpa(transacaoEditando.desc)}
                          onChange={(e) => setTransacaoEditando({ ...transacaoEditando, desc: e.target.value })}
                          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm"
                        />
                        <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5">
                          <span className="text-[11px] text-slate-400 font-semibold">Data:</span>
                          <input
                            type="date"
                            value={transacaoEditando.dataISOEdit || converterBRParaISO(transacaoEditando.data)}
                            onChange={(e) => {
                              const novoISO = e.target.value;
                              setTransacaoEditando({
                                ...transacaoEditando,
                                dataISOEdit: novoISO,
                                data: novoISO ? formatarDataBR(novoISO) : transacaoEditando.data
                              });
                            }}
                            style={{ colorScheme: 'dark' }}
                            className="w-full bg-transparent text-xs font-bold text-slate-100 outline-none"
                          />
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          value={transacaoEditando.valor}
                          onChange={(e) => setTransacaoEditando({ ...transacaoEditando, valor: e.target.value })}
                          className="w-32 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm font-bold text-amber-400"
                        />
                        <div className="flex gap-2">
                          <button type="button" onClick={salvarEdicaoTransacao} className="bg-emerald-500 text-slate-950 font-bold px-3 py-2 rounded-lg flex items-center gap-1">
                            <Check size={14} /> Salvar
                          </button>
                          <button type="button" onClick={() => setTransacaoEditando(null)} className="bg-slate-800 text-slate-300 px-3 py-2 rounded-lg flex items-center gap-1">
                            <X size={14} /> Cancelar
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5 mb-1">
                          <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold uppercase ${
                            cofreLabelItem
                              ? 'bg-amber-950 text-amber-300 border border-amber-600/60'
                              : ehTrocoItem
                              ? 'bg-sky-950 text-sky-300 border border-sky-700/60'
                              : 'bg-slate-800 text-slate-300'
                          }`}>
                            {cofreLabelItem ? `Cofre: ${cofreLabelItem}` : ehTrocoItem ? 'Caixa Troco' : 'Faturado'}
                          </span>
                          <span className={`text-[11px] px-2 py-0.5 rounded-md font-extrabold border ${estiloPgto.badge}`}>
                            {t.forma || 'Outro'}
                          </span>
                          <span className="text-slate-500 text-[11px]">
                            {t.data} {unidadeAtiva === 'todas' ? `• ${(t.unidade || 'ponto1').toUpperCase()}` : ''}
                          </span>
                        </div>
                        <p className="font-semibold text-slate-100 text-sm leading-snug break-words">
                          {formatarDescricaoLimpa(t.desc)}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-900 pt-2">
                        <span className={`text-sm font-bold ${t.tipo === 'entrada' ? (t.forma === 'A Receber (Fiado)' ? 'text-purple-400' : 'text-emerald-400') : 'text-red-400'}`}>
                          {t.tipo === 'entrada' ? '+' : '-'} R$ {Number(t.valor).toFixed(2)}
                        </span>
                        <div className="flex items-center gap-1.5">
                          {t.tipo === 'entrada' && !ehTrocoItem && !cofreLabelItem && (
                            <button
                              type="button"
                              onClick={() => abrirPortalNFSe({ cliente: 'Cliente', desc: t.desc, valor: t.valor })}
                              className="bg-indigo-950 hover:bg-indigo-900 text-indigo-300 px-2 py-1.5 rounded-lg border border-indigo-800 flex items-center gap-1 text-[11px] font-semibold"
                              title="Copiar dados e abrir Portal NFS-e"
                            >
                              <Receipt size={12} /> NFS-e
                            </button>
                          )}
                          {t.forma === 'A Receber (Fiado)' && (
                            <button type="button" onClick={() => quitarPendenciaReceber(t)} className="bg-purple-600 hover:bg-purple-500 text-white px-2.5 py-1.5 rounded-lg text-xs font-bold">
                              Receber
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setTransacaoEditando({
                              ...t,
                              dataISOEdit: converterBRParaISO(t.data),
                              origem_caixa: isMovimentacaoTroco(t) ? 'troco' : 'faturado'
                            })}
                            className="bg-slate-900 text-amber-400 p-1.5 rounded-lg border border-slate-800"
                            title="Editar lançamento"
                          >
                            <Edit2 size={13} />
                          </button>
                          <button type="button" onClick={() => excluirTransacao(t.id)} className="bg-slate-900 text-red-400 p-1.5 rounded-lg border border-slate-800">
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className={`font-bold text-sm ${temaUnidade.textoDestaque}`}>Calendário de Boletos ({contasUnidade.length})</h3>
            <button
              type="button"
              onClick={() => toggleForm('boleto')}
              className={`${temaUnidade.botaoAtivo} text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1`}
            >
              {formAberto.boleto ? <><X size={13} /> Fechar</> : <><Plus size={13} /> Agendar Boleto</>}
            </button>
          </div>

          {formAberto.boleto && (
            <form onSubmit={criarContaPagar} className="space-y-2 bg-slate-950 p-3 rounded-xl border border-slate-700">
              <input
                type="text"
                placeholder="Descrição do Boleto / Fornecedor / Aluguel *"
                required
                value={novaConta.desc}
                onChange={(e) => setNovaConta({ ...novaConta, desc: e.target.value })}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm"
              />
              <div className="flex gap-2">
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  placeholder="Valor R$ *"
                  required
                  value={novaConta.valor}
                  onChange={(e) => setNovaConta({ ...novaConta, valor: e.target.value })}
                  className="w-32 bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm"
                />
                <input
                  type="date"
                  required
                  value={novaConta.vencimento}
                  onChange={(e) => setNovaConta({ ...novaConta, vencimento: e.target.value })}
                  style={{ colorScheme: 'dark' }}
                  className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm"
                />
                <button type="submit" className={`${temaUnidade.botaoAtivo} font-bold px-4 rounded-lg text-xs`}>
                  Salvar
                </button>
              </div>
            </form>
          )}

          <div className="space-y-2.5 max-h-[460px] overflow-y-auto">
            {contasUnidade.map((c) => {
              const vencido = c.status === 'pendente' && c.vencimento < hojeISO;
              const venceHoje = c.status === 'pendente' && c.vencimento === hojeISO;
              return (
                <div key={c.id} className={`p-3 rounded-xl border text-xs space-y-2 ${vencido ? 'bg-red-950/30 border-red-800' : venceHoje ? 'bg-amber-950/30 border-amber-700' : 'bg-slate-950 border-slate-800'}`}>
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <p className="font-bold text-sm text-slate-100">{c.desc}</p>
                      <span className="text-slate-400 block mt-0.5">
                        Vencimento: <strong>{c.vencimento}</strong>
                        {vencido && <span className="text-red-400 font-bold ml-1.5">(VENCIDO)</span>}
                        {venceHoje && <span className="text-amber-400 font-bold ml-1.5">(VENCE HOJE)</span>}
                      </span>
                    </div>
                    <span className="font-bold text-sm text-amber-400 shrink-0">R$ {Number(c.valor).toFixed(2)}</span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-900 pt-2">
                    {c.status === 'pendente' ? (
                      <div className="flex flex-wrap gap-1.5">
                        <button type="button" onClick={() => darBaixaBoleto(c, false)} className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-2.5 py-1.5 rounded-lg text-xs">
                          Só Marcar Pago (Sem Caixa)
                        </button>
                        <button type="button" onClick={() => darBaixaBoleto(c, true)} className="bg-slate-800 hover:bg-slate-700 text-amber-300 font-semibold px-2.5 py-1.5 rounded-lg text-xs border border-slate-700">
                          Pagar c/ Caixa
                        </button>
                      </div>
                    ) : (
                      <button type="button" onClick={() => reabrirBoleto(c)} className="text-emerald-400 font-bold hover:underline">
                        Quitado na Agenda (Toque p/ reabrir)
                      </button>
                    )}
                    <button type="button" onClick={() => excluirContaPagar(c.id)} className="text-red-400 p-1">
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}