'use client'

import { useRef } from 'react'
import { motion, useReducedMotion, useScroll } from 'framer-motion'
import Image from 'next/image'

import data from '@/components/data'
import Exp from '../../../public/images/work-experience.png'

const Details = ( { title, company, companyWebsite, time, location, description, objective, reducedMotion } ) => {
  return (
      <li
        className="
        my-12 first:mt-0 last:mb-0 
        w-full sm:w-[85%] md:w-[70%] lg:w-[60%] 
        mx-auto flex flex-col items-start relative
        pl-12 sm:pl-14 md:pl-16
      "
      >
        <span className="absolute left-4 top-2">
          <span aria-hidden="true" className="block h-3 w-3 rounded-full bg-primary dark:bg-primaryDark" />
        </span>

        {/* Entries slide into place with their text at full contrast throughout. */}
        <motion.div
          className="w-full"
          initial={reducedMotion ? false : { y: 36 }}
          whileInView={{ y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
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

      <div ref={timeline} className="relative mx-auto w-full max-w-4xl">
        {/* Animate just the narrow timeline rail so scrolling cannot tint the page. */}
        <motion.div
          aria-hidden="true"
          data-testid="experience-progress"
          className="pointer-events-none absolute inset-y-0 left-0 w-px origin-top bg-primary dark:bg-primaryDark"
          style={{ scaleY: reducedMotion ? 1 : scrollYProgress }}
        />
        <ul className="w-full border-l border-slate-300 dark:border-slate-600">
          { data.map( ( { title, company, companyWebsite, time, location, description, objective } ) => (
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
            />
          ) ) }
        </ul>
      </div>
    </main>
  )
}

export default Experience
