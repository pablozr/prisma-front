import { IOrganizationalUnit } from '../interfaces/IProject'
import { buildUnitLabels, centerAcronym } from './unit-label.utils'

describe('centerAcronym', () => {
  it('builds acronyms ignoring connectors', () => {
    expect(centerAcronym('Centro de Ciências Biológicas e da Saúde')).toBe('CCBS')
    expect(centerAcronym('Centro de Ciências Exatas e Tecnologia')).toBe('CCET')
    expect(centerAcronym('Centro de Ciências Humanas e Sociais')).toBe('CCHS')
    expect(centerAcronym('Centro de Letras e Artes')).toBe('CLA')
  })
})

describe('buildUnitLabels', () => {
  const units: IOrganizationalUnit[] = [
    { id: 1, name: 'Centro de Ciências Exatas e Tecnologia', unit_type: 'centro' },
    { id: 2, name: 'Centro de Letras e Artes', unit_type: 'centro' },
    { id: 7, name: 'Secretaria Acadêmica', unit_type: 'unidade', parent_unit_id: 1 },
    { id: 12, name: 'Secretaria Acadêmica', unit_type: 'unidade', parent_unit_id: 2 },
    { id: 20, name: 'Escola de Teatro', unit_type: 'unidade', parent_unit_id: 2 }
  ]

  it('adds the center acronym only to duplicated unit names', () => {
    const labels = buildUnitLabels(units)

    expect(labels.get(7)).toBe('Secretaria Acadêmica — CCET')
    expect(labels.get(12)).toBe('Secretaria Acadêmica — CLA')
    expect(labels.get(20)).toBe('Escola de Teatro')
    expect(labels.has(1)).toBeFalse()
  })

  it('keeps the plain name when the parent is not in the list', () => {
    const labels = buildUnitLabels([
      { id: 7, name: 'Secretaria', unit_type: 'unidade', parent_unit_id: 99 },
      { id: 8, name: 'Secretaria', unit_type: 'unidade', parent_unit_id: 98 }
    ])

    expect(labels.get(7)).toBe('Secretaria')
  })
})
