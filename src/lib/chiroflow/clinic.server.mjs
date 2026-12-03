import { local, slot } from './workflow.server.mjs';
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export class ClinicError extends Error { constructor(status,message){super(message);this.status=status;} }
export async function manageAppointment(t,b){
 if(!b||!['cancel','reschedule'].includes(b.action)||!uuid.test(b.id)||b.confirmed!==true||typeof b.expectedStart!=='string'||!Number.isFinite(Date.parse(b.expectedStart)))throw new ClinicError(400,'Select an appointment and explicitly confirm the change.');
 const row=(await t.db('GET','appointments',{id:'eq.'+b.id,limit:'1'}))[0];
 if(!row)throw new ClinicError(404,'Appointment not found in your workspace.');
 if(row.status!=='confirmed'||Date.parse(row.start_time)!==Date.parse(b.expectedStart)||Date.parse(row.start_time)<=Date.now())throw new ClinicError(409,'Appointment changed or is no longer upcoming. Refresh and try again.');
 const filter={id:'eq.'+row.id,status:'eq.confirmed',start_time:'eq.'+row.start_time};
 let changes={status:'cancelled',confirmation_generated:false};
 if(b.action==='reschedule'){
  const o=slot(b.start);if(!o)throw new ClinicError(400,'Choose a future weekday at 9:00–16:30, on a half-hour boundary, within 90 days.');
  if(Date.parse(o.start)===Date.parse(row.start_time))throw new ClinicError(400,'Choose a different time.');
  if(!await t.available(o))throw new ClinicError(409,'That time is occupied. Your original booking has not changed.');
  changes={start_time:o.start,end_time:o.end,appointment_date:local(o.start).slice(0,10),confirmation_generated:false};
 }
 let result;try{result=(await t.db('PATCH','appointments',filter,changes))[0];}catch(e){if(e.status===409||e.code==='23P01')throw new ClinicError(409,'That time is no longer available. Your original booking has not changed.');if((e.code==='23514'||e.status===400)&&b.action==='cancel')throw new ClinicError(409,'Cancellation requires the Phase 2 database migration.');throw e;}
 if(!result||result.id!==row.id||result.patient_id!==row.patient_id||result.status!==(b.action==='cancel'?'cancelled':'confirmed')||(b.action==='reschedule'&&(Date.parse(result.start_time)!==Date.parse(changes.start_time)||Date.parse(result.end_time)!==Date.parse(changes.end_time))))throw new ClinicError(409,'Change could not be verified. Refresh your calendar before retrying.');
 return {appointment:result,message:b.action==='cancel'?'Appointment cancelled.':'Appointment rescheduled. New time: '+local(result.start_time).replace('T',' ')+' Calgary time.'};
}
export async function seedDemo(t,now=Date.now()){
 // Keep the original sample addresses for the walkthrough; each later load adds new records.
 const names=['Avery Brooks','Jordan Ellis','Morgan Reed','Riley Chen','Taylor Park','Casey Lane','Jamie Bell','Alex Quinn'];
 const extraNames=['Cameron Hayes','Drew Foster','Skyler Grant','Reese Morgan','Parker Wells','Rowan Hayes','Blake Sutton','Finley Shaw'];
 const batch=crypto.randomUUID();
 const wall=Date.parse(local(now).slice(0,10)+'T09:00Z');
 // Fetch the occupied intervals once. The database still enforces conflicts at insertion.
 const busy=await t.busy(new Date(now).toISOString(),new Date(now+31*86400000).toISOString());
 let created=0,booked=0,cursor=0;
 for(let i=0;i<names.length;i++){
  const original=`chiroflow.sample.${i+1}@example.com`;
  const exists=await t.patient(original);
  const email=exists?`chiroflow.sample.${batch}.${i+1}@example.com`:original;
  const [first_name,last_name]=(exists?extraNames[i]:names[i]).split(' ');
  const patient=await t.register({email,first_name,last_name,phone:`40355501${String(i+(exists?40:20)).padStart(2,'0')}`});
  created++;
  // Continue after the last attempted slot, rather than repeatedly scanning occupied times.
  cursor=Math.max(cursor,i*3);
  for(;cursor<30*48;cursor++){
   const o=slot(new Date(wall+cursor*1800000).toISOString().slice(0,16),now);
   if(!o||busy.some(a=>Date.parse(a.start_time)<Date.parse(o.end)&&Date.parse(a.end_time)>Date.parse(o.start)))continue;
   const row=await t.book(patient.id,o,patient.id);
   if(row){t.verified(row,o,patient.id);busy.push(row);booked++;cursor++;break;}
  }
 }
 return {created,booked,message:`Sample workspace updated: ${created} patients and ${booked} appointments added. Existing sample bookings are preserved.`};
}
