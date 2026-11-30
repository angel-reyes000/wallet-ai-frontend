"use client"

import { MdPerson, MdColorLens, MdAutoAwesome, MdSecurity, MdInfoOutline, MdLogout } from "react-icons/md";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { dataUser, AppConfiguration } from "@/app/schemas/schemas";
import { useSettings } from "../components/settingsProvider";

const textSecurityPrivacity = `
Your data is not used neither published in any place
your data is storaged sure.
`

const textAboutOf = `
This application was created with the propuse of learning and practice with AI tools 
and the technologies.
`

export default function Configuration () {
    const [dataUser, setDataUser] = useState<dataUser>();
    const refLogoutModal = useRef<HTMLDialogElement>(null);

    const router = useRouter();

    function logout () {
        localStorage.removeItem('token');
        localStorage.removeItem('wallet_ai_theme');
        refLogoutModal.current?.close();
        router.push('/');
    }
    const { theme, setTheme, temperature, setTemperature, saveState } = useSettings();

    useEffect(() => {

        const token = localStorage.getItem('token')

        async function getDataUserConfig () {
            try {

                const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_API}/users/getDataUser`, {
                    method: 'GET',
                    headers: {
                        'content-type': 'application/json',
                        authorization: `Bearer ${token}`,
                    }
                })

                const data = await response.json()

                if (response.status != 200) {
                    console.log("Error in getDataUserConfig...")
                }

                setDataUser(data)
                //console.log(data)

            } catch (error) {
                console.log("Error in getDataUserConfig: ", error)
            }
        }

        getDataUserConfig();

    }, [])

    return (
        <>
            <dialog ref={refLogoutModal} className="app-dialog w-[90%] max-w-sm flex-col items-center gap-6 p-7 text-center open:flex">
                <span className="flex rounded-full bg-neg/15 p-4 text-neg"><MdLogout size={36} /></span>
                <div className="flex flex-col gap-1">
                    <p className="font-display text-2xl font-semibold tracking-tight">Log out?</p>
                    <p className="text-muted">Are you sure you want to log out of your account?</p>
                </div>
                <div className="flex w-full flex-col-reverse gap-3 sm:flex-row">
                    <button onClick={() => refLogoutModal.current?.close()} className="btn btn-ghost flex-1">Cancel</button>
                    <button onClick={() => logout()} className="btn btn-danger flex-1">Log out</button>
                </div>
            </dialog>
            <div className="app-page">
                <div>
                    <h1 className='app-title'>Configuration</h1>
                </div>
                <div className="max-w-5xl border-t border-app-line">
                    <div className="grid gap-x-10 gap-y-4 border-b border-app-line py-7 md:grid-cols-[260px_minmax(0,1fr)] md:py-9">
                        <h2 className="app-h2 flex h-fit items-center gap-3"><MdPerson aria-hidden size={20} className="text-muted" />Account</h2>
                        <div className="grid gap-x-10 gap-y-5 sm:grid-cols-2">
                            <div className="min-w-0">
                                <p className='app-label'>Username:</p>
                                <p>{dataUser?.username}</p>
                            </div>
                            <div className="min-w-0">
                                <p className='app-label'>Email:</p>
                                <p className="break-all">{dataUser?.email}</p>
                            </div>
                            <div className="min-w-0">
                                <p className='app-label'>Created at:</p>
                                <p>{dataUser?.created_at}</p>
                            </div>
                        </div>

                    </div>
                    <div className="grid gap-x-10 gap-y-4 border-b border-app-line py-7 md:grid-cols-[260px_minmax(0,1fr)] md:py-9">
                        <h2 className="app-h2 flex h-fit items-center gap-3"><MdColorLens aria-hidden size={20} className="text-muted" />Appearance</h2>
                        <div className="flex flex-col gap-2">
                            <p className='app-label'>Color background:</p>
                            <label className='flex min-h-11 w-full cursor-pointer items-center justify-between gap-4 font-medium'>
                                White:
                                <input type="checkbox" role="switch" checked={theme === "light"} onChange={(e) => setTheme(e.target.checked ? "light" : "dark")} className="app-switch"></input>
                            </label>
                            <p className="text-sm text-muted">Cambia a tema claro u oscuro.</p>
                            <p aria-live="polite" className={"min-h-4 text-sm font-medium " + (saveState === "error" ? "text-neg" : "text-pos")}>
                                {saveState === "saving" ? "Saving..." : saveState === "saved" ? "Saved" : saveState === "error" ? "Could not save, try again." : ""}
                            </p>
                        </div>
                    </div>
                    <div className="grid gap-x-10 gap-y-4 border-b border-app-line py-7 md:grid-cols-[260px_minmax(0,1fr)] md:py-9">
                        <h2 className="app-h2 flex h-fit items-center gap-3"><MdAutoAwesome aria-hidden size={20} className="text-muted" />AI config</h2>
                        <div>
                            <label className='flex flex-col gap-2 font-semibold'>
                                <div className="flex w-full justify-between">
                                    Temperature:
                                    <p className="text-pos">{temperature}</p>
                                </div>
                                <input value={temperature} onChange={(e) => setTemperature(Number(e.target.value))} type="range" min="0" max="1" step="0.1" className="w-full cursor-pointer accent-accent"></input>
                                <p className="text-sm font-normal text-muted">Mide el nivel de precision de cada respuesta de tu agente de IA donde 0 es mas especifico y 1 mas alusinado.</p>
                                <p aria-live="polite" className={"min-h-4 text-sm font-medium " + (saveState === "error" ? "text-neg" : "text-pos")}>
                                    {saveState === "saving" ? "Saving..." : saveState === "saved" ? "Saved" : saveState === "error" ? "Could not save, try again." : ""}
                                </p>
                            </label>
                        </div>
                    </div>
                    <div className="grid gap-x-10 gap-y-4 border-b border-app-line py-7 md:grid-cols-[260px_minmax(0,1fr)] md:py-9">
                        <h2 className="app-h2 flex h-fit items-center gap-3"><MdSecurity aria-hidden size={20} className="text-muted" />Security and privacity</h2>
                        <div>
                            <p className='app-label'>Security and privacity:</p>
                            <p className="max-w-prose text-[0.9375rem] leading-relaxed text-muted">{textSecurityPrivacity}</p>
                        </div>
                    </div>
                    <div className="grid gap-x-10 gap-y-4 border-b border-app-line py-7 md:grid-cols-[260px_minmax(0,1fr)] md:py-9">
                        <h2 className="app-h2 flex h-fit items-center gap-3"><MdInfoOutline aria-hidden size={20} className="text-muted" />About of</h2>
                        <div>
                            <p className='app-label'>About of:</p>
                            <p className="max-w-prose text-[0.9375rem] leading-relaxed text-muted">{textAboutOf}</p>
                        </div>
                    </div>
                    <div className="grid gap-x-10 gap-y-4 border-b border-app-line py-7 md:grid-cols-[260px_minmax(0,1fr)] md:py-9">
                        <h2 className="app-h2 flex h-fit items-center gap-3"><MdLogout aria-hidden size={20} className="text-neg" />Log out</h2>
                        <div className="flex flex-1 flex-col justify-between gap-4">
                            <p className="max-w-prose text-[0.9375rem] leading-relaxed text-muted">Close your session on this device. You will need to log in again to see your finances.</p>
                            <button onClick={() => refLogoutModal.current?.showModal()} className="btn btn-danger w-fit px-5"><MdLogout size={18} />Log out</button>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}
