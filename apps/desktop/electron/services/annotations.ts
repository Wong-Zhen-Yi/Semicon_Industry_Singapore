import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { z } from 'zod'
import type { ProspectAnnotation, ProspectMutation } from '../shared/contract.js'

const annotationSchema = z.object({
  companyId: z.string().min(1),
  shortlisted: z.boolean(),
  priority: z.enum(['high', 'medium', 'low']),
  status: z.enum(['watching', 'target', 'contacted', 'working-with', 'parked', 'not-fit']),
  notes: z.string().max(4000),
  updatedAt: z.string(),
})
const storeSchema = z.object({ version: z.literal(1), annotations: z.array(annotationSchema) })

let cached: ProspectAnnotation[] | null = null
let writeChain: Promise<void> = Promise.resolve()

export function annotationsPath(): string {
  const appData = process.env.APPDATA ?? join(process.env.USERPROFILE ?? '', 'AppData', 'Roaming')
  return join(appData, 'SingaporeSemiconductorTerminal', 'prospects.json')
}

export async function readAnnotations(): Promise<ProspectAnnotation[]> {
  if (cached) return cached
  try {
    const parsed = storeSchema.safeParse(JSON.parse(await readFile(annotationsPath(), 'utf8')))
    cached = parsed.success ? parsed.data.annotations : []
  } catch (error) {
    if (!error || typeof error !== 'object' || !('code' in error) || error.code !== 'ENOENT') {
      if (!(error instanceof SyntaxError)) throw error
    }
    cached = []
  }
  return cached
}

async function persist(value: ProspectAnnotation[]): Promise<void> {
  const target = annotationsPath()
  await mkdir(dirname(target), { recursive: true })
  const temporary = `${target}.${process.pid}.tmp`
  await writeFile(temporary, JSON.stringify({ version: 1, annotations: value }, null, 2), 'utf8')
  await rename(temporary, target)
}

export async function mutateAnnotation(mutation: ProspectMutation): Promise<ProspectAnnotation[]> {
  const run = writeChain.then(async () => {
    const current = [...await readAnnotations()]
    const next: ProspectAnnotation = { ...mutation, notes: mutation.notes.slice(0, 4000), updatedAt: new Date().toISOString() }
    const index = current.findIndex((entry) => entry.companyId === mutation.companyId)
    if (index >= 0) current[index] = next
    else current.push(next)
    cached = current
    await persist(current)
  })
  writeChain = run
  await run
  return readAnnotations()
}

export async function exportAnnotationsSnapshot(): Promise<ProspectAnnotation[]> {
  await writeChain
  return [...await readAnnotations()]
}

export function resetAnnotationsForTests(): void { cached = null; writeChain = Promise.resolve() }
