"use client"

import logo from '@/public/images-home/wallet-ai-icono.png';
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { User } from '../schemas/schemas';
import { useRouter } from 'next/navigation'; 
import { validateSignUp, hasErrors, apiErrorMessage, type FieldErrors } from '../schemas/validation';

export default function SignUp () {

    const [user, setUser] = useState<User>({
        username: "",
        email: "",
        password: "",
    })

    const [checkBox, setCheckBox] = useState<boolean>(false);

    const [message, setMessage] = useState<string>("");
    const [errors, setErrors] = useState<FieldErrors>({});

    const loading = message.toLowerCase().includes("loading");

    const router = useRouter();

    async function postUser (e: any) {
        e.preventDefault()

        if (loading) return;

        const found = validateSignUp({username: user.username ?? "", email: user.email, password: user.password}, checkBox);
        setErrors(found);

        if (hasErrors(found)) return;

        setMessage("Loading...")

        try {

            const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_API}/users/postUser`, {
                method: 'POST',
                headers: {
                    'content-type': 'application/json',
                },
                body: JSON.stringify({
                    username: (user.username ?? "").trim(),
                    email: user.email.trim(),
                    password: user.password,
                })
            })

            const data = await response.json()
            console.log(data)

            if (response.status != 200 || data.message) {
                setMessage(apiErrorMessage(data))
                return
            }

            router.push('/login')

        } catch (error) {
            console.log("Error in postUser frontend: ", error);
            setMessage("Could not reach the server, try again.");
        } finally {
            setTimeout(() => setMessage(""), 10000);
        }
    }

    return (
        <>
            <div className='grid min-h-dvh grid-cols-[minmax(0,1fr)] bg-paper text-ink lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]'>
                <div className='flex flex-col px-5 py-7 sm:px-10'>
                    <div onClick={() => router.push("/")} className='flex w-fit cursor-pointer flex-row items-center gap-2.5'>
                        <Image src={logo} width={36} height={36} alt='logo'></Image>
                        <p className='flex font-display text-[1.375rem] font-semibold tracking-[-0.03em]'>Wallet-<span className='text-brand'>AI</span></p>
                    </div>
                    <form noValidate onSubmit={(e) => postUser(e)} className='mx-auto my-auto flex w-full max-w-md flex-col gap-8 py-10'>
                        <div className='flex flex-col'>
                           <h1 className='text-[2.75rem] leading-none font-semibold tracking-[-0.04em]'>Create account</h1>
                            <p className='mt-3 text-[1.0625rem] text-ink-soft'>Take less than a minute.</p> 
                        </div>
                        <div className='flex flex-col gap-4'>
                            <label className='flex flex-col gap-1.5'>
                                <span className='text-sm font-medium'>Username:</span>
                                <input onChange={(e) => { setUser({...user, username: e.target.value}); setErrors(prev => ({...prev, username: ''})) }} autoComplete='name' maxLength={100} aria-invalid={!!errors.username} aria-describedby='username-error' placeholder='Your name...' className={'pub-field ' + (errors.username ? 'border-red-500 focus:border-red-500 focus:ring-red-500/30' : 'border-[#b9bdae] focus:border-brand focus:ring-brand/20')}></input>
                                {errors.username && <span id='username-error' role='alert' className='text-sm text-red-700'>{errors.username}</span>}
                            </label>
                            <label className='flex flex-col gap-1.5'>
                                <span className='text-sm font-medium'>Email:</span>
                                <input onChange={(e) => { setUser({...user, email: e.target.value}); setErrors(prev => ({...prev, email: ''})) }} type='email' autoComplete='email' maxLength={100} aria-invalid={!!errors.email} aria-describedby='email-error' placeholder='example@exam.com' className={'pub-field ' + (errors.email ? 'border-red-500 focus:border-red-500 focus:ring-red-500/30' : 'border-[#b9bdae] focus:border-brand focus:ring-brand/20')}></input>
                                {errors.email && <span id='email-error' role='alert' className='text-sm text-red-700'>{errors.email}</span>}
                            </label>
                            <label className='flex flex-col gap-1.5'>
                                <span className='text-sm font-medium'>Password:</span>
                                <input type="password" onChange={(e) => { setUser({...user, password: e.target.value}); setErrors(prev => ({...prev, password: ''})) }} autoComplete='new-password' maxLength={72} aria-invalid={!!errors.password} aria-describedby='password-error' placeholder='Thebestpageaboutofpersonalfinances' className={'pub-field ' + (errors.password ? 'border-red-500 focus:border-red-500 focus:ring-red-500/30' : 'border-[#b9bdae] focus:border-brand focus:ring-brand/20')}></input>
                                {errors.password && <span id='password-error' role='alert' className='text-sm text-red-700'>{errors.password}</span>}
                                <span className='text-sm text-ink-soft'>Minimum 8 characters</span>
                            </label>
                        </div>                        
                        <div className='flex w-full items-center gap-2 text-sm'>
                            <input checked={checkBox} onChange={(e) => { setCheckBox(e.target.checked); setErrors(prev => ({...prev, terms: ''})) }} type='checkbox' aria-invalid={!!errors.terms} aria-describedby='terms-error' className='h-4 w-4 cursor-pointer accent-brand'></input>
                            <p>Acepto los terminos y Avisos de privacidad</p>
                        </div>
                        {errors.terms && <span id='terms-error' role='alert' className='-mt-5 text-sm text-red-700'>{errors.terms}</span>}
                        <div className='flex flex-col gap-3 text-center text-ink-soft'>
                            <p role='alert' className={'m-0 min-h-5 w-full p-0 text-right text-[0.9rem]' + (message.toLowerCase().includes("loading") ? ' text-brand ' : ' text-red-700 ')}>{message}</p>
                            <button type='submit' disabled={loading} className='pub-btn w-full bg-brand text-white hover:bg-brand-dark'>Create account</button>
                            <p>Already have an account? <Link href={'/login'} className='font-semibold text-brand underline decoration-brand/40 underline-offset-4 hover:decoration-brand'>Log in</Link></p>                   
                        </div>
                    </form>
                </div>
                <div className='sticky top-0 hidden h-dvh p-3 lg:block'>
                    <div className='h-full w-full rounded-[24px] bg-[url("@/public/image-login/image_login.png")] bg-cover bg-[position:60%_center] bg-no-repeat'></div>
                </div>
            </div>
        </>
    )
}