"use client"

import { FaPlus } from "react-icons/fa";
import { useState, useEffect, useRef, type CSSProperties } from "react";
import { Card } from "@/app/schemas/schemas";
import { validateCard, hasErrors, apiErrorMessage, type FieldErrors } from "@/app/schemas/validation";

/** Card color + the glow color used by the .card-premium effect (globals.css). */
function cardStyle (background: string, color: string): CSSProperties {
    return { backgroundColor: background, color, "--card-glow": background } as CSSProperties;
}

type CardStatus = { type: "error" | "success", text: string } | null;

function ErrorList ({ errors, status }: { errors: FieldErrors, status: CardStatus }) {
    const messages = Object.values(errors);

    if (messages.length === 0 && !status) return null;

    return (
        <div role="alert" className="flex flex-col gap-1 text-sm font-medium">
            {messages.map(text => <p key={text} className="text-neg">{text}</p>)}
            {status && <p className={status.type === "error" ? "text-neg" : "text-pos"}>{status.text}</p>}
        </div>
    )
}

export default function Cards () {
    const [openModalAddCard, setOpenModalAddCard] = useState<boolean>(false);
    const [cards, setCards] = useState<Card[]>([]);
    const [dataCard, setDataCard] = useState<Card>({
        id: 0,
        name: "",
        type: "",
        last_numbers: "",
        background_color: "#ffffff",
        color: "#000000",
        expired_date: "",
        created_at: "",
    });

    const [attempted, setAttempted] = useState<boolean>(false);
    const [cardStatus, setCardStatus] = useState<CardStatus>(null);

    const refModalAddCard = useRef<HTMLDialogElement>(null);

    useEffect(() => {

        refModalAddCard.current!.style.display = 'none';

        const token = localStorage.getItem("token");

        async function getCards () {
            try {
                
                const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_API}/cards/getCards`, {
                    method: 'GET',
                    headers: {
                        'content-type': 'application/json',
                        authorization: `Bearer ${token}`
                    }
                })

                const data = await response.json();

                if (response.status != 200) {
                    console.log("Error to get cards.")
                }

                setCards(Array.isArray(data) ? data: []);
                console.log(data);

            } catch (error) {
                console.log("Error in getCards: ", error)
            }
        }

        getCards();

    }, [])

    async function getCards () {

        const token = localStorage.getItem('token')

        try {
            
            const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_API}/cards/getCards`, {
                method: 'GET',
                headers: {
                    'content-type': 'application/json',
                    authorization: `Bearer ${token}`
                }
            })

            const data = await response.json();

            if (response.status != 200) {
                console.log("Error to get cards.")
            }

            setCards(data);
            console.log(data);

        } catch (error) {
            console.log("Error in getCards: ", error)
        }
    }

    const cardErrors = attempted
        ? validateCard(dataCard, { otherNames: cards.filter(obj => obj.id !== dataCard.id).map(obj => obj.name) })
        : {};

    function submitCard (mode: "add" | "edit") {
        setAttempted(true);
        setCardStatus(null);

        const found = validateCard(dataCard, { otherNames: cards.filter(obj => obj.id !== dataCard.id).map(obj => obj.name) });

        if (hasErrors(found)) return;

        if (mode === "add") {
            postCard();
        } else {
            updateCard();
        }
    }

    function resetFormFeedback () {
        setAttempted(false);
        setCardStatus(null);
    }

    async function postCard () {

        const token = localStorage.getItem('token');

        try {

            const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_API}/cards/postCard`, {
                method: 'POST',
                headers: {
                    'content-type': 'application/json',
                    authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    name: dataCard.name, 
                    type: dataCard.type, 
                    last_numbers: dataCard.last_numbers,
                    expired_date: dataCard.expired_date,
                    background_color: dataCard.background_color,
                    color: dataCard.color,
                })
            })

            const data = await response.json()

            if (response.status != 200) {
                console.log("Error post card: ", data.detail)
                setCardStatus({ type: "error", text: apiErrorMessage(data) });
                return
            }

            console.log(data)
            setCards(prev => [...prev, data])
            refModalAddCard.current?.close()
            refModalAddCard.current!.style.display = 'none';
            resetFormFeedback();

        } catch (error) {
            console.log("Error in postCard: ", error)
            setCardStatus({ type: "error", text: "Could not reach the server, try again." });
        }
    }

    async function updateCard () {

        const token = localStorage.getItem('token');

        try {

            const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_API}/cards/updateCard`, {
                method: 'PUT',
                headers: {
                    'content-type': 'application/json',
                    authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    name: dataCard.name, 
                    type: dataCard.type, 
                    last_numbers: dataCard.last_numbers,
                    expired_date: dataCard.expired_date?.slice(0,7),
                    background_color: dataCard.background_color,
                    color: dataCard.color,
                    id: dataCard.id,
                })
            })

            const data = await response.json()

            if (response.status != 200) {
                console.log("Error update card: ", data.detail)
                setCardStatus({ type: "error", text: apiErrorMessage(data) });
                return
            }

            console.log(data)
            resetFormFeedback();
            getCards();
            setDataCard({
                id: 0,
                name: "",
                type: "",
                last_numbers: "",
                background_color: "",
                color: "",
                expired_date: "",
                created_at: "",
            })

        } catch (error) {
            console.log("Error in updateCard: ", error)
            setCardStatus({ type: "error", text: "Could not reach the server, try again." });
        }
    }

    return (
        <>
            <dialog ref={refModalAddCard} className="app-dialog flex w-[95%] max-w-lg flex-col gap-6 p-5 sm:p-7">
                <div className="flex items-center justify-between">
                    <h1 className="text-2xl font-semibold tracking-tight">Add Card</h1>
                    <button aria-label="Close" onClick={() => {
                        refModalAddCard.current?.close()
                        refModalAddCard.current!.style.display = 'none';
                        resetFormFeedback();
                    }} className="icon-btn rotate-45"><FaPlus size={18} /></button>
                </div>
                <div className="flex flex-col gap-5">
                    <div className="flex min-h-[230px] w-full max-w-[400px] flex-col justify-between gap-5 self-center rounded-[18px] p-5 card-premium [&_input]:min-w-0 [&_input]:rounded-t [&_input]:border-b [&_input]:border-current/50 [&_input]:bg-current/5 [&_input]:px-1 [&_select]:rounded-t [&_select]:border-b [&_select]:border-current/50 [&_select_option]:bg-[#ffffff] [&_select_option]:text-[#111111]" style={cardStyle(dataCard.background_color, dataCard.color)}>
                        <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-4">
                            <label className="flex min-w-0 flex-col gap-1 text-sm font-medium [&>*:last-child]:text-base">
                                <span>Name: </span>
                                <input value={dataCard.name} onChange={(e) => setDataCard({...dataCard, name: e.target.value})} maxLength={30} className="w-full"></input>
                            </label>
                            <label className="flex min-w-0 flex-col gap-1 text-sm font-medium [&>*:last-child]:text-base">
                                <span>Type:</span>
                                <select value={dataCard.type} onChange={(e) => setDataCard({...dataCard, type: e.target.value})}>
                                    <option value={''} disabled>Select type</option>
                                    <option value={'Credit'}>Credit</option>
                                    <option value={'Debit'}>Debit</option>
                                </select>
                            </label>
                        </div>
                        <label className="font-mono text-[0.9375rem]">
                            <span className="mb-1 block font-sans text-sm font-medium">Last four digits:</span>**** **** **** 
                            <input value={dataCard.last_numbers} onChange={(e) => setDataCard({...dataCard, last_numbers: e.target.value.replace(/\D/g, "").slice(0, 4)})} inputMode="numeric" maxLength={4} className="ml-1 w-[5.5ch]"></input>
                        </label>
                        <div className="flex items-center justify-between">
                            <label>
                                <span className="text-sm font-medium whitespace-nowrap">CVV: ***</span>
                            </label>
                            <label className="flex min-w-0 items-center gap-1 text-sm font-medium">
                                <span >Vence: </span>
                                <input value={dataCard.expired_date} onChange={(e) => setDataCard({...dataCard, expired_date: e.target.value})} type="month" min="2000-01" max="2100-12"></input>
                            </label>
                        </div>
                    </div>
                    <div className="flex flex-wrap justify-between gap-3 text-sm font-medium">
                        <label className="flex items-center gap-2">
                            Background color:
                            <input value={dataCard.background_color} onChange={(e) => setDataCard({...dataCard, background_color: e.target.value})} type="color" className="h-8 w-10 cursor-pointer rounded bg-transparent"></input>
                        </label>
                        <label className="flex items-center gap-2">
                            Color:
                            <input value={dataCard.color} onChange={(e) => setDataCard({...dataCard, color: e.target.value})} type="color" className="h-8 w-10 cursor-pointer rounded bg-transparent"></input>
                        </label>
                    </div>
                </div>
                <ErrorList errors={cardErrors} status={cardStatus} />
                <div className="flex justify-end gap-3">
                    <button onClick={() => submitCard("add")} className="btn btn-primary w-[110px]">Save</button>
                    <button onClick={() => {
                        refModalAddCard.current?.close()
                        refModalAddCard.current!.style.display = 'none';
                        resetFormFeedback();
                    }} className="btn btn-ghost w-[110px]">Cancel</button>
                </div>
            </dialog>
            <div className="app-page">
                <div className="flex flex-wrap items-end justify-between gap-5">
                    <div>
                        <h1 className='app-title'>Cards</h1>
                        <p className="mt-3 text-muted">Analize visually your cards</p>
                    </div>
                    <button onClick={() => {
                        resetFormFeedback();
                        refModalAddCard.current?.showModal()
                        refModalAddCard.current!.style.display = 'flex';
                        setDataCard({
                            id: 0,
                            name: "",
                            type: "",
                            last_numbers: "",
                            background_color: "#ffffff",
                            color: "#000000",
                            expired_date: "",
                            created_at: "",
                        })
                    }} className="btn btn-primary"><FaPlus size={13}/> Add card</button>
                </div>
                <div className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">
                {cards.sort((a, b) => a.expired_date?.localeCompare(b?.expired_date)).map(card => card.id !== dataCard.id ? (
                    <div key={card.id}>
                        <div className="app-card flex h-full w-full flex-col items-center gap-6">
                            <div className="flex aspect-[1.6] w-full max-w-[380px] shrink-0 flex-col justify-between gap-4 rounded-[18px] p-5 card-premium" style={cardStyle(card.background_color, card.color)}>
                                <div className="flex items-start justify-between gap-3">
                                    <p className="min-w-0 truncate font-display text-xl font-semibold tracking-tight">{card.name}</p>
                                    <p className="text-sm font-medium">{card.type}</p>
                                </div>
                                <span aria-hidden="true" className="card-chip" />
                                <p className="font-mono text-lg tracking-[0.08em]">**** **** **** {card.last_numbers}</p>
                                <div className="flex items-center justify-between text-sm font-medium">
                                    <p>CVV: ***</p>
                                    <p>Vence: {card.expired_date?.slice(0,7)}</p>
                                </div>
                            </div>
                            <div className="flex w-full min-w-0 flex-col gap-5">
                                <div className="flex items-center justify-between">
                                    <h2 className="app-h2">Details</h2>
                                    <button onClick={() => { resetFormFeedback(); setDataCard(card); }} className="btn btn-ghost">Edit card</button>
                                </div>
                                <div className="flex flex-col">
                                    <label className="flex items-baseline justify-between gap-4 border-b border-app-line py-2.5 text-[0.9375rem] last:border-0 [&>p]:font-medium">
                                        <span className="app-label">Name card:</span>
                                        <p>{card.name}</p>
                                    </label>
                                    <label className="flex items-baseline justify-between gap-4 border-b border-app-line py-2.5 text-[0.9375rem] last:border-0 [&>p]:font-medium">
                                        <span className="app-label">Type:</span>
                                        <p>{card.type}</p>
                                    </label>
                                    <label className="flex items-baseline justify-between gap-4 border-b border-app-line py-2.5 text-[0.9375rem] last:border-0 [&>p]:font-medium">
                                        <span className="app-label">Last four digits</span>
                                        <p>{card.last_numbers}</p>
                                    </label>
                                    <label className="flex items-baseline justify-between gap-4 border-b border-app-line py-2.5 text-[0.9375rem] last:border-0 [&>p]:font-medium">
                                        <span className="app-label">Expired date:</span>
                                        <p>{card.expired_date?.slice(0,7)}</p>
                                    </label>
                                    <label className="flex items-baseline justify-between gap-4 border-b border-app-line py-2.5 text-[0.9375rem] last:border-0 [&>p]:font-medium">
                                        <span className="app-label">Background color:</span>
                                        <p className="flex items-center gap-2 font-mono text-sm"><span aria-hidden="true" className="size-4 rounded-[5px] border border-app-line" style={{ backgroundColor: card.background_color }} />{card.background_color}</p>
                                    </label>
                                    <label className="flex items-baseline justify-between gap-4 border-b border-app-line py-2.5 text-[0.9375rem] last:border-0 [&>p]:font-medium">
                                        <span className="app-label">Color:</span>
                                        <p className="flex items-center gap-2 font-mono text-sm"><span aria-hidden="true" className="size-4 rounded-[5px] border border-app-line" style={{ backgroundColor: card.color }} />{card.color}</p>
                                    </label>
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div key={card.id} className="md:col-span-full">
                        <div className="app-card flex w-full flex-col items-center gap-6 !border-accent lg:flex-row lg:items-start lg:gap-8">
                            <div className="flex aspect-[1.6] w-full max-w-[380px] shrink-0 flex-col justify-between gap-4 rounded-[18px] p-5 card-premium" style={cardStyle(dataCard.background_color, dataCard.color)}>
                                <div className="flex items-start justify-between gap-3">
                                    <p className="min-w-0 truncate font-display text-xl font-semibold tracking-tight">{dataCard.name}</p>
                                    <p className="text-sm font-medium">{dataCard.type}</p>
                                </div>
                                <span aria-hidden="true" className="card-chip" />
                                <p className="font-mono text-lg tracking-[0.08em]">**** **** **** {dataCard.last_numbers}</p>
                                <div className="flex items-center justify-between text-sm font-medium">
                                    <p>CVV: ***</p>
                                    <p>Vence: {dataCard.expired_date?.slice(0,7)}</p>
                                </div>
                            </div>
                            <div className="flex w-full min-w-0 flex-col gap-5">
                                <div className="flex items-center justify-between">
                                    <h2 className="app-h2">Details</h2>
                                    <div className="flex gap-2">
                                        <button onClick={() => submitCard("edit")} className="btn btn-primary">Save</button>
                                        <button onClick={() => { resetFormFeedback(); setDataCard({
                                            id: 0,
                                            name: "",
                                            type: "",
                                            last_numbers: "",
                                            background_color: "#ffffff",
                                            color: "#000000",
                                            expired_date: "",
                                            created_at: "",
                                        }); }} className="btn btn-ghost">cancel</button>
                                    </div>
                                </div>
                                <ErrorList errors={cardErrors} status={cardStatus} />
                                <div className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
                                    <label className="flex flex-col gap-1">
                                        <span className="app-label">Name card:</span>
                                        <input value={dataCard.name} onChange={(e) => setDataCard({...dataCard, name: e.target.value})} placeholder="name..." maxLength={30} aria-invalid={!!cardErrors.name} className={"app-field" + (cardErrors.name ? " !border-neg" : "")}></input>
                                    </label>
                                    <label className="flex flex-col gap-1">
                                        <span className="app-label">Type:</span>
                                        <select value={dataCard.type} onChange={(e) => setDataCard({...dataCard, type: e.target.value})} className="app-field cursor-pointer">
                                            <option value={''} disabled>Select type</option>
                                    <option value={'Credit'}>Credit</option>
                                            <option value={'Debit'}>Debit</option>
                                        </select>
                                    </label>
                                    <label className="flex flex-col gap-1">
                                        <span className="app-label">Last four digits:</span>
                                        <input value={dataCard.last_numbers} onChange={(e) => setDataCard({...dataCard, last_numbers: e.target.value.replace(/\D/g, "").slice(0, 4)})} inputMode="numeric" maxLength={4} aria-invalid={!!cardErrors.last_numbers} className={"app-field" + (cardErrors.last_numbers ? " !border-neg" : "")}></input>
                                    </label>
                                    <label className="flex flex-col gap-1">
                                        <span className="app-label">Expired date:</span>
                                        <input value={dataCard.expired_date?.slice(0,7)} onChange={(e) => setDataCard({...dataCard, expired_date: e.target.value})} type="month" min="2000-01" max="2100-12" aria-invalid={!!cardErrors.expired_date} className={"app-field [&::-webkit-calendar-picker-indicator]:invert cursor-pointer" + (cardErrors.expired_date ? " !border-neg" : "")}></input>
                                    </label>
                                    <label className="flex items-center gap-2">
                                        <span className="app-label">Background color:</span>
                                        <input value={dataCard.background_color} onChange={(e) => setDataCard({...dataCard, background_color: e.target.value})} type="color" className="h-8 w-10 cursor-pointer rounded bg-transparent"></input>
                                    </label>
                                    <label className="flex items-center gap-2">
                                        <span className="app-label">Color:</span>
                                        <input value={dataCard.color} onChange={(e) => setDataCard({...dataCard, color: e.target.value})} type="color" className="h-8 w-10 cursor-pointer rounded bg-transparent"></input>
                                    </label>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
                </div>
            </div>
        </>
    )
}
