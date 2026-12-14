import type { GenderFilter } from '../data/catalog';

interface BottomFilterBarProps {
  gender: GenderFilter;
  onChangeGender: (g: GenderFilter) => void;
}

const FILTERS: GenderFilter[] = ['WOMAN', 'ALL', 'MEN'];

export function BottomFilterBar({ gender, onChangeGender }: BottomFilterBarProps) {
  return (
    <div className="fixed bottom-0 left-0 right-0 z-30 pointer-events-none">
      <div className="bg-gradient-to-t from-[#F6F5F2] via-[#F6F5F2]/90 to-transparent px-5 sm:px-9 pb-5 pt-8">
        <div className="max-w-[1440px] mx-auto flex items-center justify-between">
          {FILTERS.map((item) => {
            const isActive = gender === item;
            return (
              <button
                key={item}
                type="button"
                onClick={() => onChangeGender(item)}
                data-cursor="FILTER"
                className={`pointer-events-auto min-h-[38px] text-[10px] sm:text-xs tracking-[0.18em] uppercase transition-all duration-200 whitespace-nowrap shrink-0 rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#171615] ${
                  isActive
                    ? 'border border-[#171615] px-4 sm:px-5 py-1 text-[#171615] font-medium'
                    : 'px-3 py-1 text-[#8C8984] hover:text-[#171615] border border-transparent'
                }`}
              >
                {item}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
