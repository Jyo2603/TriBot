import React, { useCallback, useState, useRef } from 'react';
import {
  ReactFlow,
  Node,
  Edge,
  addEdge,
  Connection,
  useNodesState,
  useEdgesState,
  Controls,
  Background,
  MiniMap,
  Handle,
  Position,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { Button } from '@/components/ui/button';
import { Download, Save, ZoomIn, ZoomOut } from 'lucide-react';
import html2canvas from 'html2canvas';

// Custom node component for concepts
const ConceptNode = ({ data }: { data: any }) => {
  const getNodeClasses = () => {
    switch (data.category) {
      case 'main':
        return 'bg-gradient-to-br from-blue-500 to-blue-600 text-white border-blue-700 text-base font-bold py-4 px-6 min-w-[140px] shadow-xl';
      case 'sub':
        return 'bg-gradient-to-br from-green-500 to-green-600 text-white border-green-700 text-sm font-semibold py-3 px-5 min-w-[120px] shadow-lg';
      case 'example':
        return 'bg-gradient-to-br from-purple-500 to-purple-600 text-white border-purple-700 text-xs font-medium py-2 px-4 min-w-[100px] shadow-md';
      default:
        return 'bg-gradient-to-br from-gray-100 to-gray-200 text-gray-800 border-gray-400 text-sm font-medium py-3 px-4 min-w-[110px] shadow-md';
    }
  };

  return (
    <div className={`rounded-xl border-2 text-center transition-all duration-300 hover:scale-105 hover:shadow-2xl cursor-grab active:cursor-grabbing ${getNodeClasses()}`}>
      <Handle type="target" position={Position.Top} className="!bg-gray-400 !w-3 !h-3" />
      <div className="break-words hyphens-auto max-w-[140px]">
        {data.label}
      </div>
      <Handle type="source" position={Position.Bottom} className="!bg-gray-400 !w-3 !h-3" />
    </div>
  );
};

const nodeTypes = {
  conceptNode: ConceptNode,
};

interface ConceptMapProps {
  conceptMapData: {
    concepts: string[];
    relationships: Array<{ from: string; to: string; type: string }>;
  } | null;
  isLoading: boolean;
}

export function ConceptMap({ conceptMapData, isLoading }: ConceptMapProps) {
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  // Generate nodes and edges from concept map data
  React.useEffect(() => {
    if (!conceptMapData || !conceptMapData.concepts) return;

    // Hierarchical layout algorithm
    const createHierarchicalLayout = () => {
      const nodeMap = new Map();
      const incomingEdges = new Map();
      const outgoingEdges = new Map();
      
      // Initialize maps
      conceptMapData.concepts.forEach(concept => {
        incomingEdges.set(concept, []);
        outgoingEdges.set(concept, []);
      });
      
      // Build edge maps
      conceptMapData.relationships.forEach(rel => {
        if (incomingEdges.has(rel.to)) {
          incomingEdges.get(rel.to)!.push(rel.from);
        }
        if (outgoingEdges.has(rel.from)) {
          outgoingEdges.get(rel.from)!.push(rel.to);
        }
      });
      
      // Find root nodes (nodes with no or few incoming edges)
      const rootNodes = conceptMapData.concepts.filter(concept => 
        incomingEdges.get(concept)!.length <= 1
      );
      
      // If no clear roots, pick the first few concepts
      const roots = rootNodes.length > 0 ? rootNodes.slice(0, 3) : conceptMapData.concepts.slice(0, 3);
      
      const levels: string[][] = [];
      const visited = new Set();
      
      // Level 0: Root nodes
      levels[0] = roots;
      roots.forEach(node => visited.add(node));
      
      // Build subsequent levels
      let currentLevel = 0;
      while (currentLevel < levels.length && currentLevel < 5) {
        const nextLevel: string[] = [];
        
        levels[currentLevel].forEach(node => {
          outgoingEdges.get(node)!.forEach(child => {
            if (!visited.has(child)) {
              nextLevel.push(child);
              visited.add(child);
            }
          });
        });
        
        if (nextLevel.length > 0) {
          levels[currentLevel + 1] = nextLevel;
        }
        currentLevel++;
      }
      
      // Add remaining unvisited nodes to the last level
      const remaining = conceptMapData.concepts.filter(concept => !visited.has(concept));
      if (remaining.length > 0) {
        if (levels.length === 0) levels[0] = [];
        levels[levels.length - 1].push(...remaining);
      }
      
      return levels;
    };

    const levels = createHierarchicalLayout();
    
    // Create nodes with improved hierarchical positioning
    const newNodes: Node[] = [];
    const levelHeight = 160; // Reduced for better fit
    const nodeSpacing = 180; // Reduced for better fit
    const containerWidth = 900; // Adjusted to fit better in UI
    
    levels.forEach((level, levelIndex) => {
      const y = 80 + levelIndex * levelHeight;
      
      // Calculate optimal spacing for this level
      const availableWidth = containerWidth - 40; // Leave margins
      const actualSpacing = Math.max(nodeSpacing, availableWidth / Math.max(level.length, 1));
      const totalLevelWidth = (level.length - 1) * actualSpacing;
      const startX = (containerWidth - totalLevelWidth) / 2;
      
      level.forEach((concept, nodeIndex) => {
        const x = level.length === 1 ? containerWidth / 2 : startX + nodeIndex * actualSpacing;
        
        // Categorize nodes by level for better visual hierarchy
        let category = 'sub';
        if (levelIndex === 0) category = 'main';
        else if (levelIndex === 1) category = 'sub';
        else category = 'example';
        
        newNodes.push({
          id: concept,
          type: 'conceptNode',
          position: { x, y },
          data: { 
            label: concept,
            category 
          },
          draggable: true,
        });
      });
    });

    // Create much cleaner edges with minimal visual clutter
    const newEdges: Edge[] = conceptMapData.relationships.map((rel, index) => ({
      id: `${rel.from}-${rel.to}-${index}`,
      source: rel.from,
      target: rel.to,
      label: rel.type,
      type: 'straight', // Use straight lines for clarity
      animated: false,
      style: { 
        stroke: '#94a3b8', // Softer gray color
        strokeWidth: 2,
      },
      labelStyle: { 
        fontSize: 11, 
        fontWeight: 600,
        background: 'rgba(255,255,255,0.95)',
        padding: '4px 8px',
        borderRadius: '6px',
        border: '1px solid #cbd5e1',
        color: '#475569',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
      },
      labelShowBg: true,
      labelBgStyle: {
        fill: 'rgba(255,255,255,0.95)',
        fillOpacity: 0.95
      }
    }));

    setNodes(newNodes);
    setEdges(newEdges);
  }, [conceptMapData, setNodes, setEdges]);

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  );

  const exportAsImage = async () => {
    if (!reactFlowWrapper.current) return;
    
    try {
      const canvas = await html2canvas(reactFlowWrapper.current, {
        backgroundColor: '#ffffff',
        scale: 2, // Higher resolution
      });
      
      // Create download link
      const link = document.createElement('a');
      link.download = 'concept-map.png';
      link.href = canvas.toDataURL();
      link.click();
    } catch (error) {
      console.error('Error exporting image:', error);
    }
  };

  const exportAsJSON = () => {
    if (!conceptMapData) return;
    
    const dataStr = JSON.stringify(conceptMapData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    
    const link = document.createElement('a');
    link.download = 'concept-map.json';
    link.href = URL.createObjectURL(dataBlob);
    link.click();
  };

  if (isLoading) {
    return (
      <div className="w-full h-[600px] bg-gray-50 dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Generating concept map...</p>
        </div>
      </div>
    );
  }

  if (!conceptMapData || !conceptMapData.concepts || conceptMapData.concepts.length === 0) {
    return (
      <div className="w-full h-[600px] bg-gray-50 dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 dark:text-gray-400 mb-2">No concept map generated yet</p>
          <p className="text-sm text-gray-500 dark:text-gray-500">Upload a document and click "Generate Concept Map"</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="flex justify-between items-center">
        <div className="text-sm text-gray-600 dark:text-gray-400">
          {conceptMapData.concepts.length} concepts • {conceptMapData.relationships.length} relationships
        </div>
        <div className="flex gap-2">
          <Button onClick={exportAsJSON} variant="outline" size="sm">
            <Save className="w-4 h-4 mr-2" />
            Export JSON
          </Button>
          <Button onClick={exportAsImage} variant="outline" size="sm">
            <Download className="w-4 h-4 mr-2" />
            Export PNG
          </Button>
        </div>
      </div>

      {/* Concept Map */}
      <div 
        ref={reactFlowWrapper}
        className="w-full h-[700px] bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700"
      >
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          nodeTypes={nodeTypes}
          fitView
          fitViewOptions={{ 
            padding: 20,
            includeHiddenNodes: false,
            minZoom: 0.3,
            maxZoom: 1.2
          }}
          defaultViewport={{ x: 0, y: 0, zoom: 0.6 }}
          attributionPosition="bottom-left"
        >
          <Controls className="!bg-white dark:!bg-gray-800 !border-gray-200 dark:!border-gray-700" />
          <MiniMap 
            className="!bg-gray-100 dark:!bg-gray-800 !border-gray-200 dark:!border-gray-700"
            nodeColor={(node) => {
              switch (node.data.category) {
                case 'main': return '#3b82f6';
                case 'sub': return '#10b981';
                default: return '#8b5cf6';
              }
            }}
          />
          <Background 
            color="#e5e7eb" 
            gap={20} 
            className="dark:!bg-gray-900"
          />
        </ReactFlow>
      </div>

      {/* Legend */}
      <div className="flex justify-center">
        <div className="flex gap-6 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-blue-500 rounded"></div>
            <span className="text-gray-600 dark:text-gray-400">Main Concept</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-green-500 rounded"></div>
            <span className="text-gray-600 dark:text-gray-400">Sub Concept</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-purple-500 rounded"></div>
            <span className="text-gray-600 dark:text-gray-400">Example/Detail</span>
          </div>
        </div>
      </div>
    </div>
  );
}