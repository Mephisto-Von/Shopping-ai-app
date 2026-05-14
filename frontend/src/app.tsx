import { lazy, Suspense, useEffect } from "preact/compat";
import { Route, Switch, useLocation } from "wouter";
import { useTranslation } from "react-i18next";
import { useUiStore } from "./stores/uiStore";
import { Navigation } from "./components/Navigation";
import { LoadingSkeleton } from "./components/LoadingSkeleton";
import { OfflineBanner } from "./components/OfflineBanner";

const Home = lazy(() => import("./pages/Home").then((m) => ({ default: m.Home })));
const Search = lazy(() => import("./pages/Search").then((m) => ({ default: m.Search })));
const ProductDetail = lazy(() => import("./pages/ProductDetail").then((m) => ({ default: m.ProductDetail })));
const Cart = lazy(() => import("./pages/Cart").then((m) => ({ default: m.Cart })));
const Budget = lazy(() => import("./pages/Budget").then((m) => ({ default: m.Budget })));
const BudgetCreate = lazy(() => import("./pages/BudgetCreate").then((m) => ({ default: m.BudgetCreate })));
const Chat = lazy(() => import("./pages/Chat").then((m) => ({ default: m.Chat })));
const NearbyStores = lazy(() => import("./pages/NearbyStores").then((m) => ({ default: m.NearbyStores })));
const Profile = lazy(() => import("./pages/Profile").then((m) => ({ default: m.Profile })));
const Auth = lazy(() => import("./pages/Auth").then((m) => ({ default: m.Auth })));
const Checkout = lazy(() => import("./pages/Checkout").then((m) => ({ default: m.Checkout })));
const OrderHistory = lazy(() => import("./pages/OrderHistory").then((m) => ({ default: m.OrderHistory })));
const ReceiptScanner = lazy(() => import("./pages/ReceiptScanner").then((m) => ({ default: m.ReceiptScanner })));
const VisualSearch = lazy(() => import("./pages/VisualSearch").then((m) => ({ default: m.VisualSearch })));
const ARPreview = lazy(() => import("./pages/ARPreview").then((m) => ({ default: m.ARPreview })));
const WalletConnect = lazy(() => import("./pages/WalletConnect").then((m) => ({ default: m.WalletConnect })));
const Notifications = lazy(() => import("./pages/Notifications").then((m) => ({ default: m.Notifications })));
const StoreDetail = lazy(() => import("./pages/StoreDetail").then((m) => ({ default: m.StoreDetail })));
const ExpenseAnalytics = lazy(() => import("./pages/ExpenseAnalytics").then((m) => ({ default: m.ExpenseAnalytics })));
const RoutePlanner = lazy(() => import("./pages/RoutePlanner").then((m) => ({ default: m.RoutePlanner })));
const GroupShopping = lazy(() => import("./pages/GroupShopping").then((m) => ({ default: m.GroupShopping })));
const Loyalty = lazy(() => import("./pages/Loyalty").then((m) => ({ default: m.Loyalty })));
const FinancialCoaching = lazy(() => import("./pages/FinancialCoaching").then((m) => ({ default: m.FinancialCoaching })));
const CommunityInsights = lazy(() => import("./pages/CommunityInsights").then((m) => ({ default: m.CommunityInsights })));
const SellerProfile = lazy(() => import("./pages/SellerProfile").then((m) => ({ default: m.SellerProfilePage })));

function LoadingFallback() {
  return (
    <div class="px-4 pt-4 space-y-4">
      <LoadingSkeleton height="2rem" width="60%" />
      <LoadingSkeleton height="1rem" width="40%" />
      <div class="flex gap-3 mt-4">
        <LoadingSkeleton height="8rem" width="160px" className="rounded-xl" />
        <LoadingSkeleton height="8rem" width="160px" className="rounded-xl" />
      </div>
      <LoadingSkeleton height="12rem" className="rounded-xl" />
    </div>
  );
}

export function App() {
  const { i18n } = useTranslation();
  const { language, setLanguage, setOnline } = useUiStore();
  const [location] = useLocation();

  useEffect(() => {
    document.documentElement.dir = i18n.dir();
    document.documentElement.lang = language;
  }, [language, i18n]);

  useEffect(() => {
    setOnline(navigator.onLine);
    const handleOnline = () => setOnline(true);
    const handleOffline = () => setOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const hideNav = location === "/auth" || location.startsWith("/chat");

  return (
    <div class="min-h-screen bg-white dark:bg-slate-900 max-w-lg mx-auto relative">
      <OfflineBanner />
      <Suspense fallback={<LoadingFallback />}>
        <Switch>
          <Route path="/" component={Home} />
          <Route path="/search" component={Search} />
          <Route path="/product/:id" component={ProductDetail} />
          <Route path="/cart" component={Cart} />
          <Route path="/budget" component={Budget} />
          <Route path="/budget/create" component={BudgetCreate} />
          <Route path="/chat" component={Chat} />
          <Route path="/nearby" component={NearbyStores} />
          <Route path="/profile" component={Profile} />
          <Route path="/auth" component={Auth} />
          <Route path="/checkout" component={Checkout} />
          <Route path="/orders" component={OrderHistory} />
          <Route path="/receipt" component={ReceiptScanner} />
          <Route path="/visual-search" component={VisualSearch} />
          <Route path="/ar-preview" component={ARPreview} />
          <Route path="/wallet" component={WalletConnect} />
          <Route path="/notifications" component={Notifications} />
          <Route path="/store/:id" component={StoreDetail} />
          <Route path="/analytics" component={ExpenseAnalytics} />
          <Route path="/route-planner" component={RoutePlanner} />
          <Route path="/groups" component={GroupShopping} />
          <Route path="/loyalty" component={Loyalty} />
          <Route path="/coaching" component={FinancialCoaching} />
          <Route path="/community" component={CommunityInsights} />
          <Route path="/seller/:id" component={SellerProfile} />
          <Route>
            <div class="flex flex-col items-center justify-center min-h-[70vh] pb-20">
              <p class="text-slate-400 text-lg">404</p>
              <p class="text-slate-500 text-sm mt-1">Page not found</p>
            </div>
          </Route>
        </Switch>
      </Suspense>
      {!hideNav && <Navigation />}
    </div>
  );
}
