import { IProject } from '../interfaces/IProject'
import { parseProjectDate } from './project-date.utils'

function formatDate(iso: string): string {
  return parseProjectDate(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })
}

export function organizationLabel(project: IProject): string {
  const names = [project.institutional.executing_unit?.name, project.institutional.center?.name]
    .filter((name): name is string => Boolean(name))
  return [...new Set(names)].join(' · ') || 'Unidade não informada'
}

export function periodLabel(project: IProject): string {
  const { starts_at, ends_at } = project.institutional
  if (starts_at && ends_at) return `${formatDate(starts_at)} a ${formatDate(ends_at)}`
  if (starts_at) return `A partir de ${formatDate(starts_at)}`
  if (ends_at) return `Até ${formatDate(ends_at)}`
  return 'Período não informado'
}

export function yearsLabel(project: IProject): string {
  const { starts_at, ends_at } = project.institutional
  const start = starts_at ? parseProjectDate(starts_at).getFullYear() : null
  const end = ends_at ? parseProjectDate(ends_at).getFullYear() : null
  if (start !== null && end !== null) return start === end ? `${start}` : `${start}–${end}`
  return `${start ?? end ?? ''}`
}

export function coordinatorName(project: IProject): string | null {
  const contacts = project.contacts ?? []
  const coordinator = contacts.find(contact => /coorden/i.test(contact.role ?? '')) ?? contacts[0]
  return coordinator?.full_name || null
}

export type StatusTone = 'success' | 'neutral' | 'info'

export function statusTone(status: string | null | undefined): StatusTone {
  const value = status ?? ''
  if (/andamento|execu/i.test(value)) return 'success'
  if (/conclu/i.test(value)) return 'neutral'
  return 'info'
}

const KEEP_UPPER = new Set([
  'UNIRIO', 'SIE', 'CCBS', 'CCET', 'CCHS', 'CCJP', 'CLA', 'SUS', 'HUGG', 'UFRJ', 'UERJ', 'UFF', 'RJ', 'PET', 'EJA',
  'ENEM', 'COVID', 'HIV', 'AIDS', 'DNA', 'RNA', 'LGBT', 'LGBTQIA', 'TIC', 'TICS', 'EAD', 'FAPERJ', 'CAPES', 'CNPQ',
  'BNCC', 'UNESCO', 'ODS', 'IBGE', 'SARS', 'ONG', 'ONGS', 'IA', 'PROEXC', 'PROGRAD', 'PROPGPI'
])
const ROMAN = /^(X{0,3})(IX|IV|V?I{0,3})$/

function isAllCaps(text: string): boolean {
  return !/\p{Ll}/u.test(text) && (text.match(/\p{Lu}{4,}/gu)?.length ?? 0) >= 2
}

export function displayTitle(raw: string | null | undefined): string {
  let text = (raw ?? '').trim().replace(/\s+/g, ' ')
  text = text.replace(/^[\s:;,.\-–—•·|/\*_>]+/, '').replace(/[\s:;,\-–—]+$/, '')
  if (!text) return 'Projeto sem título'
  if (isAllCaps(text)) {
    text = text.replace(/\p{L}+/gu, word => (KEEP_UPPER.has(word) || ROMAN.test(word) ? word : word.toLocaleLowerCase('pt-BR')))
  }
  return text.replace(/\p{L}/u, letter => letter.toLocaleUpperCase('pt-BR'))
}

export function excerpt(text: string | null | undefined, max = 240): string {
  const clean = (text ?? '').replace(/\s+/g, ' ').trim()
  if (clean.length <= max) return clean
  const head = clean.slice(0, max + 1)
  const sentence = /^.*?[.!?](?=\s|$)/.exec(head)?.[0]
  if (sentence && sentence.length >= 40 && sentence.length <= max) return sentence
  const cut = head.slice(0, max)
  const lastSpace = cut.lastIndexOf(' ')
  const base = (lastSpace > 0 ? cut.slice(0, lastSpace) : cut).replace(/[\s.,;:!?\-–—]+$/, '')
  return `${base}…`
}

export function normalizeText(text: string | null | undefined): string {
  return (text ?? '')
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLocaleLowerCase('pt-BR')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^[\s:;,.\-–—•·|/*_>"'“”]+/, '')
    .replace(/[\s.,;:!?…\-–—"'“”]+$/, '')
}

export function sameText(a: string | null | undefined, b: string | null | undefined): boolean {
  const left = normalizeText(a)
  return left !== '' && left === normalizeText(b)
}

export function distinctText(candidates: (string | null | undefined)[], ...exclude: (string | null | undefined)[]): string {
  const found = candidates.find(candidate => candidate?.trim() && !exclude.some(other => sameText(candidate, other)))
  return found?.trim() ?? ''
}
