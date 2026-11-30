"use client";

import ReactECharts from "echarts-for-react";
import { useSettings } from "../settingsProvider";
import { chartColors, formatMoney } from "../format";

const BRIGHT_GREEN = "#22c55e";

export default function LineChartTotalMoney({ ListValuesLineChart, DataLabelsX }: { ListValuesLineChart: Array<number>, DataLabelsX: Array<number> }) {
  const { theme } = useSettings();
  const { font, ink, muted, line, surface } = chartColors(theme);
  const options = {
    textStyle: { fontFamily: font },
    xAxis: {
      type: "category",
      data: DataLabelsX,
      boundaryGap: false,
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { color: muted, margin: 14, hideOverlap: true },
    },
    yAxis: {
      type: "value",
      splitNumber: 4,
      axisLabel: { color: muted },
      splitLine: { lineStyle: { color: line } },
    },
    tooltip: {
      trigger: "axis",
      backgroundColor: surface,
      borderColor: line,
      padding: [10, 14],
      axisPointer: { lineStyle: { color: muted, type: "dashed" } },
      valueFormatter: (value: number) => formatMoney(value),
      textStyle: { color: ink, fontWeight: 600 },
    },
    series: [
      {
        data: ListValuesLineChart,
        type: "line",
        smooth: 0.25,
        symbol: "circle",
        symbolSize: 8,
        showSymbol: (ListValuesLineChart?.length ?? 0) <= 12,
        // Always bright green on both themes: the line, its glow and the area under it.
        areaStyle: {
          color: {
            type: "linear", x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: "rgba(34, 197, 94, 0.45)" },
              { offset: 1, color: "rgba(34, 197, 94, 0.02)" },
            ],
          },
        },
        lineStyle: { color: BRIGHT_GREEN, width: 3, shadowColor: "rgba(34, 197, 94, 0.55)", shadowBlur: 12, shadowOffsetY: 4 },
        itemStyle: { color: BRIGHT_GREEN, borderColor: surface, borderWidth: 2 },
      },
    ],
    grid: { left: 4, right: 22, bottom: 4, top: 16, containLabel: true },
  };

  return <ReactECharts option={options} style={{'width': '100%', height: '100%'}} />;
}
