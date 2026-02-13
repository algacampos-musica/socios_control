
import React, { useState, useRef } from 'react';
import { Participant } from '../types';
import * as XLSX from 'xlsx';

interface AdminProps {
  participants: Participant[];
  onAddParticipant: (p: Participant) => void;
  onUpdateParticipant: (p: Participant) => void;
  onImportParticipants: (newList: Participant[]) => void;
  onDeleteParticipant: (id: string) => void;
  onExit?: () => void;
}

const Admin: React.FC<AdminProps> = ({ participants, onAddParticipant, onUpdateParticipant, onImportParticipants, onDeleteParticipant, onExit }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [editingParticipant, setEditingParticipant] = useState<Participant | null>(null);
  const [participantToDelete, setParticipantToDelete] = useState<Participant | null>(null);
  const [isImporting, setIsImporting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ text: string, type: 'success' | 'error' | 'info' } | null>(null);
  const [pendingImport, setPendingImport] = useState<Participant[] | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const showStatus = (text: string, type: 'success' | 'error' | 'info' = 'info') => {
    setStatusMsg({ text, type });
    if (type !== 'info') setTimeout(() => setStatusMsg(null), 5000);
  };

  const formatCurrency = (val?: number) => {
    return (val || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  };

  const parseValue = (val: any) => {
    if (val === undefined || val === null || val === "") return 0;
    if (typeof val === 'number') return val;
    let s = String(val).replace(/R\$/g, "").replace(/\s/g, "").trim();
    if (s.includes(".") && s.includes(",")) s = s.replace(/\./g, "").replace(",", ".");
    else if (s.includes(",")) s = s.replace(",", ".");
    const n = parseFloat(s);
    return isNaN(n) ? 0 : n;
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsImporting(true);
    showStatus("Analisando planilha...", "info");

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const data = evt.target?.result;
        const workbook = XLSX.read(data, { type: 'array' });
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: "" }) as any[][];

        if (rows.length < 1) {
          showStatus("Planilha vazia!", "error");
          return;
        }

        let headerIdx = -1;
        for (let i = 0; i < Math.min(rows.length, 20); i++) {
          const rowValues = rows[i].map(v => String(v).toLowerCase().trim());
          if (rowValues.includes("nome") || rowValues.includes("cpf") || rowValues.includes("socio") || rowValues.includes("vidas")) {
            headerIdx = i;
            break;
          }
        }

        if (headerIdx === -1) headerIdx = 0;

        const headers = rows[headerIdx].map(h => String(h).toLowerCase().trim());
        const bodyRows = rows.slice(headerIdx + 1);

        const imported: Participant[] = bodyRows.map((row, idx): Participant | null => {
          if (!row || row.length === 0) return null;

          const getVal = (keys: string[]) => {
            const colIdx = headers.findIndex(h => keys.some(k => h.includes(k)));
            return colIdx !== -1 ? row[colIdx] : undefined;
          };

          const name = String(getVal(["nome", "socio", "name"]) || "").trim();
          const cpfRaw = String(getVal(["cpf", "documento", "id"]) || "").replace(/\D/g, "");

          if (!name && !cpfRaw) return null;

          return {
            id: `imp-${Date.now()}-${idx}-${Math.random().toString(36).substr(2, 4)}`,
            name: name || "Sócio Sem Nome",
            cpf: cpfRaw,
            email: String(getVal(["email", "mail"]) || "").trim(),
            numVidas: Math.floor(parseValue(getVal(["vidas", "quantidade", "qtd"]))),
            margem: String(getVal(["margem", "limite"]) || "").trim(),
            valorAverb: parseValue(getVal(["averbado", "averb"])),
            valorBoleto: parseValue(getVal(["boleto", "valorboleto"])),
            telefone: String(getVal(["telefone", "celular", "fone"]) || "").trim(),
            birthDate: "",
            registrationDate: new Date().toISOString(),
            isProfileComplete: false
          };
        }).filter((p): p is Participant => p !== null);

        if (imported.length > 0) {
          setPendingImport(imported);
          setStatusMsg(null);
        } else {
          showStatus("Não encontrei dados válidos nas linhas da planilha.", "error");
        }
      } catch (err) {
        showStatus("Erro ao abrir arquivo.", "error");
      } finally {
        setIsImporting(false);
        if (fileInputRef.current) fileInputRef.current.value = "";
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const confirmImport = () => {
    if (pendingImport) {
      const currentCPFs = new Set(participants.map(p => p.cpf.replace(/\D/g, "")));
      const seenInBatch = new Set();
      
      const newItems = pendingImport.filter(p => {
        const clean = p.cpf.replace(/\D/g, "");
        if (clean && (currentCPFs.has(clean) || seenInBatch.has(clean))) return false;
        if (clean) seenInBatch.add(clean);
        return true;
      });

      if (newItems.length === 0) {
        showStatus("Nenhum sócio novo detectado.", "info");
      } else {
        onImportParticipants([...participants, ...newItems]);
        showStatus(`${newItems.length} sócios importados com sucesso!`, "success");
      }
      setPendingImport(null);
    }
  };

  const filteredParticipants = participants.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.cpf.includes(searchTerm.replace(/\D/g, ''))
  );

  return (
    <div className="space-y-6 pb-20">
      {statusMsg && (
        <div className={`fixed top-20 right-6 z-[200] p-4 rounded-2xl shadow-2xl border flex items-center gap-3 animate-in fade-in slide-in-from-right-4 ${
          statusMsg.type === 'success' ? 'bg-emerald-900 border-emerald-500 text-emerald-200' :
          statusMsg.type === 'error' ? 'bg-rose-900 border-rose-500 text-rose-200' :
          'bg-blue-900 border-blue-500 text-blue-100'
        }`}>
          <span>{statusMsg.type === 'success' ? '✅' : statusMsg.type === 'error' ? '❌' : 'ℹ️'}</span>
          <p className="font-bold text-sm">{statusMsg.text}</p>
        </div>
      )}

      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
        <div className="flex items-center gap-4">
          {onExit && (
            <button 
              onClick={onExit}
              className="w-10 h-10 flex items-center justify-center bg-slate-800 hover:bg-slate-700 rounded-full border border-slate-700 transition-colors"
              title="Voltar ao Login"
            >
              ⬅️
            </button>
          )}
          <div>
            <h2 className="text-4xl font-black text-white tracking-tight">Sócios</h2>
            <p className="text-slate-500 text-sm">Gerenciamento de {participants.length} cadastros</p>
          </div>
        </div>
        
        <div className="flex flex-wrap gap-3">
          <button 
            onClick={() => {
              const data = [{"Nome": "Fulano de Tal", "CPF": "12345678901", "Vidas": 2, "Margem": "1500,00", "Averbado": 300, "Boleto": 150, "Telefone": "11999999999", "Email": "fulano@email.com"}];
              const ws = XLSX.utils.json_to_sheet(data);
              const wb = XLSX.utils.book_new();
              XLSX.utils.book_append_sheet(wb, ws, "Modelo");
              XLSX.writeFile(wb, "modelo_socios_completo.xlsx");
            }} 
            className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-4 py-3 rounded-xl font-bold text-xs border border-slate-700 active:scale-95"
          >
            📥 Baixar Modelo
          </button>
          
          <input type="file" ref={fileInputRef} onChange={handleFileUpload} accept=".xlsx, .xls" className="hidden" />
          
          <button 
            disabled={isImporting}
            onClick={() => fileInputRef.current?.click()}
            className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-3 rounded-xl font-black text-sm shadow-lg disabled:opacity-50 transition-all active:scale-95"
          >
            {isImporting ? '⌛ PROCESSANDO...' : '📊 IMPORTAR PLANILHA'}
          </button>
        </div>
      </div>

      <div className="bg-slate-900/50 border border-slate-800 rounded-3xl p-6 backdrop-blur-sm shadow-xl">
        <input 
          type="text" 
          placeholder="Buscar sócio por nome ou CPF..." 
          className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-6 py-4 text-white mb-6 focus:ring-2 focus:ring-blue-600 outline-none transition-all shadow-inner"
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
        />

        <div className="overflow-x-auto rounded-2xl border border-slate-800 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent">
          <table className="w-full text-left min-w-[1000px]">
            <thead className="bg-slate-900 text-slate-500 text-[10px] font-black uppercase tracking-widest border-b border-slate-800">
              <tr>
                <th className="px-6 py-5">Nome</th>
                <th className="px-6 py-5">CPF</th>
                <th className="px-6 py-5">Telefone</th>
                <th className="px-6 py-5">Vidas</th>
                <th className="px-6 py-5">Margem</th>
                <th className="px-6 py-5">Averbado</th>
                <th className="px-6 py-5">Boleto</th>
                <th className="px-6 py-5 text-center">Senha</th>
                <th className="px-6 py-5 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {filteredParticipants.map(p => (
                <tr key={p.id} className="hover:bg-blue-600/5 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="font-bold text-slate-100 group-hover:text-blue-400">{p.name}</div>
                    <div className="text-[10px] text-slate-500 truncate max-w-[150px]">{p.email}</div>
                  </td>
                  <td className="px-6 py-4 font-mono text-slate-400 text-xs">
                    {p.cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4")}
                  </td>
                  <td className="px-6 py-4 text-slate-300 text-xs">{p.telefone || '-'}</td>
                  <td className="px-6 py-4 text-center">
                    <span className="bg-slate-800 text-slate-300 px-2 py-1 rounded-lg text-[10px] font-bold">
                      {p.numVidas || 0}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-emerald-400 font-bold text-xs">{p.margem || '-'}</td>
                  <td className="px-6 py-4 text-blue-400 font-bold text-xs">{formatCurrency(p.valorAverb)}</td>
                  <td className="px-6 py-4 text-amber-400 font-bold text-xs">{formatCurrency(p.valorBoleto)}</td>
                  <td className="px-6 py-4 text-center">
                    {p.password ? (
                      <span className="text-[9px] bg-emerald-500/10 text-emerald-500 px-2 py-1 rounded-full font-black uppercase flex items-center gap-1 justify-center">
                        <span className="w-1 h-1 bg-emerald-500 rounded-full animate-pulse"></span> OK
                      </span>
                    ) : (
                      <span className="text-[9px] bg-slate-800 text-slate-500 px-2 py-1 rounded-full font-black uppercase">PENDENTE</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => setEditingParticipant(p)} className="p-2 text-slate-400 hover:text-blue-400 hover:bg-blue-500/10 rounded-lg transition-all" title="Editar">✏️</button>
                      <button onClick={() => setParticipantToDelete(p)} className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 rounded-lg transition-all" title="Excluir">🗑️</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {participantToDelete && (
        <div className="fixed inset-0 z-[400] flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-xl animate-in fade-in duration-300">
          <div className="bg-slate-900 border border-rose-500/30 w-full max-w-md rounded-[40px] p-8 text-center shadow-2xl">
            <div className="w-16 h-16 bg-rose-500/10 text-rose-500 rounded-full flex items-center justify-center mx-auto mb-6 text-3xl">⚠️</div>
            <h3 className="text-2xl font-black text-white mb-2">Confirmar Exclusão?</h3>
            <p className="text-slate-400 mb-8 leading-relaxed">
              Você está prestes a remover o sócio <span className="text-white font-bold">{participantToDelete.name}</span>. Esta ação não poderá ser desfeita.
            </p>
            <div className="flex gap-4">
              <button onClick={() => setParticipantToDelete(null)} className="flex-1 py-4 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-2xl uppercase text-[10px] transition-colors">Cancelar</button>
              <button onClick={() => { onDeleteParticipant(participantToDelete.id); setParticipantToDelete(null); showStatus("Sócio removido.", "success"); }} className="flex-1 py-4 bg-rose-600 hover:bg-rose-500 text-white font-black rounded-2xl shadow-xl uppercase text-[10px] transition-all">Sim, Excluir</button>
            </div>
          </div>
        </div>
      )}

      {pendingImport && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center p-4 bg-slate-950/95 backdrop-blur-xl animate-in fade-in zoom-in-95">
          <div className="bg-slate-900 border border-emerald-500/30 w-full max-w-2xl rounded-[40px] p-8 sm:p-12 shadow-2xl">
            <div className="text-center mb-8">
              <div className="w-20 h-20 bg-emerald-500/10 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6 text-4xl">📊</div>
              <h3 className="text-3xl font-black text-white mb-2">Importar Sócios</h3>
              <p className="text-slate-400">Encontramos <span className="text-emerald-400 font-bold">{pendingImport.length} registros</span> válidos na sua planilha.</p>
            </div>
            
            <div className="max-h-48 overflow-y-auto bg-slate-950/50 rounded-2xl p-4 mb-8 border border-slate-800 scrollbar-thin scrollbar-thumb-slate-800">
               {pendingImport.slice(0, 50).map((p, i) => (
                 <div key={i} className="text-[10px] text-slate-400 py-2 border-b border-slate-800/50 last:border-0 flex justify-between">
                   <span className="font-bold text-slate-300 uppercase">{p.name}</span>
                   <span className="font-mono">{p.cpf}</span>
                 </div>
               ))}
               {pendingImport.length > 50 && <div className="text-center text-[9px] text-slate-600 mt-4">... e outros {pendingImport.length - 50} sócios.</div>}
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <button onClick={() => setPendingImport(null)} className="flex-1 py-5 bg-slate-800 text-slate-400 font-bold rounded-2xl uppercase text-xs">Descartar</button>
              <button onClick={confirmImport} className="flex-1 py-5 bg-emerald-600 text-white font-black rounded-2xl shadow-xl uppercase text-xs transition-all hover:bg-emerald-500">🚀 Confirmar Importação</button>
            </div>
          </div>
        </div>
      )}

      {editingParticipant && (
        <div className="fixed inset-0 z-[250] flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md overflow-y-auto">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-2xl rounded-[40px] p-8 sm:p-10 shadow-2xl my-8">
            <h3 className="text-2xl font-black text-white mb-8 border-l-4 border-blue-600 pl-4">Editar Cadastro</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Nome do Sócio</label>
                <input className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-blue-600 outline-none" value={editingParticipant.name} onChange={e => setEditingParticipant({...editingParticipant, name: e.target.value})} />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">CPF</label>
                <input className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-blue-600 outline-none" value={editingParticipant.cpf} onChange={e => setEditingParticipant({...editingParticipant, cpf: e.target.value})} />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">E-mail</label>
                <input className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-blue-600 outline-none" value={editingParticipant.email} onChange={e => setEditingParticipant({...editingParticipant, email: e.target.value})} />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Telefone</label>
                <input className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-blue-600 outline-none" value={editingParticipant.telefone || ''} onChange={e => setEditingParticipant({...editingParticipant, telefone: e.target.value})} />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Número de Vidas</label>
                <input type="number" className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-blue-600 outline-none" value={editingParticipant.numVidas || 0} onChange={e => setEditingParticipant({...editingParticipant, numVidas: parseInt(e.target.value) || 0})} />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Margem Disponível</label>
                <input className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-blue-600 outline-none" value={editingParticipant.margem || ''} onChange={e => setEditingParticipant({...editingParticipant, margem: e.target.value})} />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Valor Averbado (R$)</label>
                <input type="number" step="0.01" className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-blue-600 outline-none" value={editingParticipant.valorAverb || 0} onChange={e => setEditingParticipant({...editingParticipant, valorAverb: parseFloat(e.target.value) || 0})} />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Valor Boleto (R$)</label>
                <input type="number" step="0.01" className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-blue-600 outline-none" value={editingParticipant.valorBoleto || 0} onChange={e => setEditingParticipant({...editingParticipant, valorBoleto: parseFloat(e.target.value) || 0})} />
              </div>
            </div>
            <div className="flex gap-4 mt-10">
              <button onClick={() => setEditingParticipant(null)} className="flex-1 py-4 bg-slate-800 rounded-2xl text-white font-bold uppercase text-[10px] transition-colors hover:bg-slate-700 active:scale-95">Voltar</button>
              <button onClick={() => { onUpdateParticipant(editingParticipant); setEditingParticipant(null); showStatus("Dados salvos com sucesso!", "success"); }} className="flex-1 py-4 bg-blue-600 rounded-2xl text-white font-black uppercase text-[10px] transition-all hover:bg-blue-500 shadow-xl shadow-blue-900/40 active:scale-95">Salvar Alterações</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Admin;
