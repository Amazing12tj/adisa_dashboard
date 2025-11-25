import { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import type { PerformanceData } from '../lib/supabase';

interface BarChartProps {
  data: PerformanceData[];
  width?: number;
  height?: number;
}

export default function BarChart({ data, width = 500, height = 300 }: BarChartProps) {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!data || data.length === 0 || !svgRef.current) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const margin = { top: 20, right: 30, bottom: 60, left: 60 };
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    const g = svg
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    const x = d3
      .scaleBand()
      .domain(data.map(d => d.metric))
      .range([0, innerWidth])
      .padding(0.3);

    const y = d3.scaleLinear().domain([0, 100]).range([innerHeight, 0]);

    const colorScale = d3
      .scaleLinear<string>()
      .domain([0, 50, 100])
      .range(['#ef4444', '#f59e0b', '#10b981']);

    const tooltip = d3
      .select('body')
      .append('div')
      .style('position', 'absolute')
      .style('background-color', 'white')
      .style('padding', '8px 12px')
      .style('border-radius', '6px')
      .style('box-shadow', '0 4px 6px rgba(0, 0, 0, 0.1)')
      .style('pointer-events', 'none')
      .style('opacity', 0)
      .style('font-size', '14px')
      .style('color', '#1f2937');

    g.selectAll('.bar')
      .data(data)
      .enter()
      .append('rect')
      .attr('class', 'bar')
      .attr('x', d => x(d.metric)!)
      .attr('width', x.bandwidth())
      .attr('y', innerHeight)
      .attr('height', 0)
      .attr('fill', d => colorScale(d.score))
      .attr('rx', 4)
      .style('cursor', 'pointer')
      .on('mouseover', function (event, d) {
        d3.select(this).transition().duration(200).attr('opacity', 0.8);

        tooltip
          .style('opacity', 1)
          .html(`<strong>${d.metric}</strong><br/>Score: ${d.score}/100`)
          .style('left', event.pageX + 10 + 'px')
          .style('top', event.pageY - 10 + 'px');
      })
      .on('mouseout', function () {
        d3.select(this).transition().duration(200).attr('opacity', 1);
        tooltip.style('opacity', 0);
      })
      .transition()
      .duration(800)
      .delay((_, i) => i * 100)
      .attr('y', d => y(d.score))
      .attr('height', d => innerHeight - y(d.score));

    g.selectAll('.label')
      .data(data)
      .enter()
      .append('text')
      .attr('class', 'label')
      .attr('x', d => x(d.metric)! + x.bandwidth() / 2)
      .attr('y', innerHeight)
      .attr('text-anchor', 'middle')
      .style('fill', 'white')
      .style('font-weight', 'bold')
      .style('font-size', '14px')
      .style('opacity', 0)
      .text(d => d.score)
      .transition()
      .duration(800)
      .delay((_, i) => i * 100)
      .attr('y', d => y(d.score) + 20)
      .style('opacity', 1);

    g.append('g')
      .attr('transform', `translate(0,${innerHeight})`)
      .call(d3.axisBottom(x))
      .selectAll('text')
      .style('fill', '#6b7280')
      .style('font-size', '11px')
      .attr('transform', 'rotate(-30)')
      .style('text-anchor', 'end');

    g.append('g')
      .call(d3.axisLeft(y).ticks(5))
      .selectAll('text')
      .style('fill', '#6b7280')
      .style('font-size', '12px');

    g.selectAll('.domain').style('stroke', '#e5e7eb');
    g.selectAll('.tick line').style('stroke', '#e5e7eb');

    return () => {
      tooltip.remove();
    };
  }, [data, width, height]);

  return <svg ref={svgRef} width={width} height={height} />;
}
