// import { Component, Input } from '@angular/core';
// import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
// import { EbudgetService } from 'src/app/core/services/ebudget.service'
// import { ProjectPlanningComponent } from '../../Planing/projectPlanning/projectPlanning.component';

// @Component({
//   selector: 'app-add-plan-management',
//   templateUrl: './AddPlanManagement.component.html',
//   styleUrl: './AddPlanManagement.cpmponent.scss'
// })
// export class AddPlanManagementComponent {

//   @Input() model: any;
//   @Input() modalRef: any;

//   constructor(
//     public serviceebud: EbudgetService,
//     private modalService: NgbModal
//   ) { }

//   closeModal() {

//     this.modalRef.dismiss();
//     window.location.reload();
//   }

//   project_budget: any

//   plan: any = {
//     projectName: '',
//     unit: '',
//     totalTarget: 0,
//     month: {
//       oct: 0, nov: 0, dec: 0,
//       jan: 0, feb: 0, mar: 0,
//       apr: 0, may: 0, jun: 0,
//       jul: 0, aug: 0, sep: 0
//     }
//   }

//   targetList: any[] = [
//     {
//       Plan_Detail_Id: 0,
//       unit: '',

//       oct: 0,
//       nov: 0,
//       dec: 0,

//       jan: 0,
//       feb: 0,
//       mar: 0,

//       apr: 0,
//       may: 0,
//       jun: 0,

//       jul: 0,
//       aug: 0,
//       sep: 0
//     }
//   ];

//   unit = ''
//   isIndicator = false

//   targetDetail: any = {}

//   Mas_Department_Lists: any[] = []
//   Mas_Plan_Lists: any[] = []
//   Mas_Expense_Lists: any[] = []
//   Mas_Product: any[] = []
//   Mas_Activity: any[] = []
//   Mas_Budget_Types: any[] = []
//   Mas_Expense_Group: any[] = []

//   expenseItem: any = null

//   div_modal = false

//   expenseOptions: any[] = [];

//   formTitle: any

//   mapExpenseType(id: number): string {

//     const map: any = {
//       56: 'computer',
//       57: 'vehicle',
//       58: 'media',
//       59: 'household',
//       60: 'electric',
//       61: 'office',
//       62: 'innovation',
//       63: 'other'
//     };

//     return map[id] || 'other';
//   }

//   div_list(expenseItem: any) {
//     this.div_modal = true
//   }

//   ngOnInit(): void {


//     let model = {
//       FUNC_CODE: "FUNC-GET_Mas_General",
//       BgYear: "2569"
//     };

//     this.serviceebud.GatewayGetData(model).subscribe((res: any) => {

//       this.Mas_Department_Lists = res.Mas_Department_Lists || [];
//       this.Mas_Plan_Lists = res.Mas_Plan_Lists || [];
//       this.Mas_Expense_Lists = res.Mas_Expense_Lists || [];

//       if (this.model?.Budget_Plan?.Plan_Id) {

//         this.mapInitialData()
//       }
//     });

//     this.Get_Dropdown_list()
//   }

//   ngOnChanges() {

//     if (this.model?.Budget_Plan?.Plan_Id) {

//       this.mapInitialData()
//     }
//   }

//   // ngOnChanges_Group() {

//   //   let model3 = {
//   //     FUNC_CODE: "FUNC-GET_Mas_Expense_Group_By_FK_Budget_Type_Id",
//   //     Budget_Type_Id: this.model.selectedBudgetPropos
//   //   };

//   //   this.serviceebud.GatewayGetData(model3).subscribe((res: any) => {

//   //     this.Mas_Expense_Group = res.List_Mas_Expense_Group || [];

//   //   });
//   // }

//   mapInitialData() {

//     this.model.selectedDepartment =
//       this.model?.Project_Plan?.Department_Id;

//     this.model.selectedPlanPropos =
//       this.model?.Budget_Plan?.Fk_Plan_Id;

//     this.model.selectedProductPropos =
//       this.model?.Budget_Plan?.Fk_Product_Id;

//     this.model.selectedActivityPropos =
//       this.model?.Budget_Plan?.Fk_Activity_Id;

//     this.model.selectedBudgetPropos =
//       this.model?.Budget_Plan?.Fk_Budget_Type;

//     this.model.selectedGroupPropos =
//       this.model?.Budget_Plan?.Fk_Expense_Type;

//     this.model.selectedExpenseTypeId =
//       this.model?.Budget_Plan?.Fk_Expense_List;

//     // 🔥 set readonly text
//     this.model.selectedBudgetName =
//       this.model?.Budget_Plan?.Budget_Type || '';

//     this.model.selectedGroupName =
//       this.model?.Budget_Plan?.Expense_Type || '';

//     // 🔥 target detail
//     if (this.model?.Budget_Plan_Details?.length > 0) {

//       this.targetList =
//         this.model.Budget_Plan_Details.map((d: any) => ({

//           Plan_Detail_Id:
//             d.Plan_Detail_Id || 0,

//           unit:
//             d.Unit_Name || '',

//           oct:
//             d.Oct_Target || 0,

//           nov:
//             d.Nov_Target || 0,

//           dec:
//             d.Dec_Target || 0,

//           jan:
//             d.Jan_Target || 0,

//           feb:
//             d.Feb_Target || 0,

//           mar:
//             d.Mar_Target || 0,

//           apr:
//             d.Apr_Target || 0,

//           may:
//             d.May_Target || 0,

//           jun:
//             d.Jun_Target || 0,

//           jul:
//             d.Jul_Target || 0,

//           aug:
//             d.Aug_Target || 0,

//           sep:
//             d.Sep_Target || 0,

//           amount_oct:
//             d.Oct_Amount || 0,

//           amount_nov:
//             d.Nov_Amount || 0,

//           amount_dec:
//             d.Dec_Amount || 0,

//           amount_jan:
//             d.Jan_Amount || 0,

//           amount_feb:
//             d.Feb_Amount || 0,

//           amount_mar:
//             d.Mar_Amount || 0,

//           amount_apr:
//             d.Apr_Amount || 0,

//           amount_may:
//             d.May_Amount || 0,

//           amount_jun:
//             d.Jun_Amount || 0,

//           amount_jul:
//             d.Jul_Amount || 0,

//           amount_aug:
//             d.Aug_Amount || 0,

//           amount_sep:
//             d.Sep_Amount || 0

//         }));
//       this.targetDetail =
//         [...this.model.Budget_Plan_Details];
//     }

//     if (this.model.selectedPlanPropos) {

//       this.Onchange_type_Plan();

//     }

//     // 🔥 โหลดหมวดงบ + หมวดค่าใช้จ่ายจาก expense
//     if (this.model.selectedExpenseTypeId) {

//       this.onExpenseChange(
//         this.model.selectedExpenseTypeId
//       );
//     }
//   }
//   getTargetSum(t: any): number {

//     return (
//       (Number(t.oct) || 0) +
//       (Number(t.nov) || 0) +
//       (Number(t.dec) || 0) +

//       (Number(t.jan) || 0) +
//       (Number(t.feb) || 0) +
//       (Number(t.mar) || 0) +

//       (Number(t.apr) || 0) +
//       (Number(t.may) || 0) +
//       (Number(t.jun) || 0) +

//       (Number(t.jul) || 0) +
//       (Number(t.aug) || 0) +
//       (Number(t.sep) || 0)
//     );
//   }
//   getGrandTotal(): number {

//     return this.targetList.reduce(
//       (sum: number, t: any) => {

//         return sum + this.getTargetSum(t);

//       },
//       0
//     );
//   }
//   Onchange_type() {

//     let model = {
//       FUNC_CODE: "FUNC-GET_Mas_Budget_Type_Main",
//     };

//     this.serviceebud.GatewayGetData(model).subscribe((res: any) => {

//       this.Mas_Budget_Types = res.Mas_Budget_Type_Lists || [];

//     });
//   }

//   Onchange_type_Plan() {

//     if (!this.model.selectedPlanPropos) return;

//     let model = {
//       FUNC_CODE: "FUNC-GET_Mas_Product",
//       Mas_Plan: {
//         Plan_Id: this.model.selectedPlanPropos
//       }
//     };

//     this.model.Budget_Plan.Fk_Plan_Id =
//       this.model.selectedPlanPropos;

//     this.serviceebud.GatewayGetData(model).subscribe((res: any) => {

//       this.Mas_Product =
//         res.Mas_Product_Lists || [];

//       if (this.model.Budget_Plan.Fk_Product_Id) {

//         this.model.selectedProductPropos =
//           this.model.Budget_Plan.Fk_Product_Id;
//       }

//       if (this.model.selectedProductPropos) {

//         this.Onchange_type_Product();
//       }
//     });
//   }

//   Onchange_type_Product() {

//     if (!this.model.selectedProductPropos) return;

//     let model = {
//       FUNC_CODE: "FUNC-GET_Mas_Activity",
//       Mas_Product: {
//         Product_Id: this.model.selectedProductPropos
//       }
//     };

//     this.model.Budget_Plan.Fk_Product_Id =
//       this.model.selectedProductPropos;

//     this.serviceebud.GatewayGetData(model).subscribe((res: any) => {

//       this.Mas_Activity =
//         res.Mas_Activity_Lists || [];

//       if (this.model.Fk_Activity_Id) {

//         this.model.selectedActivityPropos =
//           this.model.Budget_Plan.Fk_Activity_Id;
//       }
//     });
//   }

//   openTargetModal(content: any) {

//     if (this.targetList.length === 0) {

//       this.addTargetRow();
//     }

//     this.modalService.open(content, {
//       fullscreen: true
//     });
//   }


//   addTargetRow() {

//     this.targetList.push({

//       Plan_Detail_Id: 0,
//       unit: '',

//       oct: 0,
//       nov: 0,
//       dec: 0,

//       jan: 0,
//       feb: 0,
//       mar: 0,

//       apr: 0,
//       may: 0,
//       jun: 0,

//       jul: 0,
//       aug: 0,
//       sep: 0

//     });
//   }
//   async removeTargetRow(index: number, data: any) {
//     const userConfirmed = await confirmAlert('info', 'ต้องการลบข้อมูล ?', '');

//     if (userConfirmed) {
//       if (data.Plan_Detail_Id) {

//         const model = {
//           FUNC_CODE: "FUNC-Delete_Budget_Plan_Detail",

//           Plan_Detail_Id: data.Plan_Detail_Id
//         };

//         this.serviceebud.GatewayGetData(model).subscribe(async () => {
//           this.targetList.splice(index, 1);


//         });
//       }
//     } else {
//       this.targetList.splice(index, 1);
//     }


//   }
//   saveTarget(modal: any) {

//     this.targetDetail =
//       this.targetList.map((t: any) => ({

//         Plan_Detail_Id:
//           t.Plan_Detail_Id || 0,

//         Unit_Name:
//           t.unit,

//         Oct_Target:
//           t.oct || 0,

//         Nov_Target:
//           t.nov || 0,

//         Dec_Target:
//           t.dec || 0,

//         Jan_Target:
//           t.jan || 0,

//         Feb_Target:
//           t.feb || 0,

//         Mar_Target:
//           t.mar || 0,

//         Apr_Target:
//           t.apr || 0,

//         May_Target:
//           t.may || 0,

//         Jun_Target:
//           t.jun || 0,

//         Jul_Target:
//           t.jul || 0,

//         Aug_Target:
//           t.aug || 0,

//         Sep_Target:
//           t.sep || 0,

//         Sum_Target:
//           (t.oct || 0) +
//           (t.nov || 0) +
//           (t.dec || 0) +
//           (t.jan || 0) +
//           (t.feb || 0) +
//           (t.mar || 0) +
//           (t.apr || 0) +
//           (t.may || 0) +
//           (t.jun || 0) +
//           (t.jul || 0) +
//           (t.aug || 0) +
//           (t.sep || 0)

//       }));

//     modal.close();
//   }
//   Get_Dropdown_list() {

//     let model = {
//       FUNC_CODE: "FUNC-GET_Mas_Expense_List",
//       Mas_Expense_List: {
//         Fk_Expense_Type_Id: 1
//       }
//     };

//     this.serviceebud.GatewayGetData(model)
//       .subscribe((response: any) => {

//         if (response.RESULT == null) {

//           this.expenseOptions =
//             Array.isArray(response.Mas_Expense_Lists)
//               ? response.Mas_Expense_Lists
//               : [];

//         } else {

//           basicAlert('warning', 'ผิดพลาด', '');
//         }

//       });

//     let model2 = {
//       FUNC_CODE: "FUNC-GET_Mas_Budget_Type_Main",
//     };

//     this.serviceebud.GatewayGetData(model2).subscribe((res: any) => {

//       this.Mas_Budget_Types =
//         res.Mas_Budget_Type_Lists || [];

//     });

//   }

//   onExpenseChange(item: any) {

//     if (!item) return;

//     let model = {

//       FUNC_CODE: "FUNC-GET_Mas_Sub_List",

//       Mas_Expense_Type: {
//         Fk_Budget_Type_Id: item
//       },

//       Mas_Budget_Type: {
//         Budget_Type_Id: item
//       }
//     };

//     this.serviceebud
//       .GatewayGetData(model)
//       .subscribe((response: any) => {

//         this.Mas_Expense_Group =
//           response.List_Mas_Expense_Group || [];

//         this.Mas_Budget_Types =
//           response.Mas_Budget_Types || [];

//         // 🔥 auto select
//         const budget =
//           this.Mas_Budget_Types?.[0];

//         const group =
//           this.Mas_Expense_Group?.[0];

//         this.model.selectedBudgetPropos =
//           budget?.Budget_Type_Id;
//         this.model.selectedBudgetName =
//           budget?.Budget_Type_Name || '';

//         this.model.selectedGroupPropos =
//           group?.Fk_Expense_Group_Id;

//         this.model.selectedGroupName =
//           group?.Expense_Group_Name || '';

//         // 🔥 title
//         const expense =
//           this.expenseOptions.find(
//             x => x.Expense_Id == item
//           );

//         this.formTitle =
//           expense?.Expense_Name || '';

//       });

//   }

//   async save() {


//     const findById = (
//       list: any[],
//       key: string,
//       value: any
//     ) => list.find(x => x[key] == value);

//     const selectedPlanObj =
//       findById(
//         this.Mas_Plan_Lists,
//         'Plan_Id',
//         this.model.selectedPlanPropos
//       );

//     const selectedProductObj =
//       findById(
//         this.Mas_Product,
//         'Product_Id',
//         this.model.selectedProductPropos
//       );

//     const selectedActivityObj =
//       findById(
//         this.Mas_Activity,
//         'Activity_Id',
//         this.model.selectedActivityPropos
//       );

//     const selectedExpenseTypeIdObj =
//       findById(
//         this.expenseOptions,
//         'Expense_Id',
//         this.model.selectedExpenseTypeId
//       );

//     const selectedBudgetObj =
//       findById(
//         this.Mas_Budget_Types,
//         'Budget_Type_Id',
//         this.model.selectedBudgetPropos
//       );

//     const selectedGroupObj =
//       findById(
//         this.Mas_Expense_Group,
//         'Expense_Group_Id',
//         this.model.selectedGroupPropos
//       );

//     const selectedDepartmentObj =
//       findById(
//         this.Mas_Department_Lists,
//         'Department_Id',
//         this.model.Department_Id
//       );

//     const payload = {

//       BgYear: "2569",

//       Plan_Id:
//         this.model.Budget_Plan.Plan_Id,

//       FK_Project_Plan_Id:
//         this.model.Budget_Plan.FK_Project_Plan_Id,

//       Total: this.model.Total,
//       Department_Id:
//         this.model.Department_Id,

//       Department_Name:
//         selectedDepartmentObj?.Department_Name,

//       Fk_Plan_Id:
//         this.model.selectedPlanPropos,

//       Plan_Name:
//         selectedPlanObj?.Plan_Name,

//       Fk_Product_Id:
//         this.model.selectedProductPropos,

//       Product_Name:
//         selectedProductObj?.Product_Name,

//       Fk_Activity_Id:
//         this.model.selectedActivityPropos,

//       Activity_Name:
//         selectedActivityObj?.Activity_Name,

//       Fk_Expense_List:
//         this.model.selectedExpenseTypeId,

//       Expense_List:
//         selectedExpenseTypeIdObj?.Expense_Name,

//       Fk_Budget_Type:
//         this.model.selectedBudgetPropos,

//       Budget_Type:
//         selectedBudgetObj?.Budget_Type_Name,

//       Fk_Expense_Type:
//         this.model.selectedGroupPropos,

//       Expense_Type:
//         selectedGroupObj?.Expense_Group_Name,

//       Project_Name:
//         this.model.Budget_Plan.Project_Name,

//       Used_BG:
//         this.model.Budget_Plan.Used_BG,

//       Project_Type_Id:
//         this.model.Budget_Plan.Project_Type_Id,

//       Project_Year_Count:
//         this.model.Budget_Plan.Project_Year_Count,

//       Project_Year_Number:
//         this.model.Budget_Plan.Project_Year_Number,

//       Operation1:
//         this.model.Budget_Plan.Operation1,

//       Operation2:
//         this.model.Budget_Plan.Operation2,

//       Proposer_Name:
//         this.model.Budget_Plan.Proposer_Name,

//       Proposer_Position:
//         this.model.Budget_Plan.Proposer_Position,

//     };

//     const getId = (obj: any, key: string) =>
//       typeof obj === 'object'
//         ? obj?.[key]
//         : obj;

//     const data =
//       this.model?.Project_Plan ||
//       this.model;

//     const payload_plan = {

//       BgYear: "2569",

//       ...(data?.Project_Id && {
//         Project_Id: data.Project_Id
//       }),

//       Department_Id: getId(
//         this.model.selectedDepartment,
//         'Department_Id'
//       ),

//       Department_Name:
//         this.model.selectedDepartment?.Department_Name,

//       Fk_Plan_Id: getId(
//         this.model.selectedPlan,
//         'Plan_Id'
//       ),

//       Plan_Name:
//         this.model.selectedPlan?.Plan_Name,

//       Fk_Expense_List: getId(
//         this.model.projectType,
//         'Expense_Id'
//       ),

//       Expense_List:
//         this.model.projectType?.Expense_Name,

//       Fk_Product_Id: getId(
//         this.model.selectedProduct,
//         'Product_Id'
//       ),

//       Product_Name:
//         this.model.selectedProduct?.Product_Name,

//       Fk_Activity_Id: getId(
//         this.model.selectedActivity,
//         'Activity_Id'
//       ),

//       Activity_Name:
//         this.model.selectedActivity?.Activity_Name,

//       Fk_Budget_Type: getId(
//         this.model.selectedBudget,
//         'Budget_Type_Id'
//       ),

//       Budget_Type:
//         this.model.selectedBudget?.Budget_Type_Name,

//       ...(data?.Project_Name && {
//         Project_Name: data.Project_Name
//       }),

//       ...(data?.Used_BG != null && {
//         Used_BG: data.Used_BG
//       }),

//       ...(data?.Project_Type_Id != null && {
//         Project_Type_Id: data.Project_Type_Id
//       }),

//       ...(data?.Project_Year_Count && {
//         Project_Year_Count: data.Project_Year_Count
//       }),

//       ...(data?.Project_Year_Number && {
//         Project_Year_Number: data.Project_Year_Number
//       }),

//       ...(data?.Operation1 != null && {
//         Operation1: data.Operation1
//       }),

//       ...(data?.Operation2 != null && {
//         Operation2: data.Operation2
//       }),

//       ...(data?.Proposer_Name && {
//         Proposer_Name: data.Proposer_Name
//       }),

//       ...(data?.Proposer_Position && {
//         Proposer_Position: data.Proposer_Position
//       }),
//     };

//     this.model.Project_Plan_Detail =
//       this.mapActivities();


//     const userConfirmed =
//       await confirmAlert(
//         'info',
//         'ต้องการบันทึกข้อมูล ?',
//         ''
//       );

//     if (userConfirmed) {

//       const model = {

//         FUNC_CODE:
//           this.model.Budget_Plan.Plan_Id > 0
//             ? "FUNC-Update_Budget_Plan_main"
//             : "FUNC-Insert_Budget_Plan_main",

//         ...(this.model?.Project_Plan &&
//           Object.keys(this.model.Project_Plan).length > 0 && {
//           Project_Plan: payload_plan
//         }),

//         Budget_Plan: payload,

//         Budget_Plan_Details: Array.isArray(this.targetDetail)
//           ? this.targetDetail
//           : [],

//         Budget_Plan_Detail_Items:
//           this.model.Budget_Plan_Detail_Item,

//         Project_Detail: {
//           ...this.model.Project_Detail,

//           Start_Date:
//             this.toDotNetDate(
//               this.model.Project_Detail.Start_Date
//             ),

//           End_Date:
//             this.toDotNetDate(
//               this.model.Project_Detail.End_Date
//             )
//         },

//         Project_Objective:
//           this.model.Project_Objective,

//         Project_Plan_Detail:
//           this.model.Project_Plan_Detail,

//         Project_Plan_Level1:
//           this.model.Project_Plan_Level1,

//         Project_Plan_Level2:
//           this.model.Project_Plan_Level2,

//         Project_Plan_Level1_Sub:
//           this.model.Project_Plan_Level1_Sub,

//         Project_Outcome:
//           this.model.Project_Outcome,

//         Project_Output:
//           this.model.Project_Output,

//         Project_Plan_Level3:
//           this.model.Project_Plan_Level3,

//         Project_Coordinator:
//           this.model.Project_Coordinator,

//         Project_Cabinet:
//           this.model.Project_Cabinet,

//         Project_Security:
//           this.model.Project_Security,

//         Project_Expected:
//           this.model.Project_Expected,

//         Project_TargetGroup:
//           this.model.Project_TargetGroup,
//       };

//       this.serviceebud.GatewayGetData(model)
//         .subscribe(async () => {

//           await basicAlert(
//             'success',
//             'บันทึกข้อมูลแล้ว',
//             ''
//           );

//           this.modalRef.close();

//           window.location.reload();
//         });

//     }
//   }

//   mapActivities() {

//     const activities =
//       this.model.activities || [];

//     return activities.map((act: any, i: number) => ({

//       Project_Detail_Id: act.id,
//       Activity_Name: act.name,
//       Responsible: act.owner,
//       Seq: act.Seq ?? (i + 1),

//       Used_BG: act.noBudget ? 0 : 1,
//       Is_Consult: act.consult ? 1 : 0,

//       Months:
//         act.quarters.flatMap((q: any) => q.months),

//       OtherExpenses:
//         act.otherExpenses || [],

//       SubActivities:
//         (act.SubActivities || []).map((sub: any, j: number) => ({

//           Project_Detail_Id:
//             sub.Project_Detail_Id,

//           Activity_Name:
//             sub.name,

//           Responsible:
//             sub.owner,

//           Seq:
//             sub.Seq ?? (j + 1),

//           Used_BG:
//             sub.noBudget ? 0 : 1,

//           Is_Consult:
//             sub.consult ? 1 : 0,

//           Months:
//             sub.quarters.flatMap((q: any) => q.months),

//           OtherExpenses:
//             sub.otherExpenses || []

//         }))

//     }));
//   }

//   validateBeforeSave(activities: any[]): boolean {

//     if (this.model.Project_Id) {
//       return true;
//     }

//     for (let i = 0; i < activities.length; i++) {

//       const act = activities[i];

//       const m = Number(
//         this.calcMultiplierTotalFromModel(act).toFixed(2)
//       );

//       const p = Number(
//         this.getActivityTotal(act).toFixed(2)
//       );

//       if (m !== p) {

//         basicAlert(
//           'warning',
//           `กิจกรรมที่ ${i + 1} ยอดไม่เท่ากัน`,
//           `ผลคูณ = ${m.toLocaleString()} | วางแผน = ${p.toLocaleString()}`
//         );

//         return false;
//       }
//     }

//     return true;
//   }

//   calcMultiplierTotalFromModel(act: any): number {

//     if (act.SubActivities?.length) {

//       return act.SubActivities.reduce((sum: number, sub: any) => {

//         return sum +
//           this.calcMultiplierTotalFromModel(sub);

//       }, 0);
//     }

//     return (act.otherExpenses || [])
//       .reduce((sum: number, item: any) => {

//         return sum +
//           (item.total || item.Total || 0);

//       }, 0);
//   }

//   getActivityTotal(act: any): number {

//     let total = 0;

//     act.quarters.forEach((q: any) => {

//       q.months.forEach((m: any) => {

//         total += Number(m.budget) || 0;

//       });
//     });

//     total += this.getSubActivitiesTotal(act);

//     return total;
//   }

//   getSubActivitiesTotal(act: any): number {

//     let total = 0;

//     (act.SubActivities || []).forEach((sub: any) => {

//       sub.quarters?.forEach((q: any) => {

//         q.months?.forEach((m: any) => {

//           total += Number(m.budget) || 0;

//         });
//       });

//     });

//     return total;
//   }

//   toDotNetDate(dateStr: string): string | null {

//     if (!dateStr) return null;

//     const timestamp =
//       new Date(dateStr).getTime();

//     return `/Date(${timestamp})/`;
//   }

//   change_expense() {

//   }

// }
import {
  Component,
  Input,
  OnInit,
  OnChanges,
  SimpleChanges,
  ViewChild
} from '@angular/core';

import { NgbModal } from '@ng-bootstrap/ng-bootstrap';

import { EbudgetService } from 'src/app/core/services/ebudget.service';
import { BudgetYearService } from 'src/app/core/services/budget-year.service';
import { MasterService } from 'src/app/core/services/Master.service';
import { ProjectPlanningComponent } from '../../Planing/projectPlanning/projectPlanning.component';

@Component({
  selector: 'app-add-plan-management',
  templateUrl: './AddPlanManagement.component.html',
  styles: ``
})
export class AddPlanManagementComponent
  implements OnInit, OnChanges {

  @Input() model: any = {};

  @Input() modalRef: any;

  @Input() readOnly = false;

  planningTab = 1;
  guidelineAddActivityRequest = 0;

  requestAddGuidelineActivity(): void {
    this.guidelineAddActivityRequest++;
  }

  getGuidelineActivitiesTotal(): number {
    const totalOf = (activity: any): number => {
      if (activity?.SubActivities?.length) {
        return activity.SubActivities.reduce((sum: number, sub: any) => sum + totalOf(sub), 0);
      }
      return (activity?.quarters || []).reduce((sum: number, quarter: any) =>
        sum + (quarter?.months || []).reduce((monthSum: number, month: any) =>
          monthSum + (Number(month?.budget) || 0), 0), 0);
    };
    return (this.model?.activities || []).reduce((sum: number, activity: any) => sum + totalOf(activity), 0);
  }

  @ViewChild(ProjectPlanningComponent)
  projectPlanningComp?: ProjectPlanningComponent;

  constructor(
    private modalService: NgbModal,
    public serviceebud: EbudgetService,
    private budgetYearService: BudgetYearService,
    private masterService: MasterService
  ) { }

  get isSaveLocked(): boolean {
    if (this.readOnly) return true;
    const statusId = this.model?.Budget_Plan?.Status_Id ??
      this.model?.Budget_Plan?.STATUS_ID ??
      this.model?.Status_Id ??
      this.model?.STATUS_ID ??
      0;

    // VIEW_DATA = 3 may save a new plan (and plans at status 1).
    // Plans that have progressed beyond status 1 are read-only.
    return Number(this.userSession?.permissionData?.VIEW_DATA || 0) === 3 &&
      Number(statusId) > 1;
  }

  readonly projectPlanningExpenseTypeIds = [64, 70, 73, 74, 75];

  get shouldShowPlanManagementBudgetSummary(): boolean {
    return (
      Number(this.model?.Budget_Plan?.Plan_Id || 0) > 0 &&
      this.isProjectPlanningExpenseType(this.model?.selectedExpenseTypeId)
    );
  }

  get planManagementAllocationTotal(): number {
    const updateAmount =
      this.toOptionalNumber(this.model?.Budget_Plan?.Update_Amount);
    if (updateAmount !== null) {
      return updateAmount;
    }

    const adjust1 =
      this.toOptionalNumber(this.model?.Budget_Plan?.Adjust1);
    if (adjust1 !== null) {
      return adjust1;
    }

    const totalPlan =
      this.toOptionalNumber(this.model?.Budget_Plan?.Total_Plan);
    if (totalPlan !== null) {
      return totalPlan;
    }

    // Total is the original requested amount.  It is only a display fallback,
    // not the amount used to validate a plan against its allocation.
    const total =
      this.toOptionalNumber(this.model?.Budget_Plan?.Total);

    return total ?? this.resolveAllocationTotal();
  }

  get planManagementPlannedTotal(): number {
    const activities = this.model?.activities;

    // Transfer records created before Project_Plan was cloned still point to
    // the source department's project.  Its monthly schedule must not be
    // treated as the target department's planned amount.
    if (this.isLegacyTransferredProjectPlan()) {
      return this.toOptionalNumber(this.model?.Budget_Plan?.Total_Plan) ?? 0;
    }

    // ProjectPlanning Tab 4 updates this same model directly.  Prefer its
    // current monthly values over the previously saved Total_Plan.
    if (
      this.isProjectPlanningExpenseType(this.model?.selectedExpenseTypeId) &&
      Array.isArray(activities) &&
      activities.length > 0
    ) {
      return this.getProjectPlanningPlannedTotal(activities);
    }

    const savedTotal =
      this.toOptionalNumber(this.model?.Budget_Plan?.Total_Plan);

    return savedTotal ?? this.getAllBudget();
  }

  private getProjectPlanningPlannedTotal(activities: any[]): number {
    return activities.reduce(
      (total: number, activity: any) =>
        total + this.getProjectPlanningActivityTotal(activity),
      0
    );
  }

  private getProjectPlanningActivityTotal(activity: any): number {
    const subActivities = Array.isArray(activity?.SubActivities)
      ? activity.SubActivities
      : [];

    if (subActivities.length > 0) {
      return subActivities.reduce(
        (total: number, subActivity: any) =>
          total + this.getProjectPlanningActivityTotal(subActivity),
        0
      );
    }

    return (activity?.quarters || []).reduce(
      (total: number, quarter: any) =>
        total + (quarter?.months || []).reduce(
          (monthTotal: number, month: any) =>
            monthTotal + this.toPlanNumber(month?.budget),
          0
        ),
      0
    );
  }

  private toPlanNumber(value: any): number {
    const numericValue = Number(String(value ?? 0).replace(/,/g, ''));
    return Number.isFinite(numericValue) ? numericValue : 0;
  }

  isProjectPlanningExpenseType(expenseTypeId: any): boolean {
    return this.projectPlanningExpenseTypeIds.includes(
      Number(expenseTypeId || 0)
    );
  }

  private toOptionalNumber(value: any): number | null {
    if (value === null || value === undefined || value === '') {
      return null;
    }

    const numericValue =
      Number(value);

    return Number.isFinite(numericValue) ? numericValue : null;
  }

  private isSameAmount(firstAmount: number, secondAmount: number): boolean {
    return Math.round(firstAmount * 100) === Math.round(secondAmount * 100);
  }

  private validateEditedPlanTotals(
    totalPlan: number,
    updateAmount: number
  ): boolean {
    const isEditing = Number(this.model?.Budget_Plan?.Plan_Id || 0) > 0;
    if (!isEditing) {
      return true;
    }

    // An edit opened without changing the planned monthly amounts must remain
    // saveable. After changing department/permission, allocation fields can
    // be refreshed independently from the persisted plan. In that case the
    // reliable baseline is the plan total saved with this record.
    const persistedPlanTotal = this.toOptionalNumber(
      this.model?.Budget_Plan?.Total_Plan
    );
    if (
      persistedPlanTotal !== null &&
      this.isSameAmount(totalPlan, persistedPlanTotal)
    ) {
      return true;
    }

    if (this.isSameAmount(totalPlan, updateAmount)) {
      return true;
    }

    basicAlert(
      'warning',
      'จำนวนเงินไม่ตรงกัน',
      'กรุณาระบุจำนวนเงินให้รวมเท่ากับทั้งรวมเงินวางแผนและรวมเงินจัดสรร'
    );
    return false;
  }

  dropdown_select = false;

  multiplierModalRef: any;

  multiplierModel: any = {};

  currentActivity: any = null;

  formTitle = '';

  expenseItem: any = null;

  unit = '';

  isIndicator = false;

  activities: any[] = [];

  targetList: any[] = [{
    oct: 0,
    nov: 0,
    dec: 0,
    jan: 0,
    feb: 0,
    mar: 0,
    apr: 0,
    may: 0,
    jun: 0,
    jul: 0,
    aug: 0,
    sep: 0
  }];

  months = [
    'ต.ค.',
    'พ.ย.',
    'ธ.ค.',
    'ม.ค.',
    'ก.พ.',
    'มี.ค.',
    'เม.ย.',
    'พ.ค.',
    'มิ.ย.',
    'ก.ค.',
    'ส.ค.',
    'ก.ย.'
  ];

  expenseOptions: any[] = [];

  Mas_Expense_Group: any[] = [];

  Mas_Budget_Types: any[] = [];

  Mas_Plan_Lists: any[] = [];

  Mas_Product: any[] = [];
  Is_Bureau_Indicator = false
  Mas_Activity: any[] = [];
  Mas_Department_Lists: any[] = []
  Mas_Expense_Lists: any[] = []
  currentYear: any
  userSession: any
  private latestAllocationForSave: number | null = null;
  ngOnInit(): void {
    this.userSession = JSON.parse(localStorage.getItem('userSession') || '{}');

    this.budgetYearService.yearChanged$
      .subscribe(async year => {

        if (year) {

          if (year < 2500) {

            year = year + 543;

          }

          this.currentYear = year;

        }

      });
    let model = {
      FUNC_CODE: "FUNC-GET_Mas_General",
      BgYear: this.currentYear
    };

    this.serviceebud.GatewayGetData(model).subscribe((res: any) => {

      this.Mas_Department_Lists = res.Mas_Department_Lists || [];
      this.Mas_Plan_Lists = res.Mas_Plan_Lists || [];
      this.Mas_Expense_Lists = res.Mas_Expense_Lists || [];

      if (this.model?.Budget_Request?.Request_Id) {

        this.mapInitialData();
      }
    });

    this.Get_Dropdown_list()
  }

  ngOnChanges() {

    if (this.model?.Budget_Plan?.Plan_Id) {

      this.mapInitialData();
    }
  }

  private isLegacyTransferredProjectPlan(): boolean {
    const budgetPlan = this.model?.Budget_Plan || {};
    const projectPlan = this.model?.Project_Plan || {};

    return Number(budgetPlan?.Is_Transfer || 0) === 1 &&
      Number(budgetPlan?.FK_Budget_Plan_Main || 0) > 0 &&
      Number(projectPlan?.Project_Id || 0) > 0 &&
      Number(projectPlan?.Department_Id || 0) > 0 &&
      Number(projectPlan?.Department_Id) !== Number(budgetPlan?.Department_Id);
  }

  closeModal() {

    this.modalRef.dismiss();

  }

  Get_Dropdown_list() {

    let model = {

      FUNC_CODE:
        "FUNC-GET_Mas_Expense_List",

      Mas_Expense_List: {

        Fk_Expense_Type_Id: 1

      }

    };

    this.serviceebud
      .GatewayGetData(model)
      .subscribe((response: any) => {

        this.expenseOptions =
          response.Mas_Expense_Lists || [];

        this.Mas_Plan_Lists =
          response.Mas_Plan_Lists || [];

        if (
          this.model &&
          this.model.Budget_Plan
        ) {

          this.mapInitialData();

        }

      });

  }

  Onchange_type_Plan() {

    if (!this.model.selectedPlanPropos) return;

    let model = {
      FUNC_CODE: "FUNC-GET_Mas_Product",
      Mas_Plan: {
        Plan_Id: this.model.selectedPlanPropos
      }
    };

    this.model.selectedPlanPropos =
      Number(this.model.selectedPlanPropos) || null;

    this.model.Budget_Plan.Fk_Plan_Id =
      this.model.selectedPlanPropos;

    this.serviceebud.GatewayGetData(model).subscribe((res: any) => {

      this.Mas_Product =
        res.Mas_Product_Lists || [];

      if (this.model.Budget_Plan.Fk_Product_Id) {

        this.model.selectedProductPropos =
          Number(this.model.Budget_Plan.Fk_Product_Id) || null;
      }

      if (this.model.selectedProductPropos) {

        this.Onchange_type_Product();
      }
    });
  }

  Onchange_type_Product() {

    if (!this.model.selectedProductPropos) return;

    let model = {
      FUNC_CODE: "FUNC-GET_Mas_Activity",
      Mas_Product: {
        Product_Id: this.model.selectedProductPropos
      }
    };

    this.model.selectedProductPropos =
      Number(this.model.selectedProductPropos) || null;

    this.model.Budget_Plan.Fk_Product_Id =
      this.model.selectedProductPropos;

    this.serviceebud.GatewayGetData(model).subscribe((res: any) => {

      this.Mas_Activity =
        res.Mas_Activity_Lists || [];

      if (this.model.Budget_Plan.Fk_Activity_Id) {

        this.model.selectedActivityPropos =
          Number(this.model.Budget_Plan.Fk_Activity_Id) || null;
      }
    });
  }
  mapInitialData() {
    if (!this.model) return;

    if (!this.model.Budget_Plan) return;

    this.model.selectedPlanPropos =
      Number(this.model.Budget_Plan.Fk_Plan_Id) || null;

    this.model.selectedProductPropos =
      Number(this.model.Budget_Plan.Fk_Product_Id) || null;

    this.model.selectedActivityPropos =
      Number(this.model.Budget_Plan.Fk_Activity_Id) || null;

    this.model.selectedBudgetPropos =
      this.model.Budget_Plan.Fk_Budget_Type || null;

    this.model.selectedGroupPropos =
      this.model.Budget_Plan.Fk_Expense_Type || null;

    this.model.selectedExpenseTypeId =
      this.model.Budget_Plan.Fk_Expense_List || null;

    this.model.selectedBudgetName =
      this.model.Budget_Plan.Budget_Type || '';

    this.model.selectedGroupName =
      this.model.Budget_Plan.Expense_Type || '';

    if (this.model.selectedPlanPropos) {

      this.Onchange_type_Plan();

    }

    this.activities = [];

    const activity = {

      id:
        this.getBudgetPlanDetails()[0]?.Plan_Detail_Id || Date.now(),

      name:
        this.getBudgetPlanDetails()[0]?.Activity_Name || '',

      quarters:
        this.generateYear(),

      subActivities: [],

      otherExpenses: []

    };

    const d =
      this.getBudgetPlanDetails()[0];

    if (d) {
      const amounts = [

        d.Oct_Amount || 0,
        d.Nov_Amount || 0,
        d.Dec_Amount || 0,

        d.Jan_Amount || 0,
        d.Feb_Amount || 0,
        d.Mar_Amount || 0,

        d.Apr_Amount || 0,
        d.May_Amount || 0,
        d.Jun_Amount || 0,

        d.Jul_Amount || 0,
        d.Aug_Amount || 0,
        d.Sep_Amount || 0

      ];

      let index = 0;

      activity.quarters.forEach((q: any) => {

        q.months.forEach((m: any) => {

          m.budget =
            Number(amounts[index] || 0);

          m.budgetDisplay =
            this.masterService.formatNumber(m.budget);

          m.selected =
            Number(amounts[index]) > 0;

          index++;

        });

      });

      this.targetList = [{

        oct: d.Oct_Target || 0,
        nov: d.Nov_Target || 0,
        dec: d.Dec_Target || 0,

        jan: d.Jan_Target || 0,
        feb: d.Feb_Target || 0,
        mar: d.Mar_Target || 0,

        apr: d.Apr_Target || 0,
        may: d.May_Target || 0,
        jun: d.Jun_Target || 0,

        jul: d.Jul_Target || 0,
        aug: d.Aug_Target || 0,
        sep: d.Sep_Target || 0

      }];

      this.unit =
        d.Unit_Name || '';

    }

    const items =
      this.model?.Budget_Request_Detail_Item || [];

    if (items.length > 0) {

      activity.otherExpenses =
        JSON.parse(
          JSON.stringify(items)
        );

    }

    this.activities.push(activity);

    if (this.model.selectedPlanPropos) {

      this.Onchange_type_Plan();

    }

    if (this.model.selectedExpenseTypeId) {

      this.onExpenseChange(
        this.model.selectedExpenseTypeId
      );
    }

    this.dropdown_select = true;
    if (this.model.Budget_Plan.Is_Bureau_Indicator) {
      this.Is_Bureau_Indicator = true
    }
  }

  private getBudgetPlanDetails(): any[] {
    const details = this.model?.Budget_Plan_Detail;

    if (Array.isArray(details)) {
      return details;
    }

    if (Array.isArray(details?.Data)) {
      return details.Data;
    }

    return details && typeof details === 'object'
      ? [details]
      : [];
  }

  onExpenseChange(item: any) {

    if (!item) return;

    const expense =
      this.expenseOptions.find(
        (x: any) =>
          x.Expense_Id == item
      );

    if (!expense) return;

    this.expenseItem =
      expense;

    this.model.selectedExpenseTypeId =
      expense.Expense_Id;

    let model = {

      FUNC_CODE:
        "FUNC-GET_Mas_Sub_List",

      Mas_Expense_Type: {

        Fk_Budget_Type_Id:
          item

      },

      Mas_Budget_Type: {

        Budget_Type_Id:
          item

      }

    };

    this.serviceebud
      .GatewayGetData(model)
      .subscribe((response: any) => {

        this.Mas_Expense_Group =
          response.List_Mas_Expense_Group || [];

        this.Mas_Budget_Types =
          response.Mas_Budget_Types || [];

        const budget =
          this.Mas_Budget_Types?.[0];

        const group =
          this.Mas_Expense_Group?.[0];

        this.model.selectedBudgetPropos =
          budget?.Budget_Type_Id;

        this.model.selectedBudgetName =
          budget?.Budget_Type_Name || '';

        this.model.selectedGroupPropos =
          group?.Fk_Expense_Group_Id;

        this.model.selectedGroupName =
          group?.Expense_Group_Name || '';

        this.formTitle =
          this.model.Budget_Plan?.Plan_Id &&
          Number(expense?.Is_Adjust_List ?? expense?.is_adjust_list ?? 0) === 1
            ? this.model.planItemDisplayName || this.model.Budget_Plan.Project_Name ||
              this.model.Budget_Plan.Expense_List || expense?.Expense_Name || ''
            : expense?.Expense_Name || '';

        this.dropdown_select =
          true;

      });

  }

  generateYear(): any[] {

    const quarters = [];

    for (let q = 0; q < 4; q++) {

      quarters.push({

        quarter:
          q + 1,

        months:
          this.months
            .slice(q * 3, q * 3 + 3)
            .map(m => ({

              month: m,

              selected: false,

              budget: 0,

              budgetDisplay: ''

            }))

      });

    }

    return quarters;

  }

  onBudgetChange(month: any) {

    month.selected =
      Number(month.budget) > 0;

  }

  formatBudgetCurrency(
    event: Event,
    month: any
  ): void {

    this.masterService.formatCurrency(event, (result) => {
      month.budgetDisplay = result.formatted;
      month.budget = result.numeric;
      this.onBudgetChange(month);
    });

  }

  allowNumericOnly(event: KeyboardEvent): void {
    this.masterService.allowNumericOnly(event);
  }

  // openTargetModal(content: any) {

  //   this.modalService.open(content, {

  //     size: 'lg',

  //     backdrop: 'static'

  //   });

  // }

  getTotalBudget(item: any): number {

    return item.quarters.reduce(

      (sumQ: number, q: any) => {

        return sumQ +

          q.months.reduce(

            (sumM: number, m: any) => {

              return sumM +
                Number(m.budget || 0);

            },

            0

          );

      },

      0

    );

  }

  getDetailItemTotal(item: any): number {

    const totalFields = [
      'Rate_Amount',
      'Total',
      'Per_Year',
      'Salary_Amount',
      'Budget_Amount',
      'total'
    ];

    for (const field of totalFields) {

      if (
        item?.[field] !== undefined &&
        item?.[field] !== null &&
        item?.[field] !== ''
      ) {

        const value =
          Number(
            item[field].toString().replace(/,/g, '')
          );

        if (!isNaN(value)) {
          return value;
        }

      }

    }

    return (
      Number(item.Quantity || 0) *
      Number(item.Price || 0) *
      Number(item.Rate || 1)
    ) || 0;

  }

  getItemAllocationTotal(item: any): number {

    return this.getDetailItemTotal(item);

  }

  calculateSelectedExpenseTotal(): number {

    const selectedExpenseId =
      Number(this.model?.selectedExpenseTypeId || 0);

    const rows =
      (this.model?.Budget_Request_Detail_Item || [])
        .filter((item: any) =>
          Number(item?.Fk_Expense_Id || 0) === selectedExpenseId
        );

    return rows.reduce(
      (sum: number, item: any) =>
        sum + this.getDetailItemTotal(item),
      0
    );

  }

  syncDetailItemsToActivities() {

    const items =
      this.model?.Budget_Request_Detail_Item || [];

    if (!items.length) return;

    this.activities.forEach((act: any) => {

      if (!act.otherExpenses?.length) {

        act.otherExpenses =
          JSON.parse(JSON.stringify(items));

      }

    });

  }

  resolveAllocationTotal(): number {

    this.syncDetailItemsToActivities();

    const fromActivities =
      this.getAllAllocationTotal();

    if (fromActivities > 0) {
      return fromActivities;
    }

    const fromDetailItems =
      this.calculateSelectedExpenseTotal();

    if (fromDetailItems > 0) {
      return fromDetailItems;
    }

    return Number(
      this.model?.Budget_Plan?.Total ||
      this.model?.Budget_Plan?.Update_Amount ||
      0
    );

  }

  getActivityAllocationTotal(act: any): number {

    return (act.otherExpenses || []).reduce(
      (sum: number, item: any) =>
        sum + this.getItemAllocationTotal(item),
      0
    );

  }

  getAllAllocationTotal(): number {

    return this.activities.reduce(
      (sum: number, act: any) =>
        sum + this.getActivityAllocationTotal(act),
      0
    );

  }

  getTotalMultiplier(): number {

    return Number(
      this.model?.Budget_Plan?.Update_Amount || 0
    );

  }

  openMultiplierModal(
    content: any,
    activity: any
  ) {

    this.currentActivity = activity;

    this.multiplierModel = {

      ...this.model,

      selectedExpenseTypeId:
        this.model.selectedExpenseTypeId,

      Budget_Request_Detail_Item:
        JSON.parse(
          JSON.stringify(
            activity.otherExpenses || []
          )
        )

    };

    this.multiplierModalRef =
      this.modalService.open(content, {

        backdrop: 'static',

        size: 'xl',

        windowClass: 'modal-95'

      });

  }

  saveMultiplier(modal: any) {
    if (this.isSaveLocked) {
      basicAlert('warning', '\u0e44\u0e21\u0e48\u0e2a\u0e32\u0e21\u0e32\u0e23\u0e16\u0e1a\u0e31\u0e19\u0e17\u0e36\u0e01\u0e44\u0e14\u0e49', '');
      return;
    }

    const items =
      JSON.parse(
        JSON.stringify(
          this.multiplierModel
            ?.Budget_Request_Detail_Item || []
        )
      );

    this.currentActivity.otherExpenses =
      items;

    this.activities =
      JSON.parse(
        JSON.stringify(this.activities)
      );

    modal.close();

  }

  getMonthBudget(index: number): number {

    const activity =
      this.activities?.[0];

    if (!activity) return 0;

    const flatMonths =
      activity.quarters
        .flatMap((q: any) => q.months);

    return Number(
      flatMonths[index]?.budget || 0
    );

  }

  getAllBudget(): number {


    return this.activities.reduce(

      (sum: number, act: any) => {

        return sum +
          this.getTotalBudget(act);

      },

      0

    );

  }

  /**
   * Project expense types are edited in <projectPlanning>, which owns
   * model.activities.  The legacy this.activities array is only used by the
   * non-project monthly planner and can be empty/stale while editing a plan.
   */
  private getTotalPlanForSave(): number {
    const projectActivities = this.model?.activities;

    if (this.isLegacyTransferredProjectPlan()) {
      return this.toOptionalNumber(this.model?.Budget_Plan?.Total_Plan) ?? 0;
    }

    if (
      this.isProjectPlanningExpenseType(this.model?.selectedExpenseTypeId) &&
      Array.isArray(projectActivities) &&
      projectActivities.length > 0
    ) {
      return this.getProjectPlanningPlannedTotal(projectActivities);
    }

    return this.getAllBudget();
  }

  getSumTarget(): number {

    const t =
      this.targetList[0];

    return (

      Number(t.oct || 0) +
      Number(t.nov || 0) +
      Number(t.dec || 0) +

      Number(t.jan || 0) +
      Number(t.feb || 0) +
      Number(t.mar || 0) +

      Number(t.apr || 0) +
      Number(t.may || 0) +
      Number(t.jun || 0) +

      Number(t.jul || 0) +
      Number(t.aug || 0) +
      Number(t.sep || 0)

    );

  }

  syncProjectPlanningPayload() {

    if (!this.projectPlanningComp || !this.model) return;

    this.projectPlanningComp.bindInputModel();

    this.model.Project_Plan_Detail =
      this.projectPlanningComp.mapActivities();

  }

  save() {
    if (this.readOnly) return;
    const planId = Number(this.model?.Budget_Plan?.Plan_Id || 0);
    if (planId <= 0) {
      this.latestAllocationForSave = null;
      this.persistSave();
      return;
    }

    // Permission switching can leave the client with a previous session's
    // allocation values. Always validate an existing plan against a freshly
    // loaded Budget_Plan from the server.
    this.serviceebud.GatewayGetData({
      FUNC_CODE: 'FUNC-GET_BUDGET_PLAN_BY_ID',
      Plan_Id: planId
    }).subscribe({
      next: (response: any) => {
        const plan = response?.Budget_Plan || {};
        this.latestAllocationForSave =
          this.toOptionalNumber(plan.Update_Amount) ??
          this.toOptionalNumber(plan.Adjust1) ??
          this.toOptionalNumber(plan.Total_Plan);
        this.persistSave();
      },
      error: () => {
        basicAlert(
          'warning',
          'ไม่สามารถตรวจสอบยอดจัดสรรล่าสุดได้',
          'กรุณาลองใหม่อีกครั้ง'
        );
      }
    });
  }

  private persistSave() {
    if (this.isSaveLocked) {
      basicAlert('warning', '\u0e44\u0e21\u0e48\u0e2a\u0e32\u0e21\u0e32\u0e23\u0e16\u0e1a\u0e31\u0e19\u0e17\u0e36\u0e01\u0e44\u0e14\u0e49', '');
      return;
    }

    if (this.model?.assetInvestmentQuantityInvalid) {
      basicAlert('warning', 'จำนวนครุภัณฑ์ไม่ตรงกัน', 'จำนวนที่ขอใหม่และจำนวนทดแทนรวมกันต้องเท่ากับจำนวน');
      return;
    }

    this.syncProjectPlanningPayload();

    if (
      this.isProjectPlanningExpenseType(this.model?.selectedExpenseTypeId) &&
      this.projectPlanningComp &&
      !this.projectPlanningComp.validateDetailBeforeSave()
    ) {
      return;
    }

    
    const totalPlan = this.getTotalPlanForSave();
    const totalAllocation = this.resolveAllocationTotal();

    // Total is the original requested amount, which can be larger than the
    // allocation.  After changing department/permission group, Update_Amount
    // may be omitted by the API, so use the other persisted allocation fields
    // before falling back to the amount resolved from detail rows.
    const savedAllocationTotal =
      this.latestAllocationForSave ??
      this.toOptionalNumber(this.model?.Budget_Plan?.Update_Amount) ??
      this.toOptionalNumber(this.model?.Budget_Plan?.Adjust1) ??
      this.toOptionalNumber(this.model?.Budget_Plan?.Total_Plan) ??
      totalAllocation;
    const originalUpdateAmount =
      this.latestAllocationForSave ??
      this.toOptionalNumber(this.model?.Budget_Plan?.Update_Amount) ??
      savedAllocationTotal;

    if (!this.validateEditedPlanTotals(totalPlan, savedAllocationTotal)) {
      return;
    }

    this.model.Total = totalAllocation;

    if (this.model.Budget_Plan) {
      this.model.Budget_Plan.Total = totalAllocation;
      this.model.Budget_Plan.Total_Plan = totalPlan;
    }

    // if (this.model.Budget_Plan.Total_Plan != totalPlan) {
    //   basicAlert('info', 'จำนวนเงินไม่ตรงกัน', '')
    //   return
    // }
    const detailPayload = {

      Plan_Detail_Id:
        this.getBudgetPlanDetails()[0]?.Plan_Detail_Id || 0,

      Fk_Budget_Plan:
        this.model?.Budget_Plan?.Plan_Id || 0,

      Fk_Expense_Id:
        this.model.selectedExpenseTypeId,

      Expense_Name:
        this.expenseItem?.Expense_Name || '',

      Project_Name:
        this.model.selectedPlanPropos,

      Used_BG:
        this.model.selectedBudgetPropos,

      Used_BG_Name:
        this.model.selectedBudgetName,

      Activity_Name:
        this.model.selectedActivityPropos,

      Unit_Name:
        this.unit,

      Oct_Target:
        this.targetList[0].oct || 0,

      Nov_Target:
        this.targetList[0].nov || 0,

      Dec_Target:
        this.targetList[0].dec || 0,

      Jan_Target:
        this.targetList[0].jan || 0,

      Feb_Target:
        this.targetList[0].feb || 0,

      Mar_Target:
        this.targetList[0].mar || 0,

      Apr_Target:
        this.targetList[0].apr || 0,

      May_Target:
        this.targetList[0].may || 0,

      Jun_Target:
        this.targetList[0].jun || 0,

      Jul_Target:
        this.targetList[0].jul || 0,

      Aug_Target:
        this.targetList[0].aug || 0,

      Sep_Target:
        this.targetList[0].sep || 0,

      Sum_Target:
        this.getSumTarget(),

      Oct_Amount:
        this.getMonthBudget(0),

      Nov_Amount:
        this.getMonthBudget(1),

      Dec_Amount:
        this.getMonthBudget(2),

      Jan_Amount:
        this.getMonthBudget(3),

      Feb_Amount:
        this.getMonthBudget(4),

      Mar_Amount:
        this.getMonthBudget(5),

      Apr_Amount:
        this.getMonthBudget(6),

      May_Amount:
        this.getMonthBudget(7),

      Jun_Amount:
        this.getMonthBudget(8),

      Jul_Amount:
        this.getMonthBudget(9),

      Aug_Amount:
        this.getMonthBudget(10),

      Sep_Amount:
        this.getMonthBudget(11),

      Sum_Amount:
        this.getAllBudget(),

      Active: true

    };

    const detailItems: any[] = [];

    this.activities.forEach((act: any) => {

      (act.otherExpenses || [])
        .forEach((item: any) => {

          detailItems.push({

            Plan_Item_Id:
              item.Plan_Item_Id || 0,

            Fk_Budget_Plan:
              this.model?.Budget_Plan?.Plan_Id || 0,

            Fk_Expense_Id:
              this.model.selectedExpenseTypeId,

            Expense_Name:
              this.expenseItem?.Expense_Name || '',

            Fk_Plan_Detail_Id:
              detailPayload.Plan_Detail_Id,

            Expense_Detail:
              item.Expense_Detail || '',

            Quantity:
              item.Quantity || 0,

            Price:
              item.Price || 0,

            Rate:
              item.Rate || 1,
            Per_Year:

              item.Per_Year ||

              item.Total ||

              (
                Number(item.Quantity || 0)
                *
                Number(item.Price || 0)
                *
                Number(item.Rate || 1)
              ),

            Total:

              Number(

                item.Total ||

                (
                  Number(item.Quantity || 0)
                  *
                  Number(item.Price || 0)
                  *
                  Number(item.Rate || 1)
                )

              ),

            Active: true

          });

        });

    });

    const findById = (
      list: any[],
      key: string,
      value: any
    ) => list.find(x => x[key] == value);

    const selectedPlanObj =
      findById(
        this.Mas_Plan_Lists,
        'Plan_Id',
        this.model.selectedPlanPropos
      );

    const selectedProductObj =
      findById(
        this.Mas_Product,
        'Product_Id',
        this.model.selectedProductPropos
      );

    const selectedActivityObj =
      findById(
        this.Mas_Activity,
        'Activity_Id',
        this.model.selectedActivityPropos
      );

    const selectedExpenseTypeIdObj =
      findById(
        this.expenseOptions,
        'Expense_Id',
        this.model.selectedExpenseTypeId
      );

    const selectedBudgetObj =
      findById(
        this.Mas_Budget_Types,
        'Budget_Type_Id',
        this.model.selectedBudgetPropos
      );

    const selectedGroupObj =
      findById(
        this.Mas_Expense_Group,
        'Expense_Group_Id',
        this.model.selectedGroupPropos
      );

    const selectedDepartmentObj =
      findById(
        this.Mas_Department_Lists,
        'Department_Id',
        this.model.Department_Id
      );



    const getId = (obj: any, key: string) =>
      typeof obj === 'object'
        ? obj?.[key]
        : obj;
    const data =
      this.model?.Project_Plan ||
      this.model;

    const fkExpenseList =
      Number(
        this.model.Budget_Plan?.Fk_Expense_List ||
        this.model.selectedExpenseTypeId
      );

    const shouldIncludeProjectPlan =
      [64, 70, 73, 74, 75].includes(fkExpenseList);

    const planData =
      this.model?.Budget_Plan ||
      this.model;

    const payload_project_plan = shouldIncludeProjectPlan ? {

      BgYear: this.currentYear,

      ...(data?.Project_Id && {
        Project_Id: data.Project_Id
      }),

      Department_Id: getId(
        this.model.selectedDepartment,
        'Department_Id'
      ),

      Department_Name:
        this.model.selectedDepartment?.Department_Name,

      Fk_Plan_Id: getId(
        this.model.selectedPlan,
        'Plan_Id'
      ),

      Plan_Name:
        this.model.selectedPlan?.Plan_Name,

      Fk_Expense_List: getId(
        this.model.projectType || this.model.selectedExpenseTypeId,
        'Expense_Id'
      ) || this.model.selectedExpenseTypeId,

      Expense_List:
        this.model.projectType?.Expense_Name,

      Fk_Product_Id: getId(
        this.model.selectedProduct,
        'Product_Id'
      ),

      Product_Name:
        this.model.selectedProduct?.Product_Name,

      Fk_Activity_Id: getId(
        this.model.selectedActivity || this.model.selectedActivityPropos,
        'Activity_Id'
      ) || this.model.selectedActivityPropos,

      Activity_Name:
        this.model.selectedActivity?.Activity_Name,

      Fk_Budget_Type: getId(
        this.model.selectedBudget,
        'Budget_Type_Id'
      ),

      Budget_Type:
        this.model.selectedBudget?.Budget_Type_Name,

      ...(data?.Project_Name && {
        Project_Name: data.Project_Name
      }),

      ...(data?.Used_BG != null && {
        Used_BG: data.Used_BG
      }),

      ...(data?.Project_Type_Id != null && {
        Project_Type_Id: data.Project_Type_Id
      }),

      ...(data?.Project_Year_Count && {
        Project_Year_Count: data.Project_Year_Count
      }),

      ...(data?.Project_Year_Number && {
        Project_Year_Number: data.Project_Year_Number
      }),

      ...(data?.Operation1 != null && {
        Operation1: data.Operation1
      }),

      ...(data?.Operation2 != null && {
        Operation2: data.Operation2
      }),

      ...(data?.Proposer_Name && {
        Proposer_Name: data.Proposer_Name
      }),

      ...(data?.Proposer_Position && {
        Proposer_Position: data.Proposer_Position
      }),

      Create_User: this.userSession.authenData?.IDENTIFY,
      Update_User: this.userSession.authenData?.IDENTIFY
    } : null;
    const payload_plan = {

      BgYear: this.currentYear,
      Is_Bureau_Indicator: this.Is_Bureau_Indicator,
      Plan_Id:
        this.model.Budget_Plan?.Plan_Id,

      ...(shouldIncludeProjectPlan && planData?.FK_Project_Plan_Id != null && {
        FK_Project_Plan_Id:
          planData.FK_Project_Plan_Id
      }),

      Total: totalAllocation,
      Total_Plan: totalPlan,
      Update_Amount: originalUpdateAmount,

      Department_Id:
        this.model.Department_Id,

      Department_Name:
        selectedDepartmentObj?.Department_Name,

      Fk_Plan_Id:
        this.model.selectedPlanPropos,

      Plan_Name:
        selectedPlanObj?.Plan_Name,

      Fk_Product_Id:
        this.model.selectedProductPropos,

      Product_Name:
        selectedProductObj?.Product_Name,

      Fk_Activity_Id:
        this.model.selectedActivityPropos,

      Activity_Name:
        selectedActivityObj?.Activity_Name,

      Fk_Expense_List:
        this.model.selectedExpenseTypeId,

      Expense_List:
        selectedExpenseTypeIdObj?.Expense_Name,

      Fk_Budget_Type:
        this.model.selectedBudgetPropos,

      Budget_Type:
        selectedBudgetObj?.Budget_Type_Name,

      Fk_Expense_Type:
        this.model.selectedGroupPropos,

      Expense_Type:
        selectedGroupObj?.Expense_Group_Name,

      ...(shouldIncludeProjectPlan && {
        ...(planData?.Project_Name && {
          Project_Name: planData.Project_Name
        }),

        ...(planData?.Used_BG != null && {
          Used_BG: planData.Used_BG
        }),

        ...(planData?.Project_Type_Id != null && {
          Project_Type_Id: planData.Project_Type_Id
        }),

        ...(planData?.Project_Year_Count && {
          Project_Year_Count: planData.Project_Year_Count
        }),

        ...(planData?.Project_Year_Number && {
          Project_Year_Number: planData.Project_Year_Number
        }),

        ...(planData?.Operation1 != null && {
          Operation1: planData.Operation1
        }),

        ...(planData?.Operation2 != null && {
          Operation2: planData.Operation2
        }),

        ...(planData?.Proposer_Name && {
          Proposer_Name: planData.Proposer_Name
        }),

        ...(planData?.Proposer_Position && {
          Proposer_Position: planData.Proposer_Position
        }),
      }),

      Create_User: this.userSession.permissionData?.IDENTIFY,
      Update_User: this.userSession.permissionData?.IDENTIFY

    };



    const payload = {

      FUNC_CODE:
        this.model?.Budget_Plan?.Plan_Id > 0
          ? 'FUNC-Update_Budget_Plan_main'
          : 'FUNC-Insert_Budget_Plan_main',

      Budget_Plan:
        payload_plan,

      ...(shouldIncludeProjectPlan && payload_project_plan && {
        Project_Plan: payload_project_plan
      }),

      Budget_Plan_Detail:
        detailPayload,

      Budget_Plan_Detail_Items:
        detailItems,
      Project_Detail: {
        ...this.model.Project_Detail,

        Start_Date:
          this.toDotNetDate(
            this.model.Project_Detail.Start_Date
          ),

        End_Date:
          this.toDotNetDate(
            this.model.Project_Detail.End_Date
          )
      },

      Project_Objective:
        this.model.Project_Objective,

      Project_Plan_Detail:
        this.model.Project_Plan_Detail,

      Project_Plan_Level1:
        this.model.Project_Plan_Level1,

      Project_Plan_Level2:
        this.model.Project_Plan_Level2,

      Project_Plan_Level1_Sub:
        this.model.Project_Plan_Level1_Sub,

      Project_Outcome:
        this.model.Project_Outcome,

      Project_Output:
        this.model.Project_Output,

      Project_Plan_Level3:
        this.model.Project_Plan_Level3,

      Project_Coordinator:
        this.model.Project_Coordinator,

      Project_Cabinet:
        this.model.Project_Cabinet,

      Project_Security:
        this.model.Project_Security,

      Project_Expected:
        this.model.Project_Expected,

      Project_TargetGroup:
        this.model.Project_TargetGroup,
    };

    this.serviceebud
      .GatewayGetData(payload)
      .subscribe(() => {

        basicAlert(
          'success',
          'บันทึกสำเร็จ',
          ''
        );

        this.modalRef.close(true);

      });

  }
  toDotNetDate(dateStr: any): string | null {

    if (!dateStr) return null;

    if (typeof dateStr === 'string' && /\/Date\(\d+\)\//.test(dateStr)) {
      return dateStr;
    }

    const timestamp =
      typeof dateStr === 'object' &&
        dateStr.year &&
        dateStr.month &&
        dateStr.day
        ? new Date(dateStr.year, dateStr.month - 1, dateStr.day).getTime()
        : new Date(dateStr).getTime();

    if (isNaN(timestamp)) return null;

    return `/Date(${timestamp})/`;
  }
  isBudgetIndicator = false
  openTargetModal(content: any) {

    if (this.targetList.length === 0) {

      this.addTargetRow();
    }

    this.modalService.open(content, {
      fullscreen: true
    });
  }


  addTargetRow() {

    this.targetList.push({

      Request_Detail_Id: 0,
      unit: '',

      oct: 0,
      nov: 0,
      dec: 0,

      jan: 0,
      feb: 0,
      mar: 0,

      apr: 0,
      may: 0,
      jun: 0,

      jul: 0,
      aug: 0,
      sep: 0

    });
  }
  async removeTargetRow(index: number, data: any) {
    const userConfirmed = await confirmAlert('info', 'ต้องการลบข้อมูล ?', '');

    if (userConfirmed) {
      if (data.Request_Detail_Id) {

        const model = {
          FUNC_CODE: "FUNC-Delete_Budget_Request_Detail",

          Request_Detail_Id: data.Request_Detail_Id
        };

        this.serviceebud.GatewayGetData(model).subscribe(async () => {
          this.targetList.splice(index, 1);


        });
      }
    } else {
      this.targetList.splice(index, 1);
    }


  }
  targetDetail: any = {}
  saveTarget(modal: any) {
    if (this.isSaveLocked) {
      basicAlert('warning', '\u0e44\u0e21\u0e48\u0e2a\u0e32\u0e21\u0e32\u0e23\u0e16\u0e1a\u0e31\u0e19\u0e17\u0e36\u0e01\u0e44\u0e14\u0e49', '');
      return;
    }

    this.targetDetail =
      this.targetList.map((t: any) => ({

        Request_Detail_Id:
          t.Request_Detail_Id || 0,

        Unit_Name:
          t.unit,

        Oct_Target:
          t.oct || 0,

        Nov_Target:
          t.nov || 0,

        Dec_Target:
          t.dec || 0,

        Jan_Target:
          t.jan || 0,

        Feb_Target:
          t.feb || 0,

        Mar_Target:
          t.mar || 0,

        Apr_Target:
          t.apr || 0,

        May_Target:
          t.may || 0,

        Jun_Target:
          t.jun || 0,

        Jul_Target:
          t.jul || 0,

        Aug_Target:
          t.aug || 0,

        Sep_Target:
          t.sep || 0,

        Sum_Target:
          (t.oct || 0) +
          (t.nov || 0) +
          (t.dec || 0) +
          (t.jan || 0) +
          (t.feb || 0) +
          (t.mar || 0) +
          (t.apr || 0) +
          (t.may || 0) +
          (t.jun || 0) +
          (t.jul || 0) +
          (t.aug || 0) +
          (t.sep || 0)

      }));

    modal.close();
    this.isBudgetIndicator
  }
  getTargetSum(t: any): number {

    return (
      (Number(t.oct) || 0) +
      (Number(t.nov) || 0) +
      (Number(t.dec) || 0) +

      (Number(t.jan) || 0) +
      (Number(t.feb) || 0) +
      (Number(t.mar) || 0) +

      (Number(t.apr) || 0) +
      (Number(t.may) || 0) +
      (Number(t.jun) || 0) +

      (Number(t.jul) || 0) +
      (Number(t.aug) || 0) +
      (Number(t.sep) || 0)
    );
  }
  getGrandTotal(): number {

    return this.targetList.reduce(
      (sum: number, t: any) => {

        return sum + this.getTargetSum(t);

      },
      0
    );
  }
}
