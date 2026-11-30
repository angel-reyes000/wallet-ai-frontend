import type { CustomSeriesRenderItemAPI } from "echarts";

export type Point = [number, number];
export type Api = CustomSeriesRenderItemAPI;

/** api.coord() with the [x, y] pair typed. */
export function toPixel (api: Api, x: number, y: number): Point {
    const [px, py] = api.coord([x, y]);
    return [px, py];
}

/** One flat face of a 3D shape. "shade" is black laid over the color: 0 = lit face, 1 = black. */
export function face (points: Point[], fill: string, shade = 0, z2 = 1, style: Record<string, unknown> = {}) {
    const children: unknown[] = [{ type: "polygon", z2, shape: { points }, style: { fill, ...style }, emphasis: { style: { opacity: 0.88 } } }];

    // A black veil instead of computing a darker color, so any CSS color of a card works.
    if (shade > 0) {
        children.push({ type: "polygon", z2, silent: true, shape: { points }, style: { fill: `rgba(0, 0, 0, ${shade})` } });
    }

    return children;
}

/** Points of an ellipse arc, angles in radians (0 = right, clockwise on screen). */
export function arc (cx: number, cy: number, rx: number, ry: number, start: number, end: number): Point[] {
    const steps = Math.max(2, Math.ceil(Math.abs(end - start) / 0.04));

    return Array.from({ length: steps + 1 }, (_, i) => {
        const angle = start + (end - start) * i / steps;
        return [cx + rx * Math.cos(angle), cy + ry * Math.sin(angle)];
    });
}
