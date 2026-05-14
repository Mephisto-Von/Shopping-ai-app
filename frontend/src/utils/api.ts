const BASE_URL = "/api";

function getToken(): string | null {
  return localStorage.getItem("auth_token");
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(`${BASE_URL}${path}`, { ...options, headers });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: "Request failed" }));
    throw new Error(err.message || `HTTP ${res.status}`);
  }
  return res.json();
}

export interface SearchParams {
  q?: string;
  category?: string;
  sort?: string;
  minPrice?: number;
  maxPrice?: number;
  page?: number;
}

export interface Product {
  id: string;
  title: string;
  description: string;
  price: number;
  originalPrice?: number;
  image: string;
  images?: string[];
  category: string;
  rating: number;
  reviews: number;
  inStock: boolean;
  store?: string;
  distance?: number;
  discount?: number;
  specs?: Record<string, string>;
  aiSummary?: string;
}

export interface Store {
  id: string;
  name: string;
  distance: number;
  price: number;
  inStock: boolean;
  deliveryEta: string;
  trustBadge?: string;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  product?: Product;
}

export interface CartResponse {
  id: string;
  items: { productId: string; quantity: number }[];
}

export interface BudgetData {
  name: string;
  totalLimit: number;
  categories: { name: string; limit: number }[];
  month: string;
}

export interface AuthResponse {
  user: { id: string; name: string; email: string; phone?: string; avatar?: string; language: string };
  token: string;
}

// Typed API functions

export function searchProducts(params: SearchParams): Promise<{ products: Product[]; total: number }> {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== "") qs.set(k, String(v));
  });
  return request(`/products/search?${qs}`);
}

export function getProductDetail(id: string): Promise<Product> {
  return request(`/products/${id}`);
}

export function getRecommendations(userId: string, context?: string): Promise<Product[]> {
  const qs = context ? `?context=${encodeURIComponent(context)}` : "";
  return request(`/recommendations/${userId}${qs}`);
}

export function addToCart(userId: string, item: { productId: string; quantity: number }): Promise<CartResponse> {
  return request(`/cart/${userId}`, { method: "POST", body: JSON.stringify(item) });
}

export function getCart(userId: string): Promise<CartResponse> {
  return request(`/cart/${userId}`);
}

export function createBudget(data: BudgetData): Promise<{ id: string }> {
  return request("/budgets", { method: "POST", body: JSON.stringify(data) });
}

export function getNearbyStores(productId: string, lat: number, lng: number): Promise<Store[]> {
  return request(`/products/${productId}/stores?lat=${lat}&lng=${lng}`);
}

export function sendChatMessage(message: string, sessionId: string): Promise<{ reply: string; product?: Product }> {
  return request("/chat", { method: "POST", body: JSON.stringify({ message, sessionId }) });
}

export function uploadReceipt(file: File): Promise<any> {
  const formData = new FormData();
  formData.append("image", file);
  const token = getToken();
  const headers: Record<string, string> = {};
  if (token) headers["Authorization"] = `Bearer ${token}`;
  return fetch(`${BASE_URL}/receipts/upload`, { method: "POST", body: formData, headers }).then((r) => r.json());
}

export function getOrderHistory(userId: string): Promise<any> {
  return request(`/orders?userId=${userId}`);
}

export function visualSearch(file: File): Promise<any> {
  const formData = new FormData();
  formData.append("image", file);
  const token = getToken();
  const headers: Record<string, string> = {};
  if (token) headers["Authorization"] = `Bearer ${token}`;
  return fetch(`${BASE_URL}/search/visual`, { method: "POST", body: formData, headers }).then((r) => r.json());
}

export function linkWallet(provider: string, code: string): Promise<any> {
  return request("/wallet/link", { method: "POST", body: JSON.stringify({ provider, code }) });
}

export function getWalletBalance(): Promise<any> {
  return request("/wallet/balance");
}

export function login(email: string, password: string): Promise<AuthResponse> {
  return request("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
}

export function signup(data: { name: string; email: string; password: string; phone?: string; language?: string }): Promise<AuthResponse> {
  return request("/auth/signup", { method: "POST", body: JSON.stringify(data) });
}

export function completeOAuth(provider: string, code: string): Promise<AuthResponse> {
  return request(`/auth/${provider}/callback`, { method: "POST", body: JSON.stringify({ code }) });
}

// Notification endpoints
export interface Notification {
  id: string;
  type: "promotion" | "order" | "budget" | "price_drop" | "wallet" | "system";
  title: string;
  body: string;
  read: boolean;
  data?: Record<string, string>;
  createdAt: string;
}

export interface NotificationPreferences {
  push: boolean;
  email: boolean;
  sms: boolean;
  promotions: boolean;
  orderUpdates: boolean;
  budgetAlerts: boolean;
  priceDrops: boolean;
}

export function getNotifications(page?: number): Promise<{ notifications: Notification[]; total: number }> {
  const qs = page ? `?page=${page}` : "";
  return request(`/notifications${qs}`);
}

export function markNotificationRead(id: string): Promise<void> {
  return request(`/notifications/${id}/read`, { method: "PUT" });
}

export function markAllNotificationsRead(): Promise<void> {
  return request("/notifications/read-all", { method: "PUT" });
}

export function getNotificationPreferences(): Promise<NotificationPreferences> {
  return request("/notifications/preferences");
}

export function updateNotificationPreferences(prefs: Partial<NotificationPreferences>): Promise<NotificationPreferences> {
  return request("/notifications/preferences", { method: "PUT", body: JSON.stringify(prefs) });
}

// Store detail endpoints
export interface StoreDetail {
  id: string;
  name: string;
  description: string;
  address: string;
  phone: string;
  rating: number;
  reviews: number;
  image: string;
  hours: { day: string; open: string; close: string }[];
  location: { lat: number; lng: number };
  verified: boolean;
  badges: string[];
  paymentMethods: string[];
}

export function getStoreDetail(storeId: string): Promise<StoreDetail> {
  return request(`/stores/${storeId}`);
}

export function getStoreProducts(storeId: string, page?: number): Promise<{ products: Product[]; total: number }> {
  const qs = page ? `?page=${page}` : "";
  return request(`/stores/${storeId}/products${qs}`);
}

// Expense analytics endpoints
export interface ExpenseAnalytics {
  totalSpent: number;
  averageMonthly: number;
  categoryBreakdown: { category: string; amount: number; percentage: number }[];
  monthlyTrend: { month: string; amount: number; budget: number }[];
  topStores: { store: string; amount: number; count: number }[];
  insights: string[];
}

export function getExpenseAnalytics(months?: number): Promise<ExpenseAnalytics> {
  const qs = months ? `?months=${months}` : "";
  return request(`/analytics/expenses${qs}`);
}

export function getSpendingForecast(): Promise<{ forecast: number; confidence: number; breakdown: { category: string; predicted: number }[] }> {
  return request("/analytics/forecast");
}

// Route planner endpoints
export interface RouteStop {
  storeId: string;
  storeName: string;
  address: string;
  lat: number;
  lng: number;
  estimatedTime: number;
  products: string[];
  order: number;
}

export function optimizeRoute(stops: { storeId: string; lat: number; lng: number }[]): Promise<{ route: RouteStop[]; totalDistance: number; totalTime: number }> {
  return request("/routes/optimize", { method: "POST", body: JSON.stringify({ stops }) });
}

// Wallet types
export interface WalletInfo {
  provider: "easypaisa" | "jazzcash" | "other";
  accountName: string;
  accountNumber: string;
  balance: number;
  linked: boolean;
  linkedAt?: string;
}

export function getWalletInfo(): Promise<WalletInfo> {
  return request("/wallet/info");
}

// Group shopping endpoints
export interface GroupList {
  id: string;
  name: string;
  code: string;
  memberCount: number;
  items: { productId: string; title: string; price: number; image: string; addedBy: string }[];
  total: number;
  createdAt: string;
}

export function createGroupList(name: string): Promise<GroupList> {
  return request("/groups", { method: "POST", body: JSON.stringify({ name }) });
}

export function getGroupList(id: string): Promise<GroupList> {
  return request(`/groups/${id}`);
}

export function joinGroupList(code: string): Promise<GroupList> {
  return request("/groups/join", { method: "POST", body: JSON.stringify({ code }) });
}

export function addToGroupList(groupId: string, item: { productId: string; title: string; price: number; image: string }): Promise<GroupList> {
  return request(`/groups/${groupId}/items`, { method: "POST", body: JSON.stringify(item) });
}

export function removeFromGroupList(groupId: string, productId: string): Promise<void> {
  return request(`/groups/${groupId}/items/${productId}`, { method: "DELETE" });
}

// Loyalty/rewards endpoints
export interface LoyaltyInfo {
  points: number;
  tier: "bronze" | "silver" | "gold" | "platinum";
  pointsToNextTier: number;
  lifetimePoints: number;
  rewards: { id: string; title: string; description: string; pointsCost: number; claimed: boolean }[];
  history: { date: string; points: number; reason: string }[];
}

export function getLoyaltyInfo(): Promise<LoyaltyInfo> {
  return request("/loyalty");
}

export function claimReward(rewardId: string): Promise<void> {
  return request(`/loyalty/rewards/${rewardId}/claim`, { method: "POST" });
}

// Financial coaching endpoints
export interface CoachingGoal {
  id: string;
  title: string;
  targetAmount: number;
  savedAmount: number;
  deadline: string;
  category: string;
  tips: string[];
}

export interface CoachingTip {
  id: string;
  title: string;
  summary: string;
  category: string;
  difficulty: "beginner" | "intermediate" | "advanced";
}

export function getCoachingGoals(): Promise<CoachingGoal[]> {
  return request("/coaching/goals");
}

export function createCoachingGoal(goal: Omit<CoachingGoal, "id" | "tips">): Promise<CoachingGoal> {
  return request("/coaching/goals", { method: "POST", body: JSON.stringify(goal) });
}

export function getCoachingTips(): Promise<CoachingTip[]> {
  return request("/coaching/tips");
}

// Community insights endpoints
export interface CommunityTrend {
  category: string;
  trend: "up" | "down" | "stable";
  change: number;
  popularProducts: { id: string; title: string; image: string; price: number; rating: number }[];
}

export function getCommunityTrends(): Promise<CommunityTrend[]> {
  return request("/community/trends");
}

export function getCommunityReviews(productId: string): Promise<{ id: string; userName: string; rating: number; comment: string; date: string }[]> {
  return request(`/community/reviews/${productId}`);
}

// Seller profile endpoints
export interface SellerProfile {
  id: string;
  name: string;
  description: string;
  avatar: string;
  coverImage: string;
  rating: number;
  totalReviews: number;
  totalProducts: number;
  joinedDate: string;
  verified: boolean;
  badges: string[];
  responseRate: number;
  responseTime: string;
  phone: string;
  address: string;
}

export function getSellerProfile(sellerId: string): Promise<SellerProfile> {
  return request(`/sellers/${sellerId}`);
}
