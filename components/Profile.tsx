
import React, { useState } from 'react';
import { Participant } from '../types';

interface ProfileProps {
  user: Participant;
  onUpdate: (user: Participant) => void;
}

const Profile: React.FC<ProfileProps> = ({ user, onUpdate }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState(user);
  const [message, setMessage] = useState('');

  const formatCurrency = (val?: number) => {
    return (val || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdate(formData);
    setIsEditing(false);
    setMessage('Perfil atualizado com sucesso!');
    setTimeout(() => setMessage(''), 3000);
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold">Olá, {user.name.split(' ')[0]}</h1>
          <p className="text-slate-500">Confira e atualize seus dados cadastrais e financeiros.</p>
        </div>
        <button 
          onClick={() => setIsEditing(!isEditing)}
          className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${
            isEditing ? 'bg-slate-800 text-white' : 'bg-blue-600 text-white shadow-lg shadow-blue-900/40 hover:bg-blue-500'
          }`}
        >
          {isEditing ? 'Cancelar' : '⚙️ Editar Meus Dados'}
        </button>
      </div>

      {message && (
        <div className="mb-6 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl text-emerald-500 text-sm font-medium animate-bounce">
          ✨ {message}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-[32px] p-8 shadow-2xl overflow-hidden relative">
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/10 blur-[60px] -z-0"></div>
            
            {isEditing ? (
              <form onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-6 relative z-10">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Nome Completo</label>
                  <input 
                    type="text" 
                    value={formData.name}
                    onChange={e => setFormData({...formData, name: e.target.value})}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-600 outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">E-mail</label>
                  <input 
                    type="email" 
                    value={formData.email}
                    onChange={e => setFormData({...formData, email: e.target.value})}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-600 outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Telefone</label>
                  <input 
                    type="text" 
                    value={formData.telefone}
                    onChange={e => setFormData({...formData, telefone: e.target.value})}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-600 outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Data Nascimento</label>
                  <input 
                    type="date" 
                    value={formData.birthDate}
                    onChange={e => setFormData({...formData, birthDate: e.target.value})}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-600 outline-none"
                  />
                </div>
                <div className="sm:col-span-2 pt-4">
                  <button className="w-full bg-blue-600 hover:bg-blue-500 text-white py-4 rounded-2xl font-black text-lg transition-all shadow-xl shadow-blue-900/40">
                    SALVAR ATUALIZAÇÕES
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-10 relative z-10">
                <section>
                  <h3 className="text-xs font-black text-blue-500 uppercase tracking-widest mb-6">Informações Pessoais</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                    <div>
                      <p className="text-[10px] text-slate-500 uppercase font-bold mb-1">Nome</p>
                      <p className="text-lg font-medium">{user.name}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-500 uppercase font-bold mb-1">CPF</p>
                      <p className="text-lg font-mono text-slate-300">{user.cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4")}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-500 uppercase font-bold mb-1">Telefone</p>
                      <p className="text-lg font-medium">{user.telefone || '(Não informado)'}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-500 uppercase font-bold mb-1">E-mail</p>
                      <p className="text-lg font-medium">{user.email || '(Não informado)'}</p>
                    </div>
                  </div>
                </section>

                <section className="pt-10 border-t border-slate-800">
                  <h3 className="text-xs font-black text-emerald-500 uppercase tracking-widest mb-6">Dados Financeiros</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
                    <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800">
                      <p className="text-[9px] text-slate-500 uppercase font-bold mb-1">Margem</p>
                      <p className="text-xl font-black text-emerald-400">{user.margem || '-'}</p>
                    </div>
                    <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800">
                      <p className="text-[9px] text-slate-500 uppercase font-bold mb-1">Vlr Averbado</p>
                      <p className="text-xl font-black text-blue-400">{formatCurrency(user.valorAverb)}</p>
                    </div>
                    <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800">
                      <p className="text-[9px] text-slate-500 uppercase font-bold mb-1">Vlr Boleto</p>
                      <p className="text-xl font-black text-amber-400">{formatCurrency(user.valorBoleto)}</p>
                    </div>
                  </div>
                </section>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-[32px] p-8 shadow-2xl text-white">
            <h3 className="font-black text-2xl mb-2">Plano de Vidas</h3>
            <p className="text-blue-100 text-sm mb-6 opacity-80">Informações sobre o contrato ativo.</p>
            <div className="flex items-end gap-2 mb-8">
              <span className="text-6xl font-black leading-none">{user.numVidas || 0}</span>
              <span className="text-lg font-bold uppercase tracking-widest mb-1">Vidas</span>
            </div>
            <div className="space-y-4 pt-6 border-t border-white/20">
              <div className="flex justify-between text-xs">
                <span className="opacity-60 uppercase font-bold">Início do contrato</span>
                <span className="font-medium">{new Date(user.registrationDate).toLocaleDateString('pt-BR')}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="opacity-60 uppercase font-bold">Status</span>
                <span className="bg-white/20 px-2 py-0.5 rounded-full font-black uppercase text-[10px]">Ativo</span>
              </div>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-[32px] p-6 text-center">
            <p className="text-[10px] text-slate-500 uppercase font-bold mb-2">Último Acesso</p>
            <p className="text-sm font-medium text-slate-300">
              {user.lastAccess ? new Date(user.lastAccess).toLocaleString('pt-BR') : 'Primeiro acesso agora'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
