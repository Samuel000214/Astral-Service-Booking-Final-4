import React, { useRef, useEffect, useState } from 'react'
import { motion, useScroll, useTransform, type MotionValue } from 'framer-motion'

export const ContainerScroll = ({
  titleComponent,
  children,
  aspectRatio,
}: {
  titleComponent: string | React.ReactNode
  children: React.ReactNode
  aspectRatio?: string
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const { scrollYProgress } = useScroll({
    target: containerRef,
  })
  const [device, setDevice] = useState<'mobile' | 'tablet' | 'desktop'>('desktop')

  useEffect(() => {
    const categorize = () => {
      const w = window.innerWidth
      if (w < 640) return 'mobile'
      if (w < 1024) return 'tablet'
      return 'desktop'
    }
    const update = () => setDevice(categorize())
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])

  const scaleDimensions = () => {
    if (device === 'mobile') return [0.7, 0.9]
    if (device === 'tablet') return [0.85, 0.95]
    return [0.9, 0.85]
  }

  const rotate = useTransform(scrollYProgress, [0, 1], [20, 0])
  const scale = useTransform(scrollYProgress, [0, 1], scaleDimensions())
  const translate = useTransform(scrollYProgress, [0, 1], [0, -100])

  return (
    <div className="h-[40rem] md:h-[60rem] flex items-center justify-center relative p-2 md:p-20" ref={containerRef}>
      <div
        className="py-10 md:py-40 w-full relative"
        style={{
          perspective: '1000px',
        }}
      >
        <Header translate={translate} titleComponent={titleComponent} />
        <Card rotate={rotate} translate={translate} scale={scale} aspectRatio={aspectRatio}>
          {children}
        </Card>
      </div>
    </div>
  )
}

export const Header = ({ translate, titleComponent }: { translate: MotionValue<number>; titleComponent: React.ReactNode }) => {
  return (
    <motion.div
      style={{
        translateY: translate,
      }}
      className="max-w-5xl mx-auto text-center"
    >
      {titleComponent}
    </motion.div>
  )
}

export const Card = ({
  rotate,
  scale,
  children,
  aspectRatio = '3 / 4',
}: {
  rotate: MotionValue<number>
  scale: MotionValue<number>
  translate: MotionValue<number>
  children: React.ReactNode
  aspectRatio?: string
}) => {
  return (
    <motion.div
      style={{
        rotateX: rotate,
        scale,
        aspectRatio,
      }}
      className="-mt-12 mx-auto w-full md:w-3/4 lg:w-2/3"
    >
      <div className="h-full w-full overflow-hidden rounded-2xl md:rounded-3xl">
        {children}
      </div>
    </motion.div>
  )
}
