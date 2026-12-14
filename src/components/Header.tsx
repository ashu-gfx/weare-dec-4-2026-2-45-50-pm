import { SUB_CATEGORIES, type CategorySlug, type ProductItem, type SubCategorySlug } from '../data/catalog';

interface HeaderProps {
  activeView: 'home' | 'grid' | 'pdp';
  activeCategory: CategorySlug;
  activeSubCategory: SubCategorySlug;
  selectedProduct: ProductItem | null;
  cartCount: number;
  onOpenMenu: () => void;
  onOpenCart: () => void;
  onGoHome: () => void;
  onSelectCategory: (cat: CategorySlug) => void;
  onSelectSubCategory: (sub: SubCategorySlug) => void;
}

export function Header({
  activeView,
  activeCategory,
  activeSubCategory,
  selectedProduct,
  cartCount,
  onOpenMenu,
  onOpenCart,
  onGoHome,
  onSelectCategory,
  onSelectSubCategory,
}: HeaderProps) {
  return (
    <header className="fixed top-0 left-0 right-0 z-40 pointer-events-none">
      <div className="bg-gradient-to-b from-[#F6F5F2] via-[#F6F5F2]/92 to-transparent px-5 sm:px-9 pt-5 pb-7">
        <div className="max-w-[1440px] mx-auto flex items-start justify-between gap-4">
          {/* Left Zone: MENU */}
          <div className="pointer-events-auto flex items-center shrink-0">
            <button
              type="button"
              onClick={onOpenMenu}
              data-cursor="OPEN"
              className="min-h-[40px] px-1 text-[11px] sm:text-xs font-medium tracking-[0.18em] uppercase text-[#171615] hover:opacity-60 transition-opacity whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#171615]"
            >
              MENU
            </button>
          </div>

          {/* Center Zone: Brand Wordmark + Contextual Editorial Breadcrumb */}
          <div className="pointer-events-auto flex flex-col items-center text-center min-w-0">
            <button
              type="button"
              onClick={onGoHome}
              data-cursor="HOME"
              className="text-sm sm:text-base font-medium tracking-[0.16em] uppercase text-[#171615] hover:opacity-70 transition-opacity whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#171615]"
            >
              WEARE<sup className="text-[9px] ml-0.5 align-super">®</sup>
            </button>

            {activeView === 'home' && (
              <p className="mt-2.5 text-[9px] sm:text-[10px] leading-[1.45] tracking-[0.2em] uppercase text-[#8C8984] max-w-[260px]">
                SIMPLE &amp; ELEGANT WEAR
                <br />
                FOR EVERYDAY
              </p>
            )}

            {activeView === 'grid' && (
              <div className="mt-2 flex flex-col items-center gap-2">
                <span className="text-[10px] sm:text-[11px] tracking-[0.2em] uppercase text-[#171615]">
                  {activeCategory}
                </span>
                {activeCategory === 'CLOTHING' && (
                  <nav
                    aria-label="Clothing subcategories"
                    className="flex flex-wrap items-center justify-center gap-x-3.5 sm:gap-x-5 gap-y-1 text-[9px] sm:text-[10px] tracking-[0.18em] uppercase"
                  >
                    <button
                      type="button"
                      onClick={() => onSelectSubCategory('ALL')}
                      className={`transition-colors whitespace-nowrap shrink-0 py-0.5 ${
                        activeSubCategory === 'ALL'
                          ? 'text-[#171615] font-medium underline underline-offset-4'
                          : 'text-[#8C8984] hover:text-[#171615]'
                      }`}
                    >
                      ALL
                    </button>
                    {SUB_CATEGORIES.map((sub) => (
                      <button
                        key={sub}
                        type="button"
                        onClick={() => onSelectSubCategory(sub)}
                        className={`transition-colors whitespace-nowrap shrink-0 py-0.5 ${
                          activeSubCategory === sub
                            ? 'text-[#171615] font-medium underline underline-offset-4'
                            : 'text-[#8C8984] hover:text-[#171615]'
                        }`}
                      >
                        {sub}
                      </button>
                    ))}
                  </nav>
                )}
              </div>
            )}

            {activeView === 'pdp' && selectedProduct && (
              <div className="mt-2.5 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[9px] sm:text-[10px] tracking-[0.18em] uppercase text-[#8C8984]">
                <button
                  type="button"
                  onClick={() => onSelectCategory(selectedProduct.category)}
                  className="hover:text-[#171615] transition-colors whitespace-nowrap"
                >
                  {selectedProduct.category}
                </button>
                <span aria-hidden="true">•</span>
                <span>{selectedProduct.gender === 'MEN' ? 'MEN' : 'WOMEN'}</span>
                {selectedProduct.subCategory !== 'ALL' && (
                  <>
                    <span aria-hidden="true">•</span>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectCategory(selectedProduct.category);
                        onSelectSubCategory(selectedProduct.subCategory);
                      }}
                      className="hover:text-[#171615] transition-colors whitespace-nowrap"
                    >
                      {selectedProduct.subCategory}
                    </button>
                  </>
                )}
                <span aria-hidden="true">•</span>
                <span className="text-[#171615] font-medium whitespace-nowrap">
                  {selectedProduct.designer}
                </span>
              </div>
            )}
          </div>

          {/* Right Zone: CART */}
          <div className="pointer-events-auto flex items-center shrink-0">
            <button
              type="button"
              onClick={onOpenCart}
              data-cursor="BAG"
              className="min-h-[40px] px-1 text-[11px] sm:text-xs font-medium tracking-[0.18em] uppercase text-[#171615] hover:opacity-60 transition-opacity whitespace-nowrap shrink-0 tabular-nums focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#171615]"
            >
              {cartCount > 0 ? `CART (${cartCount})` : 'CART'}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
