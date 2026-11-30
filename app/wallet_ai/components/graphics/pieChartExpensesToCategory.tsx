"use client"

import ReactECharts from "echarts-for-react";
import { format } from "echarts";
import { TotalToCategory } from "@/app/schemas/schemas";
import { useSettings } from "../settingsProvider";
import { chartColors, formatMoney } from "../format";
import { arc, face, type Api, type Point } from "./chart3d";

const palette = [
  "#8fcf6a", "#f2b84b", "#5bb8c9", "#ef7f62", "#a893e8", "#e6d35c", "#4fa87c",
  "#e58bb2", "#6f9de8", "#c99a6b", "#b7c94f", "#d46a6a", "#7fd1b9", "#9aa6b8",
];

const START = -Math.PI / 2;
const HOLE = 0.5;

/** Same rules the flat pie had: negative totals get no slice, all zeros share it equally. */
function buildSlices (data: TotalToCategory[]) {
  const rows = data
    .map((obj, index) => ({ name: obj.name ?? "", value: Number(obj.value ?? 0), color: palette[index % palette.length] }))
    .filter(obj => obj.value >= 0);
  const total = rows.reduce((sum, obj) => sum + obj.value, 0);
  const share = (value: number) => total > 0 ? value / total : 1 / rows.length;

  return rows.map((obj, index) => {
    const before = rows.slice(0, index).reduce((sum, prev) => sum + share(prev.value), 0);

    return {
      ...obj,
      start: START + before * Math.PI * 2,
      end: START + (before + share(obj.value)) * Math.PI * 2,
      percent: total > 0 ? Number((obj.value / total * 100).toFixed(2)) : 0,
    };
  });
}

export default function PieChartExpensesToCategory({ TotalCategoryValue }: { TotalCategoryValue: TotalToCategory[] | undefined }) {
  const { theme } = useSettings();
  const { font, ink, surface, line } = chartColors(theme);
  const data = Array.isArray(TotalCategoryValue) ? TotalCategoryValue : [];
  // Without categories a gray ring is shown, as the flat pie did.
  const empty = data.length === 0;
  const slices = empty
    ? [{ name: "", value: 0, color: "lightgray", start: START, end: START + Math.PI * 2, percent: 0 }]
    : buildSlices(data);

  // A ring seen from above: the visible walls first, then the tops over them (z2).
  function renderSlice ({ dataIndex }: { dataIndex: number }, api: Api) {
    const slice = slices[dataIndex];
    if (!slice) return;

    const { start, end, color, percent } = slice;
    const rx = Math.min(api.getWidth() * 0.48, api.getHeight() * 0.64);
    const ry = rx * 0.62;
    const depth = rx * 0.2;
    const cx = api.getWidth() / 2;
    const cy = (api.getHeight() - depth) / 2;
    const children: unknown[] = [];

    const wall = (from: number, to: number, scale: number, shade: number, z2: number) => {
      const a = Math.max(start, from);
      const b = Math.min(end, to);
      if (b - a < 0.001) return;

      const upper = arc(cx, cy, rx * scale, ry * scale, a, b);
      const lower = upper.map(([x, y]): Point => [x, y + depth]).reverse();
      children.push(...face([...upper, ...lower], color, shade, z2));
    };

    wall(START, 0, HOLE, 0.55, 1);
    wall(Math.PI, Math.PI * 1.5, HOLE, 0.55, 1);
    wall(0, Math.PI, 1, 0.38, 2);

    children.push(...face(
      [...arc(cx, cy, rx, ry, start, end), ...arc(cx, cy, rx * HOLE, ry * HOLE, end, start)],
      color, 0, 3, { stroke: surface, lineWidth: slices.length > 1 ? 2 : 0, lineJoin: "round" },
    ));

    if (percent > 0 && end - start >= 22 * Math.PI / 180) {
      const middle = (start + end) / 2;
      const radius = (1 + HOLE) / 2;
      children.push({
        type: "text", z2: 4, silent: true,
        style: { text: `${percent}%`, x: cx + rx * radius * Math.cos(middle), y: cy + ry * radius * Math.sin(middle), fill: "#13221a", font: `600 12px ${font}`, align: "center", verticalAlign: "middle" },
      });
    }

    return { type: "group", children };
  }

  const option = {
    textStyle: { fontFamily: font },
    tooltip: {
      backgroundColor: surface,
      borderColor: line,
      textStyle: { color: ink, fontWeight: 600 },
      formatter: ({ dataIndex }: { dataIndex: number }) => slices[dataIndex] ? `${format.encodeHTML(slices[dataIndex].name)}<br/>${formatMoney(slices[dataIndex].value)} (${slices[dataIndex].percent}%)` : "",
    },
    series: [
      {
        type: "custom",
        coordinateSystem: "none",
        renderItem: renderSlice,
        silent: empty,
        data: slices.map(obj => obj.value),
      },
    ],
  };

  return (
    <div className="grid h-full gap-6 sm:grid-cols-2 sm:items-center">
      <div className="h-[260px] min-w-0">
        <ReactECharts option={option} style={{width: '100%', height: '100%'}} />
      </div>
      <ul className="flex max-h-[300px] flex-col overflow-y-auto">
        {data.map((obj, index) => (
          <li key={obj.name} className="flex items-center gap-3 border-b border-app-line py-2 text-sm last:border-0">
            <span aria-hidden="true" className="size-2.5 shrink-0 rounded-[3px]" style={{ backgroundColor: palette[index % palette.length] }} />
            <span className="min-w-0 flex-1 truncate">{obj.name}</span>
            <span className="font-medium tabular-nums">{formatMoney(obj.value)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
