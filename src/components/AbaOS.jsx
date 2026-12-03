import React, { useState, useMemo } from 'react';
import {
  Plus,
  X,
  UserPlus,
  Send,
  Phone,
  MapPin,
  CheckCircle,
  Share2,
  Receipt,
  Trash2,
  Search,
  MessageCircle,
  Camera,
  Edit2,
  RotateCcw,
  History
} from 'lucide-react';
import ClienteAutocomplete from './ClienteAutocomplete';
import { montarURLWhatsAppSeguro } from '../utils/formatters';
import { supabase } from '../supabase';

export default function AbaOS({
  temaUnidade,
  infoUnidadeAtual,
  unidadeOperacional,
  clientes,
  transacoes = [],
  mostrarToast,
  funcionarios,
  funcionarioPadraoUnidade,
  setModalConfigUnidades,
  estoqueUnidade,
  osPendentes,
  osConcluidas,
  osUnidade,
  osExibidas,
  filtroStatusOS,
  setFiltroStatusOS,
  formAberto,
  toggleForm,
  novaOS,
  setNovaOS,
  itemTempOS,
  setItemTempOS,
  adicionarMaterialNaOS,
  removerMaterialDaOS,
  criarOS,
  enviarDiretoParaFuncionario,
  concluirOS,
  uploadFotoEvidencia,
  setComprovanteAtivo,
  abrirPortalNFSe,
  excluirOS,
  onAtualizarDados
}) {
  const [buscaOS, setBuscaOS] = useState('');
  const [enviandoFotoForm, setEnviandoFotoForm] = useState(false);
  const [fotoConclusaoPorOS, setFotoConclusaoPorOS] = useState({});
  const [concluindoFotoId, setConcluindoFotoId] = useState(null);
  const [osEditando, setOsEditando] = useState(null);

  const clienteFichaOS = useMemo(() => {
    const nomeTermo = (novaOS?.cliente || '').trim().toLowerCase();
    if (!nomeTermo) return null;
    const cli =
      clientes.find((c) => (c.nome || '').toLowerCase() === nomeTermo) ||
      clientes.find((c) => (c.nome || '').toLowerCase().includes(nomeTermo));
    const hist = (transacoes || []).filter((t) => (t.desc || '').toLowerCase().includes(nomeTermo));
    const fiadoAberto = hist
      .filter((t) => t.tipo === 'entrada' && (t.forma || '').toLowerCase().includes('fiado'))
      .reduce((acc, t) => acc + Number(t.valor || 0), 0);
    return {
      cli,
      ultimo: hist[0] || null,
      fiadoAberto
    };
  }, [clientes, transacoes, novaOS?.cliente]);

  const termoLimpo = buscaOS.trim().toLowerCase();
  const osFiltradasBusca = termoLimpo
    ? osExibidas.filter(
        (os) =>
          (os.cliente || '').toLowerCase().includes(termoLimpo) ||
          (os.tel || '').includes(termoLimpo) ||
          (os.endereco || '').toLowerCase().includes(termoLimpo) ||
          (os.desc || '').toLowerCase().includes(termoLimpo) ||
          String(os.id).slice(-4).includes(termoLimpo)
      )
    : osExibidas;

  const chamarClienteOSWhatsApp = (os) => {
    const msg = `Olá ${os.cliente || ''}! Aqui é do *Luisinho Chaveiro* (${infoUnidadeAtual.nome}). Sobre sua Ordem de Serviço Nº ${String(os.id).slice(-4)} (${os.desc}): `;
    const url = montarURLWhatsAppSeguro(os.tel, msg);
    if (!url) {
      mostrarToast('Cliente sem WhatsApp válido cadastrado nesta OS.', 'erro');
      return;
    }
    window.open(url, '_blank');
  };

  const handleSelecionarFotoForm = async (e) => {
    const arquivo = e.target.files?.[0];
    e.target.value = '';
    if (!arquivo) return;
    if (typeof uploadFotoEvidencia !== 'function') {
      mostrarToast('Função de upload de evidência não disponível.', 'erro');
      return;
    }
    setEnviandoFotoForm(true);
    const url = await uploadFotoEvidencia(arquivo);
    setEnviandoFotoForm(false);
    if (url) {
      setNovaOS((prev) => ({ ...prev, foto_evidencia: url }));
    }
  };

  const handleSelecionarFotoConclusao = async (osId, e) => {
    const arquivo = e.target.files?.[0];
    e.target.value = '';
    if (!arquivo) return;
    if (typeof uploadFotoEvidencia !== 'function') {
      mostrarToast('Função de upload de evidência não disponível.', 'erro');
      return;
    }
    setConcluindoFotoId(osId);
    const url = await uploadFotoEvidencia(arquivo);
    setConcluindoFotoId(null);
    if (url) {
      setFotoConclusaoPorOS((prev) => ({ ...prev, [osId]: url }));
    }
  };

  const obterFotoOS = (os) => {
    const matchDesc = (os.desc || '').match(/Evidência:\s*(https?:\/\/\S+)/i);
    return os.foto_evidencia || (matchDesc ? matchDesc[1].replace(/\)$/, '') : '');
  };

  const finalizarOSComEvidencia = async (os, formaRecebimento) => {
    const fotoFinal = fotoConclusaoPorOS[os.id] || obterFotoOS(os) || '';
    await concluirOS(os, formaRecebimento, fotoFinal);
    setFotoConclusaoPorOS((prev) => {
      const copia = { ...prev };
      delete copia[os.id];
      return copia;
    });
  };

  const reabrirOS = async (os) => {
    const { error } = await supabase
      .from('ordens_servico')
      .update({ status: 'pendente' })
      .eq('id', os.id);
    if (error) {
      mostrarToast('Erro ao reabrir OS.', 'erro');
      return;
    }
    mostrarToast(`OS Nº ${String(os.id).slice(-4)} reaberta como pendente!`);
    if (typeof onAtualizarDados === 'function') onAtualizarDados(true);
  };

  const salvarEdicaoOS = async (e) => {
    e.preventDefault();
    if (!osEditando || !osEditando.cliente || !osEditando.desc) return;

    const funcObj = osEditando.funcionario_id
      ? funcionarios.find((f) => f.id.toString() === osEditando.funcionario_id.toString())
      : null;

    const payload = {
      cliente: osEditando.cliente.trim(),
      tel: (osEditando.tel || '').trim(),
      endereco: (osEditando.endereco || '').trim(),
      desc: osEditando.desc.trim(),
      valor: Math.max(0, Number(osEditando.valor || 0)),
      forma_pgto: osEditando.forma_pgto || 'Receber na Entrega (Pix/Cartão)',
      funcionario_nome: funcObj ? funcObj.nome : (osEditando.funcionario_nome || ''),
      funcionario_tel: funcObj ? funcObj.tel : (osEditando.funcionario_tel || '')
    };

    const { error } = await supabase.from('ordens_servico').update(payload).eq('id', osEditando.id);
    if (error) {
      const { error: errBasico } = await supabase
        .from('ordens_servico')
        .update({
          cliente: payload.cliente,
          tel: payload.tel,
          desc: payload.endereco ? `${payload.desc} | End: ${payload.endereco}` : payload.desc,
          valor: payload.valor
        })
        .eq('id', osEditando.id);
      if (errBasico) {
        mostrarToast('Erro ao salvar edição da OS.', 'erro');
        return;
      }
    }

    setOsEditando(null);
    mostrarToast('Ordem de Serviço atualizada!');
    if (typeof onAtualizarDados === 'function') onAtualizarDados(true);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className={`font-bold text-base ${temaUnidade.textoDestaque}`}>
          Ordens de Serviço — {infoUnidadeAtual.nome} ({osFiltradasBusca.length})
        </h2>
        <button
          type="button"
          onClick={() => toggleForm('os')}
          className={`${temaUnidade.botaoAtivo} font-bold px-4 py-2.5 rounded-xl text-xs sm:text-sm flex items-center gap-1.5 shadow`}
        >
          {formAberto.os ? <><X size={16} /> Fechar Formulário</> : <><Plus size={16} /> Nova Ordem de Serviço</>}
        </button>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'pendente', label: `Pendentes (${osPendentes.length})` },
            { id: 'concluida', label: `Concluídas (${osConcluidas.length})` },
            { id: 'todas', label: `Todas (${osUnidade.length})` }
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFiltroStatusOS(f.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                filtroStatusOS === f.id ? temaUnidade.botaoAtivo : 'bg-slate-900 text-slate-400 border border-slate-800'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          <input
            type="text"
            placeholder="Buscar OS (cliente, nº, placa, local)..."
            value={buscaOS}
            onChange={(e) => setBuscaOS(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-8 pr-8 py-1.5 text-xs text-slate-200"
          />
          {buscaOS && (
            <button
              type="button"
              onClick={() => setBuscaOS('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
            >
              <X size={14} />
            </button>
          )}
        </div>
      </div>

      {osEditando && (
        <form onSubmit={salvarEdicaoOS} className="bg-slate-900 p-4 rounded-xl border border-amber-500/60 space-y-3 shadow-lg">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <span className="text-xs font-bold uppercase text-amber-400">
              Editando OS Nº {String(osEditando.id).slice(-4)}
            </span>
            <button type="button" onClick={() => setOsEditando(null)} className="text-slate-400 hover:text-white">
              <X size={16} />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <input
              type="text"
              required
              placeholder="Cliente *"
              value={osEditando.cliente}
              onChange={(e) => setOsEditando({ ...osEditando, cliente: e.target.value })}
              className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs"
            />
            <input
              type="tel"
              placeholder="WhatsApp"
              value={osEditando.tel || ''}
              onChange={(e) => setOsEditando({ ...osEditando, tel: e.target.value })}
              className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs"
            />
            <input
              type="text"
              placeholder="Endereço"
              value={osEditando.endereco || ''}
              onChange={(e) => setOsEditando({ ...osEditando, endereco: e.target.value })}
              className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <input
              type="text"
              required
              placeholder="Descrição do serviço *"
              value={osEditando.desc}
              onChange={(e) => setOsEditando({ ...osEditando, desc: e.target.value })}
              className="sm:col-span-2 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs"
            />
            <input
              type="number"
              step="0.01"
              min="0"
              required
              value={osEditando.valor}
              onChange={(e) => setOsEditando({ ...osEditando, valor: e.target.value })}
              className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs font-bold text-amber-400"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setOsEditando(null)} className="bg-slate-800 text-slate-300 px-3.5 py-2 rounded-lg text-xs font-bold">
              Cancelar
            </button>
            <button type="submit" className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 px-4 py-2 rounded-lg text-xs font-bold">
              Salvar Alterações
            </button>
          </div>
        </form>
      )}

      {formAberto.os && (
        <form onSubmit={(e) => criarOS(e, false)} className="bg-slate-900 p-4 rounded-xl border border-slate-700 space-y-3 shadow-lg">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase text-slate-400">Preencher Nova OS</span>
            <div className="flex flex-wrap items-center gap-2">
              <ClienteAutocomplete
                clientes={clientes}
                onSelecionar={(cli) => {
                  setNovaOS({
                    ...novaOS,
                    cliente: cli.nome,
                    tel: cli.tel || '',
                    endereco: cli.endereco || novaOS.endereco
                  });
                  mostrarToast(`Cliente ${cli.nome} preenchido na OS!`);
                }}
              />
              <button
                type="button"
                onClick={() => setModalConfigUnidades(true)}
                className="bg-slate-950 border border-sky-700 text-sky-400 text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1"
              >
                <UserPlus size={13} /> Equipe ({funcionarios.length})
              </button>
            </div>
          </div>

          {clienteFichaOS?.cli && (
            <div className="bg-slate-950 border border-sky-800/60 rounded-lg px-3 py-2 text-[11px] flex flex-wrap items-center justify-between gap-2">
              <div className="space-y-0.5 min-w-0">
                <span className="font-bold text-sky-300 flex items-center gap-1">
                  <History size={12} /> {clienteFichaOS.cli.nome}
                  {clienteFichaOS.fiadoAberto > 0 && (
                    <span className="ml-1.5 bg-purple-950 text-purple-300 border border-purple-600/50 px-1.5 py-0.5 rounded">
                      Fiado: R$ {clienteFichaOS.fiadoAberto.toFixed(2)}
                    </span>
                  )}
                </span>
                {clienteFichaOS.cli.endereco && (
                  <p className="text-slate-300 truncate">End. salvo: {clienteFichaOS.cli.endereco}</p>
                )}
                {clienteFichaOS.ultimo && (
                  <p className="text-slate-400 truncate">
                    Último ({clienteFichaOS.ultimo.data}): {clienteFichaOS.ultimo.desc}
                  </p>
                )}
              </div>
              {clienteFichaOS.cli.endereco && novaOS.endereco !== clienteFichaOS.cli.endereco && (
                <button
                  type="button"
                  onClick={() => setNovaOS({ ...novaOS, endereco: clienteFichaOS.cli.endereco })}
                  className="bg-sky-950 hover:bg-sky-900 text-sky-300 border border-sky-700 px-2.5 py-1 rounded font-bold shrink-0"
                >
                  Usar Endereço Salvo
                </button>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              placeholder="Nome do Cliente *"
              required
              value={novaOS.cliente}
              onChange={(e) => setNovaOS({ ...novaOS, cliente: e.target.value })}
              className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2.5 text-sm"
            />
            <input
              type="tel"
              placeholder="WhatsApp do Cliente (DDD)"
              value={novaOS.tel}
              onChange={(e) => setNovaOS({ ...novaOS, tel: e.target.value })}
              className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2.5 text-sm"
            />
            <input
              type="text"
              placeholder="Endereço / Local do Serviço"
              value={novaOS.endereco}
              onChange={(e) => setNovaOS({ ...novaOS, endereco: e.target.value })}
              className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2.5 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              placeholder="O que será feito (Descrição) *"
              required
              value={novaOS.desc}
              onChange={(e) => setNovaOS({ ...novaOS, desc: e.target.value })}
              className="sm:col-span-2 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2.5 text-sm"
            />
            <input
              type="number"
              step="0.01"
              min="0"
              placeholder="Valor Total (R$) *"
              required
              value={novaOS.valor}
              onChange={(e) => setNovaOS({ ...novaOS, valor: e.target.value })}
              className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2.5 text-sm"
            />
          </div>

          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-2">
            <span className="text-xs font-bold text-amber-400 block">
              Materiais do estoque (Permite vários itens):
            </span>
            <div className="flex flex-col sm:flex-row gap-2">
              <select
                value={itemTempOS.chave_id}
                onChange={(e) => setItemTempOS({ ...itemTempOS, chave_id: e.target.value })}
                className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs"
              >
                <option value="">Selecionar item do estoque...</option>
                {estoqueUnidade.map((item) => (
                  <option key={item.id} value={item.id}>
                    [{item.id}] {item.nome} (Est: {item.qtd})
                  </option>
                ))}
              </select>
              <div className="flex gap-2">
                <input
                  type="number"
                  min="1"
                  value={itemTempOS.qtd}
                  onChange={(e) => setItemTempOS({ ...itemTempOS, qtd: e.target.value })}
                  className="w-20 bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs"
                />
                <button
                  type="button"
                  onClick={adicionarMaterialNaOS}
                  className="bg-slate-800 hover:bg-slate-700 text-amber-400 font-bold px-3 py-2 rounded-lg text-xs border border-slate-700"
                >
                  + Incluir
                </button>
              </div>
            </div>

            {novaOS.itens_usados.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {novaOS.itens_usados.map((m, idx) => (
                  <span key={idx} className="bg-slate-900 border border-amber-500/40 text-amber-300 text-xs px-2.5 py-1 rounded-lg flex items-center gap-1.5">
                    {m.qtd}x {m.nome}
                    <button type="button" onClick={() => removerMaterialDaOS(idx)} className="text-red-400">
                      <X size={13} />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <select
              value={novaOS.funcionario_id}
              onChange={(e) => setNovaOS({ ...novaOS, funcionario_id: e.target.value })}
              className="bg-slate-950 border border-sky-800 rounded-lg px-3 py-2 text-xs text-sky-300 font-bold"
            >
              <option value="">
                {funcionarioPadraoUnidade
                  ? `Funcionário: ${funcionarioPadraoUnidade.nome} (Padrão)`
                  : 'Sem funcionário selecionado'}
              </option>
              {funcionarios.map((f) => (
                <option key={f.id} value={f.id}>
                  Funcionário: {f.nome} ({f.unidade.toUpperCase()})
                </option>
              ))}
            </select>

            <select
              value={novaOS.forma_pgto}
              onChange={(e) => setNovaOS({ ...novaOS, forma_pgto: e.target.value })}
              className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-amber-300 font-semibold"
            >
              <option value="Receber na Entrega (Pix/Cartão)">Pagamento: Receber na Entrega</option>
              <option value="Já Pago Adiantado">Pagamento: Já Pago Adiantado</option>
              <option value="Sinal 50% Pago / Cobrar Restante">Pagamento: Sinal 50% Pago</option>
              <option value="Faturado / Condomínio">Pagamento: Faturado / Condomínio</option>
            </select>

            <select
              value={novaOS.garantia}
              onChange={(e) => setNovaOS({ ...novaOS, garantia: e.target.value })}
              className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-300"
            >
              <option value="90 dias">Garantia: 90 dias</option>
              <option value="6 meses">Garantia: 6 meses</option>
              <option value="1 ano">Garantia: 1 ano</option>
              <option value="Sem garantia">Sem garantia</option>
            </select>

            <input
              type="text"
              placeholder="Placa / Fechadura / Obs"
              value={novaOS.obs_tecnica}
              onChange={(e) => setNovaOS({ ...novaOS, obs_tecnica: e.target.value })}
              className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs"
            />
          </div>

          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5">
              <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                <Camera size={14} /> Foto de Evidência (Estado Final / Garantia)
              </span>
              <p className="text-[11px] text-slate-400">
                Registra como o serviço ficou para resguardar a garantia contra alterações posteriores.
              </p>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <label className="cursor-pointer bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5">
                <Camera size={14} className="text-amber-400" />
                <span>{enviandoFotoForm ? 'Enviando...' : novaOS.foto_evidencia ? 'Trocar Foto' : 'Anexar Foto'}</span>
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handleSelecionarFotoForm}
                  disabled={enviandoFotoForm}
                  className="hidden"
                />
              </label>
              {novaOS.foto_evidencia && (
                <div className="flex items-center gap-2 bg-slate-900 p-1.5 rounded-lg border border-emerald-500/40">
                  <a href={novaOS.foto_evidencia} target="_blank" rel="noreferrer">
                    <img
                      src={novaOS.foto_evidencia}
                      alt="Evidência da OS"
                      className="w-10 h-10 object-cover rounded border border-slate-700"
                    />
                  </a>
                  <button
                    type="button"
                    onClick={() => setNovaOS((prev) => ({ ...prev, foto_evidencia: '' }))}
                    className="text-red-400 hover:text-red-300 p-1"
                    title="Remover foto"
                  >
                    <X size={14} />
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="submit"
              disabled={enviandoFotoForm}
              className={`${temaUnidade.botaoAtivo} font-bold px-5 py-2.5 rounded-lg text-xs sm:text-sm disabled:opacity-50`}
            >
              Salvar OS
            </button>
            <button
              type="button"
              disabled={enviandoFotoForm}
              onClick={() => criarOS(null, true)}
              className="bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold px-4 py-2.5 rounded-lg text-xs sm:text-sm flex items-center gap-1.5 disabled:opacity-50"
            >
              <Send size={15} /> Salvar & Enviar pro Funcionário
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {osFiltradasBusca.map((os) => {
          const listaMat = Array.isArray(os.itens_usados) && os.itens_usados.length > 0
            ? os.itens_usados
            : (os.chave_id ? [{ id: os.chave_id, nome: os.chave_id, qtd: os.qtd_copias }] : []);

          const nomeFuncExibido = os.funcionario_nome || funcionarioPadraoUnidade?.nome || '';
          const fotoAtual = fotoConclusaoPorOS[os.id] || obterFotoOS(os);

          return (
            <div key={os.id} className="bg-slate-900 p-4 rounded-xl border border-slate-800 flex flex-col justify-between space-y-3">
              <div>
                <div className="flex justify-between items-start gap-2">
                  <span className="text-xs font-mono text-slate-400">OS Nº {os.id.toString().slice(-4)} • {os.data}</span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setOsEditando({ ...os })}
                      className="text-amber-400 hover:text-amber-300 bg-slate-950 border border-slate-800 p-1 rounded"
                      title="Editar OS"
                    >
                      <Edit2 size={12} />
                    </button>
                    <span className={`text-xs px-2 py-0.5 rounded font-bold uppercase ${os.status === 'concluida' ? 'bg-emerald-950 text-emerald-400' : 'bg-amber-950 text-amber-400'}`}>
                      {os.status}
                    </span>
                  </div>
                </div>
                <h3 className="font-bold text-base mt-1">{os.cliente}</h3>
                {os.tel && <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1"><Phone size={11} /> {os.tel}</p>}
                {os.endereco && <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1"><MapPin size={11} /> {os.endereco}</p>}
                <p className="text-sm text-slate-200 mt-1.5">{os.desc}</p>
                <div className="flex flex-wrap gap-2 mt-1.5">
                  {os.forma_pgto && <span className="text-[11px] text-amber-300 font-medium">Pgto: {os.forma_pgto}</span>}
                  {nomeFuncExibido && <span className="text-[11px] text-sky-400 font-bold">Resp: {nomeFuncExibido}</span>}
                </div>
                {listaMat.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {listaMat.map((m, i) => (
                      <span key={i} className="text-[11px] bg-slate-800 text-amber-300 px-2 py-0.5 rounded">
                        {m.qtd}x {m.nome || m.id}
                      </span>
                    ))}
                  </div>
                )}

                {fotoAtual && (
                  <div className="mt-2.5 flex items-center gap-2.5 bg-slate-950/90 p-2 rounded-lg border border-slate-800">
                    <a href={fotoAtual} target="_blank" rel="noreferrer" className="shrink-0">
                      <img
                        src={fotoAtual}
                        alt={`Evidência OS ${String(os.id).slice(-4)}`}
                        className="w-12 h-12 object-cover rounded border border-slate-700"
                      />
                    </a>
                    <div className="min-w-0">
                      <span className="text-[11px] font-bold text-emerald-400 block">Evidência de Garantia</span>
                      <a
                        href={fotoAtual}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[11px] text-sky-400 underline truncate block"
                      >
                        Abrir foto em tamanho real
                      </a>
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-2 border-t border-slate-800 pt-3">
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <span className="font-bold text-base text-amber-400">R$ {Number(os.valor).toFixed(2)}</span>
                  <div className="flex flex-wrap gap-1.5">
                    {os.status !== 'concluida' && (
                      <label className="cursor-pointer bg-slate-800 hover:bg-slate-700 text-amber-300 text-xs font-bold px-2.5 py-1.5 rounded-lg flex items-center gap-1 border border-slate-700">
                        <Camera size={13} />
                        <span>{concluindoFotoId === os.id ? 'Enviando...' : fotoAtual ? 'Foto OK' : 'Foto Final'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          capture="environment"
                          onChange={(e) => handleSelecionarFotoConclusao(os.id, e)}
                          disabled={concluindoFotoId === os.id}
                          className="hidden"
                        />
                      </label>
                    )}
                    {os.tel && (
                      <button
                        type="button"
                        onClick={() => chamarClienteOSWhatsApp(os)}
                        className="bg-slate-800 hover:bg-slate-700 text-emerald-400 text-xs font-bold px-2.5 py-1.5 rounded-lg flex items-center gap-1 border border-slate-700"
                        title="Abrir conversa com o cliente"
                      >
                        <MessageCircle size={13} /> Cliente
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => enviarDiretoParaFuncionario('os', { ...os, foto_evidencia: fotoAtual })}
                      className="bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1.5 shadow"
                    >
                      <Send size={13} /> Enviar p/ {nomeFuncExibido || 'Funcionário'}
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  {os.status !== 'concluida' ? (
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        disabled={concluindoFotoId === os.id}
                        onClick={() => finalizarOSComEvidencia(os, 'Pix')}
                        className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold px-3 py-2 rounded-lg flex items-center gap-1 disabled:opacity-50"
                      >
                        <CheckCircle size={13} /> Concluir (Pago)
                      </button>
                      <button
                        type="button"
                        disabled={concluindoFotoId === os.id}
                        onClick={() => finalizarOSComEvidencia(os, 'A Receber (Fiado)')}
                        className="bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold px-3 py-2 rounded-lg disabled:opacity-50"
                      >
                        Fiado
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => reabrirOS(os)}
                        className="bg-slate-800 hover:bg-slate-700 text-amber-300 text-xs font-semibold px-2.5 py-2 rounded-lg flex items-center gap-1 border border-slate-700"
                        title="Reabrir OS como pendente"
                      >
                        <RotateCcw size={13} /> Reabrir
                      </button>
                      <button
                        type="button"
                        onClick={() => setComprovanteAtivo({
                          origem: `OS Nº ${os.id.toString().slice(-4)}`,
                          cliente: os.cliente,
                          tel: os.tel || '',
                          itensTexto: `- ${os.desc}`,
                          total: os.valor,
                          forma: 'Pix',
                          garantia: '90 dias',
                          fotoEvidencia: fotoAtual,
                          unidade: os.unidade || unidadeOperacional
                        })}
                        className="bg-slate-800 hover:bg-slate-700 text-emerald-400 text-xs font-semibold px-3 py-2 rounded-lg flex items-center gap-1"
                      >
                        <Share2 size={13} /> Comprovante
                      </button>
                      <button
                        type="button"
                        onClick={() => abrirPortalNFSe({ cliente: os.cliente, desc: os.desc, valor: os.valor })}
                        className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-3 py-2 rounded-lg flex items-center gap-1"
                        title="Copia os dados e abre o portal oficial da NFS-e"
                      >
                        <Receipt size={13} /> NFS-e
                      </button>
                    </div>
                  )}
                  <button type="button" onClick={() => excluirOS(os.id)} className="text-red-400 hover:text-red-300 p-2">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}