"use client"

import ReactECharts from "echarts-for-react";
import { TotalToCategory } from "@/app/schemas/schemas";
import { useSettings } from "../settingsProvider";
import { chartColors, formatMoney } from "../format";

const palette = [
  "#8fcf6a", "#f2b84b", "#5bb8c9", "#ef7f62", "#a893e8", "#e6d35c", "#4fa87c",
  "#e58bb2", "#6f9de8", "#c99a6b", "#b7c94f", "#d46a6a", "#7fd1b9", "#9aa6b8",
];

export default function PieChartExpensesToCategory({ TotalCategoryValue }: { TotalCategoryValue: TotalToCategory[] | undefined }) {
  const { theme } = useSettings();
  const { font, ink, surface, line } = chartColors(theme);
  const data = Array.isArray(TotalCategoryValue) ? TotalCategoryValue : [];
  const option = {
    textStyle: { fontFamily: font },
    color: palette,
    tooltip: {
      backgroundColor: surface,
      borderColor: line,
      textStyle: { color: ink, fontWeight: 600 },
      formatter: (item: { name: string, value: number, percent: number }) => `${item.name}<br/>${formatMoney(item.value)} (${item.percent}%)`,
    },
    series: [
      {
        type: "pie",
        center: ["50%", "50%"],
        radius: ["52%", "94%"],
        minShowLabelAngle: 22,
        itemStyle: { borderColor: surface, borderWidth: 3, borderRadius: 6 },
        labelLine: { show: false },
        label: {
            show: true,
            position: 'inside',
            formatter: '{d}%',
            color: '#13221a',
            fontSize: 12,
            fontWeight: 600,
        },
        data,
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
