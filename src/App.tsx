import { useState, useEffect, useCallback } from 'react';
import { Clock, Car, Share2, AlertTriangle, ChevronDown, Calendar, Check } from 'lucide-react';
import {
  tunnels,
  vehicleTypes,
  type VehicleType,
  type DayType,
  type TunnelInfo,
  calculateTolls,
  getPeriodStyle,
  getDefaultDayType,
  getScheduleSegments,
} from './tollData';

function formatTime(date: Date): string {
  return date.toLocaleTimeString('en-HK', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

function formatDate(date: Date): string {
  return date.toLocaleDateString('zh-HK', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

function TunnelCard({
  tunnel,
  toll,
  periodStyle,
  isInTransition,
  isSelected,
  onSelect,
}: {
  tunnel: TunnelInfo;
  toll: number;
  periodStyle: { bg: string; border: string; label: string };
  isInTransition: boolean;
  isSelected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      onTouchEnd={(e) => {
        e.preventDefault();
        onSelect();
      }}
      className={`bg-zinc-800 rounded-2xl p-4 flex-1 min-w-0 border-2 shadow-lg transition-all duration-200 relative cursor-pointer ${
        isSelected
          ? `${periodStyle.border} scale-105 z-10 ring-2 ring-white/20`
          : 'border-zinc-700 hover:border-zinc-600 active:scale-95'
      }`}
    >
      {isSelected && (
        <div className="absolute -top-2 -right-2 w-6 h-6 bg-emerald-500 rounded-full flex items-center justify-center">
          <Check className="w-4 h-4 text-white" />
        </div>
      )}
      <div className="text-center">
        <h3 className={`font-bold text-zinc-100 ${isSelected ? 'text-lg' : 'text-base'}`}>
          {tunnel.shortName}
        </h3>
        <p className="text-xs text-zinc-500 truncate">{tunnel.nameCn}</p>
      </div>

      <div className="mt-3 text-center">
        <span className={`font-extrabold text-white ${isSelected ? 'text-5xl' : 'text-4xl'}`}>
          ${toll}
        </span>
        {isInTransition && (
          <p className="text-xs text-orange-400 mt-1">過渡中</p>
        )}
      </div>

      <div className="mt-3 flex justify-center">
        <span
          className={`${periodStyle.bg} text-white text-xs font-semibold px-2.5 py-1 rounded-full`}
        >
          {periodStyle.label}
        </span>
      </div>
    </button>
  );
}

function TimeSlider({
  totalMinutes,
  onTimeChange,
}: {
  totalMinutes: number;
  onTimeChange: (minutes: number) => void;
}) {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onTimeChange(parseInt(e.target.value, 10));
  };

  const formatSliderTime = (mins: number) => {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
  };

  return (
    <div className="bg-zinc-800 rounded-2xl p-4 border border-zinc-700">
      <label className="block text-center mb-3">
        <span className="text-zinc-400 text-sm flex items-center justify-center gap-2">
          <Clock className="w-4 h-4" />
          預測時間
        </span>
      </label>

      <div className="text-center mb-4">
        <span className="text-5xl font-bold text-white tracking-wider">
          {formatSliderTime(totalMinutes)}
        </span>
      </div>

      <input
        type="range"
        min="0"
        max="1439"
        value={totalMinutes}
        onChange={handleChange}
        className="w-full h-3 bg-zinc-700 rounded-full appearance-none cursor-pointer
                   [&::-webkit-slider-thumb]:appearance-none
                   [&::-webkit-slider-thumb]:w-7
                   [&::-webkit-slider-thumb]:h-7
                   [&::-webkit-slider-thumb]:rounded-full
                   [&::-webkit-slider-thumb]:bg-emerald-500
                   [&::-webkit-slider-thumb]:shadow-lg
                   [&::-webkit-slider-thumb]:border-2
                   [&::-webkit-slider-thumb]:border-white
                   [&::-webkit-slider-thumb]:cursor-grab
                   [&::-moz-range-thumb]:w-7
                   [&::-moz-range-thumb]:h-7
                   [&::-moz-range-thumb]:rounded-full
                   [&::-moz-range-thumb]:bg-emerald-500
                   [&::-moz-range-thumb]:border-2
                   [&::-moz-range-thumb]:border-white
                   [&::-moz-range-thumb]:cursor-grab"
      />

      <div className="flex justify-between mt-2 text-xs text-zinc-500">
        <span>00:00</span>
        <span>06:00</span>
        <span>12:00</span>
        <span>18:00</span>
        <span>24:00</span>
      </div>
    </div>
  );
}

function DayTypeSelector({
  selected,
  onSelect,
  defaultDayType,
}: {
  selected: DayType;
  onSelect: (type: DayType) => void;
  defaultDayType: DayType;
}) {
  const isAuto = selected === defaultDayType;

  return (
    <div className="bg-zinc-800 rounded-xl p-3 border border-zinc-700">
      <div className="flex items-center gap-2 mb-2">
        <Calendar className="w-4 h-4 text-zinc-400" />
        <span className="text-zinc-400 text-sm">日子類型</span>
        {isAuto && (
          <span className="text-xs text-emerald-400 bg-emerald-500/20 px-2 py-0.5 rounded-full">
            自動
          </span>
        )}
      </div>
      <div className="flex gap-2">
        <button
          onClick={() => onSelect('weekday')}
          className={`flex-1 py-3 rounded-lg font-medium text-sm transition-all ${
            selected === 'weekday'
              ? 'bg-emerald-500 text-white'
              : 'bg-zinc-700 text-zinc-300 hover:bg-zinc-600'
          }`}
        >
          平日 (星期一至六)
        </button>
        <button
          onClick={() => onSelect('holiday')}
          className={`flex-1 py-3 rounded-lg font-medium text-sm transition-all ${
            selected === 'holiday'
              ? 'bg-violet-500 text-white'
              : 'bg-zinc-700 text-zinc-300 hover:bg-zinc-600'
          }`}
        >
          星期日 / 公眾假期
        </button>
      </div>
      <p className="text-xs text-zinc-500 mt-2 text-center">
        公眾假期以星期日模式計算
      </p>
    </div>
  );
}

function VehicleSelector({
  selected,
  onSelect,
}: {
  selected: VehicleType;
  onSelect: (type: VehicleType) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const selectedVehicle = vehicleTypes.find((v) => v.id === selected);

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 bg-zinc-800 px-4 py-2.5 rounded-xl border border-zinc-700 hover:border-zinc-600 transition-colors"
      >
        <Car className="w-5 h-5 text-emerald-500" />
        <span className="text-zinc-100 font-medium">{selectedVehicle?.nameCn}</span>
        <ChevronDown
          className={`w-4 h-4 text-zinc-500 transition-transform ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {isOpen && (
        <div className="absolute top-full right-0 mt-2 bg-zinc-800 rounded-xl border border-zinc-700 shadow-xl z-50 overflow-hidden min-w-[180px]">
          {vehicleTypes.map((vehicle) => (
            <button
              key={vehicle.id}
              onClick={() => {
                onSelect(vehicle.id);
                setIsOpen(false);
              }}
              className={`w-full flex items-center justify-between gap-3 px-4 py-3 hover:bg-zinc-700 transition-colors ${
                selected === vehicle.id ? 'bg-zinc-700' : ''
              }`}
            >
              <span className="text-zinc-100">{vehicle.nameCn}</span>
              <span className="text-zinc-500 text-sm">×{vehicle.multiplier}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function NextChangeInfo({
  minutes,
  toll,
  tunnelName,
}: {
  minutes: number | null;
  toll: number | null;
  tunnelName: string;
}) {
  if (minutes === null || toll === null || minutes <= 0) return null;

  return (
    <div className="bg-zinc-800/50 rounded-xl p-3 border border-zinc-700 text-center">
      <p className="text-zinc-400 text-sm">
        <span className="text-white font-bold">{tunnelName}</span> 還有{' '}
        <span className="text-white font-bold">{minutes}</span> 分鐘變為{' '}
        <span className="text-emerald-400 font-bold">${toll}</span>
      </p>
    </div>
  );
}

function ScheduleTable({ dayType }: { dayType: DayType }) {
  const segments = getScheduleSegments(dayType);

  return (
    <div className="bg-zinc-800 rounded-2xl p-4 border border-zinc-700">
      <h3 className="text-zinc-100 font-semibold mb-3">今日收費時段</h3>
      <div className="space-y-2">
        {segments.map((seg, index) => (
          <div
            key={index}
            className="flex items-center gap-3 py-2 border-b border-zinc-700 last:border-0"
          >
            <span className="text-zinc-400 text-sm w-28 font-mono">{seg.time}</span>
            <span className={`${seg.bg} text-white text-xs px-2 py-0.5 rounded-full`}>
              {seg.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [selectedMinutes, setSelectedMinutes] = useState(() => {
    const now = new Date();
    return now.getHours() * 60 + now.getMinutes();
  });
  const [useRealTime, setUseRealTime] = useState(true);
  const [selectedVehicle, setSelectedVehicle] = useState<VehicleType>('privateCar');
  const [dayType, setDayType] = useState<DayType>(() => getDefaultDayType(new Date()));
  const [selectedTunnel, setSelectedTunnel] = useState<string>('WHC');

  const vehicleMultiplier = vehicleTypes.find((v) => v.id === selectedVehicle)?.multiplier ?? 1;

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setCurrentTime(now);
      if (useRealTime) {
        setSelectedMinutes(now.getHours() * 60 + now.getMinutes());
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [useRealTime]);

  const handleTimeChange = useCallback((minutes: number) => {
    setSelectedMinutes(minutes);
    setUseRealTime(false);
  }, []);

  const resetToRealTime = useCallback(() => {
    setUseRealTime(true);
    const now = new Date();
    setSelectedMinutes(now.getHours() * 60 + now.getMinutes());
  }, []);

  const handleDayTypeChange = useCallback((type: DayType) => {
    setDayType(type);
  }, []);

  const tollResult = calculateTolls(selectedMinutes, dayType);
  const periodStyle = getPeriodStyle(tollResult.periodType, tollResult.isInTransition);

  const displayDate = (() => {
    const h = Math.floor(selectedMinutes / 60);
    const m = selectedMinutes % 60;
    const date = new Date(currentTime);
    date.setHours(h, m, 0);
    return date;
  })();

  const selectedTunnelInfo = tunnels.find((t) => t.id === selectedTunnel);

  const getTollForTunnel = (tunnelId: string) => {
    switch (tunnelId) {
      case 'CHT':
        return Math.round(tollResult.tollCHT * vehicleMultiplier);
      case 'EHC':
        return Math.round(tollResult.tollEHC * vehicleMultiplier);
      case 'WHC':
        return Math.round(tollResult.tollWHC * vehicleMultiplier);
      default:
        return 20;
    }
  };

  const getNextTollForTunnel = (tunnelId: string) => {
    const mult = vehicleMultiplier;
    switch (tunnelId) {
      case 'CHT':
        return Math.round((tollResult.nextChangeTollCHT ?? 20) * mult);
      case 'EHC':
        return Math.round((tollResult.nextChangeTollEHC ?? 20) * mult);
      case 'WHC':
        return Math.round((tollResult.nextChangeTollWHC ?? 20) * mult);
      default:
        return 20;
    }
  };

  const handleShare = async () => {
    const text = `HK三隧收費: 紅隧 $${getTollForTunnel('CHT')}, 東隧 $${getTollForTunnel('EHC')}, 西隧 $${getTollForTunnel('WHC')} (${periodStyle.label})`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'HK 三隧收費預測',
          text,
          url: window.location.href,
        });
      } catch {
        // User cancelled
      }
    }
  };

  return (
    <div className="min-h-screen bg-zinc-900 text-white flex flex-col">
      {/* Header */}
      <header className="sticky top-0 bg-zinc-900/95 backdrop-blur-sm border-b border-zinc-800 px-4 py-4 z-40">
        <div className="max-w-lg mx-auto">
          <div className="flex items-center justify-between gap-4">
            <div>
              <div className="text-4xl font-bold tracking-tight text-white">
                {formatTime(displayDate)}
              </div>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-zinc-500 text-sm">{formatDate(currentTime)}</span>
                {!useRealTime && (
                  <button
                    onClick={resetToRealTime}
                    className="bg-emerald-500/20 text-emerald-400 text-xs px-2 py-0.5 rounded-full hover:bg-emerald-500/30 transition-colors"
                  >
                    返回實時
                  </button>
                )}
              </div>
            </div>
            <VehicleSelector selected={selectedVehicle} onSelect={setSelectedVehicle} />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-4 py-4">
        <div className="max-w-lg mx-auto space-y-4">
          {/* Day Type Selector */}
          <DayTypeSelector
            selected={dayType}
            onSelect={handleDayTypeChange}
            defaultDayType={getDefaultDayType(currentTime)}
          />

          {/* Tunnel Cards */}
          <div className="flex gap-3 items-stretch justify-center px-2">
            {tunnels.map((tunnel) => (
              <TunnelCard
                key={tunnel.id}
                tunnel={tunnel}
                toll={getTollForTunnel(tunnel.id)}
                periodStyle={periodStyle}
                isInTransition={tollResult.isInTransition}
                isSelected={selectedTunnel === tunnel.id}
                onSelect={() => setSelectedTunnel(tunnel.id)}
              />
            ))}
          </div>

          {/* Next Change Info */}
          {tollResult.nextChangeMinutes !== null && tollResult.nextChangeMinutes > 0 && (
            <NextChangeInfo
              minutes={tollResult.nextChangeMinutes}
              toll={getNextTollForTunnel(selectedTunnel)}
              tunnelName={selectedTunnelInfo?.shortName ?? ''}
            />
          )}

          {/* Time Slider */}
          <TimeSlider totalMinutes={selectedMinutes} onTimeChange={handleTimeChange} />

          {/* Schedule Table */}
          <ScheduleTable dayType={dayType} />
        </div>
      </main>

      {/* Footer */}
      <footer className="px-4 py-6 bg-zinc-800/50 border-t border-zinc-800">
        <div className="max-w-lg mx-auto space-y-4">
          {/* Safety Warning */}
          <div className="flex items-center gap-3 bg-amber-500/10 border border-amber-500/30 rounded-xl px-4 py-3">
            <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0" />
            <p className="text-amber-300 text-sm font-medium">
              安全駕駛 • 停車後使用
            </p>
          </div>

          {/* Links */}
          <div className="flex items-center justify-between">
            <a
              href="https://www.td.gov.hk/en/traffic_in_hong_kong/tunnels_and_highways/tunnel_tunnel_rates/index.html"
              target="_blank"
              rel="noopener noreferrer"
              className="text-zinc-400 text-sm hover:text-emerald-500 transition-colors underline underline-offset-2"
            >
              運輸署官方網站
            </a>

            <button
              onClick={handleShare}
              className="flex items-center gap-2 text-zinc-400 hover:text-emerald-500 transition-colors"
            >
              <Share2 className="w-4 h-4" />
              <span className="text-sm">分享</span>
            </button>
          </div>

          <p className="text-center text-zinc-600 text-xs">
            HK 三隧收費預測 © 2026 • 僅供參考
          </p>
        </div>
      </footer>
    </div>
  );
}
