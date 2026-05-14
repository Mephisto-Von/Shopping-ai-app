use rust_decimal::Decimal;
use sqlx::PgPool;
use uuid::Uuid;

use super::{Budget, BudgetCategory};

pub async fn create_budget(
    db: &PgPool,
    user_id: Uuid,
    name: &str,
    total_amount: Decimal,
    start_date: chrono::NaiveDate,
    end_date: chrono::NaiveDate,
) -> Result<Budget, sqlx::Error> {
    sqlx::query_as::<_, Budget>(
        r#"
        INSERT INTO budgets (user_id, name, total_amount, start_date, end_date)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *
        "#,
    )
    .bind(user_id)
    .bind(name)
    .bind(total_amount)
    .bind(start_date)
    .bind(end_date)
    .fetch_one(db)
    .await
}

pub async fn get_budget_by_id(db: &PgPool, budget_id: Uuid) -> Result<Option<Budget>, sqlx::Error> {
    sqlx::query_as::<_, Budget>("SELECT * FROM budgets WHERE id = $1")
        .bind(budget_id)
        .fetch_optional(db)
        .await
}

pub async fn list_budgets(db: &PgPool, user_id: Uuid) -> Result<Vec<Budget>, sqlx::Error> {
    sqlx::query_as::<_, Budget>(
        "SELECT * FROM budgets WHERE user_id = $1 ORDER BY created_at DESC",
    )
    .bind(user_id)
    .fetch_all(db)
    .await
}

pub async fn add_budget_spending(
    db: &PgPool,
    budget_id: Uuid,
    amount: Decimal,
) -> Result<Budget, sqlx::Error> {
    sqlx::query_as::<_, Budget>(
        r#"
        UPDATE budgets
        SET spent_amount = spent_amount + $1, updated_at = NOW()
        WHERE id = $2
        RETURNING *
        "#,
    )
    .bind(amount)
    .bind(budget_id)
    .fetch_one(db)
    .await
}

pub async fn create_budget_category(
    db: &PgPool,
    budget_id: Uuid,
    category: &str,
    allocated: Decimal,
) -> Result<BudgetCategory, sqlx::Error> {
    sqlx::query_as::<_, BudgetCategory>(
        r#"
        INSERT INTO budget_categories (budget_id, category, allocated)
        VALUES ($1, $2, $3)
        RETURNING *
        "#,
    )
    .bind(budget_id)
    .bind(category)
    .bind(allocated)
    .fetch_one(db)
    .await
}

pub async fn list_budget_categories(
    db: &PgPool,
    budget_id: Uuid,
) -> Result<Vec<BudgetCategory>, sqlx::Error> {
    sqlx::query_as::<_, BudgetCategory>(
        "SELECT * FROM budget_categories WHERE budget_id = $1",
    )
    .bind(budget_id)
    .fetch_all(db)
    .await
}

pub async fn add_category_spending(
    db: &PgPool,
    category_id: Uuid,
    amount: Decimal,
) -> Result<BudgetCategory, sqlx::Error> {
    sqlx::query_as::<_, BudgetCategory>(
        r#"
        UPDATE budget_categories
        SET spent = spent + $1, updated_at = NOW()
        WHERE id = $2
        RETURNING *
        "#,
    )
    .bind(amount)
    .bind(category_id)
    .fetch_one(db)
    .await
}

pub async fn delete_budget(db: &PgPool, budget_id: Uuid) -> Result<bool, sqlx::Error> {
    let result = sqlx::query("DELETE FROM budgets WHERE id = $1")
        .bind(budget_id)
        .execute(db)
        .await?;
    Ok(result.rows_affected() > 0)
}
