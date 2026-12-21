export type AppRole='school_head'|'finance_ao'|'teacher'|'parent_client';
export type InquiryType='enrollment'|'feedback';
export type InquiryStatus='new'|'reviewed'|'converted'|'archived';
export interface SectionRecord{id:string;schoolYear:string;gradeLevel:string;name:string;adviserId:string;status:'active'|'archived'}
export interface PersonnelRecord{id:string;uid?:string;name:string;email:string;position:string;role:AppRole;assignedSectionIds:string[];ancillaryRoles:string[];status:'active'|'inactive'}
export interface LearnerRecord{id:string;lrn:string;name:string;sectionId:string;guardian:string;status:string;created:string}
export interface InquiryRecord{id:string;type:InquiryType;status:InquiryStatus;submittedAt:string;payload:Record<string,unknown>}
export interface GradeRecord{id:string;schoolYear:string;sectionId:string;quarter:'Q1'|'Q2'|'Q3'|'Q4';subjectId:string;learnerId:string;ww:number;wwMax:number;pt:number;ptMax:number;qa:number;qaMax:number;initialGrade:number;quarterlyGrade:number}
export interface FinanceFund{id:string;name:string;active:boolean;balance:number;source:string;schoolId?:string}
export interface FinanceObligation{id:string;memberId:string;assessed:number;collected:number;disbursed:number;balance:number}
export interface CsmResponseRecord{id:string;serviceId:string;fiscalYear:string;clientType:string;sqd:Record<string,string>;submittedAt:string}
export interface DocumentDraft{id:string;type:string;title:string;content:Record<string,unknown>;updatedAt:string}
export interface SipPlanRecord{id:string;priorityArea:string;title:string;fundingSource:string;fundId?:string;budgets:[number,number,number];schoolYear:string}
export interface QbedIndicators{completionRate?:number;promotionRate?:number;learnerClassroomRatio?:number;learnerTeacherRatio?:number;classroomNeeds?:number;resourcePriority?:string}
export interface AttendanceEntry{learnerId:string;status:'Present'|'Absent'|'Tardy'|'Excused'|'Unmarked';note?:string}
export const validLrn=(value:unknown):value is string=>typeof value==='string'&&/^\d{12}$/.test(value);
export const sectionSlug=(value:string)=>value.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
export function canAccessPage(role:AppRole,page:string){const access:Record<AppRole,string[]>={school_head:['Overview','Enrollment','Learners','Personnel','Attendance','Academics','Calendar','Finance','Governance','Documents','Settings','Sections','Inquiries','Claims','Funds','CSM','SWOT','Users'],finance_ao:['Overview','Finance','Claims','Funds'],teacher:['Overview','Enrollment','Learners','Attendance','Academics','Calendar','Finance','Documents','Sections'],parent_client:[]};return access[role].includes(page)}
export function uniqueValidLearners<T extends {lrn:string}>(items:T[],existing:Set<string>){const seen=new Set(existing);return items.filter(item=>{if(!validLrn(item.lrn)||seen.has(item.lrn))return false;seen.add(item.lrn);return true})}
export function bindLearnersToSection<T extends {sectionId?:string;grade?:string}>(rows:T[],section:SectionRecord){return rows.map(row=>({...row,sectionId:section.id,grade:`${section.gradeLevel} · ${section.name}`}))}
export function attendanceTotals(rows:AttendanceEntry[]){return rows.reduce((totals,row)=>{if(row.status in totals)totals[row.status as keyof typeof totals]++;return totals},{Present:0,Absent:0,Tardy:0,Excused:0,Unmarked:0})}
