import {unzipSync} from 'fflate';
export interface Sf1Learner{ name:string; lrn:string; grade:string; guardian:string; status:string; created:string }
export async function parseSf1Workbook(file:File):Promise<Sf1Learner[]>{
 if(!/\.xlsx$/i.test(file.name))throw new Error('Please use the modern .xlsx Excel format. Save legacy .xls workbooks as .xlsx first.');
 if(file.size>20*1024*1024)throw new Error('Workbook exceeds the 20 MB safety limit.');
 const zip=unzipSync(new Uint8Array(await file.arrayBuffer()));
 const xml=(path:string)=>{const data=zip[path];if(!data)throw new Error(`Workbook is missing ${path}.`);const document=new DOMParser().parseFromString(new TextDecoder().decode(data),'application/xml');if(document.querySelector('parsererror'))throw new Error('Workbook contains invalid XML.');return document};
 const workbook=xml('xl/workbook.xml'),relationships=xml('xl/_rels/workbook.xml.rels');
 const sheet=workbook.getElementsByTagName('sheet')[0];if(!sheet)throw new Error('No worksheet found in this workbook.');
 const relationshipId=sheet.getAttribute('r:id');const relationship=[...relationships.getElementsByTagName('Relationship')].find(item=>item.getAttribute('Id')===relationshipId);const target=relationship?.getAttribute('Target');if(!target)throw new Error('Could not locate the first worksheet.');
 const sheetPath=target.startsWith('/')?target.slice(1):`xl/${target}`;const worksheet=xml(sheetPath);
 const sharedStrings=zip['xl/sharedStrings.xml']?[...xml('xl/sharedStrings.xml').getElementsByTagName('si')].map(si=>[...si.getElementsByTagName('t')].map(t=>t.textContent||'').join('')):[];
 const colIndex=(reference:string)=>{let result=0;for(const character of reference.match(/[A-Z]+/i)?.[0]||'')result=result*26+character.toUpperCase().charCodeAt(0)-64;return result-1};
 const rows:string[][]=[];for(const row of worksheet.getElementsByTagName('row')){const values:string[]=[];for(const cell of row.getElementsByTagName('c')){const index=colIndex(cell.getAttribute('r')||'A1'),type=cell.getAttribute('t'),value=cell.getElementsByTagName('v')[0]?.textContent||'';values[index]=type==='s'?(sharedStrings[Number(value)]||''):type==='inlineStr'?[...cell.getElementsByTagName('t')].map(t=>t.textContent||'').join(''):value}rows.push(values.map(value=>value??''))}
 const normalize=(value:unknown)=>String(value??'').toLowerCase().replace(/[^a-z0-9]/g,'');let headerIndex=-1;let headers:string[]=[];
 for(let index=0;index<Math.min(rows.length,60);index++){const candidate=rows[index].map(normalize);if(candidate.some(value=>value==='lrn'||value.includes('learnerreference'))&&(candidate.some(value=>value.includes('firstname')||value==='name'||value.includes('learnername'))||candidate.some(value=>value.includes('lastname')))){headerIndex=index;headers=candidate;break}}
 if(headerIndex<0)throw new Error('Could not find a header row containing learner name and LRN. Select the SF1 learner-list sheet.');
 const col=(...terms:string[])=>headers.findIndex(header=>terms.some(term=>header===term||header.includes(term)));
 const lrnCol=col('lrn','learnerreference'),firstCol=col('firstname','givenname','learnername','name'),lastCol=col('lastname','surname'),middleCol=col('middlename'),gradeCol=col('gradelevel','grade'),sectionCol=col('section'),guardianCol=col('parentguardian','guardian','mothername','fathername');
 if(lrnCol<0||firstCol<0)throw new Error('Required name or LRN column was not recognized.');
 const learners:Sf1Learner[]=[];for(const row of rows.slice(headerIndex+1)){const lrn=String(row[lrnCol]??'').trim().replace(/\s/g,'');const name=lastCol>=0&&lastCol!==firstCol?[row[firstCol],row[middleCol],row[lastCol]].map(value=>String(value??'').trim()).filter(Boolean).join(' '):String(row[firstCol]??'').trim();if(!name&&!lrn)continue;if(!/^\d{12}$/.test(lrn)||!name)continue;const grade=gradeCol>=0?String(row[gradeCol]??'').trim():'',section=sectionCol>=0?String(row[sectionCol]??'').trim():'';learners.push({name,lrn,grade:grade?(grade.toLowerCase().startsWith('grade')?grade:`Grade ${grade}`)+(section?` · ${section}`:''):'Not specified',guardian:guardianCol>=0?String(row[guardianCol]??'').trim():'Not provided',status:'Enrolled',created:new Date().toISOString()})}
 if(!learners.length)throw new Error('No learner rows with a full name and valid 12-digit LRN were found. Check that LRN values are stored as text in Excel.');return learners;
}
