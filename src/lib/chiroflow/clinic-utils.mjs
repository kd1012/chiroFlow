const tz='America/Edmonton';
const format=new Intl.DateTimeFormat('en-CA',{timeZone:tz,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
// Alberta adopted permanent UTC-06 in 2026 (IANA tzdata 2026c).
// Keep post-transition scheduling consistent even on runtimes with older tzdata.
const permanentOffsetStart=Date.parse('2026-03-08T09:00:00Z');
export function wall(instant){const date=new Date(instant);if(date.getTime()>=permanentOffsetStart)return new Date(date.getTime()-6*3600000).toISOString().slice(0,16);const p=Object.fromEntries(format.formatToParts(new Date(instant)).map(x=>[x.type,x.value]));return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;}
export function addDays(day,n){return new Date(Date.parse(day+'T12:00Z')+n*86400000).toISOString().slice(0,10);}
export function calendarDays(day,mode){if(mode==='day')return [day];if(mode==='week'){const d=new Date(day+'T12:00Z').getUTCDay();const start=addDays(day,-((d+6)%7));return Array.from({length:7},(_,i)=>addDays(start,i));}const start=day.slice(0,7)+'-01';const offset=(new Date(start+'T12:00Z').getUTCDay()+6)%7;return Array.from({length:42},(_,i)=>addDays(start,i-offset));}
export function calendarShift(day,mode,direction){if(mode==='month'){const d=new Date(day+'T12:00Z');d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()+direction);return d.toISOString().slice(0,10);}return addDays(day,direction*(mode==='week'?7:1));}
export function clinicMetrics(patients,appointments,now=Date.now()){
 const today=wall(now).slice(0,10),days=Array.from({length:7},(_,i)=>addDays(today,i));const confirmed=appointments.filter(a=>a.status==='confirmed');
 const rows=days.map(day=>({day,booked:confirmed.filter(a=>a.appointment_date===day).length,capacity:[0,6].includes(new Date(day+'T12:00Z').getUTCDay())?0:16}));
 const recent=confirmed.filter(a=>Date.parse(a.created_at)>=now-30*86400000&&Date.parse(a.created_at)<=now).length;
 const newPatients=patients.filter(p=>Date.parse(p.created_at)>=now-30*86400000&&Date.parse(p.created_at)<=now).length;
 const capacity=rows.reduce((s,r)=>s+r.capacity,0),booked=rows.reduce((s,r)=>s+r.booked,0);
 return {rows,recent,newPatients,capacity,booked,cancelled:appointments.filter(a=>a.status==='cancelled').length,utilization:capacity?Math.round(booked/capacity*100):0};
}
const esc=s=>String(s).replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/,/g,'\\,').replace(/;/g,'\\;');
const utc=s=>new Date(s).toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
function fold(line){let part='',out=[];const encoder=new TextEncoder();for(const char of line){if(encoder.encode(part+char).length>75){out.push(part);part=' ';}part+=char;}out.push(part);return out.join('\r\n');}
export function appointmentICS(a,now=Date.now()){if(a.status!=='confirmed')throw Error('Only confirmed appointments can be exported.');return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//ChiroFlow//Appointment//EN','CALSCALE:GREGORIAN','BEGIN:VEVENT',`UID:${esc(a.id)}@chiroflow.example`,`DTSTAMP:${utc(now)}`,`DTSTART:${utc(a.start_time)}`,`DTEND:${utc(a.end_time)}`,'SUMMARY:Evergreen Chiropractic appointment','DESCRIPTION:Academic demonstration appointment. No real patient information.','STATUS:CONFIRMED','END:VEVENT','END:VCALENDAR',''].map(fold).join('\r\n');}
