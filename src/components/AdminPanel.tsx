import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Lock, X, Save, Plus, Trash2, Edit2, RotateCcw } from 'lucide-react';
import { Branch } from '../data/network';

interface AdminPanelProps {
  isOpen: boolean;
  onClose: () => void;
  networkData: Branch[];
  setNetworkData: (data: Branch[]) => void;
}

export default function AdminPanel({ isOpen, onClose, networkData, setNetworkData }: AdminPanelProps) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [editingNode, setEditingNode] = useState<Branch | null>(null);

  const handleLogin = () => {
    if (password === '200602') {
      setIsAuthenticated(true);
      setError('');
    } else {
      setError('Invalid password');
    }
  };

  const handleUpdateNode = (updatedNode: Branch) => {
    const newData = networkData.map(node => 
      node.id === updatedNode.id ? updatedNode : node
    );
    setNetworkData(newData);
    setEditingNode(null);
  };

  const handleDeleteNode = (id: string) => {
    if (confirm('Are you sure you want to delete this node?')) {
      const newData = networkData.filter(node => node.id !== id);
      // Also remove connections to this node
      const cleanedData = newData.map(node => ({
        ...node,
        connections: node.connections.filter(connId => connId !== id)
      }));
      setNetworkData(cleanedData);
      setEditingNode(null);
    }
  };

  const handleAddNode = () => {
    const newNode: Branch = {
      id: `node-${Date.now()}`,
      name: 'New Branch',
      type: 'branch',
      coordinates: [6.9271, 79.8612],
      connections: [],
      status: 'offline'
    };
    setNetworkData([...networkData, newNode]);
    setEditingNode(newNode);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[200]"
          />

          {/* Panel */}
          <motion.div 
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-y-0 right-0 w-full sm:w-96 bg-slate-900 border-l border-slate-800 shadow-2xl z-[210] flex flex-col"
          >
            {/* Header */}
            <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/50">
              <div className="flex items-center gap-2 text-rose-400">
                <Lock size={18} />
                <h2 className="font-bold tracking-wider text-sm uppercase">Admin Panel</h2>
              </div>
              <button onClick={onClose} className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 transition-colors">
                <X size={18} />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-4">
              {!isAuthenticated ? (
                <div className="flex flex-col gap-4 mt-10">
                  <div className="text-center mb-4">
                    <div className="w-12 h-12 bg-rose-500/10 rounded-full flex items-center justify-center mx-auto mb-3 text-rose-500">
                      <Lock size={24} />
                    </div>
                    <h3 className="text-white font-medium">Authentication Required</h3>
                    <p className="text-slate-500 text-xs mt-1">Please enter admin password to continue.</p>
                  </div>
                  
                  <input 
                    type="password" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter Password"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-rose-500 transition-colors"
                    onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
                  />
                  
                  {error && <p className="text-rose-500 text-xs text-center">{error}</p>}
                  
                  <button 
                    onClick={handleLogin}
                    className="w-full bg-rose-600 hover:bg-rose-500 text-white rounded-xl py-3 font-medium transition-colors shadow-lg shadow-rose-500/20"
                  >
                    Access Panel
                  </button>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Actions */}
                  <div className="flex gap-2">
                    <button 
                      onClick={handleAddNode}
                      className="flex-1 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-lg py-2 text-xs font-medium flex items-center justify-center gap-2 transition-colors"
                    >
                      <Plus size={14} /> Add Node
                    </button>
                    <button 
                      onClick={() => setNetworkData([...networkData])} // Simple refresh/reset simulation
                      className="px-3 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg border border-slate-700 transition-colors"
                    >
                      <RotateCcw size={14} />
                    </button>
                  </div>

                  {/* Editor */}
                  {editingNode ? (
                    <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700 space-y-3">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-bold text-slate-400 uppercase">Editing Node</span>
                        <button onClick={() => setEditingNode(null)} className="text-slate-500 hover:text-white"><X size={14}/></button>
                      </div>
                      
                      <div>
                        <label className="text-[10px] text-slate-500 uppercase font-bold">Name</label>
                        <input 
                          type="text" 
                          value={editingNode.name}
                          onChange={(e) => setEditingNode({...editingNode, name: e.target.value})}
                          className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white mt-1 focus:border-blue-500 outline-none"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-[10px] text-slate-500 uppercase font-bold">Type</label>
                          <select 
                            value={editingNode.type}
                            onChange={(e) => setEditingNode({...editingNode, type: e.target.value as any})}
                            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white mt-1 outline-none"
                          >
                            <option value="warehouse">Warehouse</option>
                            <option value="lorry">Lorry</option>
                            <option value="branch">Branch</option>
                          </select>
                        </div>
                        <div>
                          <label className="text-[10px] text-slate-500 uppercase font-bold">Status</label>
                          <select 
                            value={editingNode.status}
                            onChange={(e) => setEditingNode({...editingNode, status: e.target.value as any})}
                            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white mt-1 outline-none"
                          >
                            <option value="online">Online</option>
                            <option value="transit">Transit</option>
                            <option value="offline">Offline</option>
                          </select>
                        </div>
                      </div>

                      <div className="flex gap-2 mt-4">
                        <button 
                          onClick={() => handleUpdateNode(editingNode)}
                          className="flex-1 bg-blue-600 hover:bg-blue-500 text-white rounded-lg py-2 text-xs font-bold transition-colors"
                        >
                          <Save size={14} className="inline mr-1"/> Save
                        </button>
                        <button 
                          onClick={() => handleDeleteNode(editingNode.id)}
                          className="px-3 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 rounded-lg transition-colors"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-8 border-2 border-dashed border-slate-800 rounded-xl">
                      <p className="text-slate-600 text-xs">Select a node to edit</p>
                    </div>
                  )}

                  {/* Node List */}
                  <div className="space-y-1">
                    <h3 className="text-xs font-bold text-slate-500 uppercase mb-2">Network Nodes</h3>
                    {networkData.map(node => (
                      <div 
                        key={node.id}
                        onClick={() => setEditingNode(node)}
                        className={`flex items-center justify-between p-2 rounded-lg cursor-pointer border transition-colors ${
                          editingNode?.id === node.id 
                            ? 'bg-blue-500/10 border-blue-500/50 text-blue-200' 
                            : 'bg-slate-800/30 border-transparent hover:bg-slate-800 text-slate-400'
                        }`}
                      >
                        <div className="flex items-center gap-2 overflow-hidden">
                          <div className={`w-2 h-2 rounded-full ${
                            node.type === 'warehouse' ? 'bg-red-500' : 
                            node.type === 'lorry' ? 'bg-amber-500' : 'bg-violet-500'
                          }`} />
                          <span className="text-xs font-medium truncate">{node.name}</span>
                        </div>
                        <Edit2 size={12} className="opacity-50" />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
