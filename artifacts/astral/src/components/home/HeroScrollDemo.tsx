import { useEffect, useRef, useState } from 'react'
import { motion, useScroll, useSpring, useTransform } from 'framer-motion'
import { ContainerScroll } from '../ui/container-scroll-animation'

const TECHNICIAN_IMAGE = `${import.meta.env.BASE_URL}Technician.png`
const TOWER_IMAGE = `${import.meta.env.BASE_URL}Tower.png`

const HeroScrollDemo = () => {
  const [aspectRatio, setAspectRatio] = useState<string | undefined>(undefined)
  const sectionRef = useRef<HTMLElement | null>(null)
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 0.85', 'start 0.2'],
  })

  const morph = (start: number, end: number, yFrom: number) => {
    const opacity = useTransform(scrollYProgress, [start, end], [0, 1])
    const y = useTransform(scrollYProgress, [start, end], [yFrom, 0])
    const scale = useTransform(scrollYProgress, [start, end], [0.9, 1])
    return {
      opacity: useSpring(opacity, { stiffness: 140, damping: 24, mass: 0.6 }),
      y: useSpring(y, { stiffness: 140, damping: 24, mass: 0.6 }),
      scale: useSpring(scale, { stiffness: 140, damping: 24, mass: 0.6 }),
    }
  }

  const headlineMotion = morph(0.0, 0.22, 36)
  const imageMotion = morph(0.18, 0.56, 30)
  const cardMotion = morph(0.34, 0.76, 26)
  const descriptionMotion = morph(0.48, 0.9, 20)

  useEffect(() => {
    const img = new Image()
    img.src = TECHNICIAN_IMAGE
    img.onload = () => {
      if (img.naturalWidth && img.naturalHeight) {
        setAspectRatio(`${img.naturalWidth} / ${img.naturalHeight}`)
      }
    }
  }, [])
  return (
    <section
      ref={sectionRef}
      className="relative flex flex-col lg:flex-row items-center justify-center gap-6 py-20 px-6 bg-white"
    >
      <div className="hidden lg:block absolute left-0 top-1/2 -translate-y-1/2 w-2/3 h-[90%] pointer-events-none select-none">
        <img
          src={TOWER_IMAGE}
          alt="Decorative office tower background"
          className="w-full h-full object-contain object-left opacity-25 scale-110"
        />
      </div>
      <ContainerScroll
        titleComponent={
          <div className="space-y-5">
            <motion.h1
              style={headlineMotion}
              className="text-2xl md:text-4xl lg:text-5xl font-bold text-blue-900 drop-shadow-md"
            >
              Request Your IT Support <span className="text-orange-500">Technician</span> Now
            </motion.h1>
          </div>
        }
        aspectRatio={aspectRatio}
      >
        <motion.div style={imageMotion} className="relative h-full w-full">
          <img
            src={TECHNICIAN_IMAGE}
            alt="Technician working on a computer"
            className="w-full h-full object-contain object-bottom"
          />
          <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-white to-transparent" />
          
          {/* Repositioned & Scaled Down Technician Info Card */}
          <motion.div
            style={cardMotion}
            className="absolute bottom-6 left-6 z-20 max-w-[180px] sm:max-w-[220px] text-left space-y-1 bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl p-4 border border-white/50"
          >
            <h2 className="text-sm sm:text-base font-bold text-gray-900 leading-tight">Samuel Campion</h2>
            <p className="text-[10px] sm:text-xs font-semibold text-blue-600 uppercase tracking-wider">IT Support Technician</p>
            <motion.p style={descriptionMotion} className="text-[10px] sm:text-xs text-gray-600 leading-tight">
              Ready to solve your tech issues with professionalism.
            </motion.p>
          </motion.div>
        </motion.div>
      </ContainerScroll>
    </section>
  )
}

export default HeroScrollDemo
