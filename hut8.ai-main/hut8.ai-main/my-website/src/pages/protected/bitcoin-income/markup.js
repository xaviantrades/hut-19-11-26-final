export const bitcoinMarkup = `




<!-- =========================
     BUY POPUP
========================= -->

<div class="buy-popup" id="buyPopup">

    <div class="popup-box">

        <h3>PLEASE CONFIRM PURCHASE</h3>

        <div class="popup-crypto" id="selectedBtc">
            BTC
        </div>

        <p>
            You are Buying <div class="crypto" id="selectedtc">
            crypto
            </div> Worth
            <strong id="selectedAmount">0</strong>
        </p>
      <p > Carry out 5 or more Crypto Investment to stand a chance to win UGX100k for free !! </p>
        <button class="popup-buy" id="buy-buttoncry">
            BUY THIS CARD
        </button>

        <button class="close-popup" id="closePopup">
            Cancel
        </button>

    </div>

</div>








<div id="allpopupOverlay" class="allpopup-overlay">
    <div class="allpopup-alert">
        <div id="allpopupText" class="allpopup-text"></div>

        <button class="allpopup-close">
            OK
        </button>
    </div>
</div>

<!-- -->
<div class="ai-products-header">




  <header class="page-header">
    <div class="crypto-invest-card">
  <!-- Top Header Row -->
  <div class="crypto-header-top">
    <h2>Buy Crypto</h2>
    <div class="balance-badge">
      <span>Balance:</span>
      <strong id="display-balance">Unavailable</strong>
    </div>
  </div>

  <p style="color:#a4b4c2;font-size:12px">Balance and purchasing are not connected yet.</p>
  <!-- Investment Amount Display -->
  <div class="invest-amount-container">
    <p class="invest-label">Amount to Invest</p>
    <h3 class="invest-value">
      <span id="invest-amount">0.00</span>
      <span class="currency">UGX</span>
    </h3>
    <p class="invest-percentage" id="invest-percentage-text">50% of Balance</p>
  </div>

  <!-- Slider Section -->
  <div class="slider-section">
    <input type="range" id="invest-slider" class="styled-slider" min="0" max="100" value="50" step="1">

    <!-- Percentage Markers -->
    <div class="slider-markers">
      <span data-percent="0">0%</span>
      <span data-percent="25">25%</span>
      <span data-percent="50">50%</span>
      <span data-percent="75">75%</span>
      <span data-percent="100">100%</span>
    </div>
  </div>
    </div>

    <div class="status-wrap">
      <div class="status" role="status" aria-live="polite">
        <span id="status-dot" class="status-dot"></span>
        <span id="status-text">Connecting to market...</span>
      </div>
      <span id="last-updated"></span>
    </div>
  </header>

  <div class="market-bar" aria-label="Market features">
    <span class="market-tag">Real-time ticker</span>
    <span class="market-tag">USDT spot pairs</span>
    <span class="market-tag">24h price action</span>
    <span class="market-tag">Volume &amp; volatility</span>
  </div>

  <main id="grid" class="grid"></main>

  <p class="disclaimer">
    Market data is provided by spot market on Binance and may be delayed. Crypto assets are volatile.
    This page provide financial investment platform. “Buy” links open the selected spot market on our broker where buy orders are placed.
  </p>









      <!-- ========= BOTTOM NAV ========= -->
`;
