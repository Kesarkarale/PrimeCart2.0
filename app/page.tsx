  
"use client";

import { useEffect, useMemo, useState } from "react";
import type { ChangeEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { createBrowserClient } from "@supabase/ssr";

import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  ChevronDown,
  Headphones,
  Heart,
  Menu,
  Search,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Truck,
  UserRound,
  X,
  Zap,
  Star,
  Clock,
  PackageCheck,
} from "lucide-react";

type Product = {
  id: string;
  name: string;
  slug: string;
  price: number;
  original_price: number | null;
  image_url: string | null;
  brand: string | null;
  short_description: string | null;
};

const categories = [
  {
    name: "Electronics",
    image: "/electronics.png",
    slug: "electronics",
    count: "Explore electronics",
  },
  {
    name: "Fashion",
    image: "/fashion.png",
    slug: "fashion",
    count: "Explore fashion",
  },
  {
    name: "Watches",
    image: "/watch.png",
    slug: "watches",
    count: "Explore watches",
  },
  {
    name: "Beauty",
    image: "/beauty.png",
    slug: "beauty",
    count: "Explore beauty",
  },
  {
    name: "Home & Living",
    image: "/home.png",
    slug: "home-and-living",
    count: "Explore home",
  },
  {
    name: "Gaming",
    image: "/gaming.png",
    slug: "gaming",
    count: "Explore gaming",
  },
];

const benefits = [
  {
    icon: Truck,
    title: "Free Delivery",
    description: "On orders above ₹499",
  },
  {
    icon: ShieldCheck,
    title: "Secure Payment",
    description: "Safe & encrypted checkout",
  },
  {
    icon: BadgeCheck,
    title: "Genuine Products",
    description: "Quality you can trust",
  },
  {
    icon: Headphones,
    title: "24/7 Support",
    description: "We are here to help",
  },
];

const features = [
  {
    icon: Sparkles,
    title: "PrimeMatch",
    description:
      "Tell us your needs, budget and priorities. Discover products that match your lifestyle.",
    label: "Find My Match",
    href: "/dashboard/prime-match",
    number: "01",
  },
  {
    icon: Zap,
    title: "Budget Builder",
    description:
      "Plan your shopping smartly and find the best product combinations within your budget.",
    label: "Build My Budget",
    href: "/dashboard/budget-builder",
    number: "02",
  },
  {
    icon: PackageCheck,
    title: "Build My Setup",
    description:
      "Create your perfect setup by selecting products that work together.",
    label: "Create Setup",
    href: "/dashboard/build-my-setup",
    number: "03",
  },
  {
    icon: Star,
    title: "PrimePoints",
    description:
      "Enjoy shopping rewards and collect points through your shopping activity.",
    label: "Explore Rewards",
    href: "/dashboard/prime-points",
    number: "04",
  },
];

const deals = [
  {
    title: "Electronics",
    subtitle: "Smart technology for everyday life",
    discount: "UP TO 60% OFF",
    image: "/electronics.png",
    href: "/dashboard/categories/electronics",
  },
  {
    title: "Fashion",
    subtitle: "Refresh your everyday style",
    discount: "UP TO 50% OFF",
    image: "/fashion.png",
    href: "/dashboard/categories/fashion",
  },
  {
    title: "Home & Living",
    subtitle: "Make your space feel better",
    discount: "UP TO 45% OFF",
    image: "/home.png",
    href: "/dashboard/categories/home-and-living",
  },
];

function getProductImage(
  imageUrl: string | null | undefined
): string | null {
  if (!imageUrl) return null;

  if (
    imageUrl.startsWith("http://") ||
    imageUrl.startsWith("https://") ||
    imageUrl.startsWith("/")
  ) {
    return imageUrl;
  }

  return `/products/${imageUrl}`;
}

function formatTime(seconds: number) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  return {
    hours: String(hours).padStart(2, "0"),
    minutes: String(minutes).padStart(2, "0"),
    seconds: String(secs).padStart(2, "0"),
  };
}
export default function HomePage() {
  const router = useRouter();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

const supabase = useMemo(() => {
  if (!supabaseUrl || !supabaseKey) {
    throw new Error(
      "Supabase environment variables are missing. Check .env.local"
    );
  }

  return createBrowserClient(supabaseUrl, supabaseKey);
}, []);

  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
   const [search, setSearch] = useState("");
const [searchProducts, setSearchProducts] = useState<Product[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [timeLeft, setTimeLeft] = useState(2 * 60 * 60 + 18 * 60 + 45);
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [suggestions, setSuggestions] = useState<Product[]>([]);
  
  // Live product search
  useEffect(() => {
    const query = search.trim();

    if (query.length < 2) {
      setSearchProducts([]);
      setSearchError("");
      setSearchLoading(false);
      return;
    }

    let cancelled = false;

    const timeout = setTimeout(async () => {
      setSearchLoading(true);
      setSearchError("");

      try {
        const safeQuery = query.replace(/[,%()]/g, " ").trim();

        const { data, error } = await supabase
          .from("products")
          .select(
            "id,name,slug,price,original_price,image_url,brand,short_description"
          )
          .eq("is_active", true)
          .or(
            `name.ilike.%${safeQuery}%,brand.ilike.%${safeQuery}%,short_description.ilike.%${safeQuery}%,description.ilike.%${safeQuery}%`
          )
          .limit(8);

        if (error) throw error;

        if (!cancelled) {
          setSearchProducts(data || []);
        }
      } catch (error) {
        console.error("Search error:", error);

        if (!cancelled) {
          setSearchProducts([]);
          setSearchError("Unable to load products. Please try again.");
        }
      } finally {
        if (!cancelled) setSearchLoading(false);
      }
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timeout);
    };
  }, [search, supabase]);

  // Search submit
const handleSearch = async (
  event?: React.FormEvent<HTMLFormElement>
) => {
  event?.preventDefault();

  const query = search.trim();
  if (!query) return;

  try {
    const { data: userData } = await supabase.auth.getUser();

    const { count } = await supabase
      .from("products")
      .select("id", { count: "exact", head: true })
      .eq("is_active", true)
      .ilike("name", `%${query}%`);

    await supabase.from("search_history").insert({
      user_id: userData?.user?.id || null,
      search_query: query,
      results_count: count || 0,
      has_results: (count || 0) > 0,
    });
  } catch (error) {
    console.warn("Search history was not saved:", error);
  }

  setSearchOpen(false);
  setMenuOpen(false);

  router.push(
    `/dashboard/products?search=${encodeURIComponent(query)}`
  );
};

  // Flash deals timer
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((value) => (value <= 0 ? 2 * 60 * 60 : value - 1));
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formattedTime = formatTime(timeLeft);

 const handleSubscribe = (
  event: React.FormEvent<HTMLFormElement>
) => {
  event.preventDefault();

  if (!email.trim()) return;

  setSubscribed(true);
  setEmail("");
};
  return (
    <main className="min-h-screen w-full overflow-x-hidden bg-[#faf8f3] pb-20 text-[#171512] md:pb-0">

      {/* ANNOUNCEMENT BAR */}

      <div className="hidden bg-[#171512] text-white sm:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-2 text-xs">
          <p className="font-medium">
            ✨ Premium shopping. Better prices. Smarter choices.
          </p>

          <div className="flex gap-6 text-white/70">
            <span>Free delivery above ₹499</span>
            <span>Easy returns</span>
            <span>Secure checkout</span>
          </div>
        </div>
      </div>

      {/* NAVBAR */}

      <nav className="sticky top-0 z-50 border-b border-[#ece7db] bg-white/95 shadow-sm backdrop-blur-xl">
        <div className="mx-auto flex h-[68px] max-w-7xl items-center gap-3 px-3 sm:h-[76px] sm:px-6">

          <Link href="/" className="flex shrink-0 items-center gap-2">
            <Image
              src="/logo.png"
              alt="PrimeCart"
              width={48}
              height={48}
              className="h-10 w-10 object-contain sm:h-12 sm:w-12"
            />

            <div>
              <h1 className="text-xl font-black sm:text-2xl">
                Prime<span className="text-[#D4AF37]">Cart</span>
              </h1>
              <p className="hidden text-[9px] uppercase tracking-[2px] text-gray-500 sm:block">
                Premium Shopping
              </p>
            </div>
          </Link>

          {/* Desktop links */}

          <div className="ml-5 hidden items-center gap-6 lg:flex">
            <Link href="/" className="font-semibold text-[#D4AF37]">
              Home
            </Link>

            <Link
              href="/dashboard/products"
              className="font-medium text-gray-600 hover:text-[#D4AF37]"
            >
              Shop
            </Link>

            <div className="group relative">
              <button className="flex items-center gap-1 font-medium text-gray-600 hover:text-[#D4AF37]">
                Categories <ChevronDown size={15} />
              </button>

              <div className="invisible absolute left-0 top-full mt-4 w-[480px] rounded-2xl border border-[#ece7db] bg-white p-5 opacity-0 shadow-2xl transition-all group-hover:visible group-hover:opacity-100">
                <h3 className="mb-4 text-lg font-bold">
                  Shop Categories
                </h3>

                <div className="grid grid-cols-2 gap-3">
                  {categories.map((category) => (
                    <Link
                      key={category.slug}
                      href={`/dashboard/categories/${category.slug}`}
                      className="flex items-center gap-3 rounded-xl border border-[#f0ece3] p-3 hover:bg-[#fffaf0]"
                    >
                      <Image
                        src={category.image}
                        alt={category.name}
                        width={42}
                        height={42}
                        className="h-10 w-10 object-contain"
                      />

                      <span className="text-sm font-semibold">
                        {category.name}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            <Link
              href="/dashboard"
              className="font-medium text-gray-600 hover:text-[#D4AF37]"
            >
              Deals
            </Link>
          </div>

          {/* Desktop search */}

          <div className="ml-auto hidden max-w-md flex-1 md:block">
            <form onSubmit={handleSearch} className="relative">
              <Search
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onFocus={() => setSearchOpen(true)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") setSearchOpen(false);
                }}
                placeholder="Search products, brands..."
                className="h-11 w-full rounded-xl border border-[#e9e3d7] bg-[#faf8f3] pl-11 pr-4 text-sm outline-none focus:border-[#D4AF37] focus:bg-white"
              />

              {searchOpen && search.length >= 2 && (
                <div className="absolute left-0 right-0 top-14 z-50 max-h-96 overflow-y-auto rounded-2xl border bg-white p-2 shadow-2xl">
                  {searchLoading ? (
                    <p className="p-4 text-center text-sm text-gray-500">
                      Searching products...
                    </p>
                  ) : searchError ? (
                    <p className="p-4 text-sm text-red-500">
                      {searchError}
                    </p>
                  ) : searchProducts.length > 0 ? (
                    searchProducts.map((product) => (
                      <button
                        key={product.id}
                        type="button"
                        onClick={() => {
                          setSearch(product.name);
                          router.push(
                            `/dashboard/products?search=${encodeURIComponent(product.name)}`
                          );
                          setSearchOpen(false);
                        }}
                        className="flex w-full items-center gap-3 rounded-xl p-2 text-left hover:bg-[#faf8f3]"
                      >
                        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#faf8f3]">
                          {getProductImage(product.image_url) ? (
                            <Image
                              src={getProductImage(product.image_url) || "/product-placeholder.png"}
                              alt={product.name}
                              fill
                              className="object-contain"
                                />
                          ) : (
                            <ShoppingBag size={20} />
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold">
                            {product.name}
                          </p>
                          <p className="text-xs text-gray-500">
                            {product.brand || "PrimeCart"}
                          </p>
                          <p className="text-sm font-bold text-[#a77b16]">
                            ₹{Number(product.price).toLocaleString("en-IN")}
                          </p>
                        </div>

                        <ArrowUpRight size={16} />
                      </button>
                    ))
                  ) : (
                    <p className="p-4 text-center text-sm text-gray-500">
                      No matching products found.
                    </p>
                  )}

                  <button
                    type="button"
                    onClick={() => handleSearch()}
                    className="w-full rounded-xl bg-[#171512] p-3 text-sm font-semibold text-white"
                  >
                    View all results
                  </button>
                </div>
              )}
            </form>
          </div>

          {/* Navbar actions */}

          <div className="ml-auto flex items-center gap-2 md:ml-3">

            <button
              onClick={() => setSearchOpen(!searchOpen)}
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f6f2e9] md:hidden"
              aria-label="Search"
            >
              <Search size={19} />
            </button>

            <Link
              href="/auth/login"
              className="hidden h-10 w-10 items-center justify-center rounded-xl bg-[#f6f2e9] sm:flex"
              aria-label="Wishlist"
            >
              <Heart size={19} />
            </Link>

            <Link
              href="/auth/login"
              className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-[#f6f2e9]"
              aria-label="Cart"
            >
              <ShoppingCart size={19} />
              <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#D4AF37] px-1 text-[9px] text-white">
                0
              </span>
            </Link>

            <Link
              href="/auth/login"
              className="hidden rounded-xl border border-gray-300 px-5 py-2.5 text-sm font-semibold hover:border-[#D4AF37] hover:text-[#D4AF37] md:block"
            >
              Login
            </Link>

            <Link
              href="/auth/register"
              className="hidden rounded-xl bg-[#D4AF37] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#c69f2f] md:block"
            >
              Register
            </Link>

            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="flex h-10 w-10 items-center justify-center rounded-xl border lg:hidden"
              aria-label="Toggle menu"
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile search */}

        {searchOpen && (
          <div className="border-t border-[#ece7db] bg-white p-3 md:hidden">
            <form onSubmit={handleSearch} className="relative">
              <Search
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                autoFocus
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search products..."
                className="h-12 w-full rounded-xl border bg-[#faf8f3] pl-11 pr-4 text-sm outline-none focus:border-[#D4AF37]"
              />
            </form>

            {search.length >= 2 && (
              <div className="mt-2 max-h-64 overflow-y-auto rounded-xl border p-2">
                {searchLoading ? (
                  <p className="p-3 text-center text-sm text-gray-500">
                    Searching...
                  </p>
                ) : searchProducts.length ? (
                  searchProducts.map((product) => (
                    <button
                      key={product.id}
                      onClick={() => {
                        setSearchOpen(false);
                        router.push(
                          `/dashboard/products?search=${encodeURIComponent(product.name)}`
                        );
                      }}
                      className="flex w-full items-center gap-3 rounded-lg p-2 text-left hover:bg-[#faf8f3]"
                    >
                      <ShoppingBag size={18} />
                      <span className="text-sm font-medium">
                        {product.name}
                      </span>
                    </button>
                  ))
                ) : (
                  <p className="p-3 text-center text-sm text-gray-500">
                    No products found.
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {/* Mobile menu */}

        {menuOpen && (
          <div className="border-t border-[#ece7db] bg-white p-4 shadow-xl lg:hidden">
            <div className="flex flex-col gap-1">
              {[
                ["Home", "/"],
                ["Shop", "/dashboard/products"],
                ["Categories", "/dashboard/categories"],
                ["Deals", "/dashboard"],
                ["PrimeMatch", "/dashboard/prime-match"],
                ["Budget Builder", "/dashboard/budget-builder"],
              ].map(([label, href]) => (
                <Link
                  key={label}
                  href={href}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-xl px-4 py-3 text-sm font-medium hover:bg-[#faf8f3]"
                >
                  {label}
                </Link>
              ))}
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2">
              <Link
                href="/auth/login"
                onClick={() => setMenuOpen(false)}
                className="rounded-xl border p-3 text-center text-sm font-semibold"
              >
                Login
              </Link>

              <Link
                href="/auth/register"
                onClick={() => setMenuOpen(false)}
                className="rounded-xl bg-[#D4AF37] p-3 text-center text-sm font-semibold text-white"
              >
                Register
              </Link>
            </div>
          </div>
        )}
      </nav>

      {/* HERO SECTION */}

      <section className="px-3 pb-5 pt-5 sm:px-6 sm:pt-8">
        <div className="mx-auto grid max-w-[1380px] grid-cols-2 overflow-hidden rounded-[24px] border border-[#eadfc9] bg-[#fffdfa] shadow-xl sm:rounded-[30px]">

          <div className="flex flex-col justify-center px-3 py-8 sm:px-8 sm:py-12 lg:px-16 lg:py-20">

            <span className="mb-4 w-fit rounded-full border border-[#ead9b7] bg-[#fff8e9] px-3 py-2 text-[9px] font-bold text-[#b58c24] sm:text-xs">
              ✨ SUPER SALE IS LIVE
            </span>

            <h1 className="font-serif text-3xl font-bold leading-tight sm:text-5xl lg:text-7xl">
              Shop More.
              <br />
              <span className="text-[#d5ad32]">Pay Less.</span>
            </h1>

            <p className="mt-3 max-w-lg text-[10px] leading-5 text-gray-600 sm:mt-5 sm:text-sm sm:leading-7 lg:text-lg">
              Discover the best products at unbeatable prices.
              Your one-stop destination for all your needs.
            </p>

            <div className="mt-5 flex flex-col gap-2 sm:mt-8 sm:flex-row">
              <Link
                href="/dashboard/products"
                className="flex items-center justify-center gap-2 rounded-xl bg-[#D4AF37] px-4 py-3 text-[10px] font-bold text-white shadow-lg transition hover:-translate-y-1 hover:bg-[#c69f2f] sm:px-7 sm:text-sm"
              >
                Shop Now <ArrowRight size={16} />
              </Link>

              <Link
                href="/dashboard"
                className="rounded-xl border border-gray-300 bg-white px-4 py-3 text-center text-[10px] font-bold transition hover:border-[#D4AF37] sm:px-7 sm:text-sm"
              >
                Explore Deals
              </Link>
            </div>

            <div className="mt-6 flex items-center gap-3 sm:mt-10">
              <div className="flex -space-x-2">
                <div className="h-7 w-7 rounded-full border-2 border-white bg-[#d9dde5] sm:h-10 sm:w-10" />
                <div className="h-7 w-7 rounded-full border-2 border-white bg-[#aeb7c8] sm:h-10 sm:w-10" />
                <div className="h-7 w-7 rounded-full border-2 border-white bg-[#737e92] sm:h-10 sm:w-10" />
              </div>

              <p className="text-[9px] text-gray-600 sm:text-sm">
                Join <strong className="text-[#b58c24]">10,000+</strong>
                <br />
                Happy Customers
              </p>
            </div>
          </div>

          <div className="relative min-h-[260px] overflow-hidden bg-[#fffdfa] sm:min-h-[430px] lg:min-h-[540px]">
            <Image
              src="/hero-product.png"
              alt="PrimeCart premium shopping collection"
              fill
              priority
              sizes="50vw"
              className="object-contain lg:object-cover"
            />
          </div>
        </div>
      </section>

      {/* BENEFITS */}

      <section className="px-3 py-3 sm:px-6 sm:py-5">
        <div className="mx-auto grid max-w-7xl grid-cols-2 overflow-hidden rounded-2xl border border-[#e9e2d5] bg-white shadow-sm lg:grid-cols-4">
          {benefits.map((benefit, index) => {
            const Icon = benefit.icon;

            return (
              <div
                key={benefit.title}
                className={`flex items-center gap-3 p-4 sm:p-6 ${
                  index % 2 === 0 ? "border-r border-[#eee8dc]" : ""
                } ${
                  index < 2 ? "border-b border-[#eee8dc] lg:border-b-0" : ""
                }`}
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#fff7e5] text-[#b58c24] sm:h-12 sm:w-12">
                  <Icon size={21} />
                </div>

                <div className="min-w-0">
                  <h3 className="truncate text-xs font-bold sm:text-sm">
                    {benefit.title}
                  </h3>
                  <p className="mt-1 text-[9px] text-gray-500 sm:text-xs">
                    {benefit.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* FLASH DEALS */}

      <section className="px-3 py-12 sm:px-6 sm:py-16 lg:py-20">
        <div className="mx-auto max-w-7xl">

          <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#b58c24]">
                <Zap size={16} /> Limited Time
              </p>

              <h2 className="text-3xl font-black sm:text-4xl">
                Flash Deals
              </h2>

              <p className="mt-2 text-sm text-gray-500">
                Grab the deal before the clock runs out.
              </p>
            </div>

            <div className="flex items-center gap-2">
              {[
                [formattedTime.hours, "HRS"],
                [formattedTime.minutes, "MIN"],
                [formattedTime.seconds, "SEC"],
              ].map(([value, label], index) => (
                <div key={label} className="flex items-center gap-2">
                  {index > 0 && (
                    <span className="font-bold text-[#b58c24]">:</span>
                  )}

                  <div className="min-w-14 rounded-xl bg-[#171512] px-3 py-2 text-center text-white">
                    <p className="text-xl font-black">{value}</p>
                    <p className="text-[8px] text-white/60">{label}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 md:grid-cols-3">
            {deals.map((deal) => (
              <Link
                key={deal.title}
                href={deal.href}
                className="group overflow-hidden rounded-3xl border border-[#e9e2d5] bg-white p-4 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="relative flex h-52 items-center justify-center rounded-2xl bg-[#faf8f3]">
                  <span className="absolute right-3 top-3 z-10 rounded-full bg-[#171512] px-3 py-2 text-[9px] font-bold text-white">
                    {deal.discount}
                  </span>

                  <Image
                    src={deal.image}
                    alt={deal.title}
                    width={260}
                    height={220}
                    className="h-44 w-full object-contain transition duration-500 group-hover:scale-105"
                  />
                </div>

                <div className="flex items-center justify-between px-1 pt-5">
                  <div>
                    <h3 className="text-xl font-black">{deal.title}</h3>
                    <p className="mt-1 text-xs text-gray-500">
                      {deal.subtitle}
                    </p>
                  </div>

                  <div className="flex h-10 w-10 items-center justify-center rounded-full border group-hover:border-[#D4AF37] group-hover:bg-[#D4AF37] group-hover:text-white">
                    <ArrowUpRight size={18} />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CATEGORIES */}

      <section className="bg-white px-3 py-14 sm:px-6 sm:py-20">
        <div className="mx-auto max-w-7xl">

          <div className="mb-9 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="mb-2 text-xs font-bold uppercase tracking-widest text-[#b58c24]">
                Explore Store
              </p>

              <h2 className="text-3xl font-black sm:text-4xl">
                Shop By Category
              </h2>

              <p className="mt-2 text-sm text-gray-500">
                Find exactly what you need from our collection.
              </p>
            </div>

            <Link
              href="/dashboard/categories"
              className="flex items-center gap-2 text-sm font-bold text-[#b58c24]"
            >
              View All Categories <ArrowRight size={17} />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-6">
            {categories.map((category) => (
              <Link
                key={category.slug}
                href={`/dashboard/categories/${category.slug}`}
                className="group overflow-hidden rounded-2xl border border-[#ece7db] bg-[#faf8f3] transition hover:-translate-y-1 hover:border-[#D4AF37] hover:shadow-lg"
              >
                <div className="flex h-32 items-center justify-center p-4 sm:h-40">
                  <Image
                    src={category.image}
                    alt={category.name}
                    width={150}
                    height={130}
                    className="h-full w-full object-contain transition duration-500 group-hover:scale-110"
                  />
                </div>

                <div className="bg-white p-3 sm:p-4">
                  <div className="flex items-center justify-between gap-1">
                    <h3 className="truncate text-sm font-bold">
                      {category.name}
                    </h3>
                    <ArrowUpRight
                      size={15}
                      className="shrink-0 text-gray-400 group-hover:text-[#D4AF37]"
                    />
                  </div>

                  <p className="mt-1 text-[10px] text-gray-500">
                    {category.count}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* PRIMECART ADVANTAGE */}

      <section className="px-3 py-14 sm:px-6 sm:py-20">
        <div className="mx-auto max-w-7xl">

          <div className="mb-9">
            <p className="mb-2 text-xs font-bold uppercase tracking-widest text-[#b58c24]">
              More than shopping
            </p>

            <h2 className="text-3xl font-black sm:text-4xl">
              The PrimeCart Advantage
            </h2>

            <p className="mt-2 max-w-2xl text-sm text-gray-500 sm:text-base">
              Smart shopping tools designed to make buying easier,
              faster and more rewarding.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <Link
                  key={feature.title}
                  href={feature.href}
                  className="group relative overflow-hidden rounded-3xl border border-[#e8e1d4] bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl sm:p-8"
                >
                  <span className="absolute right-5 top-4 text-5xl font-black text-[#D4AF37]/10">
                    {feature.number}
                  </span>

                  <div className="relative">
                    <div className="flex items-center justify-between">
                      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#fff6df] text-[#b58c24]">
                        <Icon size={25} />
                      </div>

                      <div className="flex h-10 w-10 items-center justify-center rounded-full border group-hover:border-[#D4AF37] group-hover:bg-[#D4AF37] group-hover:text-white">
                        <ArrowUpRight size={18} />
                      </div>
                    </div>

                    <h3 className="mt-6 text-2xl font-black">
                      {feature.title}
                    </h3>

                    <p className="mt-3 max-w-md text-sm leading-7 text-gray-500">
                      {feature.description}
                    </p>

                    <div className="mt-6 flex items-center gap-2 text-sm font-bold text-[#b58c24]">
                      {feature.label}
                      <ArrowRight
                        size={16}
                        className="transition group-hover:translate-x-1"
                      />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* MYSTERY DEAL BANNER */}

      <section className="px-3 pb-14 sm:px-6">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 overflow-hidden rounded-3xl bg-[#171512] px-6 py-10 text-white sm:flex-row sm:px-12">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#D4AF37]">
              Something exciting is waiting
            </span>

            <h2 className="mt-3 text-3xl font-black sm:text-4xl">
              Love Surprises?
            </h2>

            <p className="mt-3 max-w-lg text-sm leading-6 text-white/60">
              Unlock exciting surprises and discover special shopping deals.
            </p>

            <Link
              href="/dashboard/mystery-deal"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#D4AF37] px-6 py-3 text-sm font-bold text-white hover:bg-[#c69f2f]"
            >
              Explore Mystery Deal <ArrowRight size={17} />
            </Link>
          </div>

          <div className="flex h-36 w-36 shrink-0 items-center justify-center rounded-full border border-[#D4AF37]/30 bg-[#D4AF37]/10 sm:h-44 sm:w-44">
            <Sparkles size={75} className="text-[#D4AF37]" />
          </div>
        </div>
      </section>

      {/* NEWSLETTER */}

      <section className="border-y border-[#ece7db] bg-white px-3 py-14 sm:px-6 sm:py-16">
        <div className="mx-auto max-w-3xl text-center">

          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#fff5dc] text-[#b58c24]">
            <ShoppingBag size={24} />
          </div>

          <h2 className="mt-5 text-2xl font-black sm:text-4xl">
            Stay in the PrimeCart loop
          </h2>

          <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-gray-500">
            Get notified about new arrivals, exclusive offers and
            limited-time deals.
          </p>

          {subscribed ? (
            <div className="mx-auto mt-7 max-w-xl rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-semibold text-green-700">
              ✓ You are subscribed. Welcome to PrimeCart!
            </div>
          ) : (
            <form
              onSubmit={handleSubscribe}
              className="mx-auto mt-7 flex max-w-xl flex-col gap-2 rounded-2xl border border-[#e8e1d4] bg-[#faf8f3] p-2 sm:flex-row"
            >
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                className="h-12 min-w-0 flex-1 rounded-xl bg-transparent px-4 text-sm outline-none"
              />

              <button
                type="submit"
                className="h-12 rounded-xl bg-[#D4AF37] px-7 text-sm font-bold text-white hover:bg-[#c69f2f]"
              >
                Subscribe
              </button>
            </form>
          )}
        </div>
      </section>

      {/* FOOTER */}

      <footer className="bg-[#faf8f3] px-4 pb-24 pt-12 sm:px-6 sm:pb-8">
        <div className="mx-auto max-w-7xl">

          <div className="grid gap-10 border-b border-[#e7e0d4] pb-10 sm:grid-cols-2 lg:grid-cols-4">

            <div>
              <Link href="/" className="flex items-center gap-2">
                <Image
                  src="/logo.png"
                  alt="PrimeCart"
                  width={45}
                  height={45}
                  className="h-11 w-11 object-contain"
                />

                <h2 className="text-2xl font-black">
                  Prime<span className="text-[#D4AF37]">Cart</span>
                </h2>
              </Link>

              <p className="mt-4 max-w-xs text-sm leading-6 text-gray-500">
                Your one-stop destination for premium products,
                smart shopping tools and better deals.
              </p>
            </div>

            <div>
              <h3 className="font-bold">Quick Links</h3>

              <div className="mt-5 flex flex-col gap-3 text-sm text-gray-500">
                <Link href="/" className="hover:text-[#D4AF37]">Home</Link>
                <Link href="/dashboard/products" className="hover:text-[#D4AF37]">Shop</Link>
                <Link href="/dashboard/categories" className="hover:text-[#D4AF37]">Categories</Link>
                <Link href="/dashboard" className="hover:text-[#D4AF37]">Deals</Link>
              </div>
            </div>

            <div>
              <h3 className="font-bold">Customer Service</h3>

              <div className="mt-5 flex flex-col gap-3 text-sm text-gray-500">
                <Link href="/dashboard" className="hover:text-[#D4AF37]">Contact Us</Link>
                <Link href="/dashboard" className="hover:text-[#D4AF37]">Shipping Policy</Link>
                <Link href="/dashboard" className="hover:text-[#D4AF37]">Returns</Link>
                <Link href="/dashboard" className="hover:text-[#D4AF37]">Privacy Policy</Link>
              </div>
            </div>

            <div>
              <h3 className="font-bold">Why PrimeCart?</h3>

              <div className="mt-5 flex flex-col gap-4 text-sm text-gray-500">
                <div className="flex items-center gap-3">
                  <ShieldCheck className="text-[#D4AF37]" size={20} />
                  Secure Shopping
                </div>

                <div className="flex items-center gap-3">
                  <Truck className="text-[#D4AF37]" size={20} />
                  Reliable Delivery
                </div>

                <div className="flex items-center gap-3">
                  <Headphones className="text-[#D4AF37]" size={20} />
                  Customer Support
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2 py-6 text-center text-xs text-gray-500 sm:flex-row sm:justify-between">
            <p>© 2026 PrimeCart. All Rights Reserved.</p>
            <p>Made for a smarter shopping experience.</p>
          </div>
        </div>
      </footer>

      {/* MOBILE BOTTOM NAV */}

      <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-[#e7e0d4] bg-white/95 px-2 py-2 shadow-xl backdrop-blur-xl md:hidden">
        <div className="mx-auto flex max-w-md items-center justify-around">

          <Link
            href="/"
            className="flex flex-col items-center gap-1 text-[#D4AF37]"
          >
            <ShoppingBag size={19} />
            <span className="text-[9px] font-semibold">Home</span>
          </Link>

          <Link
            href="/dashboard/products"
            className="flex flex-col items-center gap-1 text-gray-500"
          >
            <Search size={19} />
            <span className="text-[9px] font-semibold">Shop</span>
          </Link>

          <Link
            href="/auth/login"
            className="flex flex-col items-center gap-1 text-gray-500"
          >
            <Heart size={19} />
            <span className="text-[9px] font-semibold">Wishlist</span>
          </Link>

          <Link
            href="/auth/login"
            className="flex flex-col items-center gap-1 text-gray-500"
          >
            <ShoppingCart size={19} />
            <span className="text-[9px] font-semibold">Cart</span>
          </Link>

          <Link
            href="/auth/login"
            className="flex flex-col items-center gap-1 text-gray-500"
          >
            <UserRound size={19} />
            <span className="text-[9px] font-semibold">Account</span>
          </Link>
        </div>
      </div>

    </main>
  );
}
