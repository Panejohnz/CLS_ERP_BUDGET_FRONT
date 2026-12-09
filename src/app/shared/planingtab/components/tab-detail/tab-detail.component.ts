import { Component, Input, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { EbudgetService } from 'src/app/core/services/ebudget.service';
import { ThaiDatepickerService } from 'src/app/core/services/thai-datepicker.service';

@Component({
  selector: 'app-tab-detail',
  templateUrl: './tab-detail.component.html',
  styleUrl: './tab-detail.component.scss'
})
export class TabDetailComponent implements OnInit, OnChanges {
  datePickerOptions: Record<string, any>;
  thaiFormatDate: (date: Date) => string;

  constructor(
    public serviceebud: EbudgetService,
    public thaiDatepicker: ThaiDatepickerService
  ) {
    this.datePickerOptions = this.thaiDatepicker.getFlatpickrOptions();
    this.thaiFormatDate = this.thaiDatepicker.formatDate;
    this.get_data()
  }
  allData: any
  Mas_Unit_Lists: any[] = [];
  readonly otherUnitValue = '__OTHER_UNIT__';
  unitOptions: any[] = [{ Unit_Id: this.otherUnitValue, Unit_Name: 'อื่นๆ (ระบุ)' }];

  get_data(onComplete?: () => void) {
    let model = {
      FUNC_CODE: "FUNC-Get_List_Mas_Unit",
    }
    var getData = this.serviceebud.GatewayGetData(model);
    getData.subscribe((response: any) => {

      this.allData = Array.isArray(response.List_Mas_Unit)
        ? response.List_Mas_Unit
        : [];
      this.Mas_Unit_Lists = [...this.allData];
      this.unitOptions = [
        ...this.Mas_Unit_Lists,
        { Unit_Id: this.otherUnitValue, Unit_Name: 'อื่นๆ (ระบุ)' }
      ];
      onComplete?.();
    })
  }

  onUnitChange(unitId: any, item: any): void {
    unitId = unitId?.Unit_Id ?? unitId;
    if (unitId === this.otherUnitValue) {
      item.Unit = null;
      item.isAddingOtherUnit = true;
      item.Other_Unit_Name = item.Other_Unit_Name || '';
      return;
    }

    item.isAddingOtherUnit = false;
    item.Other_Unit_Name = '';
  }

  saveOtherUnit(item: any): void {
    const unitName = (item?.Other_Unit_Name || '').trim();
    if (!unitName) {
      basicAlert('warning', 'กรุณาระบุหน่วยนับ', '');
      return;
    }

    const existingUnit = this.Mas_Unit_Lists.find((unit: any) =>
      String(unit?.Unit_Name || '').trim().toLocaleLowerCase() === unitName.toLocaleLowerCase()
    );
    if (existingUnit) {
      item.Unit = Number(existingUnit.Unit_Id) || existingUnit.Unit_Id;
      item.isAddingOtherUnit = false;
      item.Other_Unit_Name = '';
      basicAlert('warning', `หน่วย "${unitName}" มีในระบบแล้ว`, '');
      return;
    }

    item.isAddingOtherUnit = true;
    this.serviceebud.GatewayGetData({
      FUNC_CODE: 'Func-Save_Mas_Unit',
      Mas_Unit: {
        Unit_Id: 0,
        Unit_Name: unitName,
        Create_User : "Admin"
      }
    }).subscribe({
      next: (response: any) => {
        if (response?.RESULT != null) {
          basicAlert('warning', 'ไม่สามารถบันทึกหน่วยนับได้', response.RESULT);
          item.isAddingOtherUnit = false;
          return;
        }

        this.get_data(() => {
          const savedUnit = this.Mas_Unit_Lists.find((unit: any) =>
            String(unit?.Unit_Name || '').trim().toLocaleLowerCase() === unitName.toLocaleLowerCase()
          );
          item.Unit = savedUnit ? (Number(savedUnit.Unit_Id) || savedUnit.Unit_Id) : null;
          item.isAddingOtherUnit = false;
          item.Other_Unit_Name = '';
        });
      },
      error: () => {
        item.isAddingOtherUnit = false;
        basicAlert('warning', 'ไม่สามารถบันทึกหน่วยนับได้', '');
      }
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['model'] && this.model) {
      this.initData();
    }
  }
  initData() {

    if (!this.model.Project_Detail || Array.isArray(this.model.Project_Detail)) {
      this.model.Project_Detail = {
        Principle: '',
        PrincipleFiles: [],
        Area: '',
        Start_Date: '',
        End_Date: ''
      };
    }

    this.projectDetail = this.model.Project_Detail;

    if (!Array.isArray(this.projectDetail.PrincipleFiles)) {
      this.projectDetail.PrincipleFiles = [];
    }

    this.projectDetail.Start_Date =
      this.convertJsonDateToInput(this.projectDetail.Start_Date);

    this.projectDetail.End_Date =
      this.convertJsonDateToInput(this.projectDetail.End_Date);
    if (!this.model.Project_Objective) {
      this.model.Project_Objective = [];
    }
    if (this.model.Project_Objective.length === 0) {
      this.model.Project_Objective.push({ Name: '' });
    }
    this.objectives = this.model.Project_Objective;
    this.resequenceObjectives();

    if (!this.model.Project_Output) {
      this.model.Project_Output = [];
    }
    if (this.model.Project_Output.length === 0) {
      this.model.Project_Output.push({
        Name: '',
        Target: '',
        Unit: null
      });
    }

    this.model.Project_Output.forEach((x: any) => {
      x.Unit = x.Unit ? Number(x.Unit) : null;
    });

    this.outputs = this.model.Project_Output;

    if (!this.model.Project_Outcome) {
      this.model.Project_Outcome = [];
    }
    if (this.model.Project_Outcome.length === 0) {
      this.model.Project_Outcome.push({ Name: '' });
    }
    this.outcomes = this.model.Project_Outcome;

    if (!this.model.Project_Expected) {
      this.model.Project_Expected = [];
    }
    if (this.model.Project_Expected.length === 0) {
      this.model.Project_Expected.push({ Name: '' });
    }
    this.expectedResults = this.model.Project_Expected;

    if (!this.model.Project_TargetGroup) {
      this.model.Project_TargetGroup = [];
    }
    if (this.model.Project_TargetGroup.length === 0) {
      this.model.Project_TargetGroup.push({
        Name: '',
        Amount: '',
        Unit: null
      });
    }

    this.model.Project_TargetGroup = this.model.Project_TargetGroup.map((x: any) => ({
      ...x,
      Unit: x.Unit ? Number(x.Unit) : null
    }));
    this.targetGroups = this.model.Project_TargetGroup;
  }
  @Input() model: any;

  projectDetail: any;

  get projectId(): any {
    return this.model?.Project_Id || 0;
  }

  objectives!: any[];

  outputs!: any[];
  outcomes!: any[];
  expectedResults!: any[];
  targetGroups!: any[];
  outputTargetValidationSubmitted = false;

  ngOnInit(): void {



  }

  convertJsonDateToInput(dateStr: any): Date | null {
    if (
      typeof dateStr === 'object' &&
      dateStr?.year &&
      dateStr?.month &&
      dateStr?.day
    ) {
      const date = new Date(dateStr.year, dateStr.month - 1, dateStr.day);
      return Number.isNaN(date.getTime()) ? null : date;
    }

    if (typeof dateStr === 'string' && /\/Date\(\d+\)\//.test(dateStr)) {
      const timestamp = Number(dateStr.replace(/[^0-9]/g, ''));
      const date = new Date(timestamp);
      return Number.isNaN(date.getTime()) ? null : date;
    }

    return this.thaiDatepicker.toDate(dateStr);
  }
  addObjective() {

    const newItem = {
      Project_Objectives_Id: 0,
      FK_Project_Id: this.model.Project_Id,
      Seq: this.objectives.length + 1,
      Name: ''
    };

    this.objectives.push(newItem);
    this.resequenceObjectives();
  }

  convertToApiDate(date: any): string {

    if (!date) return '';

    if (date instanceof Date) {
      return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    }

    if (
      typeof date === 'object' &&
      date?.year &&
      date?.month &&
      date?.day
    ) {
      return `${date.year}-${String(date.month).padStart(2, '0')}-${String(date.day).padStart(2, '0')}`;
    }

    if (typeof date === 'string' && /\/Date\(\d+\)\//.test(date)) {
      const parsed = this.convertJsonDateToInput(date);
      return this.convertToApiDate(parsed);
    }

    if (typeof date === 'string' && date.includes('/')) {
      return this.convertToApiDate(this.thaiDatepicker.parseDate(date));
    }

    return date;
  }
  syncProjectDetailDate() {
    if (!this.model || !this.projectDetail) {
      return;
    }

    // เขียนกลับไปที่ model ของ parent โดยตรง เพื่อให้ทุกหน้าที่ใช้ tab นี้
    // ส่งวันที่ใหม่ไปกับ payload ตอนบันทึก
    this.model.Project_Detail = {
      ...(this.model.Project_Detail || {}),
      Start_Date: this.convertToApiDate(this.projectDetail.Start_Date),
      End_Date: this.convertToApiDate(this.projectDetail.End_Date)
    };
    this.projectDetail = this.model.Project_Detail;
  }
  async removeObjective(i: number, item: any) {

    const userConfirmed = await confirmAlert('info', '\u0e15\u0e49\u0e2d\u0e07\u0e01\u0e32\u0e23\u0e25\u0e1a\u0e02\u0e49\u0e2d\u0e21\u0e39\u0e25 ?', '');

    if (!userConfirmed) {
      return;
    }
    if (!item.Project_Objectives_Id) {
      this.objectives.splice(i, 1);
      this.resequenceObjectives();
      return;
    }
    let model = {
      FUNC_CODE: "FUNC-Delete_Project_Objectives",
      Project_Detail_Id: item.Project_Objectives_Id
    }
    var getData = this.serviceebud.GatewayGetData(model);
    getData.subscribe((response: any) => {
      this.objectives.splice(i, 1);
      this.resequenceObjectives();
    })

  }

  private resequenceObjectives(): void {
    if (!Array.isArray(this.objectives)) {
      return;
    }

    this.objectives.forEach((item: any, index: number) => {
      item.Seq = index + 1;
      const objectiveText = String(item.Name ?? '')
        .replace(/^\s*\d+\.\s*/, '')
        .trimStart();
      item.Name = `${item.Seq}. ${objectiveText}`;
    });
    this.model.Project_Objective = this.objectives;
  }

  addOutput() {
    if (!Array.isArray(this.model?.Project_Output)) {
      this.model.Project_Output = [];
    }

    this.model.Project_Output.push({
      Name: '',
      Target: '',
      Unit: null
    });
    this.outputs = this.model.Project_Output;
  }

  validateBeforeSave(): boolean {
    this.outputTargetValidationSubmitted = true;

    return !(this.outputs || []).some((item: any) =>
      item?.Target === null ||
      item?.Target === undefined ||
      String(item.Target).trim() === ''
    );
  }

  async removeOutput(i: number, item: any) {

    const userConfirmed = await confirmAlert('info', '\u0e15\u0e49\u0e2d\u0e07\u0e01\u0e32\u0e23\u0e25\u0e1a\u0e02\u0e49\u0e2d\u0e21\u0e39\u0e25 ?', '');

    if (!userConfirmed) {
      return;
    }

    if (!item.Project_Outpu_Id) {
      this.outputs.splice(i, 1);
    }
    let model = {
      FUNC_CODE: "FUNC-Delete_Project_Output",
      Project_Detail_Id: item.Project_Outpu_Id
    }
    var getData = this.serviceebud.GatewayGetData(model);
    getData.subscribe((response: any) => {
      this.outputs.splice(i, 1);
    })
  }

  addOutcome() {

    const item = {
      Project_Outcome_Id: 0,
      FK_Project_Id: this.model.Project_Id,
      Name: ''
    };

    this.outcomes.push(item);

    this.model.Project_Outcome = [...this.outcomes];
  }

  async removeOutcome(i: number, item: any) {

    const userConfirmed = await confirmAlert('info', '\u0e15\u0e49\u0e2d\u0e07\u0e01\u0e32\u0e23\u0e25\u0e1a\u0e02\u0e49\u0e2d\u0e21\u0e39\u0e25 ?', '');

    if (!userConfirmed) {
      return;
    }

    if (!item.Project_Outpu_Id) {
      this.outcomes.splice(i, 1);
    }
    let model = {
      FUNC_CODE: "FUNC-Delete_Project_Outcome",
      Project_Detail_Id: item.Project_Outcome_Id
    }
    var getData = this.serviceebud.GatewayGetData(model);
    getData.subscribe((response: any) => {
      this.outcomes.splice(i, 1);
    })
  }

  addExpectedResult() {

    const item = {
      Project_Expected_Id: 0,
      FK_Project_Id: this.model.Project_Id,
      Name: ''
    };

    this.expectedResults.push(item);

    this.model.Project_Expected = [...this.expectedResults];
  }

  async removeExpectedResult(i: number) {

    const userConfirmed = await confirmAlert('info', '\u0e15\u0e49\u0e2d\u0e07\u0e01\u0e32\u0e23\u0e25\u0e1a\u0e02\u0e49\u0e2d\u0e21\u0e39\u0e25 ?', '');

    if (!userConfirmed) {
      return;
    }
    this.expectedResults.splice(i, 1);
  }

  addTargetGroup() {
    this.targetGroups.push({
      Name: '',
      amount: '',
      Unit: null
    });
  }

  async removeTargetGroup(i: number, item: any) {

    const userConfirmed = await confirmAlert('info', '\u0e15\u0e49\u0e2d\u0e07\u0e01\u0e32\u0e23\u0e25\u0e1a\u0e02\u0e49\u0e2d\u0e21\u0e39\u0e25 ?', '');

    if (!userConfirmed) {
      return;
    }
    if (item.TargetGroup_Id) {
      let model = {
        FUNC_CODE: "FUNC-Delete_TargetGroup",
        TargetGroup_Id: item.TargetGroup_Id
      }
      var getData = this.serviceebud.GatewayGetData(model);
      getData.subscribe((response: any) => {
        this.targetGroups.splice(i, 1);

      })
    } else {
      this.targetGroups.splice(i, 1);
    }

  }

}
