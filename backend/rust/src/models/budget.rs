use chrono::{DateTime, NaiveDate, Utc};
use rust_decimal::Decimal;
use serde::{Deserialize, Serialize};
use uuid::Uuid;
use validator::Validate;

#[derive(Debug, Clone, Serialize, Deserialize, sqlx::Type, PartialEq)]
#[sqlx(type_name = "VARCHAR")]
pub enum BudgetStatus {
    #[serde(rename = "active")]
    Active,
    #[serde(rename = "paused")]
    Paused,
    #[serde(rename = "completed")]
    Completed,
    #[serde(rename = "cancelled")]
    Cancelled,
}

impl ToString for BudgetStatus {
    fn to_string(&self) -> String {
        match self {
            BudgetStatus::Active => "active",
            BudgetStatus::Paused => "paused",
            BudgetStatus::Completed => "completed",
            BudgetStatus::Cancelled => "cancelled",
        }
        .to_string()
    }
}

#[derive(Debug, Clone, Serialize, Deserialize, sqlx::FromRow)]
pub struct Budget {
    pub id: Uuid,
    pub user_id: Uuid,
    pub name: String,
    pub total_amount: Decimal,
    pub spent_amount: Decimal,
    pub start_date: NaiveDate,
    pub end_date: NaiveDate,
    pub status: String,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
}

#[derive(Debug, Clone, Serialize, Deserialize, sqlx::FromRow)]
pub struct BudgetCategory {
    pub id: Uuid,
    pub budget_id: Uuid,
    pub category: String,
    pub allocated: Decimal,
    pub spent: Decimal,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
}

#[derive(Debug, Clone, Serialize, Deserialize, Validate)]
pub struct CreateBudgetDto {
    #[validate(length(min = 1, message = "Budget name is required"))]
    pub name: String,

    pub total_amount: Decimal,

    pub start_date: NaiveDate,
    pub end_date: NaiveDate,

    pub categories: Option<Vec<BudgetCategoryDto>>,
}

#[derive(Debug, Clone, Serialize, Deserialize, Validate)]
pub struct BudgetCategoryDto {
    pub category: String,
    pub allocated: Decimal,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct UpdateBudgetDto {
    pub name: Option<String>,
    pub total_amount: Option<Decimal>,
    pub start_date: Option<NaiveDate>,
    pub end_date: Option<NaiveDate>,
    pub status: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct BudgetResponse {
    pub id: Uuid,
    pub name: String,
    pub total_amount: Decimal,
    pub spent_amount: Decimal,
    pub remaining_amount: Decimal,
    pub spent_percentage: f64,
    pub start_date: NaiveDate,
    pub end_date: NaiveDate,
    pub status: String,
    pub categories: Vec<BudgetCategoryResponse>,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct BudgetCategoryResponse {
    pub id: Uuid,
    pub category: String,
    pub allocated: Decimal,
    pub spent: Decimal,
    pub remaining: Decimal,
    pub spent_percentage: f64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct BudgetAlert {
    pub budget_id: Uuid,
    pub budget_name: String,
    pub alert_type: String,
    pub message: String,
    pub threshold: f64,
    pub current_spend: Decimal,
}
