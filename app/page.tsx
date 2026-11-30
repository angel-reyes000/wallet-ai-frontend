"use client"

import Image from 'next/image';
import logo from '@/public/images-home/wallet-ai-icono.png';
import logo_premium from '@/public/images-home/wallet-gold-negro.png';
import grafica from '@/public/images-home/grafica-balance-ancha-verde.png';
import step_1 from '@/public/images-home/login-ilustracion.png';
import step_2 from '@/public/images-home/boton-agregar-saldo.png';
import step_3 from '@/public/images-home/grafica-1350x681.png';
import 'aos/dist/aos.css';
import AOS from 'aos';
import { useEffect } from 'react';
import security from '@/public/images-home/escudo-sin-fondo.png';
import { LuLockKeyhole, LuEyeOff, LuFileCheck, LuMenu, LuLock } from 'react-icons/lu';
import { FaPlus } from 'react-icons/fa';
import { useState, useRef } from 'react'; 
import { useRouter } from 'next/navigation'; 

export default function Home () {

  const [openMenu, setOpenMenu] = useState<boolean>(false);
  const [stateToken, setStateToken] = useState<boolean>(false);

  const refModal = useRef<HTMLDialogElement>(null);

  const router = useRouter();

  function scrollIntoViewPersonality (section: string) {
    document.getElementById(section)?.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
    })
  }

  function closeModal (pathLogin: boolean) {
    if (pathLogin) {
      refModal.current!.style.display = 'none';
      refModal.current?.close()
      router.push('/login')
    } else {
      refModal.current!.style.display = 'none';
      refModal.current?.close()
    }
  }

  function showModal() {
    if (!stateToken) {
      refModal.current!.close();
      refModal.current!.style.display = 'flex';
      refModal.current?.showModal();
    } else {
      router.push("/wallet_ai");
    }
  }

  useEffect(() => {

    refModal.current!.style.display = 'none';

    AOS.init({
      duration: 1000, 
      delay: 0,
      once: false,
    })

    const token = localStorage.getItem('token');

    async function getDataUser () {

      try {

        const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_API}/users/getDataUser`, {
          method: 'GET',
          headers: {
            authorization: `Bearer ${token}`,
            'content-type': 'application/json'
          },
        })

        const data = await response.json();

        if (response.status != 200 || data.message) {
          setStateToken(false);
          console.log(data.message)
          return
        }

        console.log(data)

        setStateToken(true);

      } catch (error) {
        console.log("Error in getDataUser: ", error)
      }
    }

    getDataUser();

  }, [stateToken])

  const navLink = 'min-h-11 cursor-pointer rounded-full px-4 text-[0.9375rem] font-medium text-ink-soft transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-brand';
  const mobileNavLink = 'min-h-12 w-full cursor-pointer border-b border-rule text-left text-lg font-medium last:border-0 focus-visible:outline-2 focus-visible:outline-brand';

  return (
    <>
      <dialog ref={refModal} className='m-auto flex w-[90%] max-w-md flex-col gap-7 rounded-[24px] bg-paper p-8 text-ink shadow-2xl backdrop:bg-brand-deep/70 backdrop:backdrop-blur-[3px]'>
          <div className='flex w-fit rounded-full bg-brand p-4 text-lime'>
              <LuLock size={28} />
          </div>
          <div className='flex flex-col gap-3'>
              <p className='font-display text-3xl leading-tight font-semibold tracking-[-0.03em]'>Log in to continue.</p>
              <p className='leading-relaxed text-ink-soft'>For you security we closed your session, log in to continue manage your finances.</p>
          </div>
          <div className='flex w-full flex-col-reverse gap-3 sm:flex-row'>
              <button onClick={() => closeModal(false)} className='pub-btn w-full border border-[#b9bdae] hover:bg-brand-soft sm:w-1/2'>Cancel</button>
              <button onClick={() => closeModal(true)} className='pub-btn w-full bg-brand text-white hover:bg-brand-dark sm:w-1/2'>Log in</button>
          </div>
      </dialog>
      {/*--------------------------------------------------ORIGINAL MENU----------------------------------------------------*/}
      <header className='fixed top-0 z-10 w-full bg-paper/95 text-ink'>
        <div className='mx-auto flex h-[72px] w-full max-w-7xl items-center justify-between border-b border-rule px-5 md:px-10'>
          <div onClick={() => scrollIntoViewPersonality("mainSection")} className='flex cursor-pointer items-center gap-2.5'>
            <Image src={logo} width={36} height={36} alt='logo'></Image>
            <p className='flex font-display text-[1.375rem] font-semibold tracking-[-0.03em]'>Wallet-<span className='text-brand'>AI</span></p>
          </div>
          <div className='hidden items-center gap-1 md:flex'>
            <button type='button' onClick={() => scrollIntoViewPersonality("sectionWork")} className={navLink}>How does it work</button>
            <button type='button' onClick={() => scrollIntoViewPersonality("sectionSecurity")} className={navLink}>Security</button>
            <button onClick={() => {
              localStorage.removeItem('token');
              router.push('/login');
            }} className='pub-btn ml-3 !min-h-11 bg-ink text-sm text-white hover:bg-brand'>{stateToken ? 'Log out' : 'Log in'}</button>
          </div>
          <button type='button' aria-label={openMenu ? 'Close menu' : 'Open menu'} aria-expanded={openMenu} onClick={() => setOpenMenu(!openMenu)} className='flex size-11 cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-brand-soft md:hidden'>
            {openMenu ? (
              <FaPlus size={22} className='rotate-45' />
            ):(
              <LuMenu size={26} />
            )}
          </button>
        </div>
        {openMenu && (
          <div className='flex flex-col border-b border-rule bg-paper px-5 py-2 md:hidden'>
            <button type='button' onClick={() => scrollIntoViewPersonality("sectionWork")} className={mobileNavLink}>How does it work</button>
            <button type='button' onClick={() => scrollIntoViewPersonality("sectionSecurity")} className={mobileNavLink}>Security</button>
          </div>
        )}
      </header>
      {/*--------------------------------------------------MENU FAKE (spacer)----------------------------------------------------*/}
      <div aria-hidden='true' className='h-[72px] w-full bg-paper' />
      <main className='h-auto overflow-x-clip bg-paper text-ink'>
        <section id='mainSection' className='mx-auto grid w-full max-w-7xl items-center gap-12 px-5 py-12 md:grid-cols-2 md:gap-10 md:px-10 md:py-20 lg:gap-16'>
          <div className='flex min-w-0 flex-col gap-6'>
            <h1 className='text-[clamp(2.75rem,5.6vw,4.75rem)] leading-[0.98] font-semibold tracking-[-0.05em]'>Knows <span className='text-brand'>where your money goes</span> before it&apos;s gone</h1>
            <div className='flex flex-col items-start gap-8'>
              <p className='max-w-md text-lg leading-relaxed text-ink-soft'>Gather your accounts and see how much you have left at the end of the month.</p>
              <button onClick={() => showModal()}  data-aos="zoom-in" className='pub-btn w-full bg-brand !px-9 text-lg text-white hover:bg-brand-dark sm:w-auto'>Start...</button>
            </div>
          </div>
          <div className='relative h-[300px] min-w-0 overflow-hidden rounded-[28px] bg-brand-deep sm:h-[380px] lg:h-[440px]'>
            <svg aria-hidden='true' viewBox='0 0 2000 1000' preserveAspectRatio='none' className='absolute inset-0 h-full w-full'>
              <g stroke='#fff' strokeOpacity='.09' vectorEffect='non-scaling-stroke'>
                <path d='M0 200H2000M0 400H2000M0 600H2000M0 800H2000' vectorEffect='non-scaling-stroke' />
              </g>
              <path d='M0 790 L400 665 L795 725 L1190 470 L1580 330 L2000 140 V1000 H0Z' fill='#c5f277' fillOpacity='.1' />
              <path d='M0 790 L400 665 L795 725 L1190 470 L1580 330 L2000 140' fill='none' stroke='#c5f277' strokeWidth='3' vectorEffect='non-scaling-stroke' />
            </svg>
            <div aria-hidden='true' data-aos="fade-up" className='absolute bottom-[-30px] left-[8%] w-[230px] sm:w-[280px] md:w-[76%] md:max-w-[330px]'>
              <div className='card-premium flex aspect-[1.6] w-full -rotate-6 flex-col justify-between rounded-[18px] bg-brand p-5 text-white sm:p-6'>
                <p className='font-display text-xl font-semibold tracking-tight'>Wallet-AI</p>
                <span className='card-chip' />
                <p className='font-mono text-sm tracking-[0.06em] whitespace-nowrap lg:text-lg lg:tracking-[0.08em]'>**** **** **** ****</p>
              </div>
            </div>
          </div>
        </section>
        <section id="sectionWork" className='border-t border-rule bg-brand-soft'>
          <div className='mx-auto w-full max-w-7xl px-5 py-14 md:px-10 md:py-16'>
            <h2 className='mb-7 text-3xl font-semibold tracking-[-0.035em] sm:text-4xl'>¿How does it work?</h2>
            <ol className='border-b border-rule'>
              <li data-aos="fade-up" className='grid grid-cols-[28px_minmax(0,1fr)_112px] items-center gap-4 border-t border-rule py-5 sm:grid-cols-[40px_minmax(0,1fr)_200px] sm:gap-6'>
                <span className='font-display text-2xl font-semibold tracking-tight text-brand sm:text-3xl'>1</span>
                <div>
                  <p className='font-display text-lg font-semibold tracking-[-0.02em] sm:text-xl'>Log in</p>
                  <p className='mt-1 max-w-sm text-[0.9375rem] leading-normal sm:text-base text-ink-soft'>Sign up, log in and start the experience.</p>
                </div>
                <Image src={step_1} sizes='(min-width: 640px) 200px, 112px' className='h-auto w-full rounded-xl' alt='login ilustration'></Image>
              </li>
              <li data-aos="fade-up" className='grid grid-cols-[28px_minmax(0,1fr)_112px] items-center gap-4 border-t border-rule py-5 sm:grid-cols-[40px_minmax(0,1fr)_200px] sm:gap-6'>
                <span className='font-display text-2xl font-semibold tracking-tight text-brand sm:text-3xl'>2</span>
                <div>
                  <p className='font-display text-lg font-semibold tracking-[-0.02em] sm:text-xl'>Add your balance</p>
                  <p className='mt-1 max-w-sm text-[0.9375rem] leading-normal sm:text-base text-ink-soft'>Add as much balance as you want to manage, with no limits.</p>
                </div>
                <Image src={step_2} sizes='(min-width: 640px) 200px, 112px' className='h-auto w-full rounded-xl' alt='button ilustration'></Image>
              </li>
              <li data-aos="fade-up" className='grid grid-cols-[28px_minmax(0,1fr)_112px] items-center gap-4 border-t border-rule py-5 sm:grid-cols-[40px_minmax(0,1fr)_200px] sm:gap-6'>
                <span className='font-display text-2xl font-semibold tracking-tight text-brand sm:text-3xl'>3</span>
                <div>
                  <p className='font-display text-lg font-semibold tracking-[-0.02em] sm:text-xl'>Manage and ajust</p>
                  <p className='mt-1 max-w-sm text-[0.9375rem] leading-normal sm:text-base text-ink-soft'>Review and manage your expenses.</p>
                </div>
                <Image src={step_3} sizes='(min-width: 640px) 200px, 112px' className='h-auto w-full rounded-xl' alt='grafic ilustration'></Image>
              </li>
            </ol>
          </div>
        </section>
        <section id="sectionSecurity" className='bg-brand-deep text-white'>
          <div className='mx-auto grid w-full max-w-7xl gap-14 px-5 py-20 md:px-10 md:py-28 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-20'>
              <div className='flex flex-col items-start gap-8'>
                <h2 className='text-4xl font-semibold tracking-[-0.04em] sm:text-5xl'>Security</h2>
                <p className='max-w-sm text-2xl leading-snug text-white/85'>Your financial information is yours.</p>
                <Image data-aos="zoom-out" src={security} width={120} height={120} alt='shield ilustration'></Image>
              </div>
              <ul className='border-b border-white/15'>
                <li data-aos="fade-up" className='flex items-start gap-5 border-t border-white/15 py-7'>
                  <LuLockKeyhole aria-hidden size={26} className='mt-1 shrink-0 text-lime' />
                  <div>
                    <p className='text-xl font-semibold tracking-tight'>Encrypted end to end</p>
                    <p className='mt-1.5 max-w-[52ch] leading-relaxed text-white/75'>Your financial data is encrypted in transit and at rest, so only you can access it.</p>
                  </div>
                </li>
                <li data-aos="fade-up" className='flex items-start gap-5 border-t border-white/15 py-7'>
                  <LuEyeOff aria-hidden size={26} className='mt-1 shrink-0 text-lime' />
                  <div>
                    <p className='text-xl font-semibold tracking-tight'>Your privacy comes first</p>
                    <p className='mt-1.5 max-w-[52ch] leading-relaxed text-white/75'>We never sell or share your information with third parties. Your data stays yours.</p>
                  </div>
                </li>
                <li data-aos="fade-up" className='flex items-start gap-5 border-t border-white/15 py-7'>
                  <LuFileCheck aria-hidden size={26} className='mt-1 shrink-0 text-lime' />
                  <div>
                    <p className='text-xl font-semibold tracking-tight'>Secure and reliable backups</p>
                    <p className='mt-1.5 max-w-[52ch] leading-relaxed text-white/75'>Strict access controls keep your records safe and always available.</p>
                  </div>
                </li>
              </ul>
          </div>
        </section>
      </main>
      <footer className='border-t border-white/10 bg-[#06140d] text-white/75'>
        <div className='mx-auto grid w-full max-w-7xl gap-4 px-5 py-10 text-sm md:grid-cols-3 md:px-10'>
          <p>Creator: Angel Reyes</p>
          <p>Contact: <a href='mailto:ar731684@gmail.com' className='text-lime underline-offset-4 hover:underline'>ar731684@gmail.com</a></p>
          <p>To report  : </p>
        </div>
      </footer>
    </>

  )
}
