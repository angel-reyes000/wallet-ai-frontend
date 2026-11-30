/** Display only: adds thousands separators, the stored value is never changed. */
export function formatMoney (value: number | string | null | undefined) {
    const amount = Number(value ?? 0);
    const decimals = Number.isInteger(amount) ? 0 : 2;

    return (amount < 0 ? "-$" : "$") + Math.abs(amount).toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}

export function amountColor (value: number | string) {
    return Number(value) < 0 ? "text-neg" : "text-pos";
}

/** Canvas charts can not read CSS variables: keep in sync with the tokens in globals.css. */
export function chartColors (theme: "dark" | "light") {
    const light = theme === "light";

    return {
        font: "Geist, system-ui, sans-serif",
        ink: light ? "#13221a" : "#ffffff",
        muted: light ? "#5a675f" : "#94a59a",
        line: light ? "#e4e4d8" : "#1e2a24",
        surface: light ? "#fffefa" : "rgb(8, 32, 16)",
        accent: light ? "#0f5b38" : "#c5f277",
    };
}
