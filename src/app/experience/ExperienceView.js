'use client'

import { useRef } from 'react'
import { motion, useReducedMotion, useScroll } from 'framer-motion'
import Image from 'next/image'

import { LiIcon, data } from '@/components'
import Exp from '../../../public/images/work-experience.png'

const Details = ( { title, company, companyWebsite, time, location, description, objective, reducedMotion, isFirst } ) => {
  const itemRef = useRef(null)

  return (
      <li
        ref={ itemRef }
        className="
        my-12 first:mt-0 last:mb-0
        w-full flex flex-col items-start relative
        pl-20 sm:pl-24
      "
      >
        <LiIcon reference={ itemRef } reducedMotion={ reducedMotion } />

        {/* First entry is visible right away; subsequent entries fade and expand in on scroll. */}
        <motion.div
          className="w-full"
          initial={reducedMotion || isFirst ? false : { opacity: 0, y: 48, scale: 0.97 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        >
          <h3 className="capitalize font-bold text-xl md:text-2xl sm:text-base text-gray-700 dark:text-teal-500 mb-1">
            { title }{ ' ' }
            <a
              href={ companyWebsite }
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary capitalize"
            >
              @{ company }
            </a>
          </h3>
          <span className="capitalize font-medium text-sm md:text-base text-dark/75 dark:text-orange-400 block mb-2">
            { time } | { location }
          </span>

          <p className="font-bold text-base md:text-lg sm:text-base dark:text-sky-400 mb-2">
            { objective }
          </p>

          <ul className="list-disc pl-6 space-y-1 font-medium text-sm sm:text-[0.950rem] md:text-base dark:text-sky-500">
            { description.map( ( desc, idx ) => (
              <li key={ idx }>{ desc }</li>
            ) ) }
          </ul>
        </motion.div>
      </li>
  )
}

const Experience = () => {
  const timeline = useRef(null)
  const reducedMotion = useReducedMotion()
  const { scrollYProgress } = useScroll({
    target: timeline,
    offset: ['start center', 'end end'],
  })

  return (
    <main className="mt-8 mb-28 px-4 sm:px-6 md:px-8">
      <Image
        className="mx-auto mb-8 block w-[90%] max-w-xs sm:max-w-sm md:max-w-md"
        src={ Exp }
        height={ 200 }
        width={ 400 }
        alt="Work Experience"
        priority
        sizes="(max-width: 640px) 90vw, (max-width: 768px) 70vw, 400px"
      />

      <div ref={timeline} className="relative mx-auto w-full max-w-3xl">
        {/* Static track and scroll-driven progress rail aligned with LiIcon's circle center (x = 37.5px). */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-[36px] w-[3px] bg-slate-300 dark:bg-slate-600"
        />
        <motion.div
          aria-hidden="true"
          data-testid="experience-progress"
          className="pointer-events-none absolute inset-y-0 left-[36px] w-[3px] origin-top bg-dark dark:bg-light"
          style={{ scaleY: reducedMotion ? 1 : scrollYProgress }}
        />
        <ul className="relative z-10 w-full flex flex-col items-start">
          { data.map( ( { title, company, companyWebsite, time, location, description, objective }, index ) => (
            <Details
              key={ `${company}-${time}` }
              title={ title }
              company={ company }
              companyWebsite={ companyWebsite }
              time={ time }
              location={ location }
              objective={ objective }
              description={ description }
              reducedMotion={ reducedMotion }
              isFirst={ index === 0 }
            />
          ) ) }
        </ul>
      </div>
    </main>
  )
}

export default Experience
