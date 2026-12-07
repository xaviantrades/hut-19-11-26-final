export const dashboardMarkup = `<div>
    <!---
    MAIN INDEXT HOMEPAGE
    -->

      <!-- ========= HEADER ========= -->
  <header>
    <h1>AIVI AI <span style="font-size: 15px;">investment.Online</span></h1>
    <div class="bellbox">
      <a class="bellwrap" href="{{CHATS_URL}}">
        <svg width="35" height="35" viewBox="0 0 24 24" fill="#f2f2f2">
          <path d="M18 15.6v-5.1a6 6 0 1 0-12 0v5.1l-1.8 2.9h15.6l-1.8-2.9z"/>
          <path d="M10 20.5a2.15 2.15 0 0 0 4 0z"/>
        </svg>
        <span class="badge">4</span>
      </a>
      <span class="belllabel" >Message</span>
    </div>
  </header>



<!-- ========= BANNER (aerial campus scene) ========= -->

<div class="slider">

<div class="track">


<div class="slide">
<img loading="lazy" src="https://rinbpazntachmfqmwedo.supabase.co/storage/v1/object/public/Hut9/images-6.jpeg">

<div class="caption">
DeepSeek has already raised about $7.4 billion in its first external funding round, with the company valued at roughly $50–52 billion.
</div>

</div>



<div class="slide">
<img loading="lazy" src="https://rinbpazntachmfqmwedo.supabase.co/storage/v1/object/public/Hut9/images-19.jpeg">

<div class="caption">
OpenAI closed a record $122 billion funding
round in March 2026 at an $852 billion post-money valuation. OpenAI itself confirmed the figures.
</div>

</div>



<div class="slide">
<img loading="lazy" src="https://rinbpazntachmfqmwedo.supabase.co/storage/v1/object/public/Hut9/images-4.jpeg">

<div class="caption">
AI competition is becoming global: OpenAI, Anthropic, Google, Meta, Nvidia and Chinese labs such as DeepSeek are racing on capability and cost.
</div>

</div>



<div class="slide">
<img loading="lazy" src="https://rinbpazntachmfqmwedo.supabase.co/storage/v1/object/public/Hut9/images-20.jpeg">

<div class="caption">
OpenAI is still privately held, so there is currently no ordinary OpenAI/ChatGPT stock ticker that you can buy on a public exchange.
</div>

</div>



<!-- duplicate first image for endless loop -->

<div class="slide">
<img loading="lazy" src="https://rinbpazntachmfqmwedo.supabase.co/storage/v1/object/public/Hut9/images-5.jpeg">

<div class="caption">
Big tech companies have signaled AI spending won't slow down, with combined outlays set to surpass $730 billion this year
</div>

</div>


</div>

</div>





  <!-- ========= STAT CARDS ========= -->
  <section class="stats">
    <div class="card"><div class="num" id="total-deposited">—</div><div class="lab">Deposit details</div></div>
    <div class="card"><div class="num" id="res-new-amount">—</div> <div class="lab" >Crypto Income</div></div>
    <div class="card"><div class="num" id="aiinocu">—</div><div class="lab">AI Income</div></div>
    <div class="card"><div class="num">UGX 5,000.00</div><div class="lab">Reward & Bonus</div></div>
  </section>
  <p style="color:#a4b4c2;font-size:12px;padding:0 12px">Financial totals are not connected. The member count is simulated.</p>
  <section class="stats3" style="margin-bottom: 20px;">
    <div class="card"><div class="num"  id="num" style="color: white;">0</div><div class="lab">Active Members</div></div>
    <div class="card"><div class="num" style="color: white;">$ 1.9 M</div><div class="lab">Total Withdraw</div></div>
    <div class="card"><div class="num" style="color: white;">$ 501.2 K</div><div class="lab">Total Deposit</div></div>
  </section>

<!-- ========= MESSAGE PANEL ========= -->
<div class="message-box">
  <div class="header">
      <h2>Message</h2>
      <a href="{{CHATS_URL}}">More</a>
  </div>

  <div class="items">
    <div class="word-list">
      <!-- Added IDs to each item -->
      <div class="ite" id="msg-machine">
          <div class="text">1: Product Description</div>
          <div class="dot"></div>
      </div>

      <div class="ite" id="msg-invite">
          <div class="text">2: Why AIVI?</div>
          <div class="dot"></div>
      </div>

      <div class="ite" id="msg-team">
          <div class="text">3: Fund Overview</div>
          <div class="dot"></div>
      </div>

      <div class="ite" id="msg-vip">
          <div class="text">4: Country Allocation</div>
          <div class="dot"></div>
      </div>

      <div class="ite" id="msg-salary">
          <div class="text">5: Important Risk Information</div>
          <div class="dot"></div>
      </div>
    </div>
  </div>

  <div class="bottom">
      <a class="arrow" href="{{CHATS_URL}}"><div class="chevron-icon">
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#2ab1f5" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
      <polyline points="17 18 12 13 7 18"></polyline>
      <polyline points="17 11 12 6 7 11"></polyline>
    </svg>
      </div></a>

  </div>
</div>

<!-- ========= FULL SCREEN POPUP ========= -->
<div id="fullscreen-popup" class="popup-overlay">
  <div class="popup-content">
      <!-- The X close button -->
      <span id="close-popup" class="close-btn">&times;</span>

      <!-- The header that changes dynamically -->
      <h2 id="popup-title">Message Title</h2>

      <!-- The text box area -->

    <div id="popup-textbox" class="popup-textarea"></div>
  </div>
</div>
  <!-- ========= BOTTOM NAV ========= -->
  <!-- bottom navigation is supplied by the shared component -->
    <div style="padding-bottom: 75px;"></div>

  </div>
`;
