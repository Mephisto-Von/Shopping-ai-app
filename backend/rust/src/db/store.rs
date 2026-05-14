use sqlx::PgPool;
use uuid::Uuid;

pub async fn get_store_by_id(db: &PgPool, store_id: Uuid) -> Result<Option<super::Store>, sqlx::Error> {
    sqlx::query_as::<_, super::Store>("SELECT * FROM stores WHERE id = $1")
        .bind(store_id)
        .fetch_optional(db)
        .await
}

pub async fn get_stores_nearby(
    db: &PgPool,
    lat: f64,
    lng: f64,
    radius_km: f64,
    limit: i64,
) -> Result<Vec<super::StoreWithDistance>, sqlx::Error> {
    sqlx::query_as::<_, super::StoreWithDistance>(
        r#"
        SELECT s.*, sl.latitude, sl.longitude,
            ST_Distance(
                ST_SetSRID(ST_MakePoint(sl.longitude, sl.latitude), 4326)::geography,
                ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography
            ) / 1000 AS distance_km
        FROM stores s
        JOIN store_locations sl ON s.id = sl.store_id
        WHERE s.is_active = true
            AND ST_DWithin(
                ST_SetSRID(ST_MakePoint(sl.longitude, sl.latitude), 4326)::geography,
                ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography,
                $3 * 1000
            )
        ORDER BY distance_km ASC
        LIMIT $4
        "#,
    )
    .bind(lng)
    .bind(lat)
    .bind(radius_km)
    .bind(limit)
    .fetch_all(db)
    .await
}

pub async fn get_store_inventory(
    db: &PgPool,
    store_id: Uuid,
    limit: i64,
) -> Result<Vec<super::StoreInventoryItem>, sqlx::Error> {
    sqlx::query_as::<_, super::StoreInventoryItem>(
        r#"
        SELECT p.id AS product_id, p.name AS product_name, p.price,
               p.stock_quantity, p.is_available, p.image_url
        FROM products p
        WHERE p.store_id = $1 AND p.is_available = true
        ORDER BY p.created_at DESC
        LIMIT $2
        "#,
    )
    .bind(store_id)
    .bind(limit)
    .fetch_all(db)
    .await
}

pub async fn get_product_inventory_nearby(
    db: &PgPool,
    product_id: Uuid,
    lat: f64,
    lng: f64,
    radius_km: f64,
) -> Result<Vec<super::NearbyStoreItem>, sqlx::Error> {
    sqlx::query_as::<_, super::NearbyStoreItem>(
        r#"
        SELECT s.id AS store_id, s.name AS store_name,
               sl.address, sl.latitude, sl.longitude, sl.phone,
               p.price, p.stock_quantity, p.is_available,
               ST_Distance(
                   ST_SetSRID(ST_MakePoint(sl.longitude, sl.latitude), 4326)::geography,
                   ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography
               ) / 1000 AS distance_km
        FROM products p
        JOIN stores s ON p.store_id = s.id
        JOIN store_locations sl ON s.id = sl.store_id
        WHERE p.id = $3 AND p.is_available = true AND p.stock_quantity > 0
            AND s.is_active = true
            AND ST_DWithin(
                ST_SetSRID(ST_MakePoint(sl.longitude, sl.latitude), 4326)::geography,
                ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography,
                $4 * 1000
            )
        ORDER BY distance_km ASC
        LIMIT 50
        "#,
    )
    .bind(lng)
    .bind(lat)
    .bind(product_id)
    .bind(radius_km)
    .fetch_all(db)
    .await
}
