// Hong Kong Time-Varying Toll Schedules 2026
// Precise gradual transition pricing: $2 every 2 minutes during transitions

export type DayType = 'weekday' | 'holiday';
export type PeriodType = 'offPeak' | 'transition' | 'normal' | 'peak';
export type VehicleType = 'privateCar' | 'motorcycle' | 'taxi' | 'otherCommercial';

export interface VehicleInfo {
  id: VehicleType;
  name: string;
  nameCn: string;
  multiplier: number;
  isFixedToll: boolean;
  fixedTollCHT?: number;
  fixedTollEHC?: number;
  fixedTollWHC?: number;
  fixedTollTLT?: number;
}

export const vehicleTypes: VehicleInfo[] = [
  { id: 'privateCar', name: 'Private Car', nameCn: '私家車', multiplier: 1.0, isFixedToll: false },
  { id: 'motorcycle', name: 'Motorcycle', nameCn: '電單車', multiplier: 0.4, isFixedToll: false },
  { id: 'taxi', name: 'Taxi', nameCn: '的士', multiplier: 1.0, isFixedToll: true, fixedTollCHT: 25, fixedTollEHC: 25, fixedTollWHC: 25, fixedTollTLT: 28 },
  { id: 'otherCommercial', name: 'Other Commercial', nameCn: '其他商用車', multiplier: 1.0, isFixedToll: true, fixedTollCHT: 50, fixedTollEHC: 50, fixedTollWHC: 50, fixedTollTLT: 43 },
];

export interface TunnelInfo {
  id: string;
  name: string;
  nameCn: string;
  shortName: string;
}

export const tunnels: TunnelInfo[] = [
  {
    id: 'CHT',
    name: 'Cross Harbour Tunnel',
    nameCn: '海底隧道',
    shortName: '紅隧',
  },
  {
    id: 'EHC',
    name: 'Eastern Harbour Crossing',
    nameCn: '東區海底隧道',
    shortName: '東隧',
  },
  {
    id: 'WHC',
    name: 'Western Harbour Crossing',
    nameCn: '西區海底隧道',
    shortName: '西隧',
  },
  {
    id: 'TLT',
    name: 'Tai Lam Tunnel',
    nameCn: '大欖隧道',
    shortName: '大欖',
  },
];

// Convert time to minutes since midnight
function toMinutes(hour: number, minute: number): number {
  return hour * 60 + minute;
}

// Toll schedule segment
interface TollSegment {
  startMin: number;
  endMin: number;
  startTollWHC: number;
  endTollWHC: number;
  startTollCHTEHC: number;
  endTollCHTEHC: number;
  startTollTLT: number;
  endTollTLT: number;
  periodType: PeriodType;
}

// Weekday (Mon-Sat) schedule for Private Car
// Precise implementation with gradual transitions
// TLT = Tai Lam Tunnel (added May 31, 2025)
const weekdaySchedule: TollSegment[] = [
  // Off-peak: 00:00 - 07:14 (TLT), 00:00 - 07:29 (RHC)
  {
    startMin: toMinutes(0, 0),
    endMin: toMinutes(7, 14),
    startTollWHC: 20, endTollWHC: 20,
    startTollCHTEHC: 20, endTollCHTEHC: 20,
    startTollTLT: 18, endTollTLT: 18,
    periodType: 'offPeak',
  },
  // TLT Morning Transition UP: 07:15 - 07:29 (before RHC transition)
  {
    startMin: toMinutes(7, 15),
    endMin: toMinutes(7, 29),
    startTollWHC: 20, endTollWHC: 20,
    startTollCHTEHC: 20, endTollCHTEHC: 20,
    startTollTLT: 19, endTollTLT: 33,
    periodType: 'transition',
  },
  // RHC Morning Transition UP starts: 07:30 - 07:40 (TLT still transitioning)
  {
    startMin: toMinutes(7, 30),
    endMin: toMinutes(7, 40),
    startTollWHC: 22, endTollWHC: 34,
    startTollCHTEHC: 22, endTollCHTEHC: 28,
    startTollTLT: 35, endTollTLT: 43,
    periodType: 'transition',
  },
  // TLT Peak: 07:41 - 08:07 (RHC still transitioning)
  {
    startMin: toMinutes(7, 41),
    endMin: toMinutes(8, 7),
    startTollWHC: 36, endTollWHC: 58,
    startTollCHTEHC: 30, endTollCHTEHC: 38,
    startTollTLT: 45, endTollTLT: 45,
    periodType: 'transition',
  },
  // RHC Peak starts: 08:08 - 09:44 (TLT peak continues)
  {
    startMin: toMinutes(8, 8),
    endMin: toMinutes(9, 44),
    startTollWHC: 60, endTollWHC: 60,
    startTollCHTEHC: 40, endTollCHTEHC: 40,
    startTollTLT: 45, endTollTLT: 45,
    periodType: 'peak',
  },
  // TLT Transition DOWN: 09:45 - 09:58 (RHC peak continues)
  {
    startMin: toMinutes(9, 45),
    endMin: toMinutes(9, 58),
    startTollWHC: 60, endTollWHC: 60,
    startTollCHTEHC: 40, endTollCHTEHC: 40,
    startTollTLT: 43, endTollTLT: 31,
    periodType: 'peak',
  },
  // TLT Normal: 09:59 - 10:14 (RHC peak continues)
  {
    startMin: toMinutes(9, 59),
    endMin: toMinutes(10, 14),
    startTollWHC: 60, endTollWHC: 60,
    startTollCHTEHC: 40, endTollCHTEHC: 40,
    startTollTLT: 30, endTollTLT: 30,
    periodType: 'peak',
  },
  // RHC Transition DOWN: 10:15 - 10:22 (TLT normal)
  {
    startMin: toMinutes(10, 15),
    endMin: toMinutes(10, 22),
    startTollWHC: 58, endTollWHC: 46,
    startTollCHTEHC: 38, endTollCHTEHC: 32,
    startTollTLT: 30, endTollTLT: 30,
    periodType: 'transition',
  },
  // RHC Transition continues: 10:23 - 10:42
  {
    startMin: toMinutes(10, 23),
    endMin: toMinutes(10, 42),
    startTollWHC: 44, endTollWHC: 32,
    startTollCHTEHC: 30, endTollCHTEHC: 30,
    startTollTLT: 30, endTollTLT: 30,
    periodType: 'transition',
  },
  // Normal: 10:43 - 16:29 (RHC), 10:43 - 17:14 (TLT)
  {
    startMin: toMinutes(10, 43),
    endMin: toMinutes(16, 29),
    startTollWHC: 30, endTollWHC: 30,
    startTollCHTEHC: 30, endTollCHTEHC: 30,
    startTollTLT: 30, endTollTLT: 30,
    periodType: 'normal',
  },
  // RHC Transition UP: 16:30 - 16:37 (TLT normal)
  {
    startMin: toMinutes(16, 30),
    endMin: toMinutes(16, 37),
    startTollWHC: 32, endTollWHC: 38,
    startTollCHTEHC: 32, endTollCHTEHC: 38,
    startTollTLT: 30, endTollTLT: 30,
    periodType: 'transition',
  },
  // RHC Transition continues: 16:38 - 16:57 (TLT normal)
  {
    startMin: toMinutes(16, 38),
    endMin: toMinutes(16, 57),
    startTollWHC: 40, endTollWHC: 58,
    startTollCHTEHC: 40, endTollCHTEHC: 40,
    startTollTLT: 30, endTollTLT: 30,
    periodType: 'transition',
  },
  // RHC Peak starts: 16:58 - 17:14 (TLT normal)
  {
    startMin: toMinutes(16, 58),
    endMin: toMinutes(17, 14),
    startTollWHC: 60, endTollWHC: 60,
    startTollCHTEHC: 40, endTollCHTEHC: 40,
    startTollTLT: 30, endTollTLT: 30,
    periodType: 'peak',
  },
  // TLT Transition UP: 17:15 - 17:28 (RHC peak)
  {
    startMin: toMinutes(17, 15),
    endMin: toMinutes(17, 28),
    startTollWHC: 60, endTollWHC: 60,
    startTollCHTEHC: 40, endTollCHTEHC: 40,
    startTollTLT: 31, endTollTLT: 43,
    periodType: 'peak',
  },
  // Both Peak: 17:29 - 18:59
  {
    startMin: toMinutes(17, 29),
    endMin: toMinutes(18, 59),
    startTollWHC: 60, endTollWHC: 60,
    startTollCHTEHC: 40, endTollCHTEHC: 40,
    startTollTLT: 45, endTollTLT: 45,
    periodType: 'peak',
  },
  // RHC Transition DOWN: 19:00 - 19:17 (TLT transition starts)
  {
    startMin: toMinutes(19, 0),
    endMin: toMinutes(19, 17),
    startTollWHC: 58, endTollWHC: 34,
    startTollCHTEHC: 38, endTollCHTEHC: 22,
    startTollTLT: 43, endTollTLT: 31,
    periodType: 'transition',
  },
  // RHC Transition continues: 19:18 - 19:25 (TLT transition)
  {
    startMin: toMinutes(19, 18),
    endMin: toMinutes(19, 25),
    startTollWHC: 32, endTollWHC: 24,
    startTollCHTEHC: 20, endTollCHTEHC: 20,
    startTollTLT: 29, endTollTLT: 21,
    periodType: 'transition',
  },
  // RHC Transition ends: 19:26 - 19:37 (TLT off-peak)
  {
    startMin: toMinutes(19, 26),
    endMin: toMinutes(19, 37),
    startTollWHC: 22, endTollWHC: 22,
    startTollCHTEHC: 20, endTollCHTEHC: 20,
    startTollTLT: 19, endTollTLT: 18,
    periodType: 'transition',
  },
  // Off-peak: 19:38 - 23:59
  {
    startMin: toMinutes(19, 38),
    endMin: toMinutes(23, 59),
    startTollWHC: 20, endTollWHC: 20,
    startTollCHTEHC: 20, endTollCHTEHC: 20,
    startTollTLT: 18, endTollTLT: 18,
    periodType: 'offPeak',
  },
];

// Sunday/Holiday schedule for Private Car
// TLT has fixed $18 all day on holidays
const holidaySchedule: TollSegment[] = [
  // Off-peak: 00:00 - 10:10
  {
    startMin: toMinutes(0, 0),
    endMin: toMinutes(10, 10),
    startTollWHC: 20, endTollWHC: 20,
    startTollCHTEHC: 20, endTollCHTEHC: 20,
    startTollTLT: 18, endTollTLT: 18,
    periodType: 'offPeak',
  },
  // Short Transition UP: 10:11 - 10:14 (4 min, $20→$25)
  {
    startMin: toMinutes(10, 11),
    endMin: toMinutes(10, 14),
    startTollWHC: 21, endTollWHC: 23,
    startTollCHTEHC: 21, endTollCHTEHC: 23,
    startTollTLT: 18, endTollTLT: 18,
    periodType: 'transition',
  },
  // Normal: 10:15 - 19:14
  {
    startMin: toMinutes(10, 15),
    endMin: toMinutes(19, 14),
    startTollWHC: 25, endTollWHC: 25,
    startTollCHTEHC: 25, endTollCHTEHC: 25,
    startTollTLT: 18, endTollTLT: 18,
    periodType: 'normal',
  },
  // Short Transition DOWN: 19:15 - 19:18 (4 min, $25→$20)
  {
    startMin: toMinutes(19, 15),
    endMin: toMinutes(19, 18),
    startTollWHC: 23, endTollWHC: 21,
    startTollCHTEHC: 23, endTollCHTEHC: 21,
    startTollTLT: 18, endTollTLT: 18,
    periodType: 'transition',
  },
  // Off-peak: 19:19 - 23:59
  {
    startMin: toMinutes(19, 19),
    endMin: toMinutes(23, 59),
    startTollWHC: 20, endTollWHC: 20,
    startTollCHTEHC: 20, endTollCHTEHC: 20,
    startTollTLT: 18, endTollTLT: 18,
    periodType: 'offPeak',
  },
];

// 2026 Hong Kong Public Holidays
const publicHolidays2026 = [
  '2026-01-01', '2026-02-17', '2026-02-18', '2026-02-19',
  '2026-04-03', '2026-04-05', '2026-05-01', '2026-05-31',
  '2026-06-22', '2026-07-01', '2026-09-25', '2026-10-01',
  '2026-10-21', '2026-12-25', '2026-12-27',
];

export function isHolidayByDate(date: Date): boolean {
  const dateStr = date.toISOString().split('T')[0];
  const dayOfWeek = date.getDay();
  if (dayOfWeek === 0) return true; // Sunday
  return publicHolidays2026.includes(dateStr);
}

export function getDefaultDayType(date: Date): DayType {
  return isHolidayByDate(date) ? 'holiday' : 'weekday';
}

// Linear interpolation for toll calculation
function lerp(start: number, end: number, progress: number): number {
  return start + (end - start) * progress;
}

export interface TollResult {
  tollCHT: number;
  tollEHC: number;
  tollWHC: number;
  tollTLT: number;
  periodType: PeriodType;
  isInTransition: boolean;
  nextChangeMinutes: number | null;
  nextChangeTollCHT: number | null;
  nextChangeTollEHC: number | null;
  nextChangeTollWHC: number | null;
  nextChangeTollTLT: number | null;
}

export function calculateTolls(totalMinutes: number, dayType: DayType): TollResult {
  const schedule = dayType === 'holiday' ? holidaySchedule : weekdaySchedule;

  // Find the current segment
  for (let i = 0; i < schedule.length; i++) {
    const seg = schedule[i];
    if (totalMinutes >= seg.startMin && totalMinutes <= seg.endMin) {
      const duration = seg.endMin - seg.startMin;
      const elapsed = totalMinutes - seg.startMin;
      const progress = duration > 0 ? elapsed / duration : 0;

      const tollWHC = Math.round(lerp(seg.startTollWHC, seg.endTollWHC, progress));
      const tollCHTEHC = Math.round(lerp(seg.startTollCHTEHC, seg.endTollCHTEHC, progress));
      const tollTLT = Math.round(lerp(seg.startTollTLT, seg.endTollTLT, progress));

      // Calculate next change
      let nextChangeMinutes: number | null = null;
      let nextChangeTollCHT: number | null = null;
      let nextChangeTollEHC: number | null = null;
      let nextChangeTollWHC: number | null = null;
      let nextChangeTollTLT: number | null = null;

      if (i < schedule.length - 1) {
        const nextSeg = schedule[i + 1];
        nextChangeMinutes = nextSeg.startMin - totalMinutes;
        nextChangeTollCHT = nextSeg.startTollCHTEHC;
        nextChangeTollEHC = nextSeg.startTollCHTEHC;
        nextChangeTollWHC = nextSeg.startTollWHC;
        nextChangeTollTLT = nextSeg.startTollTLT;
      } else {
        // Wrap to next day (00:00)
        nextChangeMinutes = 1440 - totalMinutes;
        nextChangeTollCHT = schedule[0].startTollCHTEHC;
        nextChangeTollEHC = schedule[0].startTollCHTEHC;
        nextChangeTollWHC = schedule[0].startTollWHC;
        nextChangeTollTLT = schedule[0].startTollTLT;
      }

      const isInTransition = seg.periodType === 'transition';

      return {
        tollCHT: tollCHTEHC,
        tollEHC: tollCHTEHC,
        tollWHC,
        tollTLT,
        periodType: seg.periodType,
        isInTransition,
        nextChangeMinutes,
        nextChangeTollCHT,
        nextChangeTollEHC,
        nextChangeTollWHC,
        nextChangeTollTLT,
      };
    }
  }

  // Fallback (shouldn't reach here)
  return {
    tollCHT: 20,
    tollEHC: 20,
    tollWHC: 20,
    tollTLT: 18,
    periodType: 'offPeak',
    isInTransition: false,
    nextChangeMinutes: null,
    nextChangeTollCHT: 20,
    nextChangeTollEHC: 20,
    nextChangeTollWHC: 20,
    nextChangeTollTLT: 18,
  };
}

export function getPeriodStyle(periodType: PeriodType, isInTransition: boolean): {
  bg: string;
  border: string;
  label: string;
} {
  if (isInTransition) {
    return { bg: 'bg-orange-500', border: 'border-orange-400', label: '過渡中' };
  }
  switch (periodType) {
    case 'offPeak':
      return { bg: 'bg-emerald-500', border: 'border-emerald-400', label: '非繁忙' };
    case 'normal':
      return { bg: 'bg-amber-500', border: 'border-amber-400', label: '正常' };
    case 'peak':
      return { bg: 'bg-red-500', border: 'border-red-400', label: '繁忙' };
    default:
      return { bg: 'bg-emerald-500', border: 'border-emerald-400', label: '非繁忙' };
  }
}

export function getScheduleSegments(dayType: DayType): {
  time: string;
  label: string;
  bg: string;
}[] {
  const schedule = dayType === 'holiday' ? holidaySchedule : weekdaySchedule;

  return schedule.map((seg) => {
    const style = getPeriodStyle(seg.periodType, false);
    const startH = Math.floor(seg.startMin / 60);
    const startM = seg.startMin % 60;
    const endH = Math.floor(seg.endMin / 60);
    const endM = seg.endMin % 60;
    const time = `${startH.toString().padStart(2, '0')}:${startM.toString().padStart(2, '0')} - ${endH.toString().padStart(2, '0')}:${endM.toString().padStart(2, '0')}`;
    return { time, label: style.label, bg: style.bg };
  });
}
