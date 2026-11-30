"use client"

import LineChartTotalMoney from "./components/graphics/lineChartTotalMoney"
import PieChartExpensesToCategory from "./components/graphics/pieChartExpensesToCategory"
import { FaCreditCard, FaRegCreditCard, FaMoneyBill1 } from "react-icons/fa6"
import { act, useEffect, useState } from "react"
import { Transaction, TotalToCategory, ListCardsBarChart, TotalToType } from "../schemas/schemas"
import BarChartTotalTypes from '@/app/wallet_ai/components/graphics/barChartTotalTypes';
import { formatMoney, amountColor } from "./components/format";
import { validatePeriod, MIN_YEAR, MAX_YEAR } from "@/app/schemas/validation";

export default function WalletAI () {
    const [lastTransactions, setTransactions] = useState<Transaction[]>();
    const [totalBalance, setTotalBalance] = useState<number>(0);
    const [totalIncomes, setTotalIncomes] = useState<number>(0);
    const [totalExpenses, setTotalExpenses] = useState<number>(0);
    const [listCategoryValue, setListCategoryValue] = useState<TotalToCategory[]>();
    const [filterAllTime, setFilterAllTime] = useState<boolean>(false);
    const [filterMonth, setFilterMonth] =useState<string>("");
    const [filterYear, setFilterYear] = useState<string>("");
    const [dataLabelsX, setDataLabelsX] = useState();
    const [listValuesLineChart, setListValuesLineChart] = useState();
    const [errorFilter, setErrorFilter] = useState<string>("");
    const [listCardsBarChart, setListCardsBarChart] = useState<ListCardsBarChart[]>();
    const [listTotalToType, setListTotalToType] = useState<TotalToType[]>();


    useEffect(() => {

        const token = localStorage.getItem('token');

        // Do not query with a half typed year ("20") or a month without year: show why instead.
        const periodError = validatePeriod(filterMonth, filterYear);

        if (periodError) {
            setErrorFilter(periodError);
            return
        }

        if (filterMonth.length > 0 || filterYear.length > 0) {
            setFilterAllTime(false)
        }

        setErrorFilter("");
        setTotalBalance(0);
        setTotalExpenses(0);
        setTotalIncomes(0);

        async function getGraphicTransactions () {

            if (filterMonth.length > 0 && filterYear.length <= 0) {
                setErrorFilter("Can not filter only to month.")
                return
            }

            try {
                const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_API}/transactions/getGraphicTransactions?year=${filterYear}&month=${filterMonth}`, {
                    method: 'GET',
                    headers: {
                        'content-type': 'application/json',
                        authorization: `Bearer ${token}`
                    }
                })

                const data = await response.json();

                if (response.status != 200) {
                    console.log("Erorr in getTransactionResume: ", data)
                    setErrorFilter(data.detail)
                    return
                }

                setListValuesLineChart(data[0] ?? [])
                setDataLabelsX(data[1] ?? [])
                
            } catch (error) {
                console.log("Error in getTransactionResume: ", error)
                setErrorFilter("Error to get data filters.")
            }
        }

        getGraphicTransactions();

        async function getTotalBalancesExpensesIncomes () {
            try {

                const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_API}/transactions/getTotalBalancesExpensesIncomes?year=${filterYear}&month=${filterMonth}`, {
                    method: 'GET',
                    headers: {
                        'content-type': 'application/json',
                        authorization: `Bearer ${token}`
                    }
                })

                const data = await response.json();

                if (response.status != 200) {
                    console.log("Erorr in getTransactionResume: ", data)
                    setErrorFilter(data.detail)
                    return
                }

                console.log(data)

                setTotalBalance(data.total_balance);
                setTotalExpenses(data.total_expenses);
                setTotalIncomes(data.total_incomes);

            } catch(error) {
                console.log("Error in getTotalBalancesExpensesIncomes: ", error)
            }
        }

        getTotalBalancesExpensesIncomes();

        async function getTotalToCategoryResume () {
            try {

                const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_API}/categories/getGraphicCategories?month=${filterMonth}&year=${filterYear}`, {
                    method: 'GET',
                    headers: {
                        'content-type': 'application/json',
                        authorization: `Bearer ${token}`
                    }
                })

                const data = await response.json();

                if (response.status != 200) {
                    console.log("Erorr in getTotalToCategoryResume: ", data)
                    return
                }
                //console.log("CATEGORIES: ", data)
                setListCategoryValue(data);

            } catch (error) {
                console.log("Error in getTotalToCategoryResume: ", error)
            }
        }

        getTotalToCategoryResume();

        async function getLastTransactions () {
            try {

                const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_API}/transactions/getLastTransactions?month=${filterMonth}&year=${filterYear}`, {
                    method: 'GET',
                    headers: {
                        'content-type': 'application/json',
                        authorization: `Bearer ${token}`
                    }
                })

                const data = await response.json();

                if (response.status != 200) {
                    console.log("Erorr in getLastTransactions: ", data)
                    return
                }
                
                setTransactions(Array.isArray(data) ? data : [])

            } catch (error) {
                console.log("Error in getLastTransactions: ", error)
            }
        }

        getLastTransactions();

        async function getTotalCardsBarChart () {

            const token = localStorage.getItem('token')

            try {
                
                const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_API}/cards/getTotalCardsBarChart?year=${filterYear}&month=${filterMonth}`, {
                    method: 'GET',
                    headers: {
                        'content-type': 'application/json',
                        authorization: `Bearer ${token}`
                    }
                })

                const data = await response.json();

                if (response.status != 200) {
                    console.log("Error to getTotalCardsBarChart.")
                }

                setListCardsBarChart(data)
                console.log("CAAARDSSS: ", data);

            } catch (error) {
                console.log("Error in getTotalCardsBarChart: ", error)
            }
        }

        getTotalCardsBarChart();

        async function getTotalToType () {
            try {
                const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_API}/cards/getTotalToType?year=${filterYear}&month=${filterMonth}`, {
                    method: 'GET',
                    headers: {
                        'content-type': 'application/json',
                        authorization: `Bearer ${token}`
                    }
                })

                const data = await response.json();

                if (response.status != 200) {
                    console.log("Error to getTotalToType: ", data)
                    setListTotalToType([])
                    return
                }

                setListTotalToType(Array.isArray(data) ? data : [])
            } catch (error) {
                console.log("Error in getTotalToType: ", error)
            }
        }

        getTotalToType();

        
    }, [filterAllTime, filterYear, filterMonth])

    function activeFilterAllTime () {
        setFilterMonth("")
        setFilterYear("")
    }

    // Only drives the width of the incomes / expenses bar.
    const moved = Math.abs(Number(totalIncomes || 0)) + Math.abs(Number(totalExpenses || 0));
    const incomesShare = moved > 0 ? Math.abs(Number(totalIncomes || 0)) / moved * 100 : 0;

    return (
        <>
            <div className="app-page">
                <header className="flex flex-col justify-between gap-6 xl:flex-row xl:items-end">
                    <div>
                        <h1 className="app-title">Resume</h1>
                        <p className="mt-3 text-muted">Analize visually the resume of yours accounts</p>
                    </div>
                    <div role="group" aria-label="Filter to" className="flex flex-col gap-2 xl:items-end">
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
                            <span className="w-full text-sm font-semibold sm:w-auto">Filter to:</span>
                            <label className="flex flex-auto items-center gap-2 sm:flex-none">
                                <span className="app-label">Month:</span>
                                <select value={filterMonth} onChange={(e) => setFilterMonth(e.target.value)} className="app-field w-36 flex-auto cursor-pointer sm:flex-none">
                                <option value="">All months</option>
                                <option value="1">January</option>
                                <option value="2">February</option>
                                <option value="3">March</option>
                                <option value="4">April</option>
                                <option value="5">May</option>
                                <option value="6">June</option>
                                <option value="7">July</option>
                                <option value="8">August</option>
                                <option value="9">September</option>
                                <option value="10">October</option>
                                <option value="11">November</option>
                                <option value="12">December</option>
                                </select>
                            </label>
                            <label className="flex flex-1 items-center gap-2 sm:flex-none">
                                <span className="app-label">Year:</span>
                                <input value={filterYear} onChange={(e) => setFilterYear(e.target.value)}
                                    type="number" min={MIN_YEAR} max={MAX_YEAR} aria-invalid={!!errorFilter}
                                    className={"app-field min-w-20 sm:w-24" + (errorFilter ? " !border-neg" : "")}>
                                </input>
                            </label>
                            <button onClick={() => activeFilterAllTime()} className="btn btn-ghost w-full sm:w-auto">All time</button>
                        </div>
                        {errorFilter && <p role="alert" className="text-sm font-medium text-neg">{errorFilter}</p>}
                    </div>
                </header>

                <section className="app-card grid grid-cols-[minmax(0,1fr)] overflow-hidden !p-0 lg:grid-cols-[320px_minmax(0,1fr)]">
                    <div className="flex flex-col justify-between gap-10 border-b border-app-line p-6 lg:border-r lg:border-b-0">
                        <div>
                            <h2 className="app-label !font-sans">Total balance</h2>
                            <p className="mt-2 font-display text-[2.75rem] leading-none font-semibold tracking-[-0.045em] break-words tabular-nums">{formatMoney(totalBalance)}</p>
                        </div>
                        <div>
                            <div aria-hidden="true" className="mb-5 flex h-2 gap-1 overflow-hidden rounded-full bg-app-raised">
                                {moved > 0 && <>
                                    <span className="rounded-full bg-pos" style={{ width: incomesShare + "%" }} />
                                    <span className="flex-1 rounded-full bg-neg" />
                                </>}
                            </div>
                            <div className="flex items-baseline justify-between gap-4 pb-3">
                                <p className="app-label flex items-center gap-2"><span aria-hidden="true" className="size-2 rounded-full bg-pos" />Total Incomes</p>
                                <p className="text-lg font-semibold tabular-nums text-pos">{formatMoney(totalIncomes)}</p>
                            </div>
                            <div className="flex items-baseline justify-between gap-4 border-t border-app-line pt-3">
                                <p className="app-label flex items-center gap-2"><span aria-hidden="true" className="size-2 rounded-full bg-neg" />Total expenses</p>
                                <p className="text-lg font-semibold tabular-nums text-neg">{formatMoney(totalExpenses)}</p>
                            </div>
                        </div>
                    </div>
                    <div className="h-[280px] min-w-0 p-4 sm:p-6 lg:h-[360px]">
                        <LineChartTotalMoney ListValuesLineChart={listValuesLineChart!} DataLabelsX={dataLabelsX!} />
                    </div>
                </section>

                <div className="grid grid-cols-[minmax(0,1fr)] gap-5 xl:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
                    <section className="app-card flex min-w-0 flex-col gap-5">
                        <h2 className="app-h2">Total to category</h2>
                        <div className="min-h-[300px] flex-1">
                            <PieChartExpensesToCategory TotalCategoryValue={listCategoryValue} />
                        </div>
                    </section>
                    <section className="app-card flex min-w-0 flex-col gap-3 !px-2">
                        <h2 className="app-h2 px-4">Last moviments</h2>
                        <div tabIndex={0} role="region" aria-label="Last moviments" className="max-h-[320px] overflow-auto rounded-xl focus-visible:outline-2 focus-visible:outline-accent">
                            <table className="w-full">
                                <thead className="sticky top-0 bg-app-surface">
                                    <tr>
                                        <th scope="col" className="app-th">Category</th>
                                        <th scope="col" className="app-th">Type</th>
                                        <th scope="col" className="app-th !text-right">Amount</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {lastTransactions?.map((obj) => (
                                        <tr key={obj.id} className="border-b border-app-line transition-colors last:border-0 hover:bg-app-raised">
                                            <td className="app-td font-medium">{obj.category}</td>
                                            <td className="app-td text-muted">{obj.card}</td>
                                            <td className={"app-td text-right font-medium tabular-nums " + amountColor(obj.amount)}>{formatMoney(obj.amount)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </section>
                </div>

                <section className="flex flex-col gap-5">
                    <h2 className="app-title !text-2xl">Total to type</h2>
                    <div className="app-card h-[320px]">
                        <BarChartTotalTypes listCardsBarChart={listCardsBarChart!} />
                    </div>
                    <div className="grid gap-5 lg:grid-cols-3">
                        {[
                            { type: "Credit", label: "Credit card", Icon: FaCreditCard },
                            { type: "Debit", label: "Debit card", Icon: FaRegCreditCard },
                            { type: "Cash", label: "Cash", Icon: FaMoneyBill1 },
                        ].map(({ type, label, Icon }) => {
                            const row = listTotalToType?.find(r => r.type === type)
                            return (
                                <div key={type} className="app-card flex flex-col gap-5">
                                    <div className="flex items-start justify-between gap-4">
                                        <p className="font-semibold">{label}</p>
                                        <Icon aria-hidden="true" size={20} className="text-muted" />
                                    </div>
                                    <div>
                                        <p className="app-label">Total money: </p>
                                        <p className="mt-1 font-display text-3xl font-semibold tracking-[-0.035em] tabular-nums">{formatMoney(row?.total_money)}</p>
                                    </div>
                                    <dl className="text-sm [&>div]:flex [&>div]:justify-between [&>div]:gap-3 [&>div]:border-t [&>div]:border-app-line [&>div]:py-2.5">
                                        <div><dt className="text-muted">Total moviments: </dt><dd className="font-medium tabular-nums">{Number(row?.total_moviments ?? 0)}</dd></div>
                                        <div><dt className="text-muted">Total incomes: </dt><dd className="font-medium tabular-nums text-pos">{formatMoney(row?.total_incomes)}</dd></div>
                                        <div className="!pb-0"><dt className="text-muted">Total expenses: </dt><dd className="font-medium tabular-nums text-neg">{formatMoney(row?.total_expenses)}</dd></div>
                                    </dl>
                                </div>
                            )
                        })}
                    </div>
                </section>
            </div>
        </>
    )
}
