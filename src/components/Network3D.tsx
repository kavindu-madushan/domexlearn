import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'motion/react';
import { Network, Box, Truck, Building2, MapPin, Warehouse } from 'lucide-react';
import { Branch } from '../data/network';

interface Network3DProps {
  is3D: boolean;
  selectedId: string | null;
  onSelect: (id: string) => void;
  networkData: Branch[];
  onToggle3D: () => void;
  learningMode?: boolean;
  speed?: number;
  onStepComplete?: () => void;
}

export default function Network3D({ is3D, selectedId, onSelect, networkData, onToggle3D, learningMode = false, speed = 1, onStepComplete }: Network3DProps) {
  const [scale, setScale] = useState(0.8);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const wrapperRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef(false);
  const lastPos = useRef({ x: 0, y: 0 });

  // Handle Pan
  const handleMouseDown = (e: React.MouseEvent) => {
    isDragging.current = true;
    lastPos.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging.current) return;
    const dx = e.clientX - lastPos.current.x;
    const dy = e.clientY - lastPos.current.y;
    setPan(p => ({ x: p.x + dx, y: p.y + dy }));
    lastPos.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseUp = () => {
    isDragging.current = false;
  };

  // Handle Zoom
  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const delta = -e.deltaY * 0.001;
    setScale(s => Math.min(Math.max(0.2, s + delta), 2));
  };

  // Auto-focus logic for Learning Mode
  useEffect(() => {
    if (learningMode && selectedId) {
      // Find the selected node element (we'll need to add IDs or refs to nodes)
      // For now, we can approximate by resetting pan to center the view if needed,
      // or implement a more complex coordinate lookup if we had absolute positions.
      
      // In this specific implementation, we don't have absolute coordinates easily accessible 
      // without refs. A simple "reset to center" might be jarring.
      // Instead, let's just ensure we are at a reasonable zoom level.
      setScale(1.2);
      setPan({ x: 0, y: 0 }); // Reset pan to center the tree
    }
  }, [learningMode, selectedId]);

  // Build hierarchical tree for visualization
  // Root -> Hubs -> Connected Nodes
  const rootHub = networkData.find(n => n.id === 'colombo-warehouse');
  
  const renderNode = (node: Branch, depth: number = 0) => {
    const isSelected = selectedId === node.id;
    // Find children: nodes whose ID is in the current node's connections
    const children = networkData.filter(n => node.connections.includes(n.id));
    
    // Learning Mode Logic: Is this node part of the active path?
    // We need to know if this node is the CURRENT target or the PARENT of the current target.
    let isLearningActive = false;
    let isLearningParent = false;
    
    if (learningMode && selectedId) {
       if (node.id === selectedId) isLearningActive = true;
       if (children.some(child => child.id === selectedId)) isLearningParent = true;
    }

    const isDimmed = learningMode && !isLearningActive && !isLearningParent && node.id !== 'colombo-warehouse';
    
    // In Learning Mode, hide nodes that are not active or parent
    const isVisible = !learningMode || (learningMode && (isLearningActive || isLearningParent));

    // Theme logic
    let theme = {
      bg: "bg-rose-800",
      border: "border-rose-500",
      shadow: "shadow-rose-500/50",
      dark: "#4c0519",
      darker: "#2e020e",
      line: "#e11d48"
    };

    if (node.type === 'warehouse') {
      theme = { bg: "bg-red-800", border: "border-red-500", shadow: "shadow-red-500/50", dark: "#450a0a", darker: "#2a0404", line: "#ef4444" };
    } else if (node.type === 'lorry') {
      theme = { bg: "bg-amber-800", border: "border-amber-500", shadow: "shadow-amber-500/50", dark: "#451a03", darker: "#290f02", line: "#f59e0b" };
    } else if (node.type === 'branch') {
      theme = { bg: "bg-violet-800", border: "border-violet-500", shadow: "shadow-violet-500/50", dark: "#3b0764", darker: "#28044a", line: "#a855f7" };
    }

    const Icon = node.type === 'warehouse' ? Warehouse : node.type === 'lorry' ? Truck : MapPin;

    return (
      <div key={node.id} className="flex items-center preserve-3d">
        <div 
          className={`relative group cursor-pointer transition-transform duration-300 ${isSelected ? 'scale-110' : 'hover:scale-105'} preserve-3d ${!isVisible ? 'opacity-0 pointer-events-none' : ''}`}
          onClick={(e) => { e.stopPropagation(); onSelect(node.id); }}
          style={{ '--theme-dark': theme.dark, '--theme-darker': theme.darker } as any}
        >
          {/* Floor Shadow */}
          <div className={`absolute inset-0 bg-black/80 rounded-xl floor-shadow pointer-events-none ${is3D ? 'opacity-100' : 'opacity-0'}`}></div>

          {/* 3D Cube Structure */}
          <div className={`cube-lift relative preserve-3d ${is3D ? 'transform-gpu' : ''}`}>
            <div className="cube-face-front absolute left-2 right-2 top-full opacity-0 transition-opacity duration-300"></div>
            <div className="cube-face-right absolute top-2 bottom-2 left-full opacity-0 transition-opacity duration-300"></div>

            <div className={`relative px-4 py-3 rounded-xl border border-white/10 ${theme.bg} text-white shadow-lg ${isSelected ? `ring-2 ring-white ${theme.shadow}` : ''}`}>
              <div className="flex items-center gap-3 preserve-3d">
                <div className="p-2 rounded-lg bg-black/30 icon-wrapper">
                  <Icon size={20} className="icon-3d text-white/90" />
                </div>
                <div className="flex flex-col">
                  <span className="font-bold text-sm tracking-wide whitespace-nowrap">{node.name}</span>
                  <span className="text-[10px] uppercase tracking-widest opacity-70">{node.type}</span>
                </div>
              </div>
              
              {/* Pulse Dot */}
              <div className="absolute -top-1.5 -left-1.5 w-3 h-3 pulse-dot">
                <div className={`absolute inset-0 rounded-full ${theme.bg}`}></div>
                <div className={`absolute inset-0 rounded-full animate-ping opacity-75 ${theme.bg}`}></div>
              </div>
            </div>
          </div>
        </div>

        {/* Connection Line */}
        {children.length > 0 && (
          <div className={`w-16 h-1 relative preserve-3d path-line rounded-full overflow-hidden ${isLearningParent && children.some(c => c.id === selectedId) ? 'bg-emerald-500/30' : 'bg-slate-800/50'} ${!isVisible && !isLearningParent ? 'opacity-0' : ''}`} style={{ '--line-color': theme.line } as any}>
            <div className={`absolute inset-0 animate-[flowRight_1.5s_linear_infinite] bg-gradient-to-r from-transparent ${isLearningParent && children.some(c => c.id === selectedId) ? 'via-emerald-400 to-emerald-500' : 'via-white/50 to-transparent'} w-full`}></div>
          </div>
        )}

        {/* Children */}
        {children.length > 0 && (
          <div className={`flex flex-col gap-6 pl-4 border-l preserve-3d ${isLearningParent && children.some(c => c.id === selectedId) ? 'border-emerald-500/50' : 'border-slate-800/50'} ${!isVisible && !isLearningParent ? 'border-transparent' : ''}`}>
            {children.map(child => {
              const isChildActiveTarget = learningMode && child.id === selectedId;
              const isChildVisible = !learningMode || (learningMode && isChildActiveTarget);
              
              return (
              <div key={child.id} className="relative py-2 preserve-3d">
                {/* Vertical Line Connector */}
                <div className={`absolute -left-4 top-1/2 w-4 h-1 path-line ${isChildActiveTarget ? 'bg-emerald-500/50' : 'bg-slate-800/50'} ${!isChildVisible ? 'opacity-0' : ''}`} style={{ '--line-color': theme.line } as any}>
                   {/* Animated Lorry on 3D Path */}
                   {isChildActiveTarget && (
                     <div 
                       className="absolute top-1/2 -translate-y-1/2 left-0 w-4 h-4 z-20 animate-[flowRight_linear_infinite]"
                       style={{ animationDuration: `${2/speed}s` }}
                       onAnimationIteration={onStepComplete}
                     >
                        <div className="w-full h-full bg-amber-500 rounded-sm shadow-[0_0_10px_#f59e0b] flex items-center justify-center">
                          <Truck size={10} className="text-black" />
                        </div>
                     </div>
                   )}
                </div>
                {renderNode(child, depth + 1)}
              </div>
            )})}
          </div>
        )}
      </div>
    );
  };

  return (
    <div 
      ref={wrapperRef}
      className="w-full h-full overflow-hidden bg-[#030712] relative cursor-grab active:cursor-grabbing perspective-wrapper flex items-center justify-center"
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onWheel={handleWheel}
    >
      {/* Background Grid */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(16,185,129,0.05)_0%,#030712_70%)]"></div>
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:40px_40px] opacity-50"></div>
      </div>

      {/* 3D Scene Container */}
      <div 
        className="preserve-3d transition-transform duration-75 ease-out"
        style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${scale})` }}
      >
        <div className={`tilt-layer ${is3D ? 'is-3d' : ''} flex items-center justify-center`}>
          
          {/* Central Hub Tree */}
          <div className="flex flex-col gap-12 preserve-3d">
            {rootHub && renderNode(rootHub)}
          </div>

        </div>
      </div>

      {/* Controls Overlay */}
      <div className="absolute bottom-6 right-6 flex flex-col gap-2">
        <button onClick={() => setScale(s => s + 0.1)} className="p-2 bg-slate-800/80 hover:bg-slate-700 text-white rounded-lg border border-slate-700">+</button>
        <button onClick={() => setScale(s => s - 0.1)} className="p-2 bg-slate-800/80 hover:bg-slate-700 text-white rounded-lg border border-slate-700">-</button>
        <button onClick={() => { setPan({x:0,y:0}); setScale(0.8); }} className="p-2 bg-slate-800/80 hover:bg-slate-700 text-white rounded-lg border border-slate-700 text-xs">Reset</button>
      </div>
    </div>
  );
}
