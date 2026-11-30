"use client"

import ReactECharts from "echarts-for-react";
import { format } from "echarts";
import { ListCardsBarChart } from "@/app/schemas/schemas";
import { useSettings } from "../settingsProvider";
import { chartColors, formatMoney } from "../format";
import { face, toPixel, type Api, type Point } from "./chart3d";

export default function BarChartTotalTypes ({ listCardsBarChart }: { listCardsBarChart: ListCardsBarChart[]}) {
    const { theme } = useSettings();
    const { font, ink, muted, line, surface } = chartColors(theme);
    const list = Array.isArray(listCardsBarChart) ? listCardsBarChart : [];

    // Each bar is a box: front, lit top and shaded side.
    function renderBar ({ dataIndex }: { dataIndex: number }, api: Api) {
        const item = list[dataIndex];
        if (!item) return;

        const color = item.background_color || "#888888";
        const [center, valueY] = toPixel(api, dataIndex, Number(item.total));
        const zeroY = toPixel(api, dataIndex, 0)[1];
        const band = (api.size!([1, 0]) as number[])[0];

        const width = Math.min(60, band * 0.42);
        const dx = Math.min(20, width * 0.36);
        const dy = dx * 0.6;
        const left = center - (width + dx) / 2;
        const right = left + width;
        const top = Math.min(valueY, zeroY);
        const bottom = Math.max(valueY, zeroY);
        const back = ([x, y]: Point): Point => [x + dx, y - dy];
        const topFace: Point[] = [[left, top], [right, top], back([right, top]), back([left, top])];

        // the thin border keeps white / black cards visible on either theme
        const edge = { stroke: muted, lineWidth: 0.75, lineJoin: "round" };

        return {
            type: "group",
            children: [
                ...face([[right, top], back([right, top]), back([right, bottom]), [right, bottom]], color, 0.42, 1, edge),
                ...face(topFace, color, 0, 1, edge),
                { type: "polygon", z2: 1, silent: true, shape: { points: topFace }, style: { fill: "rgba(255, 255, 255, 0.3)" } },
                ...face([[left, top], [right, top], [right, bottom], [left, bottom]], color, 0, 2, edge),
                { type: "text", z2: 3, silent: true, style: { text: formatMoney(item.total), x: center, y: top - dy - 7, fill: ink, font: `600 12px ${font}`, align: "center", verticalAlign: "bottom" } },
            ],
        };
    }

    const option = {
        textStyle: { fontFamily: font },
        grid: { top: 40, bottom: 4, left: 4, right: 4, containLabel: true },
        tooltip: {
            backgroundColor: surface,
            borderColor: line,
            textStyle: { color: ink, fontWeight: 600 },
            formatter: ({ dataIndex }: { dataIndex: number }) => list[dataIndex] ? `${format.encodeHTML(list[dataIndex].card)}<br/>Total: ${formatMoney(list[dataIndex].total)}` : "",
        },
        xAxis: {
            type: "category",
            axisLine: { lineStyle: { color: muted } },
            axisTick: { show: false },
            axisLabel: { color: muted, width: 90, overflow: "truncate" },
            data: list.map(obj => obj.card),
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
                type: "custom",
                renderItem: renderBar,
                encode: { x: 0, y: 1 },
                data: list.map((obj, index) => [index, obj.total]),
            }
        ]
    };

    return <ReactECharts option={option} style={{ width: '100%', height: '100%' }} />;

};
