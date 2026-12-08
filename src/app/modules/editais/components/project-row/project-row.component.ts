import { ChangeDetectionStrategy, Component, Input } from '@angular/core'
import { RouterLink } from '@angular/router'
import { IProject } from '../../interfaces/IProject'
import { coordinatorName, displayTitle, distinctText, organizationLabel, yearsLabel } from '../../utils/project-labels.utils'

@Component({
  selector: 'app-project-row',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './project-row.component.html',
  styleUrl: './project-row.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProjectRowComponent {
  @Input({ required: true }) project!: IProject
  @Input() catalogueUrl = '/catalogo'

  get title(): string {
    return displayTitle(this.project.title)
  }

  get cover(): IProject['editorial']['cover'] {
    return this.project.editorial.cover?.image_url ? this.project.editorial.cover : null
  }

  get years(): string {
    return yearsLabel(this.project)
  }

  get description(): string {
    return distinctText([this.project.editorial.short_description, this.project.institutional.summary], this.project.title)
  }

  get unit(): string {
    return organizationLabel(this.project)
  }

  get coordinator(): string | null {
    return coordinatorName(this.project)
  }

  get opportunityCount(): number {
    return this.project.opportunities?.length ?? 0
  }

  get hasSide(): boolean {
    return this.opportunityCount > 0 || !!this.cover
  }
}
