import { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import type { TimeSeriesData } from '../lib/supabase';

interface LineChartProps {
  data: TimeSeriesData[];
  width?: number;
  height?: number;
}

export default function LineChart({ data, width = 600, height = 300 }: LineChartProps) {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!data || data.length === 0 || !svgRef.current) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const margin = { top: 20, right: 30, bottom: 40, left: 60 };
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    const g = svg
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    const parseDate = d3.timeParse('%Y-%m-%d');
    const dataWithDates = data.map(d => ({
      ...d,
      parsedDate: parseDate(d.date)!,
    }));

    const x = d3
      .scaleTime()
      .domain(d3.extent(dataWithDates, d => d.parsedDate) as [Date, Date])
      .range([0, innerWidth]);

    const y = d3
      .scaleLinear()
      .domain([0, d3.max(dataWithDates, d => d.value) as number * 1.1])
      .range([innerHeight, 0]);

    const line = d3
      .line<typeof dataWithDates[0]>()
      .x(d => x(d.parsedDate))
      .y(d => y(d.value))
      .curve(d3.curveMonotoneX);

    const gradient = svg
      .append('defs')
      .append('linearGradient')
      .attr('id', 'line-gradient')
      .attr('gradientUnits', 'userSpaceOnUse')
      .attr('x1', 0)
      .attr('y1', y(0))
      .attr('x2', 0)
      .attr('y2', y(d3.max(dataWithDates, d => d.value) as number));

    gradient.append('stop').attr('offset', '0%').attr('stop-color', '#3b82f6');
    gradient.append('stop').attr('offset', '100%').attr('stop-color', '#60a5fa');

    g.append('path')
      .datum(dataWithDates)
      .attr('fill', 'none')
      .attr('stroke', 'url(#line-gradient)')
      .attr('stroke-width', 3)
      .attr('d', line);

    const area = d3
      .area<typeof dataWithDates[0]>()
      .x(d => x(d.parsedDate))
      .y0(innerHeight)
      .y1(d => y(d.value))
      .curve(d3.curveMonotoneX);

    g.append('path')
      .datum(dataWithDates)
      .attr('fill', 'url(#area-gradient)')
      .attr('opacity', 0.2)
      .attr('d', area);

    const areaGradient = svg
      .select('defs')
      .append('linearGradient')
      .attr('id', 'area-gradient')
      .attr('gradientUnits', 'userSpaceOnUse')
      .attr('x1', 0)
      .attr('y1', y(0))
      .attr('x2', 0)
      .attr('y2', y(d3.max(dataWithDates, d => d.value) as number));

    areaGradient.append('stop').attr('offset', '0%').attr('stop-color', '#3b82f6');
    areaGradient.append('stop').attr('offset', '100%').attr('stop-color', '#60a5fa');

    g.append('g')
      .attr('transform', `translate(0,${innerHeight})`)
      .call(
        d3
          .axisBottom(x)
          .ticks(5)
          .tickFormat(d3.timeFormat('%b %d') as any)
      )
      .selectAll('text')
      .style('fill', '#6b7280')
      .style('font-size', '12px');

    g.append('g')
      .call(d3.axisLeft(y).ticks(5))
      .selectAll('text')
      .style('fill', '#6b7280')
      .style('font-size', '12px');

    g.selectAll('.domain').style('stroke', '#e5e7eb');
    g.selectAll('.tick line').style('stroke', '#e5e7eb');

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

    g.selectAll('circle')
      .data(dataWithDates)
      .enter()
      .append('circle')
      .attr('cx', d => x(d.parsedDate))
      .attr('cy', d => y(d.value))
      .attr('r', 4)
      .attr('fill', '#3b82f6')
      .attr('stroke', 'white')
      .attr('stroke-width', 2)
      .style('cursor', 'pointer')
      .on('mouseover', function (event, d) {
        d3.select(this).transition().duration(200).attr('r', 6);
        tooltip
          .style('opacity', 1)
          .html(
            `<strong>${d3.timeFormat('%B %d, %Y')(d.parsedDate)}</strong><br/>Value: ${d.value.toLocaleString()}`
          )
          .style('left', event.pageX + 10 + 'px')
          .style('top', event.pageY - 10 + 'px');
      })
      .on('mouseout', function () {
        d3.select(this).transition().duration(200).attr('r', 4);
        tooltip.style('opacity', 0);
      });

    return () => {
      tooltip.remove();
    };
  }, [data, width, height]);

  return <svg ref={svgRef} width={width} height={height} />;
}
