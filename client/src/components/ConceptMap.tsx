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
  return (
    <div className={`px-4 py-3 shadow-lg rounded-lg border-2 min-w-[120px] text-center ${
      data.category === 'main' 
        ? 'bg-blue-500 text-white border-blue-600'
        : data.category === 'sub' 
        ? 'bg-green-100 text-green-800 border-green-300'
        : 'bg-purple-100 text-purple-800 border-purple-300'
    }`}>
      <Handle type="target" position={Position.Top} className="!bg-gray-400" />
      <div className="font-semibold text-sm">
        {data.label}
      </div>
      <Handle type="source" position={Position.Bottom} className="!bg-gray-400" />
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

    // Create nodes from concepts
    const newNodes: Node[] = conceptMapData.concepts.map((concept, index) => {
      // Arrange nodes in a circular layout
      const angle = (index * 2 * Math.PI) / conceptMapData.concepts.length;
      const radius = Math.max(200, conceptMapData.concepts.length * 20);
      const x = 400 + radius * Math.cos(angle);
      const y = 300 + radius * Math.sin(angle);
      
      // Categorize nodes
      let category = 'sub';
      if (index === 0) category = 'main'; // First concept is main
      if (index < 3) category = 'sub'; // First 3 are sub-concepts
      else category = 'example'; // Rest are examples

      return {
        id: concept,
        type: 'conceptNode',
        position: { x, y },
        data: { 
          label: concept,
          category 
        },
        draggable: true,
      };
    });

    // Create edges from relationships
    const newEdges: Edge[] = conceptMapData.relationships.map((rel, index) => ({
      id: `${rel.from}-${rel.to}-${index}`,
      source: rel.from,
      target: rel.to,
      label: rel.type,
      type: 'smoothstep',
      animated: true,
      style: { stroke: '#6366f1', strokeWidth: 2 },
      labelStyle: { 
        fontSize: 11, 
        fontWeight: 500,
        background: 'white',
        padding: '2px 6px',
        borderRadius: '4px',
        border: '1px solid #e5e7eb'
      },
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
        className="w-full h-[600px] bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden"
      >
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          nodeTypes={nodeTypes}
          fitView
          fitViewOptions={{ padding: 50 }}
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