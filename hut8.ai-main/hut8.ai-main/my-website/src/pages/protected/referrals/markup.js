export const referralMarkup = `

    <div class="mobile-container">

        <!-- HEADER -->
        <div class="deposit-header">

            <button class="back-btn" data-action="back"></button>

            <div class="deposit-title">
                Invite & Earn
            </div>

        </div>

        <!-- MAIN DASHBOARD CARD -->
        <div class="card">

            <p class="header-subtitle">Build your team and earn daily commissions.
            Share your reffral LINK to Friend and Family and Enjoy  <span style="
    font-size: 15px;
    font-weight: 600;
    color: #00e676;
    letter-spacing: 0.5px;">UGX 5,000</span> per refferals made through your link</p>

            <div class="stats-grid">
                <div class="stat-box">
                    <div class="stat-label">Referral Balance</div>
                    <div class="stat-value money-text">UGX 0</div>
                </div>
                <div class="stat-box">
                    <div class="stat-label">Total Referrals</div>
                    <div class="stat-value">0</div>
                </div>
            </div>

            <div class="progress-container">
                <div class="progress-text">
                    <span>Reward Progress</span>
                    <span class="money-text">0 / 5 Users</span>
                </div>
                <div class="progress-track">
                    <div class="progress-fill"></div>
                </div>
                <p style="font-size: 0.75rem; color: #64748b; margin-top: 8px; text-align: center;">
                    Invite 5  friends to unlock a <strong>UGX 50,000</strong> bonus!
                </p>
            </div>

            <div class="link-box">
                <input type="text" class="link-input" id="referral-link" value="https://investinginai.online" readonly>
                <button class="copy-btn" id="copy-btn" data-action="copy">COPY</button>
            </div>

            <button class="share-btn" data-action="share">SHARE LINK</button>
        </div>

        <!-- HOW IT WORKS CARD -->
        <div class="card">
            <h2 class="section-title">How it works</h2>
            <ul class="steps-list">
                <li class="step-item">
                    <div class="step-number">1</div>
                    <div class="step-text">
                        <h4>Share your link</h4>
                        <p>Send your unique invite link to friends via WhatsApp, Telegram, or SMS.</p>
                    </div>
                </li>
                <li class="step-item">
                    <div class="step-number">2</div>
                    <div class="step-text">
                        <h4>Friends join & deposit</h4>
                        <p>When they register and make their first successful deposit using MTN or Airtel.</p>
                    </div>
                </li>
                <li class="step-item">
                    <div class="step-number">3</div>
                    <div class="step-text">
                        <h4>You earn commissions</h4>
                        <p>Get a direct percentage cut paid instantly to your available withdrawal balance.</p>
                    </div>
                </li>
            </ul>
        </div>

        <!-- LIVE EARNINGS TICKER CARD -->
        <div class="card">
            <h2 class="section-title">Recent Earnings (simulated)</h2>
            <div class="ticker-container" id="earnings-ticker">
                <!-- Javascript will inject items here -->
            </div>
        </div>

    </div>

`;
