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
}

export const vehicleTypes: VehicleInfo[] = [
  { id: 'privateCar', name: 'Private Car', nameCn: '私家車', multiplier: 1.0, isFixedToll: false },
  { id: 'motorcycle', name: 'Motorcycle', nameCn: '電單車', multiplier: 0.4, isFixedToll: false },
  { id: 'taxi', name: 'Taxi', nameCn: '的士', multiplier: 1.0, isFixedToll: true, fixedTollCHT: 25, fixedTollEHC: 25, fixedTollWHC: 25 },
  { id: 'otherCommercial', name: 'Other Commercial', nameCn: '其他商用車', multiplier: 1.0, isFixedToll: true, fixedTollCHT: 50, fixedTollEHC: 50, fixedTollWHC: 50 },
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
  periodType: PeriodType;
}

// Weekday (Mon-Sat) schedule for Private Car
// Precise implementation with gradual transitions
const weekdaySchedule: TollSegment[] = [
  // Off-peak: 00:00 - 07:29
  {
    startMin: toMinutes(0, 0),
    endMin: toMinutes(7, 29),
    startTollWHC: 20, endTollWHC: 20,
    startTollCHTEHC: 20, endTollCHTEHC: 20,
    periodType: 'offPeak',
  },
  // Morning Transition UP: 07:30 - 08:07 (38 min, $20→$60 WHC, $20→$40 CHT/EHC)
  {
    startMin: toMinutes(7, 30),
    endMin: toMinutes(8, 7),
    startTollWHC: 20, endTollWHC: 60,
    startTollCHTEHC: 20, endTollCHTEHC: 40,
    periodType: 'transition',
  },
  // Morning Peak: 08:08 - 10:14
  {
    startMin: toMinutes(8, 8),
    endMin: toMinutes(10, 14),
    startTollWHC: 60, endTollWHC: 60,
    startTollCHTEHC: 40, endTollCHTEHC: 40,
    periodType: 'peak',
  },
  // Transition DOWN: 10:15 - 10:42 (28 min, $60→$30 WHC, $40→$30 CHT/EHC)
  {
    startMin: toMinutes(10, 15),
    endMin: toMinutes(10, 42),
    startTollWHC: 60, endTollWHC: 30,
    startTollCHTEHC: 40, endTollCHTEHC: 30,
    periodType: 'transition',
  },
  // Normal: 10:43 - 16:29
  {
    startMin: toMinutes(10, 43),
    endMin: toMinutes(16, 29),
    startTollWHC: 30, endTollWHC: 30,
    startTollCHTEHC: 30, endTollCHTEHC: 30,
    periodType: 'normal',
  },
  // Afternoon Transition UP: 16:30 - 16:57 (28 min, $30→$60 WHC, $30→$40 CHT/EHC)
  {
    startMin: toMinutes(16, 30),
    endMin: toMinutes(16, 57),
    startTollWHC: 30, endTollWHC: 60,
    startTollCHTEHC: 30, endTollCHTEHC: 40,
    periodType: 'transition',
  },
  // Afternoon Peak: 16:58 - 18:59
  {
    startMin: toMinutes(16, 58),
    endMin: toMinutes(18, 59),
    startTollWHC: 60, endTollWHC: 60,
    startTollCHTEHC: 40, endTollCHTEHC: 40,
    periodType: 'peak',
  },
  // Evening Transition DOWN: 19:00 - 19:37 (38 min, $60→$20 WHC, $40→$20 CHT/EHC)
  {
    startMin: toMinutes(19, 0),
    endMin: toMinutes(19, 37),
    startTollWHC: 60, endTollWHC: 20,
    startTollCHTEHC: 40, endTollCHTEHC: 20,
    periodType: 'transition',
  },
  // Off-peak: 19:38 - 23:59
  {
    startMin: toMinutes(19, 38),
    endMin: toMinutes(23, 59),
    startTollWHC: 20, endTollWHC: 20,
    startTollCHTEHC: 20, endTollCHTEHC: 20,
    periodType: 'offPeak',
  },
];

// Sunday/Holiday schedule for Private Car
const holidaySchedule: TollSegment[] = [
  // Off-peak: 00:00 - 10:10
  {
    startMin: toMinutes(0, 0),
    endMin: toMinutes(10, 10),
    startTollWHC: 20, endTollWHC: 20,
    startTollCHTEHC: 20, endTollCHTEHC: 20,
    periodType: 'offPeak',
  },
  // Short Transition UP: 10:11 - 10:14 (4 min, $20→$25)
  {
    startMin: toMinutes(10, 11),
    endMin: toMinutes(10, 14),
    startTollWHC: 20, endTollWHC: 25,
    startTollCHTEHC: 20, endTollCHTEHC: 25,
    periodType: 'transition',
  },
  // Normal: 10:15 - 19:14
  {
    startMin: toMinutes(10, 15),
    endMin: toMinutes(19, 14),
    startTollWHC: 25, endTollWHC: 25,
    startTollCHTEHC: 25, endTollCHTEHC: 25,
    periodType: 'normal',
  },
  // Short Transition DOWN: 19:15 - 19:18 (4 min, $25→$20)
  {
    startMin: toMinutes(19, 15),
    endMin: toMinutes(19, 18),
    startTollWHC: 25, endTollWHC: 20,
    startTollCHTEHC: 25, endTollCHTEHC: 20,
    periodType: 'transition',
  },
  // Off-peak: 19:19 - 23:59
  {
    startMin: toMinutes(19, 19),
    endMin: toMinutes(23, 59),
    startTollWHC: 20, endTollWHC: 20,
    startTollCHTEHC: 20, endTollCHTEHC: 20,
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
  periodType: PeriodType;
  isInTransition: boolean;
  nextChangeMinutes: number | null;
  nextChangeTollCHT: number | null;
  nextChangeTollEHC: number | null;
  nextChangeTollWHC: number | null;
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

      // Calculate next change
      let nextChangeMinutes: number | null = null;
      let nextChangeTollCHT: number | null = null;
      let nextChangeTollEHC: number | null = null;
      let nextChangeTollWHC: number | null = null;

      if (i < schedule.length - 1) {
        const nextSeg = schedule[i + 1];
        nextChangeMinutes = nextSeg.startMin - totalMinutes;
        nextChangeTollCHT = nextSeg.startTollCHTEHC;
        nextChangeTollEHC = nextSeg.startTollCHTEHC;
        nextChangeTollWHC = nextSeg.startTollWHC;
      } else {
        // Wrap to next day (00:00)
        nextChangeMinutes = 1440 - totalMinutes;
        nextChangeTollCHT = schedule[0].startTollCHTEHC;
        nextChangeTollEHC = schedule[0].startTollCHTEHC;
        nextChangeTollWHC = schedule[0].startTollWHC;
      }

      const isInTransition = seg.periodType === 'transition';

      return {
        tollCHT: tollCHTEHC,
        tollEHC: tollCHTEHC,
        tollWHC,
        periodType: seg.periodType,
        isInTransition,
        nextChangeMinutes,
        nextChangeTollCHT,
        nextChangeTollEHC,
        nextChangeTollWHC,
      };
    }
  }

  // Fallback (shouldn't reach here)
  return {
    tollCHT: 20,
    tollEHC: 20,
    tollWHC: 20,
    periodType: 'offPeak',
    isInTransition: false,
    nextChangeMinutes: null,
    nextChangeTollCHT: 20,
    nextChangeTollEHC: 20,
    nextChangeTollWHC: 20,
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
