import { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { PreprocessedData } from '../lib/ml';
import { Network } from 'lucide-react';

interface TreeVizProps {
  model: any;
  processed: PreprocessedData;
}

export default function TreeViz({ model, processed }: TreeVizProps) {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!model || !model.root || !svgRef.current) return;

    // Convert ML-Cart tree to D3 format
    function convertToD3(node: any): any {
      if (!node) return null;
      
      const featureName = node.classifier ? processed.featureNames[node.classifier.splitColumn] : null;
      const splitValue = node.classifier ? node.classifier.splitValue : null;
      
      const isLeaf = !node.left && !node.right;
      
      return {
        name: isLeaf 
          ? (node.distribution && node.distribution[1] > node.distribution[0] ? 'Yes (Attrition)' : 'No (Stay)')
          : `${featureName || 'Split'} ≤ ${typeof splitValue === 'number' ? splitValue.toFixed(1) : splitValue}`,
        children: isLeaf ? [] : [
          convertToD3(node.left),
          convertToD3(node.right)
        ].filter(Boolean),
        isLeaf,
        distribution: node.distribution || [0, 0]
      };
    }

    const treeData = convertToD3(model.root);
    
    // Clear previous
    d3.select(svgRef.current).selectAll('*').remove();

    const width = 1000;
    const height = 600;
    const margin = { top: 40, right: 90, bottom: 50, left: 90 };

    const svg = d3.select(svgRef.current)
      .attr('width', '100%')
      .attr('height', height)
      .attr('viewBox', `0 0 ${width} ${height}`)
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    const treeLayout = d3.tree().size([width - margin.left - margin.right, height - margin.top - margin.bottom]);
    const root = d3.hierarchy(treeData);
    treeLayout(root);

    // Links
    svg.selectAll('.link')
      .data(root.links())
      .enter()
      .append('path')
      .attr('class', 'link')
      .attr('d', d3.linkVertical()
        .x((d: any) => d.x)
        .y((d: any) => d.y) as any
      )
      .attr('fill', 'none')
      .attr('stroke', '#141414')
      .attr('stroke-opacity', 0.1)
      .attr('stroke-width', 1.5);

    // Nodes
    const node = svg.selectAll('.node')
      .data(root.descendants())
      .enter()
      .append('g')
      .attr('class', 'node')
      .attr('transform', d => `translate(${d.x},${d.y})`);

    node.append('circle')
      .attr('r', 5)
      .attr('fill', (d: any) => d.data.isLeaf ? (d.data.name.includes('Yes') ? '#ef4444' : '#10b981') : '#141414');

    node.append('text')
      .attr('dy', (d: any) => d.children ? -12 : 20)
      .attr('text-anchor', 'middle')
      .attr('font-size', '10px')
      .attr('font-weight', 'bold')
      .attr('font-family', 'Inter')
      .text((d: any) => d.data.name)
      .clone(true).lower()
      .attr('stroke', 'white')
      .attr('stroke-width', 3);

  }, [model, processed]);

  return (
    <div className="bg-white rounded-3xl border border-[#141414]/5 p-8 shadow-sm">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-2xl font-black tracking-tighter">Model Interpretation</h2>
          <p className="text-xs font-bold uppercase tracking-widest text-[#141414]/40 mt-1">Hierarchical Decision Logic (CART)</p>
        </div>
        <div className="flex gap-4">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-[#10b981]" />
            <span className="text-[10px] font-bold uppercase">Stay</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-[#ef4444]" />
            <span className="text-[10px] font-bold uppercase">Leave</span>
          </div>
        </div>
      </div>
      
      <div className="relative border border-[#141414]/5 rounded-2xl overflow-hidden bg-[#F5F5F4]/30 cursor-grab active:cursor-grabbing">
        <svg ref={svgRef} className="w-full h-auto" />
        
        <div className="absolute top-4 right-4 p-4 bg-white/80 backdrop-blur-md rounded-xl border border-[#141414]/5 shadow-xl max-w-xs">
          <h4 className="text-[10px] font-black uppercase tracking-widest mb-2 flex items-center gap-2">
            <Network className="w-3 h-3" /> Reading the Tree
          </h4>
          <p className="text-[10px] leading-relaxed text-[#141414]/60">
            Each branch represents a feature threshold. If the condition is met, the model moves left; otherwise, it moves right. Colored leaf nodes represent the final classification decision.
          </p>
        </div>
      </div>
    </div>
  );
}
