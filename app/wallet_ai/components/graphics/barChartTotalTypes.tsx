"use client"

import ReactECharts from "echarts-for-react";
import { ListCardsBarChart } from "@/app/schemas/schemas";
import { useSettings } from "../settingsProvider";
import { chartColors, formatMoney } from "../format";

export default function BarChartTotalTypes ({ listCardsBarChart }: { listCardsBarChart: ListCardsBarChart[]}) {
    const { theme } = useSettings();
    const { font, ink, muted, line, surface } = chartColors(theme);
    const option = {
        textStyle: { fontFamily: font },
        grid: { top: 30, bottom: 4, left: 4, right: 4, containLabel: true },
        tooltip: {
            backgroundColor: surface,
            borderColor: line,
            textStyle: { color: ink, fontWeight: 600 },
            valueFormatter: (value: number) => formatMoney(value),
        },
        xAxis: {
            type: "category",
            axisLine: { lineStyle: { color: muted } },
            axisTick: { show: false },
            axisLabel: { color: muted, width: 90, overflow: "truncate" },
            data: listCardsBarChart?.map(obj => obj.card),
        },
        yAxis: {
            type: "value",
            splitNumber: 4,
            axisLabel: { color: muted },
            splitLine: { lineStyle: { color: line } },
        },
        series: [
            {
                name: "Total",
                type: "bar",
                barMaxWidth: 64,
                data: listCardsBarChart?.map(obj => ({
                    value: obj.total,
                    itemStyle: {
                        color: obj.background_color || "#888888",
                        borderRadius: Number(obj.total) < 0 ? [0, 0, 8, 8] : [8, 8, 0, 0],
                        // keeps white / black cards visible on either theme
                        borderColor: muted,
                        borderWidth: 1,
                    },
                })),
                label: {
                    show: true,
                    position: "top",
                    color: ink,
                    fontSize: 12,
                    fontWeight: 600,
                    formatter: (item: { value: number }) => formatMoney(item.value),
                },
            }
        ]
    };

    return <ReactECharts option={option} style={{ width: '100%', height: '100%' }} />;

};
