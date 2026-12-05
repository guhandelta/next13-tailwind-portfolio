'use client'

import { useState } from 'react'
import dynamic from 'next/dynamic'
import Image from 'next/image'
import { Layout } from '@/components'
import projects from '@/components/projects'
import LedgerPuzzle from "@/components/BrowserLedgerPuzzle"


const ProjectScene = dynamic(() => import('@/components/ProjectScene'), { ssr: false })

const categories = ['AI', 'Web interfaces', 'Backend']
const categoryByProject = ['AI', 'Web interfaces', 'AI', 'Web interfaces', 'Web interfaces', 'Web interfaces', 'Backend', 'Backend', 'Web interfaces']

export default function Projects() {
  const [category, setCategory] = useState('All')
  const visible = projects.filter(({ key }) => category === 'All' || categoryByProject[key - 1] === category)

  return (
    <>
      <main className="text-dark dark:text-light">
        <Layout className="!py-12">
          <div className="project-hero">
            <div>
              <h1 className="text-6xl font-bold tracking-tight sm:text-4xl">Projects</h1>
              <p className="mt-4 max-w-lg text-lg">Explore my work in AI, web interfaces, and backend development.</p>
            </div>
            <ProjectScene />
          </div>
          <section aria-labelledby="project-work" className="mt-16">
            <h2 id="project-work" className="text-3xl font-bold">Selected work</h2>
            <div className="my-6 flex flex-wrap gap-2" role="group" aria-label="Filter projects">
              {['All', ...categories].map((label) => (
                <button key={label} type="button" aria-pressed={category === label} onClick={() => setCategory(label)} className="portfolio-filter">
                  {label}
                </button>
              ))}
            </div>
            <p className="sr-only" role="status">{visible.length} projects</p>
            <div className="grid grid-cols-3 gap-6 lg:grid-cols-2 sm:grid-cols-1">
              {visible.map(({ key, title, summary, image, link, github }) => (
                <article key={key} className="project-card">
                  <div className="relative aspect-video bg-slate-100 dark:bg-slate-800">
                    <Image src={image} alt="" fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" className="object-contain" />
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <p className="text-sm font-semibold text-indigo-700 dark:text-indigo-300">{categoryByProject[key - 1]}</p>
                    <h3 className="mt-2 text-xl font-bold">{title}</h3>
                    <p className="mb-5 mt-2 opacity-85">{summary}</p>
                    <div className="mt-auto flex flex-wrap gap-4 font-semibold">
                      {link !== github && <a className="underline underline-offset-4" href={link} target="_blank" rel="noopener noreferrer" aria-label={`Open demo for ${title} (new tab)`}>Open demo ↗</a>}
                      <a className="underline underline-offset-4" href={github} target="_blank" rel="noopener noreferrer" aria-label={`Source code for ${title} (new tab)`}>Source code ↗</a>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
          <LedgerPuzzle />
        </Layout>
      </main>
    </>
  )
}
