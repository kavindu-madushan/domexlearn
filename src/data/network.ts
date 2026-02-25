export interface Branch {
  id: string;
  name: string;
  type: 'warehouse' | 'lorry' | 'branch';
  coordinates: [number, number]; // [lat, lng]
  connections: string[]; // IDs of connected branches
  status: 'online' | 'offline' | 'transit';
}

export const networkData: Branch[] = [
    // Main Warehouse
    { id: 'colombo-warehouse', name: 'Main Warehouse (Colombo)', type: 'warehouse', coordinates: [6.821996360682267, 79.90700980342582], connections: ['lorry-1', 'lorry-2', 'lorry-3', 'lorry-4', 'lorry-5', 'lorry-6', 'lorry-7'], status: 'online' },
    
    // Lorry 1 Route (Up Country)
    { id: 'lorry-1', name: 'Lorry 01: Up Country', type: 'lorry', coordinates: [6.821996360682267, 79.90700980342582], connections: ['balangoda'], status: 'transit' },
    { id: 'balangoda', name: 'Balangoda', type: 'branch', coordinates: [6.6472, 80.7022], connections: ['bandarawela'], status: 'online' },
    { id: 'bandarawela', name: 'Bandarawela', type: 'branch', coordinates: [6.8306, 80.9883], connections: ['welimada', 'monaragala', 'badulla'], status: 'online' },
    { id: 'welimada', name: 'Welimada', type: 'branch', coordinates: [6.9061, 80.9047], connections: [], status: 'online' },
    { id: 'monaragala', name: 'Monaragala', type: 'branch', coordinates: [6.8714, 81.3487], connections: ['pothuvil'], status: 'online' },
    { id: 'pothuvil', name: 'Pothuvil', type: 'branch', coordinates: [6.8744, 81.8263], connections: [], status: 'offline' },
    { id: 'badulla', name: 'Badulla', type: 'branch', coordinates: [6.9934, 81.0550], connections: [], status: 'online' },

    // Lorry 2 Route (Hatton)
    { id: 'lorry-2', name: 'Lorry 02: Hatton', type: 'lorry', coordinates: [6.821996360682267, 79.90700980342582], connections: ['avissawella'], status: 'transit' },
    { id: 'avissawella', name: 'Avissawella', type: 'branch', coordinates: [6.9543, 80.2046], connections: ['hatton'], status: 'online' },
    { id: 'hatton', name: 'Hatton', type: 'branch', coordinates: [6.8916, 80.5972], connections: ['nuwara-eliya'], status: 'online' },
    { id: 'nuwara-eliya', name: 'Nuwara Eliya', type: 'branch', coordinates: [6.9497, 80.7891], connections: [], status: 'online' },

    // Lorry 3 Route (Sabaragamuwa)
    { id: 'lorry-3', name: 'Lorry 03: Sabaragamuwa', type: 'lorry', coordinates: [6.821996360682267, 79.90700980342582], connections: ['rathnapura'], status: 'transit' },
    { id: 'rathnapura', name: 'Rathnapura', type: 'branch', coordinates: [6.6828, 80.3992], connections: ['embilipitiya'], status: 'online' },
    { id: 'embilipitiya', name: 'Embilipitiya', type: 'branch', coordinates: [6.3333, 80.8500], connections: ['ambalanthota', 'deniyaya'], status: 'online' },
    { id: 'ambalanthota', name: 'Ambalanthota', type: 'branch', coordinates: [6.1236, 81.0250], connections: ['tissamaharama'], status: 'online' },
    { id: 'tissamaharama', name: 'Tissamaharama', type: 'branch', coordinates: [6.2800, 81.2875], connections: [], status: 'online' },
    { id: 'deniyaya', name: 'Deniyaya', type: 'branch', coordinates: [6.3425, 80.5586], connections: [], status: 'online' },

    // Lorry 4 Route (Southern)
    { id: 'lorry-4', name: 'Lorry 04: Southern', type: 'lorry', coordinates: [6.821996360682267, 79.90700980342582], connections: ['kalutara'], status: 'transit' },
    { id: 'kalutara', name: 'Kalutara', type: 'branch', coordinates: [6.5854, 79.9607], connections: ['ambalangoda'], status: 'online' },
    { id: 'ambalangoda', name: 'Ambalangoda', type: 'branch', coordinates: [6.2356, 80.0536], connections: ['galle-branch'], status: 'online' },
    { id: 'galle-branch', name: 'Galle Branch', type: 'branch', coordinates: [6.0535, 80.2210], connections: ['matara'], status: 'online' },
    { id: 'matara', name: 'Matara', type: 'branch', coordinates: [5.9549, 80.5550], connections: [], status: 'online' },

    // Lorry 5 Route (North Central/East)
    { id: 'lorry-5', name: 'Lorry 05: North Central', type: 'lorry', coordinates: [6.821996360682267, 79.90700980342582], connections: ['dambulla'], status: 'transit' },
    { id: 'dambulla', name: 'Dambulla', type: 'branch', coordinates: [7.8731, 80.7718], connections: ['trinco-branch', 'mahiyanganaya', 'polonnaruwa'], status: 'online' },
    { id: 'trinco-branch', name: 'Trincomalee Branch', type: 'branch', coordinates: [8.5874, 81.2152], connections: [], status: 'online' },
    { id: 'mahiyanganaya', name: 'Mahiyanganaya', type: 'branch', coordinates: [7.3167, 80.9833], connections: ['bibila'], status: 'online' },
    { id: 'bibila', name: 'Bibila', type: 'branch', coordinates: [7.1667, 81.2167], connections: ['ampara'], status: 'online' },
    { id: 'ampara', name: 'Ampara', type: 'branch', coordinates: [7.2833, 81.6667], connections: [], status: 'online' },
    { id: 'polonnaruwa', name: 'Polonnaruwa', type: 'branch', coordinates: [7.9403, 81.0188], connections: ['batticaloa'], status: 'online' },
    { id: 'batticaloa', name: 'Batticaloa', type: 'branch', coordinates: [7.7310, 81.6747], connections: ['kalmunai'], status: 'online' },
    { id: 'kalmunai', name: 'Kalmunai', type: 'branch', coordinates: [7.4167, 81.8333], connections: [], status: 'online' },

    // Lorry 6 Route (Gampaha)
    { id: 'lorry-6', name: 'Lorry 06: Gampaha', type: 'lorry', coordinates: [6.821996360682267, 79.90700980342582], connections: ['kiribathgoda'], status: 'transit' },
    { id: 'kiribathgoda', name: 'Kiribathgoda', type: 'branch', coordinates: [6.9756, 79.9286], connections: ['welisara'], status: 'online' },
    { id: 'welisara', name: 'Welisara', type: 'branch', coordinates: [7.0167, 79.9167], connections: ['ja-ela'], status: 'online' },
    { id: 'ja-ela', name: 'Ja-Ela', type: 'branch', coordinates: [7.0764, 79.8903], connections: [], status: 'online' },

    // Lorry 7 Route (North West)
    { id: 'lorry-7', name: 'Lorry 07: North West', type: 'lorry', coordinates: [6.821996360682267, 79.90700980342582], connections: ['kuliyapitiya'], status: 'transit' },
    { id: 'kuliyapitiya', name: 'Kuliyapitiya', type: 'branch', coordinates: [7.4686, 80.0436], connections: ['galgamuwa'], status: 'online' },
    { id: 'galgamuwa', name: 'Galgamuwa', type: 'branch', coordinates: [8.0667, 80.2833], connections: ['anuradhapura'], status: 'online' },
    { id: 'anuradhapura', name: 'Anuradhapura', type: 'branch', coordinates: [8.3114, 80.4037], connections: [], status: 'online' },
];
