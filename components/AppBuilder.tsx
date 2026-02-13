
import React, { useState } from 'react';
import { generateAppProposal } from '../services/geminiService';
import { AppProposal } from '../types';

const AppBuilder: React.FC = () => {
  const [idea, setIdea] = useState('');
  const [loading, setLoading] = useState(false);
  const [proposal, setProposal] = useState<AppProposal | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!idea.trim()) return;

    setLoading(true);
    setError(null);
    try {
      const result = await generateAppProposal(idea);
      setProposal(result);
    } catch (err) {
      console.error(err);
      setError("Ocorreu um erro ao processar sua ideia. Verifique sua conexão e tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      <div className="bg-slate-800/50 border border-slate-700 rounded-3xl p-6 sm:p-10">
        <div className="mb-8">
          <h2 className="text-2xl sm:text-3xl font-bold mb-4">Descreva seu App</h2>
          <p className="text-slate-400">
            Diga-me o que o seu aplicativo faz, quem ele ajuda e qual o seu principal diferencial.
          </p>
        </div>

        <form onSubmit={handleGenerate} className="space-y-6">
          <textarea
            value={idea}
            onChange={(e) => setIdea(e.target.value)}
            placeholder="Ex: Um app de delivery de comida caseira focado em produtores locais com sistema de assinaturas..."
            className="w-full h-40 bg-slate-900 border border-slate-700 rounded-2xl p-4 text-white placeholder-slate-600 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all resize-none"
            disabled={loading}
          />
          <button
            type="submit"
            disabled={loading || !idea.trim()}
            className={`w-full py-4 rounded-xl font-bold text-lg transition-all flex items-center justify-center space-x-2 ${
              loading || !idea.trim() 
                ? 'bg-slate-700 text-slate-400 cursor-not-allowed' 
                : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-lg'
            }`}
          >
            {loading ? (
              <>
                <svg className="animate-spin h-5 w-5 mr-3 text-white" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                <span>Processando Ideia...</span>
              </>
            ) : (
              <span>Gerar Estrutura do App</span>
            )}
          </button>
        </form>

        {error && (
          <div className="mt-6 p-4 bg-red-900/20 border border-red-500/50 rounded-xl text-red-400">
            {error}
          </div>
        )}
      </div>

      {proposal && (
        <div className="mt-12 space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
              <section className="bg-slate-800/30 rounded-2xl p-6 border border-slate-700">
                <h3 className="text-xl font-bold mb-4 flex items-center">
                  <span className="mr-2">💡</span> Conceito e Público
                </h3>
                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-semibold text-blue-400 uppercase tracking-wider">Nome Sugerido</h4>
                    <p className="text-2xl font-bold">{proposal.name}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-blue-400 uppercase tracking-wider">Resumo do Conceito</h4>
                    <p className="text-slate-300 leading-relaxed">{proposal.concept}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-blue-400 uppercase tracking-wider">Público Alvo</h4>
                    <p className="text-slate-300">{proposal.targetAudience}</p>
                  </div>
                </div>
              </section>

              <section className="bg-slate-800/30 rounded-2xl p-6 border border-slate-700">
                <h3 className="text-xl font-bold mb-6 flex items-center">
                  <span className="mr-2">⭐</span> Funcionalidades Principais
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {proposal.features.map((feature, idx) => (
                    <div key={idx} className="p-4 bg-slate-900 rounded-xl border border-slate-800 hover:border-blue-500/50 transition-colors">
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-bold text-white">{feature.title}</h4>
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                          feature.complexity === 'Low' ? 'bg-green-500/10 text-green-500' :
                          feature.complexity === 'Medium' ? 'bg-yellow-500/10 text-yellow-500' :
                          'bg-red-500/10 text-red-500'
                        }`}>
                          {feature.complexity}
                        </span>
                      </div>
                      <p className="text-sm text-slate-400 leading-snug">{feature.description}</p>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            <aside className="space-y-8">
              <section className="bg-slate-800/30 rounded-2xl p-6 border border-slate-700">
                <h3 className="text-xl font-bold mb-4 flex items-center">
                  <span className="mr-2">🛠️</span> Stack Recomendada
                </h3>
                <div className="flex flex-wrap gap-2">
                  {proposal.stack.map((item, idx) => (
                    <span key={idx} className="px-3 py-1 bg-blue-900/30 border border-blue-500/30 rounded-lg text-sm text-blue-300">
                      {item}
                    </span>
                  ))}
                </div>
              </section>

              <section className="bg-slate-800/30 rounded-2xl p-6 border border-slate-700">
                <h3 className="text-xl font-bold mb-4 flex items-center">
                  <span className="mr-2">📅</span> Roadmap de Desenvolvimento
                </h3>
                <div className="space-y-6">
                  {proposal.roadmap.map((step, idx) => (
                    <div key={idx} className="relative pl-6 before:absolute before:left-0 before:top-2 before:w-2 before:h-2 before:bg-blue-500 before:rounded-full before:z-10 after:absolute after:left-[3px] after:top-4 after:w-[2px] after:h-full after:bg-slate-700 last:after:hidden">
                      <h4 className="font-bold text-white mb-2">{step.phase}</h4>
                      <ul className="text-sm text-slate-400 space-y-1">
                        {step.tasks.map((task, tIdx) => (
                          <li key={tIdx}>• {task}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </section>
            </aside>
          </div>
          
          <div className="text-center pb-10">
            <button className="px-10 py-4 bg-green-600 hover:bg-green-500 text-white font-bold rounded-xl shadow-lg transition-transform hover:scale-105">
              Baixar Documentação do Projeto
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AppBuilder;
