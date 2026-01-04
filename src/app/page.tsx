"use client";

import { useState, useEffect } from "react";

export default function Home() {
  const [savings, setSavings] = useState(10000);
  const [btcPrice, setBtcPrice] = useState<number | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [inputValue, setInputValue] = useState("10000");
  const [isLoaded, setIsLoaded] = useState(false);

  const goalBTC = 1;
  const goalDate = new Date("2026-12-31T23:59:59");

  // Load savings from localStorage on mount
  useEffect(() => {
    const savedAmount = localStorage.getItem("btc-goal-savings");
    if (savedAmount) {
      const parsed = parseFloat(savedAmount);
      if (!isNaN(parsed)) {
        setSavings(parsed);
        setInputValue(parsed.toString());
      }
    }
    setIsLoaded(true);
  }, []);

  // Save savings to localStorage whenever it changes
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem("btc-goal-savings", savings.toString());
    }
  }, [savings, isLoaded]);

  // Calculate days remaining
  const now = new Date();
  const daysRemaining = Math.max(
    0,
    Math.ceil((goalDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
  );

  // Fetch BTC price in CAD
  const fetchBTCPrice = async () => {
    try {
      const res = await fetch(
        "https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=cad"
      );
      const data = await res.json();
      setBtcPrice(data.bitcoin.cad);
      setLastUpdated(new Date());
    } catch (error) {
      console.error("Failed to fetch BTC price:", error);
    }
  };

  useEffect(() => {
    fetchBTCPrice();
    const interval = setInterval(fetchBTCPrice, 30 * 60 * 1000); // 30 minutes
    return () => clearInterval(interval);
  }, []);

  // Calculate progress
  const btcOwned = btcPrice ? savings / btcPrice : 0;
  const progress = Math.min(100, (btcOwned / goalBTC) * 100);
  const cadNeeded = btcPrice ? btcPrice * goalBTC : 0;
  const cadRemaining = Math.max(0, cadNeeded - savings);

  const handleSavingsSubmit = () => {
    const value = parseFloat(inputValue.replace(/,/g, ""));
    if (!isNaN(value) && value >= 0) {
      setSavings(value);
    }
    setIsEditing(false);
  };

  const formatCAD = (num: number) => {
    return new Intl.NumberFormat("en-CA", {
      style: "currency",
      currency: "CAD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(num);
  };

  const formatBTC = (num: number) => {
    return num.toFixed(8);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black text-white flex items-center justify-center p-4">
      {/* Background effects */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-orange-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl" />
      </div>

      <main className="relative z-10 w-full max-w-2xl">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-orange-400 to-amber-600 rounded-full mb-6 shadow-lg shadow-orange-500/30">
            <svg
              className="w-10 h-10 text-white"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M12.001 2C6.47813 2 2.00098 6.47715 2.00098 12C2.00098 17.5228 6.47813 22 12.001 22C17.5238 22 22.001 17.5228 22.001 12C22.001 6.47715 17.5238 2 12.001 2ZM13.2686 6.06908L13.5305 7.06936C14.5293 7.25202 15.3763 7.61262 15.9448 8.05257L16.9415 7.4825L17.5766 8.5825L16.6128 9.1332C16.9036 9.7068 17.0568 10.3332 17.0568 10.9805C17.0568 11.1805 17.0448 11.3755 17.0218 11.5665H18.001V12.8332H16.7998C16.5108 13.6055 16.0028 14.2575 15.3548 14.7405L16.2166 15.7905L15.2166 16.6248L14.3558 15.5765C13.8188 15.8132 13.2258 15.9542 12.6028 15.9822L12.3398 17.0002H11.0068L11.2688 15.9842C10.2708 15.8022 9.42379 15.4409 8.85579 15.0012L7.85879 15.5712L7.22379 14.4712L8.18779 13.9205C7.89679 13.3469 7.74379 12.7205 7.74379 12.0732C7.74379 11.6572 7.79579 11.2512 7.89579 10.8612H6.66699V9.59455H8.14579C8.54779 8.68922 9.20979 7.95988 10.0288 7.50388L9.16579 6.45455L10.1658 5.62022L11.0268 6.66988C11.5158 6.46655 12.0468 6.34388 12.6028 6.30855L12.8658 5.29288L14.1998 5.29288L13.9368 6.30988L13.2686 6.06908ZM12.001 9.39322C10.6183 9.39322 9.49679 10.5147 9.49679 11.8975C9.49679 13.2802 10.6183 14.4017 12.001 14.4017C13.3838 14.4017 14.5053 13.2802 14.5053 11.8975C14.5053 10.5147 13.3838 9.39322 12.001 9.39322Z" />
            </svg>
          </div>
          <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-orange-400 to-amber-400 bg-clip-text text-transparent">
            1 Bitcoin Goal
          </h1>
          <p className="text-gray-400">Track your journey to owning 1 BTC</p>
        </div>

        {/* Main Card */}
        <div className="bg-gray-800/50 backdrop-blur-xl rounded-3xl p-8 border border-gray-700/50 shadow-2xl">
          {/* Date and Countdown */}
          <div className="flex justify-between items-center mb-8">
            <div>
              <p className="text-gray-400 text-sm">Today</p>
              <p className="text-xl font-semibold">
                {now.toLocaleDateString("en-CA", {
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                })}
              </p>
            </div>
            <div className="text-right">
              <p className="text-gray-400 text-sm">Days Remaining</p>
              <p className="text-3xl font-bold text-orange-400">
                {daysRemaining}
              </p>
            </div>
          </div>

          {/* Progress Section */}
          <div className="mb-8">
            <div className="flex justify-between items-end mb-3">
              <div>
                <p className="text-gray-400 text-sm">Your Progress</p>
                <p className="text-2xl font-bold">{progress.toFixed(2)}%</p>
              </div>
              <p className="text-gray-400 text-sm">
                {formatBTC(btcOwned)} / {goalBTC} BTC
              </p>
            </div>

            {/* Progress Bar */}
            <div className="relative h-6 bg-gray-700 rounded-full overflow-hidden">
              <div
                className="absolute inset-y-0 left-0 bg-gradient-to-r from-orange-500 via-amber-500 to-yellow-400 rounded-full transition-all duration-1000 ease-out"
                style={{ width: `${progress}%` }}
              />
              <div
                className="absolute inset-y-0 left-0 bg-gradient-to-r from-orange-500/50 via-amber-500/50 to-yellow-400/50 rounded-full animate-pulse"
                style={{ width: `${progress}%` }}
              />
              {/* Milestone markers */}
              {[25, 50, 75].map((milestone) => (
                <div
                  key={milestone}
                  className="absolute top-0 bottom-0 w-0.5 bg-gray-600"
                  style={{ left: `${milestone}%` }}
                />
              ))}
            </div>
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>0%</span>
              <span>25%</span>
              <span>50%</span>
              <span>75%</span>
              <span>100%</span>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 gap-4 mb-8">
            {/* Current Savings */}
            <div className="bg-gray-700/30 rounded-2xl p-4">
              <p className="text-gray-400 text-sm mb-1">Current Savings</p>
              {isEditing ? (
                <div className="flex items-center gap-2">
                  <span className="text-xl font-bold">$</span>
                  <input
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSavingsSubmit()}
                    onBlur={handleSavingsSubmit}
                    className="w-full bg-gray-600 rounded-lg px-3 py-1 text-xl font-bold focus:outline-none focus:ring-2 focus:ring-orange-500"
                    autoFocus
                  />
                </div>
              ) : (
                <button
                  onClick={() => {
                    setInputValue(savings.toString());
                    setIsEditing(true);
                  }}
                  className="text-2xl font-bold text-green-400 hover:text-green-300 transition-colors flex items-center gap-2 group"
                >
                  {formatCAD(savings)}
                  <svg
                    className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
                    />
                  </svg>
                </button>
              )}
            </div>

            {/* BTC Price */}
            <div className="bg-gray-700/30 rounded-2xl p-4">
              <p className="text-gray-400 text-sm mb-1">Bitcoin Price (CAD)</p>
              <p className="text-2xl font-bold text-orange-400">
                {btcPrice ? formatCAD(btcPrice) : "Loading..."}
              </p>
            </div>

            {/* Amount Needed */}
            <div className="bg-gray-700/30 rounded-2xl p-4">
              <p className="text-gray-400 text-sm mb-1">Still Needed</p>
              <p className="text-2xl font-bold text-red-400">
                {btcPrice ? formatCAD(cadRemaining) : "Loading..."}
              </p>
            </div>

            {/* Daily Target */}
            <div className="bg-gray-700/30 rounded-2xl p-4">
              <p className="text-gray-400 text-sm mb-1">Daily Target</p>
              <p className="text-2xl font-bold text-blue-400">
                {btcPrice && daysRemaining > 0
                  ? formatCAD(cadRemaining / daysRemaining)
                  : "$0"}
              </p>
            </div>
          </div>

          {/* Last Updated */}
          {lastUpdated && (
            <p className="text-center text-gray-500 text-sm">
              Price last updated:{" "}
              {lastUpdated.toLocaleTimeString("en-CA", {
                hour: "2-digit",
                minute: "2-digit",
              })}
              <button
                onClick={fetchBTCPrice}
                className="ml-2 text-orange-400 hover:text-orange-300 transition-colors"
              >
                ↻ Refresh
              </button>
            </p>
          )}
        </div>

        {/* Footer */}
        <p className="text-center text-gray-600 text-sm mt-8">
          Goal deadline: December 31, 2026
        </p>
      </main>
    </div>
  );
}
