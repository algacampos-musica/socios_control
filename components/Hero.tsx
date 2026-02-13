
import React from 'react';

interface HeroProps {
  onStart: () => void;
}

const Hero: React.FC<HeroProps> = ({ onStart }) => {
  return (
    <div className="relative overflow-hidden pt-16 pb-20 lg:pt-32 lg:pb-32">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full -z-10 opacity-20 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-blue-500 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-indigo-600 rounded-full blur-[100px]" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight mb-6">
          Sim, nós conseguimos fazer um <br />
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-400">
            App Incrível juntos.
          </span>
        </h1>
        <p className="max-w-2xl mx-auto text-lg text-slate-400 mb-10 leading-relaxed">
          Você tem a ideia, eu tenho a inteligência artificial para planejar a arquitetura, 
          definir funcionalidades e gerar o código base para o seu próximo sucesso mobile ou web.
        </p>
        
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <button 
            onClick={onStart}
            className="w-full sm:w-auto px-8 py-4 bg-blue-600 hover:bg-blue-500 rounded-xl font-bold text-lg shadow-xl transition-transform hover:scale-105"
          >
            Começar meu Projeto
          </button>
          <button className="w-full sm:w-auto px-8 py-4 border border-slate-700 hover:border-slate-600 rounded-xl font-bold text-lg text-slate-300 transition-colors">
            Ver Exemplos
          </button>
        </div>

        <div className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-8 opacity-60">
          <div className="flex flex-col items-center">
            <span className="text-2xl mb-2">📱</span>
            <span className="text-sm font-medium">Mobile-First</span>
          </div>
          <div className="flex flex-col items-center">
            <span className="text-2xl mb-2">⚡</span>
            <span className="text-sm font-medium">Performance</span>
          </div>
          <div className="flex flex-col items-center">
            <span className="text-2xl mb-2">🎨</span>
            <span className="text-sm font-medium">Modern UI</span>
          </div>
          <div className="flex flex-col items-center">
            <span className="text-2xl mb-2">🤖</span>
            <span className="text-sm font-medium">IA Powered</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Hero;
