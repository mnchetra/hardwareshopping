import { Heart, ArrowLeft, ShoppingBag, Trash2 } from './Icons';
import { ProductCard } from './ProductCard';

export function FavoritesView({
  favoriteProducts,
  cart,
  onToggleFavorite,
  onClearFavorites,
  onAddToCart,
  onAddAllToCart,
  onQuickView,
  onBackToShop
}) {
  return (
    <div className="favorites-view-container">
      <div className="favorites-header">
        <div className="favorites-header-left">
          <button type="button" className="back-to-shop-link" onClick={onBackToShop}>
            <ArrowLeft size={16} />
            <span>Back to Collection</span>
          </button>
          <h1 className="favorites-title">
            Saved Favorites
            <span className="favorites-count-pill">{favoriteProducts.length}</span>
          </h1>
          <p className="favorites-subtitle">
            Hardware essentials you have bookmarked for your setup.
          </p>
        </div>

        {favoriteProducts.length > 0 && (
          <div className="favorites-header-actions">
            <button
              type="button"
              className="favorites-add-all-btn"
              onClick={onAddAllToCart}
            >
              <ShoppingBag size={16} />
              <span>Add All to Bag</span>
            </button>
            <button
              type="button"
              className="favorites-clear-btn"
              onClick={onClearFavorites}
            >
              <Trash2 size={15} />
              <span>Clear</span>
            </button>
          </div>
        )}
      </div>

      {favoriteProducts.length === 0 ? (
        <div className="empty-favorites-wrapper">
          <div className="empty-cart-card">
            <div className="empty-cart-icon-wrapper empty-fav-icon-wrapper">
              <Heart size={34} />
            </div>
            <h2>No favorites saved yet</h2>
            <p className="empty-cart-desc">
              Tap the heart icon on any product in the collection to save it here for quick access.
            </p>
            <button type="button" className="primary-action-btn" onClick={onBackToShop}>
              <span>Explore Collection</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="products-grid">
          {favoriteProducts.map((product) => {
            const cartItem = cart.find((item) => item.product.id === product.id);
            return (
              <ProductCard
                key={product.id}
                product={product}
                onAddToCart={onAddToCart}
                onQuickView={onQuickView}
                inCartQty={cartItem ? cartItem.quantity : 0}
                isFavorite={true}
                onToggleFavorite={onToggleFavorite}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
