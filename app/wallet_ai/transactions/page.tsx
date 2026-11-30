"use client"

import { FaArrowDown, FaPlus, FaSearch, FaTrash } from 'react-icons/fa'
import { useEffect, useRef, useState } from 'react'
import { Transaction, Category, Card, ModalModes, StateMessage } from '@/app/schemas/schemas';
import { formatMoney, amountColor } from '../components/format';
import Message from '../components/message';
import { validateTransaction, hasErrors, apiErrorMessage } from '@/app/schemas/validation';

function FieldError ({ text }: { text?: string }) {
    return text ? <span role='alert' className='text-[0.8125rem] text-neg'>{text}</span> : null
}

export default function Transactions () {
    const [dataTransactions, setDataTransactions] = useState<Transaction[]>([]);
    const [transaction, setTransaction] = useState<Transaction>({
        id: 0,
        date: "",
        description: "",
        category: "Food",
        card: "Cash",
        amount: 0,
    });
    const [categories, setCategories] = useState<Category[]>();
    const [cards, setCards] = useState<Card[]>();

    const refModalAdd = useRef<HTMLDialogElement>(null);
    const refModalEdit = useRef<HTMLDialogElement>(null);

    const [stateMessage, setStateMessage] = useState<StateMessage>({
        active: false,
        message: "",
        type: "info",
    });
    const [inputSearch, setInputSearch] = useState<string>("");
    const [attempted, setAttempted] = useState<boolean>(false);
    const [formStatus, setFormStatus] = useState<{ type: "error" | "success", text: string } | null>(null);
    const [filters, setFilters] = useState({
        all: true,
        incomes: false,
        expenses: false,
        date: true,
    });

    function openModal (mode: ModalModes, transaction?: Transaction) {
        setAttempted(false);
        setFormStatus(null);

        if (mode === "add") {
            refModalAdd.current?.showModal()
            refModalAdd.current!.style.display = 'flex';

            setTransaction({
                id: 0,
                date: "",
                description: "",
                category: "Food",
                card: "Cash",
                amount: 0,
            })

        } else if (mode === "edit") {
            refModalEdit.current?.showModal()
            refModalEdit.current!.style.display = 'flex';
            setTransaction(transaction!)
        }
    }

    function closeModal(mode: ModalModes) {
        setAttempted(false);
        setFormStatus(null);

        if (mode === "add") {
            refModalAdd.current?.close()
            refModalAdd.current!.style.display = 'none'
        } else if (mode === "edit") {
            refModalEdit.current?.close()
            refModalEdit.current!.style.display = 'none'
        }

        setTransaction({
            id: 0,
            date: "",
            description: "",
            category: "Food",
            card: "Cash",
            amount: 0,
        })
    }

    function typeFilters(a: string, b: string) {
        if (filters.expenses) {
            if (a[0] === "-" || b[0] === "-") {
                return Number(a) - Number(b)
            } else {
                return Number(a) - Number(b)
            }
        } else if (filters.incomes) {
            return Number(b) - Number(a)
        } else {
            return 0
        }
    }

    function dateFilter (a: string, b: string) {
        if (filters.date) {
            return b.localeCompare(a)
        } else {
            return a.localeCompare(b)
        }
    }

    useEffect(() => {

        refModalAdd.current!.style.display = 'none'
        refModalEdit.current!.style.display = 'none'

        const token = localStorage.getItem('token');

        async function getTransactions () {
            try {

                const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_API}/transactions/getTransactions`, {
                    method: 'GET',
                    headers: {
                        'content-type': 'application/json',
                        authorization: `Bearer ${token}`,
                    }
                })

                if (response.status !== 200) {
                    console.log("Error in getTransactions frontend.")
                    return
                }

                const data = await response.json()
                console.log(data)

                setDataTransactions(Array.isArray(data) ? data : []);

            } catch (error) {
                console.log("Error in getTransactions: ", error)
            }
        }

        getTransactions();

        async function getCategories () {
            try {

                const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_API}/categories/getCategories`, {
                    method: 'GET',
                    headers: {
                        'content-type': 'application/json',
                    }
                })

                if (response.status != 200) {
                    console.log("Error in getCategories frontend.")
                    return
                }

                const data = await response.json();
                //console.log(data)

                setCategories(data)

            } catch (error) {
                console.log("Error in getCategories: ", error)
            }
        }

        getCategories()

        async function getCards () {
            try {

                const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_API}/cards/getCards`, {
                    method: 'GET',
                    headers: {
                        'content-type': 'application/json',
                        'authorization': `Bearer ${token}`,
                    }
                })

                if (response.status != 200) {
                    console.log("Error in getCards frontend.")
                    return
                }

                const data = await response.json();
                console.log(data)

                setCards(data)

            } catch (error) {
                console.log("Error in getCards: ", error)
            }
        }

        getCards()

    }, [])

    const formErrors = attempted
        ? validateTransaction(transaction, {
            categories: categories?.map(obj => obj.category_name),
            cards: cards?.map(obj => obj.name),
        })
        : {};

    function submitTransaction (mode: ModalModes) {
        setAttempted(true);
        setFormStatus(null);

        const found = validateTransaction(transaction, {
            categories: categories?.map(obj => obj.category_name),
            cards: cards?.map(obj => obj.name),
        });

        if (hasErrors(found)) return;

        if (mode === "add") {
            postTransaction();
        } else {
            updateTransaction();
        }
    }

    async function postTransaction () {
        
        const token = localStorage.getItem('token');

        try {

            const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_API}/transactions/postTransaction`, {
                method: 'POST',
                headers: {
                    'content-type': 'application/json',
                    'authorization': `Bearer ${token}`,
                },
                body: JSON.stringify({
                    date: transaction.date,
                    description: transaction.description,
                    category: transaction.category,
                    card: transaction.card,
                    amount: transaction.amount,
                })
            })
            
            const data = await response.json();
            //console.log(data)

            if (response.status != 200) {
                console.log("Error in getTransactions frontend.")
                setStateMessage({active: true, message: data.detail, type: 'bad'});
                setFormStatus({ type: "error", text: apiErrorMessage(data) });
                return
            }            

            setDataTransactions(obj => [...obj, data]);
            setStateMessage({active: true, message: "Transaction succesfully created.", type: 'good'});
            setAttempted(false);
            setFormStatus({ type: "success", text: "Transaction succesfully created." });

            setTransaction({
                id: 0,
                date: "",
                description: "",
                category: "Food",
                card: "Cash",
                amount: 0,
            })

        } catch (error) {
            console.log("Error in postTransaction: ", error)
            setFormStatus({ type: "error", text: "Could not reach the server, try again." });
        } finally {
            setTimeout(() => setStateMessage({active: false, message: "", type: 'info'}), 5000);
        }
    }

    async function updateTransaction () {

        const token = localStorage.getItem('token');

        try {

            const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_API}/transactions/updateTransaction`, {
                method: 'PUT',
                headers: {
                    'content-type': 'application/json',
                    authorization: `Bearer ${token}`
                },
                body: JSON.stringify({                    
                    id: transaction.id,
                    date: transaction.date,
                    description: transaction.description,
                    category: transaction.category,
                    card: transaction.card,
                    amount: transaction.amount,
                })
            })

            const data = await response.json()
            //console.log(data)

            if (response.status != 200) {
                console.log("Error in updateTransaction")
                setFormStatus({ type: "error", text: apiErrorMessage(data) });
                return
            }

            setDataTransactions(prev => prev.map(obj => obj.id == data.id ? {...prev,     
                    id: data.id,             
                    date: data.date,
                    description: data.description,
                    category: data.category,
                    card: data.card,
                    amount: data.amount,
                } : obj))

            closeModal("edit");

        } catch (error) {
            console.log("Error in updateTransaction: ", error)
            setFormStatus({ type: "error", text: "Could not reach the server, try again." });
        }
    }

    async function deleteTransaction (transaction_id: number | undefined) {

        const token = localStorage.getItem('token');

        try {

            const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_API}/transactions/deleteTransaction?transaction_id=${transaction_id}`, {
                method: 'DELETE',
                headers: {
                    'content-type': 'application/json',
                    authorization: `Bearer ${token}`
                }
            })

            const data = await response.json();

            if (response.status != 200) {
                console.log("Error in deleteTransaction")
                setFormStatus({ type: "error", text: apiErrorMessage(data) });
                return
            }

            //console.log(data);

            setDataTransactions(prev => prev.filter(obj => obj.id !== data.id ? obj : null));

            closeModal("edit");

        } catch (error) {
            console.log("Error in deleteTransaction: ", error)
            setFormStatus({ type: "error", text: "Could not reach the server, try again." });
        }
    }

    return (
        <>
            {/*--------------------------------------MODAL ADD-----------------------------------------------*/}
            <dialog ref={refModalAdd} className='app-dialog flex w-[95%] max-w-lg flex-col gap-6 p-5 sm:p-7'>
                <div className='flex items-center justify-between'>
                    <p className='font-display text-2xl font-semibold tracking-tight'>Create transaction</p>
                    <button type='button' aria-label='Close' onClick={() => closeModal("add")} className='icon-btn'><FaPlus size={18} className='rotate-45' /></button>
                </div>
                <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
                    <label className='flex w-full flex-col gap-1.5'>
                        <span className='app-label'>Date:</span>
                        <input value={transaction?.date} onChange={((e) => setTransaction(obj => ({...obj, date: e.target.value})))} type='date' min='2000-01-01' max='2100-12-31' aria-invalid={!!formErrors.date} className={'app-field' + (formErrors.date ? ' !border-neg' : '')}></input>
                        <FieldError text={formErrors.date} />
                    </label>
                    <label className='flex w-full flex-col gap-1.5'>
                        <span className='app-label'>Category:</span>
                        <select value={transaction?.category} onChange={(e) => setTransaction(obj => ({...obj, category: e.target.value}))} aria-invalid={!!formErrors.category} className={'app-field cursor-pointer' + (formErrors.category ? ' !border-neg' : '')}>
                            {categories?.map(obj => (
                                <option key={obj.id}>{obj.category_name}</option>
                            ))}
                        </select>
                        <FieldError text={formErrors.category} />
                    </label>
                    <label className='flex w-full flex-col gap-1.5'>
                        <span className='app-label'>Type:</span>
                        <select value={transaction?.card} onChange={(e) => setTransaction(obj => ({...obj, card: e.target.value}))} aria-invalid={!!formErrors.card} className={'app-field cursor-pointer' + (formErrors.card ? ' !border-neg' : '')}>
                            <option>Cash</option>
                            {cards?.map(obj => (
                                <option key={obj.id}>{obj.name}</option>
                            ))}
                        </select>
                        <FieldError text={formErrors.card} />
                    </label>
                    <label className='flex w-full flex-col gap-1.5'>
                        <span className='app-label'>Amount:</span>
                        <input value={transaction?.amount} onChange={(e) => setTransaction(obj => ({...obj, amount: Number(e.target.value)}))} type='number' step='0.01' min={-9999999.99} max={9999999.99} aria-invalid={!!formErrors.amount} className={'app-field' + (formErrors.amount ? ' !border-neg' : '')}></input>
                        {formErrors.amount ? <FieldError text={formErrors.amount} /> : <span className='text-[0.8125rem] text-muted'>Use a negative number for expenses.</span>}
                    </label>
                    <label className='flex w-full flex-col gap-1.5 sm:col-span-2'>
                        <span className='app-label'>Description:</span>
                        <textarea value={transaction.description} onChange={(e) => setTransaction(obj => ({...obj, description: e.target.value}))} placeholder='This is... for this.' maxLength={500} aria-invalid={!!formErrors.description} className={'app-field min-h-24' + (formErrors.description ? ' !border-neg' : '')}></textarea>
                        <FieldError text={formErrors.description} />
                    </label>
                </div>
                {formStatus && <p role='status' className={'text-sm font-medium ' + (formStatus.type === 'error' ? 'text-neg' : 'text-pos')}>{formStatus.text}</p>}
                <div className='flex flex-row gap-3'>
                    <button onClick={() => submitTransaction("add")} className='btn btn-primary flex-1'>Save</button>
                    <button onClick={() => closeModal("add")} className='btn btn-ghost flex-1'>Cancel</button>
                </div>
            </dialog>
            {/*--------------------------------------MODAL EDIT----------------------------------------------*/}
            <dialog ref={refModalEdit} className='app-dialog flex w-[95%] max-w-lg flex-col gap-6 p-5 sm:p-7'>
                <div className='flex items-center justify-between'>
                    <p className='font-display text-2xl font-semibold tracking-tight'>Edit transaction</p>
                    <button type='button' aria-label='Close' onClick={() => closeModal("edit")} className='icon-btn'><FaPlus size={18} className='rotate-45' /></button>
                </div>
                <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
                    <label className='flex w-full flex-col gap-1.5'>
                        <span className='app-label'>Date:</span>
                        <input value={transaction?.date} onChange={((e) => setTransaction(obj => ({...obj, date: e.target.value})))} type='date' min='2000-01-01' max='2100-12-31' aria-invalid={!!formErrors.date} className={'app-field' + (formErrors.date ? ' !border-neg' : '')}></input>
                        <FieldError text={formErrors.date} />
                    </label>
                    <label className='flex w-full flex-col gap-1.5'>
                        <span className='app-label'>Category:</span>
                        <select value={transaction?.category} onChange={(e) => setTransaction(obj => ({...obj, category: e.target.value}))} aria-invalid={!!formErrors.category} className={'app-field cursor-pointer' + (formErrors.category ? ' !border-neg' : '')}>
                            {categories?.map(obj => (
                                <option key={obj.id}>{obj.category_name}</option>
                            ))}
                        </select>
                        <FieldError text={formErrors.category} />
                    </label>
                    <label className='flex w-full flex-col gap-1.5'>
                        <span className='app-label'>Type:</span>
                        <select value={transaction?.card} onChange={(e) => setTransaction(obj => ({...obj, card: e.target.value}))} aria-invalid={!!formErrors.card} className={'app-field cursor-pointer' + (formErrors.card ? ' !border-neg' : '')}>
                            <option>Cash</option>
                            {cards?.map(obj => (
                                <option key={obj.id}>{obj.name}</option>
                            ))}
                        </select>
                        <FieldError text={formErrors.card} />
                    </label>
                    <label className='flex w-full flex-col gap-1.5'>
                        <span className='app-label'>Amount:</span>
                        <input value={transaction?.amount} onChange={(e) => setTransaction(obj => ({...obj, amount: Number(e.target.value)}))} type='number' step='0.01' min={-9999999.99} max={9999999.99} aria-invalid={!!formErrors.amount} className={'app-field' + (formErrors.amount ? ' !border-neg' : '')}></input>
                        {formErrors.amount ? <FieldError text={formErrors.amount} /> : <span className='text-[0.8125rem] text-muted'>Use a negative number for expenses.</span>}
                    </label>
                    <label className='flex w-full flex-col gap-1.5 sm:col-span-2'>
                        <span className='app-label'>Description:</span>
                        <textarea value={transaction.description} onChange={(e) => setTransaction(obj => ({...obj, description: e.target.value}))} placeholder='This is... for this.' maxLength={500} aria-invalid={!!formErrors.description} className={'app-field min-h-24' + (formErrors.description ? ' !border-neg' : '')}></textarea>
                        <FieldError text={formErrors.description} />
                    </label>
                </div>
                {formStatus && <p role='status' className={'text-sm font-medium ' + (formStatus.type === 'error' ? 'text-neg' : 'text-pos')}>{formStatus.text}</p>}
                <div className='flex flex-row gap-3'>
                    <button onClick={() => submitTransaction("edit")} className='btn btn-primary flex-1'>Edit</button>
                    <button onClick={() => closeModal("edit")} className='btn btn-ghost flex-1'>Cancel</button>
                    <button aria-label='Delete transaction' onClick={() => deleteTransaction(transaction.id)} className='btn btn-danger !px-4'><FaTrash size={18} /></button>
                </div>
            </dialog>
            {/* {stateMessage.active ? <Message message={stateMessage.message} type={stateMessage.type} /> : null} */}
            <div className="app-page">
                <header className="flex flex-wrap items-end justify-between gap-5">
                    <h1 className='app-title'>Transactions</h1>
                    <button onClick={() => openModal("add")} className='btn btn-primary'>
                        <FaPlus size={13} />Create transaction
                    </button>
                </header>
                <section className='app-card !p-0'>
                    <div className='flex flex-col gap-4 border-b border-app-line p-4 lg:flex-row lg:items-center lg:justify-between'>
                        <div className='flex items-center gap-3 rounded-full border border-app-line bg-app-bg px-4 transition-colors focus-within:border-accent lg:max-w-sm lg:flex-1'>
                            <FaSearch size={14} aria-hidden className='shrink-0 text-muted' />
                            <input aria-label='Search' value={inputSearch} onChange={(e) => setInputSearch(e.target.value)} maxLength={100} className='min-h-11 w-full bg-transparent text-white placeholder:text-muted focus:outline-0' placeholder="Search..."></input>
                        </div>
                        <div className='flex flex-wrap items-center gap-x-4 gap-y-2'>
                            <p className='app-label'>Order by:</p>
                            <div className='order-last flex w-full rounded-full bg-app-bg p-1 sm:order-none sm:w-auto'>
                                <button aria-pressed={filters.all} value={String(filters.all)} onClick={() => setFilters({all: !filters.all, incomes: false, expenses: false, date: filters.date})} className={'seg ' + (filters.all ? 'seg-on' : '')}>All</button>
                                <button aria-pressed={filters.incomes} value={String(filters.incomes)} onClick={() => setFilters({all: false, incomes: !filters.incomes, expenses: false, date: filters.date})} className={'seg ' + (filters.incomes ? 'seg-on' : '')}>Incomes</button>
                                <button aria-pressed={filters.expenses} value={String(filters.expenses)} onClick={() => setFilters({all: false, incomes: false, expenses: !filters.expenses, date: filters.date})} className={'seg ' + (filters.expenses ? 'seg-on' : '')}>Expenses</button>
                            </div>
                            <button aria-pressed={filters.date} value={String(filters.expenses)} onClick={() => setFilters({all: filters.all, incomes: filters.incomes, expenses: filters.expenses, date: !filters.date})} className={'btn btn-ghost ' + (filters.date ? '' : '!text-muted')}>Date<FaArrowDown size={12} aria-hidden className={filters.date ? '' : 'rotate-180'} /></button>
                        </div>
                    </div>
                    <div tabIndex={0} role='region' aria-label='Transactions' className='tx-wrap'>
                    <table className='tx-table w-full text-left'>
                        <thead>
                            <tr>
                                <th scope='col' className='app-th'>Date</th>
                                <th scope='col' className='app-th'>Description</th>
                                <th scope='col' className='app-th'>Category</th>
                                <th scope='col' className='app-th'>Type</th>
                                <th scope='col' className='app-th !text-right'>Amount</th>
                            </tr>
                        </thead>
                        <tbody>
                            {dataTransactions?.filter(obj =>
                                obj.date.toLowerCase().includes(inputSearch.toLowerCase()) ||
                                obj.description.toLowerCase().includes(inputSearch.toLowerCase()) ||
                                obj.category.toLowerCase().includes(inputSearch.toLowerCase()) ||
                                obj.card.toLowerCase().includes(inputSearch.toLowerCase()) ||
                                obj.type?.toLowerCase().includes(inputSearch.toLowerCase()) ||
                                String(obj.amount).toLowerCase().includes(inputSearch.toLowerCase())
                            ).toSorted((a, b) => dateFilter(a.date, b.date)).sort((a, b) => typeFilters(String(a.amount), String(b.amount)))
                            .map(obj => (
                                <tr key={obj.id} onClick={() => openModal("edit", obj)} className='cursor-pointer border-b border-app-line transition-colors last:border-0 hover:bg-app-raised'>
                                    <td className='app-td whitespace-nowrap text-muted tabular-nums'>{obj.date}</td>
                                    <td className='app-td font-medium wrap-anywhere'>{obj.description}</td>
                                    <td className='app-td'>{obj.category}</td>
                                    <td className='app-td text-muted'>{obj.card} ({obj.type})</td>
                                    <td className={'app-td text-right font-semibold whitespace-nowrap tabular-nums ' + amountColor(obj.amount)}>{formatMoney(obj.amount)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    </div>
                </section>
            </div>
        </>
    )
}
