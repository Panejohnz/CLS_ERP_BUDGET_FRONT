import { Component, Input } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { EbudgetService } from 'src/app/core/services/ebudget.service';

@Component({
  selector: 'app-expense-meeting-support',
  templateUrl: './expenseMeetingSupport.component.html',
  styles: ``
})
export class ExpenseMeetingSupportComponent {

  @Input() model: any;

  @Input() expenseItem: any;

  constructor(
    private modalService: NgbModal,
    public serviceebud: EbudgetService
  ) { }

  committeeList: any[] = [];

  grandTotal = 0;

  private readonly roleDefinitions = [
    { name: 'ประธาน', personType: 'คนใน' },
    { name: 'ประธาน', personType: 'คนนอก' },
    { name: 'คณะกรรมการ', personType: 'คนใน' },
    { name: 'คณะกรรมการ', personType: 'คนนอก' },
    { name: 'คณะอนุกรรมการ', personType: 'คนใน' },
    { name: 'คณะอนุกรรมการ', personType: 'คนนอก' }
  ];

  private getRoleName(positionName: any): string {
    const name = String(positionName || '');
    if (name.includes('ประธาน')) return 'ประธาน';
    if (name.includes('เลขานุการ')) return 'คณะอนุกรรมการ';
    if (name.includes('คณะกรรมการ/คณะอนุกรรมการ')) return 'คณะกรรมการ';
    if (name.includes('คณะอนุกรรมการ')) return 'คณะอนุกรรมการ';
    return 'คณะกรรมการ';
  }

  private getPersonType(row: any): string {
    const value = String(row?.Position_Type_Name || row?.Position_Name || '');
    return value.includes('คนนอก') ? 'คนนอก' : 'คนใน';
  }

  private createRoles(groupRows: any[] = []): any[] {
    return this.roleDefinitions.map(definition => {
      const row = groupRows.find((candidate: any) =>
        this.getRoleName(candidate.Position_Name) === definition.name &&
        this.getPersonType(candidate) === definition.personType
      );
      return {
        requestItemId: row?.Request_Item_Id || 0,
        name: definition.name,
        personType: definition.personType,
        qty: row?.People || 0,
        day: row?.Day || 0,
        rate: row?.Rate || 0,
        total: row?.Total || 0
      };
    });
  }

  ngOnInit() {

    if (!this.model) return;

    if (!this.model.Budget_Request_Detail_Item) {

      this.model.Budget_Request_Detail_Item = [];

    }

    this.bindData();

    this.calculateGrand();

  }

  closeModal() {

    this.model.dismiss();

  }

  // =========================
  // โหลดข้อมูลตอน edit
  // =========================
  bindData() {

    const rows =
      this.model.Budget_Request_Detail_Item.filter(
        (x: any) =>
          x.Fk_Expense_Id ==
          this.model.selectedExpenseTypeId
      );

    // ไม่มีข้อมูล
    if (rows.length == 0) {

      this.addRow();

      return;

    }

    // group ตาม Fk_Request_Detail_Id
    const groupIds =
      [...new Set(
        rows.map(
          (x: any) =>
            x.Fk_Request_Detail_Id
        )
      )];

    this.committeeList = [];

    groupIds.forEach((groupId: any) => {

      const groupRows =
        rows.filter(
          (x: any) =>
            x.Fk_Request_Detail_Id == groupId
        );

      const item = {

        pairId: groupId,

        committeeName:
          groupRows[0]?.Other_Name || '',

        total: 0,

        roles: this.createRoles(groupRows)

      };

      item.total =
        item.roles.reduce(
          (sum: number, r: any) =>
            sum + (Number(r.total) || 0),
          0
        );

      this.committeeList.push(item);

    });

  }

  // =========================
  // เพิ่มรายการ
  // =========================
  addRow() {

    const nextPairId =
      this.committeeList.length > 0
        ? Math.max(
          ...this.committeeList.map(
            x => x.pairId || 0
          )
        ) + 1
        : 1;

    this.committeeList.push({

      pairId: nextPairId,

      committeeName: '',

      roles: this.createRoles(),

      total: 0

    });

  }

  // =========================
  // ลบ
  // =========================
  async removeRow(i: number) {

    const userConfirmed = await confirmAlert('info', '\u0e15\u0e49\u0e2d\u0e07\u0e01\u0e32\u0e23\u0e25\u0e1a\u0e02\u0e49\u0e2d\u0e21\u0e39\u0e25 ?', '');

    if (!userConfirmed) {
      return;
    }

    const item =
      this.committeeList[i];

    (item?.roles || []).forEach((role: any) => {
      this.serviceebud.DeleteBudgetRequestDetailItem(role?.requestItemId).subscribe();
    });

    this.committeeList.splice(i, 1);

    this.updateDetailItems();

    this.calculateGrand();

  }

  // =========================
  // คำนวณ
  // =========================
  calculate(index: number) {

    const item =
      this.committeeList[index];

    item.total = 0;

    item.roles.forEach((r: any) => {

      r.total =

        (Number(r.qty) || 0) *

        (Number(r.day) || 0) *

        (Number(r.rate) || 0);

      item.total += r.total;

    });

    this.calculateGrand();

    this.updateDetailItems();

  }

  // =========================
  // grand total
  // =========================
  calculateGrand() {

    this.grandTotal =
      this.committeeList.reduce(
        (sum: number, row: any) =>
          sum + (Number(row.total) || 0),
        0
      );

  }

  // =========================
  // sync ลง model กลาง
  // =========================
  updateDetailItems() {

    // ลบ expense นี้ก่อน
    this.model.Budget_Request_Detail_Item =
      this.model.Budget_Request_Detail_Item.filter(
        (x: any) =>
          x.Fk_Expense_Id !=
          this.model.selectedExpenseTypeId
      );

    this.committeeList.forEach((item: any) => {

      item.roles.forEach((role: any) => {

        this.model.Budget_Request_Detail_Item.push({

          Request_Item_Id:
            role.requestItemId,

          Fk_Expense_Id:
            this.model.selectedExpenseTypeId,

          Fk_Request_Detail_Id:
            item.pairId,

          Expense_Detail:
            'ค่าเบี้ยประชุม',

          Position_Name:
            `${role.name} (${role.personType})`,
          Position_Type_Name:
            role.personType,

          People:
            role.qty,

          Day:
            role.day,

          Rate:
            role.rate,

          Total:
            role.total,

          Other_Name:
            item.committeeName

        });

      });

    });

  }
  onRateChange(value: any, role: any, index: number) {

    const numberValue = String(value)
      .replace(/,/g, '');

    role.rate =
      Number(numberValue) || 0;

    this.calculate(index);

  }

}
