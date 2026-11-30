"use client"

import Image from 'next/image';
import Link from 'next/link';
import logo from '@/public/images-home/wallet-ai-icono.png';
import { FaHome, FaCreditCard } from 'react-icons/fa';
import { FiSettings } from 'react-icons/fi';
import './menu.css';
import { FaTriangleExclamation } from 'react-icons/fa6';
import { LuArrowUpDown } from 'react-icons/lu';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState, useRef } from 'react';
import { dataUser } from '@/app/schemas/schemas'; 
import { jwtDecode } from 'jwt-decode'; 

const sections = [
    { href: '/wallet_ai', label: 'Resume', Icon: FaHome },
    { href: '/wallet_ai/transactions', label: 'Transactions', Icon: LuArrowUpDown },
    { href: '/wallet_ai/cards', label: 'Cards', Icon: FaCreditCard },
    { href: '/wallet_ai/configuration', label: 'Configuration', Icon: FiSettings },
];

export default function Menu () {
    const [dataUser, setDataUser] = useState<dataUser>(); 

    const refModal = useRef<HTMLDialogElement>(null);

    const router = useRouter();
    const pathname = usePathname();

    useEffect(() => {
        const token = localStorage.getItem('token');

        if (!token) {
            console.log("Session expired")
            refModal.current?.showModal();
            refModal.current!.style.display = 'flex';
            return
        }

        const { exp } = jwtDecode(token!)

        const expired = (exp! * 1000) - Date.now();

        const expireTimer = setTimeout(() => {
            console.log("Session expired")
            refModal.current?.showModal();
            refModal.current!.style.display = 'flex';
            return
        }, expired)

        async function getDataUser () {
            
            refModal.current!.style.display = 'none';

            try {

                const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_API}/users/getDataUser`, {
                    method: 'GET',
                    headers: {
                        'content-type': 'application/json',
                        authorization: `Bearer ${token}`
                    }
                })

                if (response.status != 200) {
                    console.log("Session expired")
                    refModal.current?.showModal();
                    refModal.current!.style.display = 'flex';
                    return
                }

                const data = await response.json()

                setDataUser(data);

            } catch (error) {
                console.log("Error in getDataUser: ", error);
            }
        }

        getDataUser();

        // a stale timer from a previous session would show "Session expired" after logging in again
        return () => clearTimeout(expireTimer);

    }, [])

    function redirectionLogin () {
        router.push('/login');
        refModal.current!.style.display = 'none';
        refModal.current!.close();
    }

    return (
        <>
            <dialog ref={refModal} className='app-dialog flex w-[90%] max-w-sm flex-col gap-5 p-7'>
                <div className='flex items-center justify-center w-full'>
                    <FaTriangleExclamation size={56} className='rounded-full bg-amber-300/10 p-4 text-amber-300' />
                </div>
                <div className='flex justify-between'>
                    <p className='w-full text-center font-display text-2xl font-semibold tracking-tight'>Session expired!</p>
                </div>
                <div className='flex flex-row'>
                    <button onClick={() => redirectionLogin()}
                        className='btn btn-primary w-full'>
                            Log in
                    </button>
                </div>
            </dialog>
            <aside className='menu'>
                <div onClick={() => router.push('/')} className='menu_logo'>
                    <Image src={logo} width={34} height={34} alt='logo'></Image>
                    <p>Wallet-<span>AI</span></p>
                </div>
                <nav aria-label='Primary' className='menu_sections'>
                    {sections.map(({ href, label, Icon }) => (
                        <Link key={href} href={href} aria-current={pathname === href ? 'page' : undefined} title={label}>
                            <Icon size={18} aria-hidden /><span>{label}</span>
                        </Link>
                    ))}
                </nav>
                <div className='menu_user'>
                    <p className='menu_letter'>{dataUser?.username[0].toUpperCase()}</p>
                    <div className='menu_emailname'>
                        <p>{dataUser?.username}</p>
                        <p>{dataUser?.email}</p>
                    </div>
                </div>
            </aside>
        </>
    )
}
