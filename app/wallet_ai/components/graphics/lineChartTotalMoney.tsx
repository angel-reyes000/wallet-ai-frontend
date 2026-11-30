"use client";

import ReactECharts from "echarts-for-react";
import { useSettings } from "../settingsProvider";
import { chartColors, formatMoney } from "../format";
import { face, toPixel, type Api, type Point } from "./chart3d";

const BRIGHT_GREEN = "#22c55e";
const DEPTH_X = 18;
const DEPTH_Y = 11;

export default function LineChartTotalMoney({ ListValuesLineChart, DataLabelsX }: { ListValuesLineChart: Array<number>, DataLabelsX: Array<number> }) {
  const { theme } = useSettings();
  const { font, ink, muted, line, surface } = chartColors(theme);
  const light = theme === "light";
  const values = Array.isArray(ListValuesLineChart) ? ListValuesLineChart : [];
  const last = values.length - 1;

  // Depth of the area: one band per segment going backwards, plus the side that closes it on the right.
  // Drawn left to right, so a band on the right covers the one behind it.
  function renderDepth ({ dataIndex: i }: { dataIndex: number }, api: Api) {
    if (i > last) return;

    const point = toPixel(api, i, values[i]);
    const back = ([x, y]: Point): Point => [x + DEPTH_X, y - DEPTH_Y];

    if (i === last) {
      const zero: Point = [point[0], toPixel(api, i, 0)[1]];
      return { type: "group", children: face([point, back(point), back(zero), zero], BRIGHT_GREEN, 0.5) };
    }

    const next = toPixel(api, i + 1, values[i + 1]);
    const falling = next[1] > point[1];

    return { type: "group", children: face([point, next, back(next), back(point)], BRIGHT_GREEN, falling ? 0.32 : 0.12, 1, { stroke: BRIGHT_GREEN, lineWidth: 1, lineJoin: "round" }) };
  }

  const options = {
    // The depth is drawn at once, so the front must not lag behind it while loading or filtering.
    animation: false,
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
        type: "custom",
        renderItem: renderDepth,
        encode: { x: 0, y: 1 },
        data: values.map((value, index) => [index, value]),
        tooltip: { show: false },
        silent: true,
        z: 1,
      },
      {
        data: ListValuesLineChart,
        type: "line",
        z: 2,
        symbol: "circle",
        symbolSize: 8,
        showSymbol: (ListValuesLineChart?.length ?? 0) <= 12,
        // Always bright green on both themes: the line, its glow and the area under it.
        // The fill is opaque so the front reads as solid.
        areaStyle: {
          opacity: 1,
          color: {
            type: "linear", x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: light ? "#7fe0a3" : "#17823f" },
              { offset: 1, color: light ? "#e2f8ea" : "#0a2c17" },
            ],
          },
        },
        lineStyle: { color: BRIGHT_GREEN, width: 3, shadowColor: "rgba(34, 197, 94, 0.55)", shadowBlur: 12, shadowOffsetY: 4 },
        itemStyle: { color: BRIGHT_GREEN, borderColor: surface, borderWidth: 2 },
      },
    ],
    grid: { left: 4, right: 34, bottom: 4, top: 26, containLabel: true },
  };

  return <ReactECharts option={options} style={{'width': '100%', height: '100%'}} />;
}
