
import React from 'react';
import { AppSection } from '../types';

interface HeaderProps {
  currentSection: AppSection;
  onNavigate: (section: AppSection) => void;
}

const Header: React.FC<HeaderProps> = ({ currentSection, onNavigate }) => {
  return (
    <header className="sticky top-0 z-50 bg-slate-900/80 backdrop-blur-md border-b border-slate-800 px-4 py-3 sm:px-8">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div 
          className="flex items-center space-x-2 cursor-pointer" 
          onClick={() => onNavigate(AppSection.Home)}
        >
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center font-bold text-white">
            A
          </div>
          <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-indigo-400">
            App Architect
          </span>
        </div>
        
        <nav className="hidden md:flex space-x-8">
          <button 
            onClick={() => onNavigate(AppSection.Home)}
            className={`transition-colors ${currentSection === AppSection.Home ? 'text-blue-400 font-medium' : 'text-slate-400 hover:text-white'}`}
          >
            Início
          </button>
          <button 
            onClick={() => onNavigate(AppSection.Builder)}
            className={`transition-colors ${currentSection === AppSection.Builder ? 'text-blue-400 font-medium' : 'text-slate-400 hover:text-white'}`}
          >
            Criador
          </button>
          <button 
            onClick={() => onNavigate(AppSection.Resources)}
            className={`transition-colors ${currentSection === AppSection.Resources ? 'text-blue-400 font-medium' : 'text-slate-400 hover:text-white'}`}
          >
            Recursos
          </button>
        </nav>

        <button 
          onClick={() => onNavigate(AppSection.Builder)}
          className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-full text-sm font-semibold transition-all shadow-lg shadow-blue-900/20"
        >
          Começar Agora
        </button>
      </div>
    </header>
  );
};

export default Header;
