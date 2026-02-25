/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LayoutDashboard, 
  Map as MapIcon, 
  Box, 
  Search, 
  Menu, 
  X, 
  GraduationCap, 
  Play, 
  Pause, 
  ChevronRight, 
  ChevronLeft,
  Settings
} from 'lucide-react';
import SriLankaMap from './components/SriLankaMap';
import Network3D from './components/Network3D';
import AdminPanel from './components/AdminPanel';
import { networkData as initialNetworkData, Branch } from './data/network';

export default function App() {
  const [viewMode, setViewMode] = useState<'map' | '3d'>('3d');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [is3D, setIs3D] = useState(true);
  const [adminOpen, setAdminOpen] = useState(false);
  
  // Lifted State for Network Data
  const [networkData, setNetworkData] = useState<Branch[]>(initialNetworkData);

  // Learning Mode State
  const [learningMode, setLearningMode] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1); // 1x to 10x

  // Filtered Data
  const filteredData = networkData.filter(n => 
    n.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    n.type.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Learning Mode Logic
  // Removed setInterval-based auto-advance. 
  // Now relies on onStepComplete callback from map/3D view.
  useEffect(() => {
    if (learningMode && !isPlaying) {
      // Reset if stopped
    }
  }, [learningMode, isPlaying]);

  // Auto-advance step on completion
  const handleStepComplete = () => {
    if (isPlaying) {
      if (currentStep < networkData.length - 1) {
        handleStepChange(currentStep + 1);
      } else {
        setIsPlaying(false); // Stop at end
      }
    }
  };

  const handleStepChange = (step: number) => {
    if (step >= 0 && step < networkData.length) {
      setCurrentStep(step);
      setSelectedId(networkData[step].id);
    }
  };

  return (
    <div className="flex h-screen w-screen bg-[#020617] text-slate-200 overflow-hidden font-sans">
      
      <AdminPanel 
        isOpen={adminOpen} 
        onClose={() => setAdminOpen(false)} 
        networkData={networkData}
        setNetworkData={setNetworkData}
      />

      {/* Sidebar */}
      <motion.div 
        initial={false}
        animate={{ width: sidebarOpen ? 320 : 0, opacity: sidebarOpen ? 1 : 0 }}
        className="h-full bg-slate-900/50 backdrop-blur-xl border-r border-slate-800 flex flex-col shrink-0 overflow-hidden relative z-20"
      >
        <div className="p-6 border-b border-slate-800">
          <div className="flex items-center gap-3 text-emerald-400 mb-6">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center">
              <LayoutDashboard size={18} />
            </div>
            <div>
              <h1 className="font-bold text-lg tracking-wider text-white">SHUTTLE<span className="text-emerald-500">NET</span></h1>
              <p className="text-[10px] text-slate-500 uppercase tracking-widest mb-4">Sri Lanka Logistics</p>
              
              {/* Sidebar Controls */}
              <div className="flex flex-col gap-2">
                
                {/* 3D View Toggle (Only in 3D Mode) */}
                {viewMode === '3d' && (
                  <button 
                    onClick={() => setIs3D(!is3D)}
                    className={`w-full px-3 py-2 rounded-lg border transition-all flex items-center gap-2 text-xs font-medium ${is3D ? 'bg-indigo-500/20 border-indigo-400 text-indigo-400 shadow-[0_0_10px_rgba(99,102,241,0.3)]' : 'border-slate-800 text-slate-400 hover:text-white hover:bg-slate-800'}`}
                  >
                    <Box size={16} />
                    <span>3D View</span>
                  </button>
                )}

                {/* Learning Mode Controls */}
                <div className="flex flex-col gap-2 bg-slate-900/50 p-2 rounded-lg border border-slate-800">
                  <button 
                    onClick={() => {
                      setLearningMode(!learningMode);
                      if (!learningMode) {
                        setCurrentStep(0);
                        setSelectedId(networkData[0].id);
                      } else {
                        setIsPlaying(false);
                      }
                    }}
                    className={`w-full px-3 py-2 rounded-md transition-colors flex items-center gap-2 text-xs font-medium ${learningMode ? 'bg-blue-500/20 text-blue-400' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}
                  >
                    <GraduationCap size={16} />
                    <span>Learning Mode</span>
                  </button>
                  
                  {learningMode && (
                    <div className="flex items-center justify-between px-1 pt-1 border-t border-slate-800">
                      <button onClick={() => handleStepChange(currentStep - 1)} className="p-1.5 rounded hover:bg-slate-800 text-slate-400 transition-colors"><ChevronLeft size={14} /></button>
                      <span className="text-[10px] font-mono font-bold text-blue-400">{currentStep + 1} / {networkData.length}</span>
                      <button onClick={() => handleStepChange(currentStep + 1)} className="p-1.5 rounded hover:bg-slate-800 text-slate-400 transition-colors"><ChevronRight size={14} /></button>
                      <button onClick={() => setIsPlaying(!isPlaying)} className="p-1.5 rounded hover:bg-slate-800 text-emerald-400 transition-colors ml-1">
                        {isPlaying ? <Pause size={14} /> : <Play size={14} />}
                      </button>
                    </div>
                  )}
                  
                  {learningMode && (
                    <div className="px-2 pb-2">
                       <div className="flex items-center justify-between text-[10px] text-slate-500 mb-1">
                         <span>Speed</span>
                         <span className="text-blue-400 font-mono">{speed}x</span>
                       </div>
                       <input 
                         type="range" 
                         min="1" 
                         max="10" 
                         step="0.5"
                         value={speed} 
                         onChange={(e) => setSpeed(parseFloat(e.target.value))}
                         className="w-full h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
                       />
                    </div>
                  )}
                </div>

                {/* Admin Toggle */}
                <button 
                  onClick={() => setAdminOpen(true)}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-lg border border-rose-500/20 bg-rose-500/5 text-rose-400 hover:bg-rose-500/10 transition-all text-xs font-medium"
                >
                  <Settings size={16} />
                  <span>Admin Panel</span>
                </button>
              </div>
            </div>
          </div>

          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
            <input 
              type="text" 
              placeholder="Search network..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 pl-10 pr-4 text-sm focus:outline-none focus:border-emerald-500 transition-colors"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2 custom-scrollbar">
          {filteredData.map(node => (
            <button
              key={node.id}
              onClick={() => setSelectedId(node.id)}
              className={`w-full text-left p-3 rounded-xl border transition-all duration-200 flex items-center gap-3 group ${
                selectedId === node.id 
                  ? 'bg-slate-800 border-emerald-500/50 shadow-[0_0_15px_rgba(16,185,129,0.1)]' 
                  : 'bg-transparent border-transparent hover:bg-slate-800/50'
              }`}
            >
              <div className={`p-2 rounded-lg ${
                node.type === 'warehouse' ? 'bg-red-500/20 text-red-400' :
                node.type === 'lorry' ? 'bg-amber-500/20 text-amber-400' :
                'bg-violet-500/20 text-violet-400'
              }`}>
                {node.type === 'warehouse' ? <LayoutDashboard size={14} /> : node.type === 'lorry' ? <Box size={14} /> : <MapIcon size={14} />}
              </div>
              <div>
                <div className={`font-medium text-sm ${selectedId === node.id ? 'text-white' : 'text-slate-400 group-hover:text-slate-200'}`}>
                  {node.name}
                </div>
                <div className="text-[10px] text-slate-600 uppercase tracking-wider flex items-center gap-2">
                  {node.type} • <span className={node.status === 'online' ? 'text-emerald-500' : 'text-amber-500'}>{node.status}</span>
                </div>
              </div>
            </button>
          ))}
        </div>

        <div className="p-4 border-t border-slate-800 bg-slate-950/30 text-[10px] text-slate-500 font-mono text-center">
          SYSTEM STATUS: <span className="text-emerald-500 animate-pulse">ONLINE</span>
        </div>
      </motion.div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col relative h-full">
        
        {/* Header */}
        <div className="h-16 border-b border-slate-800 bg-slate-900/90 backdrop-blur-md flex items-center justify-between px-4 z-[150] relative shrink-0">
          <div className="flex items-center gap-2">
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 transition-colors md:hidden">
              {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <div className="h-6 w-px bg-slate-800 hidden md:block mx-2"></div>
            <div className="flex bg-slate-950/50 p-1 rounded-lg border border-slate-800">
              <button 
                onClick={() => setViewMode('3d')}
                className={`px-3 py-1.5 rounded-md text-xs font-medium flex items-center gap-2 transition-all ${viewMode === '3d' ? 'bg-indigo-500/20 text-indigo-400 shadow-sm' : 'text-slate-500 hover:text-slate-300'}`}
              >
                <Box size={14} /> <span className="hidden sm:inline">3D</span>
              </button>
              <button 
                onClick={() => setViewMode('map')}
                className={`px-3 py-1.5 rounded-md text-xs font-medium flex items-center gap-2 transition-all ${viewMode === 'map' ? 'bg-emerald-500/20 text-emerald-400 shadow-sm' : 'text-slate-500 hover:text-slate-300'}`}
              >
                <MapIcon size={14} /> <span className="hidden sm:inline">Map</span>
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2 md:gap-4 text-xs font-semibold font-mono tracking-wider shrink-0">
            {/* Controls moved to sidebar */}
          </div>
        </div>

        {/* Viewport */}
        <div className="flex-1 relative overflow-hidden bg-[#030712]">
          <AnimatePresence mode="wait">
            {viewMode === '3d' ? (
              <motion.div 
                key="3d"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="w-full h-full"
              >
                <Network3D 
                  is3D={is3D} 
                  selectedId={selectedId} 
                  onSelect={setSelectedId} 
                  networkData={networkData}
                  onToggle3D={() => setIs3D(!is3D)}
                  learningMode={learningMode}
                  speed={speed}
                  onStepComplete={handleStepComplete}
                />
              </motion.div>
            ) : (
              <motion.div 
                key="map"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="w-full h-full p-4"
              >
                <SriLankaMap 
                  selectedId={selectedId} 
                  onSelect={setSelectedId} 
                  networkData={networkData}
                  learningMode={learningMode}
                  speed={speed}
                  onStepComplete={handleStepComplete}
                />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Learning Mode Overlay Info */}
          {learningMode && selectedId && (
            <motion.div 
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              key={selectedId} // Re-animate on change
              className="absolute bottom-8 left-1/2 -translate-x-1/2 bg-slate-900/90 backdrop-blur border border-blue-500/30 p-4 rounded-xl shadow-2xl max-w-md w-full z-40"
            >
              <div className="flex items-start gap-4">
                <div className="p-3 bg-blue-500/20 rounded-lg text-blue-400">
                  <GraduationCap size={24} />
                </div>
                <div>
                  <h3 className="text-blue-100 font-bold text-lg">{networkData.find(n => n.id === selectedId)?.name}</h3>
                  <p className="text-slate-400 text-sm mt-1">
                    This is a key node in the Sri Lankan logistics network. 
                    {networkData.find(n => n.id === selectedId)?.type === 'warehouse' ? ' As the Central Warehouse, it manages all distribution.' : ' It serves as a local distribution point.'}
                  </p>
                  <div className="mt-3 flex gap-2">
                    <span className="text-[10px] bg-blue-900/50 text-blue-300 px-2 py-1 rounded border border-blue-800">Step {currentStep + 1} of {networkData.length}</span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </div>

      </div>
    </div>
  );
}
