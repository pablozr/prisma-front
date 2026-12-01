import { IOrganizationalUnit } from '../interfaces/IProject'

const ACRONYM_STOPWORDS = new Set(['de', 'da', 'do', 'das', 'dos', 'e'])

export function centerAcronym(name: string): string {
  return name
    .split(/\s+/)
    .filter(word => word && !ACRONYM_STOPWORDS.has(word.toLowerCase()))
    .map(word => word.charAt(0).toUpperCase())
    .join('')
}

export function buildUnitLabels(units: IOrganizationalUnit[]): Map<number, string> {
  const academicUnits = units.filter(unit => unit.unit_type === 'unidade')
  const nameCounts = new Map<string, number>()
  for (const unit of academicUnits) nameCounts.set(unit.name, (nameCounts.get(unit.name) ?? 0) + 1)

  const byId = new Map(units.map(unit => [unit.id, unit]))
  const labels = new Map<number, string>()
  for (const unit of academicUnits) {
    const parent = unit.parent_unit_id != null ? byId.get(unit.parent_unit_id) : undefined
    const isDuplicated = (nameCounts.get(unit.name) ?? 0) > 1
    labels.set(unit.id, isDuplicated && parent ? `${unit.name} — ${centerAcronym(parent.name)}` : unit.name)
  }
  return labels
}
