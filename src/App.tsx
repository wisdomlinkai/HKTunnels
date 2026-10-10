import { useState, useEffect, useCallback } from 'react';
import { Clock, Car, Share2, AlertTriangle, ChevronDown, Calendar, Check, Sun, Moon, Monitor } from 'lucide-react';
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

function ThemeToggle({
  themeMode,
  setThemeMode,
  isLightMode = false,
}: {
  themeMode: 'auto' | 'light' | 'dark';
  setThemeMode: (mode: 'auto' | 'light' | 'dark') => void;
  isLightMode?: boolean;
}) {
  return (
    <div className={`flex items-center gap-0.5 rounded-lg p-0.5 ${
      isLightMode ? 'bg-gray-200' : 'bg-zinc-700/50'
    }`}>
      <button
        onClick={() => setThemeMode('light')}
        className={`p-1.5 rounded transition-colors ${
          themeMode === 'light'
            ? isLightMode 
              ? 'bg-white text-amber-500 shadow-sm'
              : 'bg-zinc-600 text-amber-400'
            : isLightMode
              ? 'text-zinc-400 hover:text-zinc-600'
              : 'text-zinc-500 hover:text-zinc-300'
        }`}
        title="Light mode"
      >
        <Sun className="w-4 h-4" />
      </button>
      <button
        onClick={() => setThemeMode('auto')}
        className={`p-1.5 rounded transition-colors ${
          themeMode === 'auto'
            ? isLightMode
              ? 'bg-white text-emerald-500 shadow-sm'
              : 'bg-zinc-600 text-emerald-400'
            : isLightMode
              ? 'text-zinc-400 hover:text-zinc-600'
              : 'text-zinc-500 hover:text-zinc-300'
        }`}
        title="Auto (day/night)"
      >
        <Monitor className="w-4 h-4" />
      </button>
      <button
        onClick={() => setThemeMode('dark')}
        className={`p-1.5 rounded transition-colors ${
          themeMode === 'dark'
            ? isLightMode
              ? 'bg-white text-indigo-500 shadow-sm'
              : 'bg-zinc-600 text-indigo-400'
            : isLightMode
              ? 'text-zinc-400 hover:text-zinc-600'
              : 'text-zinc-500 hover:text-zinc-300'
        }`}
        title="Dark mode"
      >
        <Moon className="w-4 h-4" />
      </button>
    </div>
  );
}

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
  isLightMode = false,
  isFixedToll = false,
}: {
  tunnel: TunnelInfo;
  toll: number;
  periodStyle: { bg: string; border: string; label: string };
  isInTransition: boolean;
  isSelected: boolean;
  onSelect: () => void;
  isLightMode?: boolean;
  isFixedToll?: boolean;
}) {
  const displayStyle = isFixedToll 
    ? { bg: 'bg-slate-500', border: 'border-slate-400', label: '固定收費' }
    : periodStyle;

  return (
    <button
      type="button"
      onClick={onSelect}
      onTouchEnd={(e) => {
        e.preventDefault();
        onSelect();
      }}
      className={`rounded-2xl p-4 flex-1 min-w-0 border-2 shadow-lg transition-all duration-200 relative cursor-pointer ${
        isSelected
          ? `${periodStyle.border} scale-105 z-10 ring-2 ${isLightMode ? 'ring-black/10' : 'ring-white/20'}`
          : isLightMode
            ? 'border-gray-300 hover:border-gray-400 active:scale-95'
            : 'border-zinc-700 hover:border-zinc-600 active:scale-95'
      } ${isLightMode ? 'bg-white' : 'bg-zinc-800'}`}
    >
      {isSelected && (
        <div className="absolute -top-2 -right-2 w-6 h-6 bg-emerald-500 rounded-full flex items-center justify-center">
          <Check className="w-4 h-4 text-white" />
        </div>
      )}
      <div className="text-center">
        <h3 className={`font-bold ${isSelected ? 'text-lg' : 'text-base'} ${isLightMode ? 'text-zinc-900' : 'text-zinc-100'}`}>
          {tunnel.shortName}
        </h3>
        <p className={`text-xs truncate ${isLightMode ? 'text-zinc-500' : 'text-zinc-500'}`}>{tunnel.nameCn}</p>
      </div>

      <div className="mt-3 text-center">
        <span className={`font-extrabold ${isSelected ? 'text-5xl' : 'text-4xl'} ${isLightMode ? 'text-zinc-900' : 'text-white'}`}>
          ${toll}
        </span>
        {isInTransition && !isFixedToll && (
          <p className="text-xs text-orange-400 mt-1">過渡中</p>
        )}
      </div>

      <div className="mt-3 flex justify-center">
        <span
          className={`${displayStyle.bg} text-white text-xs font-semibold px-2.5 py-1 rounded-full`}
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
  isLightMode = false,
}: {
  totalMinutes: number;
  onTimeChange: (minutes: number) => void;
  isLightMode?: boolean;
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
    <div className={`rounded-2xl p-4 border ${
      isLightMode 
        ? 'bg-white border-gray-200' 
        : 'bg-zinc-800 border-zinc-700'
    }`}>
      <label className="block text-center mb-3">
        <span className={`text-sm flex items-center justify-center gap-2 ${
          isLightMode ? 'text-zinc-600' : 'text-zinc-400'
        }`}>
          <Clock className="w-4 h-4" />
          預測時間
        </span>
      </label>

      <div className="text-center mb-4">
        <span className={`text-5xl font-bold tracking-wider ${
          isLightMode ? 'text-zinc-900' : 'text-white'
        }`}>
          {formatSliderTime(totalMinutes)}
        </span>
      </div>

      <input
        type="range"
        min="0"
        max="1439"
        value={totalMinutes}
        onChange={handleChange}
        className={`w-full h-3 rounded-full appearance-none cursor-pointer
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
                   [&::-moz-range-thumb]:cursor-grab`}
      />

      <div className={`flex justify-between mt-2 text-xs ${isLightMode ? 'text-zinc-500' : 'text-zinc-500'}`}>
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
  isLightMode = false,
}: {
  selected: DayType;
  onSelect: (type: DayType) => void;
  defaultDayType: DayType;
  isLightMode?: boolean;
}) {
  const isAuto = selected === defaultDayType;

  return (
    <div className={`rounded-xl p-3 border ${
      isLightMode ? 'bg-white border-gray-200' : 'bg-zinc-800 border-zinc-700'
    }`}>
      <div className="flex items-center gap-2 mb-2">
        <Calendar className={`w-4 h-4 ${isLightMode ? 'text-zinc-600' : 'text-zinc-400'}`} />
        <span className={`text-sm ${isLightMode ? 'text-zinc-600' : 'text-zinc-400'}`}>日子類型</span>
        {isAuto && (
          <span className={`text-xs px-2 py-0.5 rounded-full ${
            isLightMode 
              ? 'text-emerald-600 bg-emerald-100' 
              : 'text-emerald-400 bg-emerald-500/20'
          }`}>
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
              : isLightMode
                ? 'bg-gray-100 text-zinc-700 hover:bg-gray-200'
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
              : isLightMode
                ? 'bg-gray-100 text-zinc-700 hover:bg-gray-200'
                : 'bg-zinc-700 text-zinc-300 hover:bg-zinc-600'
          }`}
        >
          星期日 / 公眾假期
        </button>
      </div>
      <p className={`text-xs mt-2 text-center ${isLightMode ? 'text-zinc-500' : 'text-zinc-500'}`}>
        公眾假期以星期日模式計算
      </p>
    </div>
  );
}

function VehicleSelector({
  selected,
  onSelect,
  isLightMode = false,
}: {
  selected: VehicleType;
  onSelect: (type: VehicleType) => void;
  isLightMode?: boolean;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const selectedVehicle = vehicleTypes.find((v) => v.id === selected);

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border transition-colors ${
          isLightMode
            ? 'bg-white border-gray-300 hover:border-gray-400 text-zinc-900'
            : 'bg-zinc-800 border-zinc-700 hover:border-zinc-600 text-zinc-100'
        }`}
      >
        <Car className={`w-5 h-5 ${isLightMode ? 'text-emerald-600' : 'text-emerald-500'}`} />
        <span className="font-medium">{selectedVehicle?.nameCn}</span>
        <ChevronDown
          className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''} ${isLightMode ? 'text-zinc-600' : 'text-zinc-500'}`}
        />
      </button>

      {isOpen && (
        <div className={`absolute top-full right-0 mt-2 rounded-xl border shadow-xl z-50 overflow-hidden min-w-[180px] ${
          isLightMode
            ? 'bg-white border-gray-200'
            : 'bg-zinc-800 border-zinc-700'
        }`}>
          {vehicleTypes.map((vehicle) => (
            <button
              key={vehicle.id}
              onClick={() => {
                onSelect(vehicle.id);
                setIsOpen(false);
              }}
              className={`w-full flex items-center justify-between gap-3 px-4 py-3 transition-colors ${
                selected === vehicle.id
                  ? isLightMode ? 'bg-gray-100' : 'bg-zinc-700'
                  : isLightMode ? 'hover:bg-gray-50' : 'hover:bg-zinc-700'
              }`}
            >
              <span className={isLightMode ? 'text-zinc-900' : 'text-zinc-100'}>
                {vehicle.nameCn}
              </span>
              <span className={`text-sm ${isLightMode ? 'text-zinc-500' : 'text-zinc-500'}`}>
                {vehicle.isFixedToll
                  ? `固定 $${vehicle.fixedTollCHT}`
                  : `時段收費`}
              </span>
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
  isLightMode = false,
}: {
  minutes: number | null;
  toll: number | null;
  tunnelName: string;
  isLightMode?: boolean;
}) {
  if (minutes === null || toll === null || minutes <= 0) return null;

  return (
    <div className={`rounded-xl p-3 border text-center ${
      isLightMode 
        ? 'bg-gray-50 border-gray-200' 
        : 'bg-zinc-800/50 border-zinc-700'
    }`}>
      <p className={`text-sm ${isLightMode ? 'text-zinc-600' : 'text-zinc-400'}`}>
        <span className={`font-bold ${isLightMode ? 'text-zinc-900' : 'text-white'}`}>{tunnelName}</span> 還有{' '}
        <span className={`font-bold ${isLightMode ? 'text-zinc-900' : 'text-white'}`}>{minutes}</span> 分鐘變為{' '}
        <span className="text-emerald-400 font-bold">${toll}</span>
      </p>
    </div>
  );
}

function ScheduleTable({ dayType, isLightMode = false }: { dayType: DayType; isLightMode?: boolean }) {
  const segments = getScheduleSegments(dayType);

  return (
    <div className={`rounded-2xl p-4 border ${
      isLightMode 
        ? 'bg-white border-gray-200' 
        : 'bg-zinc-800 border-zinc-700'
    }`}>
      <h3 className={`font-semibold mb-3 ${isLightMode ? 'text-zinc-900' : 'text-zinc-100'}`}>今日收費時段</h3>
      <div className="space-y-2">
        {segments.map((seg, index) => (
          <div
            key={index}
            className={`flex items-center gap-3 py-2 border-b last:border-0 ${
              isLightMode ? 'border-gray-200' : 'border-zinc-700'
            }`}
          >
            <span className={`text-sm w-28 font-mono ${isLightMode ? 'text-zinc-600' : 'text-zinc-400'}`}>{seg.time}</span>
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
  const [themeMode, setThemeMode] = useState<'auto' | 'light' | 'dark'>('auto');

  const vehicleMultiplier = vehicleTypes.find((v) => v.id === selectedVehicle)?.multiplier ?? 1;

  const isLightMode = (() => {
    if (themeMode === 'light') return true;
    if (themeMode === 'dark') return false;
    // auto: 6am-6pm is light
    const hour = currentTime.getHours();
    return hour >= 6 && hour < 18;
  })();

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
  const selectedVehicleInfo = vehicleTypes.find((v) => v.id === selectedVehicle);

  const getTollForTunnel = (tunnelId: string) => {
    // Fixed tolls for commercial vehicles
    if (selectedVehicleInfo?.isFixedToll) {
      switch (tunnelId) {
        case 'CHT':
          return selectedVehicleInfo.fixedTollCHT ?? 25;
        case 'EHC':
          return selectedVehicleInfo.fixedTollEHC ?? 25;
        case 'WHC':
          return selectedVehicleInfo.fixedTollWHC ?? 25;
        case 'TLT':
          return selectedVehicleInfo.fixedTollTLT ?? 28;
        default:
          return 25;
      }
    }
    // Time-varying tolls for private cars and motorcycles
    switch (tunnelId) {
      case 'CHT':
        return Math.round(tollResult.tollCHT * vehicleMultiplier);
      case 'EHC':
        return Math.round(tollResult.tollEHC * vehicleMultiplier);
      case 'WHC':
        return Math.round(tollResult.tollWHC * vehicleMultiplier);
      case 'TLT':
        return Math.round(tollResult.tollTLT * vehicleMultiplier);
      default:
        return 20;
    }
  };

  const getNextTollForTunnel = (tunnelId: string) => {
    // Fixed tolls for commercial vehicles - no change
    if (selectedVehicleInfo?.isFixedToll) {
      return getTollForTunnel(tunnelId);
    }
    // Time-varying tolls for private cars and motorcycles
    const mult = vehicleMultiplier;
    switch (tunnelId) {
      case 'CHT':
        return Math.round((tollResult.nextChangeTollCHT ?? 20) * mult);
      case 'EHC':
        return Math.round((tollResult.nextChangeTollEHC ?? 20) * mult);
      case 'WHC':
        return Math.round((tollResult.nextChangeTollWHC ?? 20) * mult);
      case 'TLT':
        return Math.round((tollResult.nextChangeTollTLT ?? 18) * mult);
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
    <div className={`min-h-screen flex flex-col transition-colors duration-300 ${
      isLightMode 
        ? 'bg-gray-100 text-zinc-900' 
        : 'bg-zinc-900 text-white'
    }`}>
      {/* Header */}
      <header className={`sticky top-0 backdrop-blur-sm border-b px-4 py-4 z-40 transition-colors ${
        isLightMode 
          ? 'bg-gray-100/95 border-gray-200' 
          : 'bg-zinc-900/95 border-zinc-800'
      }`}>
        <div className="max-w-lg mx-auto">
          <div className="flex items-center justify-between gap-4">
            <div>
              <div className={`text-4xl font-bold tracking-tight ${
                isLightMode ? 'text-zinc-900' : 'text-white'
              }`}>
                {formatTime(displayDate)}
              </div>
              <div className="flex items-center gap-2 mt-1">
                <span className={`text-sm ${isLightMode ? 'text-zinc-600' : 'text-zinc-500'}`}>
                  {formatDate(currentTime)}
                </span>
                {!useRealTime && (
                  <button
                    onClick={resetToRealTime}
                    className={`text-xs px-2 py-0.5 rounded-full transition-colors ${
                      isLightMode 
                        ? 'bg-emerald-100 text-emerald-600 hover:bg-emerald-200' 
                        : 'bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30'
                    }`}
                  >
                    返回實時
                  </button>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <ThemeToggle themeMode={themeMode} setThemeMode={setThemeMode} isLightMode={isLightMode} />
              <VehicleSelector selected={selectedVehicle} onSelect={setSelectedVehicle} isLightMode={isLightMode} />
            </div>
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
            isLightMode={isLightMode}
          />

          {/* Tunnel Cards */}
          <div className="grid grid-cols-2 gap-3 px-2">
            {tunnels.map((tunnel) => (
              <TunnelCard
                key={tunnel.id}
                tunnel={tunnel}
                toll={getTollForTunnel(tunnel.id)}
                periodStyle={periodStyle}
                isInTransition={tollResult.isInTransition}
                isSelected={selectedTunnel === tunnel.id}
                onSelect={() => setSelectedTunnel(tunnel.id)}
                isLightMode={isLightMode}
                isFixedToll={selectedVehicleInfo?.isFixedToll ?? false}
              />
            ))}
          </div>

          {/* Next Change Info */}
          {tollResult.nextChangeMinutes !== null && tollResult.nextChangeMinutes > 0 && !selectedVehicleInfo?.isFixedToll && (
            <NextChangeInfo
              minutes={tollResult.nextChangeMinutes}
              toll={getNextTollForTunnel(selectedTunnel)}
              tunnelName={selectedTunnelInfo?.shortName ?? ''}
              isLightMode={isLightMode}
            />
          )}

          {/* Time Slider */}
          <TimeSlider totalMinutes={selectedMinutes} onTimeChange={handleTimeChange} isLightMode={isLightMode} />

          {/* Schedule Table */}
          <ScheduleTable dayType={dayType} isLightMode={isLightMode} />
        </div>
      </main>

      {/* Footer */}
      <footer className={`px-4 py-6 border-t transition-colors ${
        isLightMode 
          ? 'bg-gray-50 border-gray-200' 
          : 'bg-zinc-800/50 border-zinc-800'
      }`}>
        <div className="max-w-lg mx-auto space-y-4">
          {/* Safety Warning */}
          <div className="flex items-center gap-3 bg-amber-500/10 border border-amber-500/30 rounded-xl px-4 py-3">
            <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0" />
            <p className="text-amber-600 text-sm font-medium">
              安全駕駛 • 停車後使用
            </p>
          </div>

          {/* Links */}
          <div className="flex items-center justify-between">
            <a
              href="https://www.td.gov.hk/en/traffic_in_hong_kong/tunnels_and_highways/tunnel_tunnel_rates/index.html"
              target="_blank"
              rel="noopener noreferrer"
              className={`text-sm hover:text-emerald-500 transition-colors underline underline-offset-2 ${
                isLightMode ? 'text-zinc-600' : 'text-zinc-400'
              }`}
            >
              運輸署官方網站
            </a>

            <button
              onClick={handleShare}
              className={`flex items-center gap-2 hover:text-emerald-500 transition-colors ${
                isLightMode ? 'text-zinc-600' : 'text-zinc-400'
              }`}
            >
              <Share2 className="w-4 h-4" />
              <span className="text-sm">分享</span>
            </button>
          </div>

          <div className="flex flex-col items-center gap-2">
            <p className={`text-xs ${isLightMode ? 'text-zinc-500' : 'text-zinc-600'}`}>
              HK 三隧收費預測 © 2026 • 僅供參考
            </p>
            <div className="flex items-center gap-2">
              <span className={`text-xs ${isLightMode ? 'text-zinc-500' : 'text-zinc-500'}`}>Powered by</span>
              <span className={`text-xs font-medium ${isLightMode ? 'text-zinc-500' : 'text-zinc-500'}`}>
                Wisdom Link AI™
              </span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
