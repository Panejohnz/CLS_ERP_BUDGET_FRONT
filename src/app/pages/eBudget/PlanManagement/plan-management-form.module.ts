import { NgModule, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgbAccordionModule, NgbDropdownModule, NgbNavModule, NgbPaginationModule } from '@ng-bootstrap/ng-bootstrap';
import { NgSelectModule } from '@ng-select/ng-select';
import { NgxMaskDirective, NgxMaskPipe, provideNgxMask } from 'ngx-mask';
import { SharedModule } from '../../../shared/shared.module';
import { AddPlanManagementComponent } from './PlanManagement/AddPlanManagement/AddPlanManagement.component';
import { ProjectPlanningComponent } from './Planing/projectPlanning/projectPlanning.component';
import { ProjectBudgetProposalAddPersonnelComponent } from './PlanManagement/AddPlanManagement/BudgetProposalAdd/BudgetProposalAddPersonnel.component';
import { PlanManagementReadOnlyDirective } from './plan-management-read-only.directive';

@NgModule({
  declarations: [AddPlanManagementComponent, ProjectPlanningComponent, ProjectBudgetProposalAddPersonnelComponent, PlanManagementReadOnlyDirective],
  imports: [CommonModule, FormsModule, ReactiveFormsModule, NgbAccordionModule, NgbDropdownModule,
    NgbNavModule, NgbPaginationModule, NgSelectModule, NgxMaskDirective, NgxMaskPipe, SharedModule],
  exports: [AddPlanManagementComponent],
  providers: [provideNgxMask()],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class PlanManagementFormModule {}
