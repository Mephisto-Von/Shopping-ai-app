use rust_decimal::Decimal;
use sqlx::PgPool;
use uuid::Uuid;

use crate::error::AppError;
use crate::models::budget::*;

pub struct BudgetService;

impl BudgetService {
    pub async fn list_user_budgets(
        db: &PgPool,
        user_id: Uuid,
    ) -> Result<Vec<BudgetResponse>, AppError> {
        let budgets = sqlx::query_as::<_, Budget>(
            "SELECT * FROM budgets WHERE user_id = $1 ORDER BY created_at DESC",
        )
        .bind(user_id)
        .fetch_all(db)
        .await?;

        let mut responses = Vec::new();
        for budget in budgets {
            responses.push(Self::build_response(db, budget).await?);
        }

        Ok(responses)
    }

    pub async fn get_budget_with_categories(
        db: &PgPool,
        budget_id: Uuid,
        user_id: Uuid,
    ) -> Result<BudgetResponse, AppError> {
        let budget = sqlx::query_as::<_, Budget>(
            "SELECT * FROM budgets WHERE id = $1 AND user_id = $2",
        )
        .bind(budget_id)
        .bind(user_id)
        .fetch_optional(db)
        .await?
        .ok_or_else(|| AppError::NotFound("Budget not found".into()))?;

        Self::build_response(db, budget).await
    }

    pub async fn create_budget(
        db: &PgPool,
        user_id: Uuid,
        dto: CreateBudgetDto,
    ) -> Result<BudgetResponse, AppError> {
        let budget = sqlx::query_as::<_, Budget>(
            r#"
            INSERT INTO budgets (user_id, name, total_amount, start_date, end_date)
            VALUES ($1, $2, $3, $4, $5)
            RETURNING *
            "#,
        )
        .bind(user_id)
        .bind(&dto.name)
        .bind(dto.total_amount)
        .bind(dto.start_date)
        .bind(dto.end_date)
        .fetch_one(db)
        .await?;

        if let Some(categories) = dto.categories {
            for cat in categories {
                sqlx::query(
                    r#"
                    INSERT INTO budget_categories (budget_id, category, allocated)
                    VALUES ($1, $2, $3)
                    "#,
                )
                .bind(budget.id)
                .bind(&cat.category)
                .bind(cat.allocated)
                .execute(db)
                .await?;
            }
        }

        Self::build_response(db, budget).await
    }

    pub async fn update_budget(
        db: &PgPool,
        budget_id: Uuid,
        user_id: Uuid,
        dto: UpdateBudgetDto,
    ) -> Result<BudgetResponse, AppError> {
        let existing = sqlx::query_as::<_, Budget>(
            "SELECT * FROM budgets WHERE id = $1 AND user_id = $2",
        )
        .bind(budget_id)
        .bind(user_id)
        .fetch_optional(db)
        .await?
        .ok_or_else(|| AppError::NotFound("Budget not found".into()))?;

        let name = dto.name.unwrap_or(existing.name);
        let total_amount = dto.total_amount.unwrap_or(existing.total_amount);
        let start_date = dto.start_date.unwrap_or(existing.start_date);
        let end_date = dto.end_date.unwrap_or(existing.end_date);
        let status = dto.status.unwrap_or(existing.status);

        let budget = sqlx::query_as::<_, Budget>(
            r#"
            UPDATE budgets
            SET name = $1, total_amount = $2, start_date = $3, end_date = $4,
                status = $5, updated_at = NOW()
            WHERE id = $6
            RETURNING *
            "#,
        )
        .bind(name)
        .bind(total_amount)
        .bind(start_date)
        .bind(end_date)
        .bind(&status)
        .bind(budget_id)
        .fetch_one(db)
        .await?;

        Self::build_response(db, budget).await
    }

    pub async fn check_alerts(
        db: &PgPool,
        user_id: Uuid,
    ) -> Result<Vec<BudgetAlert>, AppError> {
        let budgets = sqlx::query_as::<_, Budget>(
            "SELECT * FROM budgets WHERE user_id = $1 AND status = 'active'",
        )
        .bind(user_id)
        .fetch_all(db)
        .await?;

        let mut alerts = Vec::new();

        for budget in budgets {
            let spent_pct = if budget.total_amount > Decimal::ZERO {
                (budget.spent_amount / budget.total_amount * Decimal::from(100))
                    .to_string()
                    .parse::<f64>()
                    .unwrap_or(0.0)
            } else {
                0.0
            };

            let thresholds = vec![
                (80.0, "warning", "You've used {:.0}% of your '{}' budget"),
                (90.0, "danger", "You've used {:.0}% of your '{}' budget"),
                (100.0, "critical", "You've exceeded your '{}' budget"),
            ];

            for (threshold, alert_type, template) in thresholds {
                if spent_pct >= threshold {
                    alerts.push(BudgetAlert {
                        budget_id: budget.id,
                        budget_name: budget.name.clone(),
                        alert_type: alert_type.to_string(),
                        message: template
                            .replace("{:.0}%", &format!("{:.0}%", spent_pct))
                            .replace("'{}'", &format!("'{}'", budget.name)),
                        threshold,
                        current_spend: budget.spent_amount,
                    });
                    break;
                }
            }
        }

        Ok(alerts)
    }

    pub fn calculate_status(budget: &Budget) -> BudgetStatus {
        if budget.spent_amount >= budget.total_amount && budget.total_amount > Decimal::ZERO {
            BudgetStatus::Completed
        } else {
            BudgetStatus::Active
        }
    }

    async fn build_response(
        db: &PgPool,
        budget: Budget,
    ) -> Result<BudgetResponse, AppError> {
        let categories = sqlx::query_as::<_, BudgetCategory>(
            "SELECT * FROM budget_categories WHERE budget_id = $1",
        )
        .bind(budget.id)
        .fetch_all(db)
        .await?;

        let remaining_amount = (budget.total_amount - budget.spent_amount).max(Decimal::ZERO);
        let spent_pct = if budget.total_amount > Decimal::ZERO {
            ((budget.spent_amount / budget.total_amount) * Decimal::from(100))
                .to_string()
                .parse::<f64>()
                .unwrap_or(0.0)
        } else {
            0.0
        };

        let category_responses: Vec<BudgetCategoryResponse> = categories
            .into_iter()
            .map(|cat| {
                let cat_remaining = (cat.allocated - cat.spent).max(Decimal::ZERO);
                let cat_spent_pct = if cat.allocated > Decimal::ZERO {
                    ((cat.spent / cat.allocated) * Decimal::from(100))
                        .to_string()
                        .parse::<f64>()
                        .unwrap_or(0.0)
                } else {
                    0.0
                };

                BudgetCategoryResponse {
                    id: cat.id,
                    category: cat.category,
                    allocated: cat.allocated,
                    spent: cat.spent,
                    remaining: cat_remaining,
                    spent_percentage: cat_spent_pct,
                }
            })
            .collect();

        Ok(BudgetResponse {
            id: budget.id,
            name: budget.name,
            total_amount: budget.total_amount,
            spent_amount: budget.spent_amount,
            remaining_amount,
            spent_percentage: spent_pct,
            start_date: budget.start_date,
            end_date: budget.end_date,
            status: budget.status,
            categories: category_responses,
            created_at: budget.created_at,
            updated_at: budget.updated_at,
        })
    }
}
