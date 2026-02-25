import React, { useEffect, useState, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap, Tooltip } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { Branch } from '../data/network';
import { motion } from 'motion/react';

// Fix Leaflet default icon issue
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

// Custom Icons
const createCustomIcon = (color: string) => L.divIcon({
  className: 'custom-marker',
  html: `<div style="background-color: ${color}; width: 16px; height: 16px; border-radius: 50%; border: 2px solid white; box-shadow: 0 0 10px ${color};"></div>`,
  iconSize: [16, 16],
  iconAnchor: [8, 8]
});

const warehouseIcon = createCustomIcon('#ef4444'); // Red for Warehouse
const branchIcon = createCustomIcon('#8b5cf6'); // Violet for Branch
const lorryIcon = L.divIcon({
  className: 'custom-marker',
  html: `<div style="background-color: #f59e0b; width: 14px; height: 14px; border-radius: 50%; border: 2px solid white; box-shadow: 0 0 10px #f59e0b;"></div>`,
  iconSize: [14, 14],
  iconAnchor: [7, 7]
});

// Animated Lorry Component
function AnimatedLorry({ path, speed = 1, onComplete }: { path: [number, number][], speed?: number, onComplete?: () => void }) {
  const [position, setPosition] = useState(path[0]);
  const requestRef = useRef<number>();
  const startTimeRef = useRef<number>();
  
  // Calculate total distance to normalize speed
  const baseDuration = 5000; // 5 seconds for a typical route at 1x
  const duration = baseDuration / speed; 

  useEffect(() => {
    startTimeRef.current = undefined; // Reset start time on path change
    
    const animate = (time: number) => {
      if (!startTimeRef.current) startTimeRef.current = time;
      const elapsed = time - startTimeRef.current;
      
      // Check for completion
      if (elapsed >= duration) {
        if (onComplete) onComplete();
        startTimeRef.current = time; // Loop
        return requestAnimationFrame(animate);
      }

      const progress = elapsed / duration;

      // Calculate position along path
      const totalPoints = path.length - 1;
      const currentPointIndex = Math.min(Math.floor(progress * totalPoints), totalPoints);
      const nextPointIndex = Math.min(currentPointIndex + 1, totalPoints);
      const segmentProgress = (progress * totalPoints) - currentPointIndex;

      const p1 = path[currentPointIndex];
      const p2 = path[nextPointIndex];

      if (p1 && p2) {
        const lat = p1[0] + (p2[0] - p1[0]) * segmentProgress;
        const lng = p1[1] + (p2[1] - p1[1]) * segmentProgress;
        setPosition([lat, lng]);
      }

      requestRef.current = requestAnimationFrame(animate);
    };

    requestRef.current = requestAnimationFrame(animate);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [path, duration, onComplete]);

  return <Marker position={position} icon={lorryIcon} zIndexOffset={1000} />;
}

function MapController({ selectedId, networkData, learningMode }: { selectedId: string | null, networkData: Branch[], learningMode: boolean }) {
  const map = useMap();
  
  useEffect(() => {
    if (selectedId) {
      const node = networkData.find(n => n.id === selectedId);
      if (node) {
        if (learningMode) {
           // In learning mode, try to fit bounds of the route (Parent -> Node)
           const parent = networkData.find(n => n.connections.includes(selectedId));
           if (parent) {
             const bounds = L.latLngBounds([parent.coordinates, node.coordinates]);
             map.flyToBounds(bounds, { padding: [50, 50], duration: 1.5, maxZoom: 11 });
           } else {
             map.flyTo(node.coordinates, 10, { duration: 1.5 });
           }
        } else {
           map.flyTo(node.coordinates, 10, { duration: 1.5 });
        }
      }
    }
  }, [selectedId, map, networkData, learningMode]);

  return null;
}

// Helper to generate curved path points (Quadratic Bezier)
function getCurvedPath(start: [number, number], end: [number, number]) {
  const lat1 = start[0];
  const lng1 = start[1];
  const lat2 = end[0];
  const lng2 = end[1];
  
  // Calculate offset for curvature based on distance
  const r = Math.sqrt(Math.pow(lng2 - lng1, 2) + Math.pow(lat2 - lat1, 2));
  const offsetFactor = 0.2; // Curve intensity
  
  // Midpoint
  const midLat = (lat1 + lat2) / 2;
  const midLng = (lng1 + lng2) / 2;
  
  // Perpendicular vector
  const dx = lat2 - lat1;
  const dy = lng2 - lng1;
  
  // Control point
  const controlLat = midLat - dy * offsetFactor;
  const controlLng = midLng + dx * offsetFactor;
  
  // Generate points along the curve
  const points: [number, number][] = [];
  const segments = 40; // Smoother curve
  
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const lat = (1 - t) * (1 - t) * lat1 + 2 * (1 - t) * t * controlLat + t * t * lat2;
    const lng = (1 - t) * (1 - t) * lng1 + 2 * (1 - t) * t * controlLng + t * t * lng2;
    points.push([lat, lng]);
  }
  
  return points;
}

interface SriLankaMapProps {
  selectedId: string | null;
  onSelect: (id: string) => void;
  networkData: Branch[];
  learningMode?: boolean;
  speed?: number;
  onStepComplete?: () => void;
}

// Define route colors for each lorry
const routeColors: Record<string, string> = {
  'lorry-1': '#ef4444', // Red
  'lorry-2': '#f97316', // Orange
  'lorry-3': '#f59e0b', // Amber
  'lorry-4': '#84cc16', // Lime
  'lorry-5': '#10b981', // Emerald
  'lorry-6': '#06b6d4', // Cyan
  'lorry-7': '#3b82f6', // Blue
};

export default function SriLankaMap({ selectedId, onSelect, networkData, learningMode = false, speed = 1, onStepComplete }: SriLankaMapProps) {
  // Helper to find which lorry route a node belongs to
  const getLorryIdForNode = (nodeId: string): string | null => {
    if (nodeId.startsWith('lorry-')) return nodeId;
    
    // Find the parent lorry
    const parent = networkData.find(n => n.connections.includes(nodeId));
    if (parent) {
      if (parent.type === 'lorry') return parent.id;
      return getLorryIdForNode(parent.id);
    }
    return null;
  };

  // Identify active path for learning mode
  const [activePathPoints, setActivePathPoints] = useState<[number, number][] | null>(null);
  const [activeParentId, setActiveParentId] = useState<string | null>(null);

  useEffect(() => {
    if (learningMode && selectedId) {
      const parent = networkData.find(n => n.connections.includes(selectedId));
      if (parent) {
        setActiveParentId(parent.id);
        const target = networkData.find(n => n.id === selectedId);
        
        if (target) {
          // Fetch real route from OSRM
          const fetchRoute = async () => {
            try {
              // OSRM expects lon,lat
              const start = `${parent.coordinates[1]},${parent.coordinates[0]}`;
              const end = `${target.coordinates[1]},${target.coordinates[0]}`;
              const response = await fetch(`https://router.project-osrm.org/route/v1/driving/${start};${end}?overview=full&geometries=geojson`);
              const data = await response.json();
              
              if (data.routes && data.routes[0]) {
                // Convert GeoJSON [lon, lat] to Leaflet [lat, lon]
                const coordinates = data.routes[0].geometry.coordinates.map((coord: number[]) => [coord[1], coord[0]] as [number, number]);
                setActivePathPoints(coordinates);
              } else {
                // Fallback to curved path if no route found
                setActivePathPoints(getCurvedPath(parent.coordinates, target.coordinates));
              }
            } catch (error) {
              console.error("Failed to fetch route:", error);
              // Fallback to curved path
              setActivePathPoints(getCurvedPath(parent.coordinates, target.coordinates));
            }
          };
          
          fetchRoute();
        }
      } else {
        setActiveParentId(null);
        setActivePathPoints(null);
      }
    } else {
      setActiveParentId(null);
      setActivePathPoints(null);
    }
  }, [learningMode, selectedId, networkData]);

  return (
    <div className="w-full h-full relative rounded-2xl overflow-hidden border border-slate-800 shadow-2xl">
      <MapContainer 
        center={[7.8731, 80.7718]} 
        zoom={8} 
        scrollWheelZoom={true} 
        className="w-full h-full"
        zoomControl={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        <MapController selectedId={selectedId} networkData={networkData} learningMode={learningMode} />

        {/* Shuttle Roads (Connections) */}
        {networkData.map(node => 
          node.connections.map(targetId => {
            const target = networkData.find(n => n.id === targetId);
            if (!target) return null;
            
            // Learning Mode Logic
            const isLearningActiveRoute = learningMode && activeParentId === node.id && selectedId === targetId;
            
            // In Learning Mode, only show the active route. Hide others.
            if (learningMode && !isLearningActiveRoute) return null;

            // Use real path if available for active route, otherwise curved path
            const pathPoints = isLearningActiveRoute && activePathPoints ? activePathPoints : getCurvedPath(node.coordinates, target.coordinates);
            const isSelectedRoute = selectedId === node.id || selectedId === target.id;

            // Determine route color
            const lorryId = node.type === 'lorry' ? node.id : getLorryIdForNode(node.id);
            const routeColor = lorryId ? routeColors[lorryId] : '#3b82f6';

            return (
              <React.Fragment key={`${node.id}-${target.id}`}>
                {/* Road Base (Asphalt) */}
                <Polyline 
                  positions={pathPoints}
                  pathOptions={{ 
                    color: isLearningActiveRoute ? '#ffffff' : (isSelectedRoute ? '#ffffff' : routeColor), 
                    weight: isLearningActiveRoute ? 8 : (isSelectedRoute ? 6 : 4), 
                    opacity: isLearningActiveRoute ? 1 : (isSelectedRoute ? 1 : 0.6),
                    lineCap: 'round'
                  }}
                />
                {/* Road Flow (Animated Traffic) */}
                <Polyline 
                  positions={pathPoints}
                  pathOptions={{ 
                    className: isLearningActiveRoute ? 'shuttle-road-flow-fast' : 'shuttle-road-flow',
                    color: isLearningActiveRoute ? '#10b981' : (isSelectedRoute ? routeColor : '#ffffff'), 
                    weight: isLearningActiveRoute ? 4 : 2, 
                    opacity: 0.8,
                    dashArray: isLearningActiveRoute ? '20, 30' : '10, 20'
                  }}
                />
              </React.Fragment>
            );
          })
        )}

        {/* Animated Lorry in Learning Mode */}
        {learningMode && activePathPoints && (
          <AnimatedLorry path={activePathPoints} speed={speed} onComplete={onStepComplete} />
        )}

        {/* Markers */}
        {networkData.map(node => {
          const isActiveNode = learningMode && (node.id === selectedId || node.id === activeParentId);
          
          // In Learning Mode, only show active node and its parent. Hide others.
          if (learningMode && !isActiveNode) return null;

          return (
          <Marker 
            key={node.id} 
            position={node.coordinates}
            icon={node.type === 'warehouse' ? warehouseIcon : node.type === 'lorry' ? lorryIcon : branchIcon}
            eventHandlers={{
              click: () => onSelect(node.id),
            }}
          >
            <Tooltip 
              direction="top" 
              offset={[0, -10]} 
              opacity={1} 
              permanent
              className="map-label"
            >
              {node.name}
            </Tooltip>
            <Popup className="bg-slate-900 text-slate-200">
              <div className="p-2 min-w-[150px]">
                <h3 className="font-bold text-sm text-slate-900">{node.name}</h3>
                <p className="text-xs text-slate-500 uppercase tracking-wider">{node.type}</p>
                <div className="mt-2 text-xs">
                  Status: <span className={node.status === 'online' ? 'text-green-600 font-bold' : 'text-amber-600'}>{node.status.toUpperCase()}</span>
                </div>
              </div>
            </Popup>
          </Marker>
        )})}
      </MapContainer>

      {/* Overlay UI */}
      <div className="absolute top-4 right-4 z-[1000] bg-slate-900/90 backdrop-blur p-3 rounded-xl border border-slate-700 shadow-xl">
        <div className="text-xs font-mono text-slate-400 mb-2 uppercase tracking-wider">Legend</div>
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-emerald-500 border border-white shadow-[0_0_8px_#10b981]"></div>
            <span className="text-xs text-slate-300">Hub</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-violet-500 border border-white shadow-[0_0_8px_#8b5cf6]"></div>
            <span className="text-xs text-slate-300">Office</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-amber-500 border border-white shadow-[0_0_8px_#f59e0b]"></div>
            <span className="text-xs text-slate-300">Lorry</span>
          </div>
          <div className="flex items-center gap-2 mt-3 pt-2 border-t border-slate-700">
            <div className="w-8 h-1 bg-slate-700 relative overflow-hidden rounded-full">
               <div className="absolute inset-0 border-t border-dashed border-emerald-400"></div>
            </div>
            <span className="text-xs text-slate-300">Shuttle Route</span>
          </div>
        </div>
      </div>
    </div>
  );
}
