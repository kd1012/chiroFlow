export function wall(instant: string|number|Date): string;
export function addDays(day:string,n:number):string;
export function calendarDays(day:string,mode:'day'|'week'|'month'):string[];
export function calendarShift(day:string,mode:'day'|'week'|'month',direction:number):string;
export function clinicMetrics(patients:{created_at:string}[],appointments:{appointment_date:string;status:string;created_at:string}[],now?:number):{rows:{day:string;booked:number;capacity:number}[];recent:number;newPatients:number;capacity:number;booked:number;cancelled:number;utilization:number};
export function appointmentICS(a:{id:string;status:string;start_time:string;end_time:string},now?:number):string;
