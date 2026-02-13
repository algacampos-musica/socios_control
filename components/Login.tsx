
import React, { useState } from 'react';
import { Participant } from '../types';

interface LoginProps {
  participants: Participant[];
  onLoginSuccess: (user: Participant) => void;
}

const Login: React.FC<LoginProps> = ({ participants, onLoginSuccess }) => {
  const [step, setStep] = useState<'cpf' | 'auth'>('cpf');
  const [cpf, setCpf] = useState('');
  const [password, setPassword] = useState('');
  const [targetUser, setTargetUser] = useState<Participant | null>(null);
  const [error, setError] = useState('');

  const handleCpfSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const found = participants.find(p => p.cpf === cpf.replace(/\D/g, ''));
    
    if (found) {
      setTargetUser(found);
      setStep('auth');
    } else {
      setError('CPF não encontrado na lista de participantes.');
    }
  };

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (targetUser) {
      if (!targetUser.password) {
        // Primeiro acesso: Cria senha
        const updated = { ...targetUser, password, isProfileComplete: true };
        onLoginSuccess(updated);
      } else {
        // Login normal
        if (targetUser.password === password) {
          onLoginSuccess(targetUser);
        } else {
          setError('Senha incorreta.');
        }
      }
    }
  };

  return (
    <div className="max-w-md mx-auto mt-10">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl">
        <h2 className="text-2xl font-bold mb-2 text-center">
          {step === 'cpf' ? 'Boas-vindas!' : (targetUser?.password ? 'Entrar' : 'Definir Senha')}
        </h2>
        <p className="text-slate-400 text-sm text-center mb-8">
          {step === 'cpf' 
            ? 'Insira seu CPF para acessar seus dados.' 
            : `Olá, ${targetUser?.name.split(' ')[0]}. ${targetUser?.password ? 'Digite sua senha.' : 'Como é seu primeiro acesso, crie uma senha.'}`}
        </p>

        {step === 'cpf' ? (
          <form onSubmit={handleCpfSubmit} className="space-y-4">
            <input
              type="text"
              placeholder="CPF (apenas números)"
              value={cpf}
              onChange={(e) => setCpf(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-600 transition-all"
              maxLength={11}
              required
            />
            <button className="w-full bg-blue-600 hover:bg-blue-500 py-3 rounded-xl font-bold transition-all shadow-lg shadow-blue-900/20">
              Continuar
            </button>
          </form>
        ) : (
          <form onSubmit={handleAuthSubmit} className="space-y-4">
            <input
              type="password"
              placeholder="Sua senha"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-600 transition-all"
              required
            />
            <button className="w-full bg-blue-600 hover:bg-blue-500 py-3 rounded-xl font-bold transition-all shadow-lg shadow-blue-900/20">
              {targetUser?.password ? 'Entrar' : 'Salvar e Acessar'}
            </button>
            <button 
              type="button"
              onClick={() => setStep('cpf')}
              className="w-full text-slate-500 text-sm hover:text-slate-300 transition-colors"
            >
              Voltar
            </button>
          </form>
        )}

        {error && (
          <div className="mt-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-500 text-xs text-center">
            {error}
          </div>
        )}
      </div>
    </div>
  );
};

export default Login;
