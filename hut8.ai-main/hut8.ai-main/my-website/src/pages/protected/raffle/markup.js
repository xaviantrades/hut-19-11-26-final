export const raffleMarkup = `



<!-- =========================================
     LUCKY NUMBER DRAW TIMER
========================================= -->

<div class="lucky-draw-box">

    <div class="draw-title">
        🍀 LUCKY NUMBER
    </div>

    <div class="draw-subtitle">
        Next lucky number reveal at 7:00 PM (simulated on this device)
    </div>

    <!-- COUNTDOWN -->
    <div class="countdown" id="luckyCountdown">
        02:00:00
    </div>

    <div class="countdown-label">
        TIME UNTIL DRAW
    </div>

    <!-- CURRENT / LAST NUMBER -->
    <div class="lucky-result">

        <div class="result-label">
            LAST LUCKY NUMBER
        </div>

        <div class="lucky-number" id="lastLuckyNumber">
            ----
        </div>

    </div>

    <!-- DRAW STATUS -->
    <div class="draw-status" id="drawStatus">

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

<!-- =========================
     RAFFLE CARD PACK
========================= -->

<div class="card-pack" id="cardPack">

    <!-- CARD 1 -->
    <div class="raffle-card" data-number="0001">
        <div class="card-inner">

            <div class="card-front">
                <span class="card-label">RAFFLE</span>
            </div>

            <div class="card-back red">
                <span class="card-symbol symbol-top">♥</span>
                <div class="card-number">0001</div>
                <span class="card-symbol symbol-bottom">♥</span>

                <button class="buy-btn">
                    BUY
                </button>
            </div>

        </div>
    </div>


    <!-- CARD 2 -->
    <div class="raffle-card" data-number="0002">
        <div class="card-inner">

            <div class="card-front">
                <span class="card-label">RAFFLE</span>
            </div>

            <div class="card-back">
                <span class="card-symbol symbol-top">♠</span>
                <div class="card-number">0002</div>
                <span class="card-symbol symbol-bottom">♠</span>

                <button class="buy-btn">BUY</button>
            </div>

        </div>
    </div>


    <!-- CARD 3 -->
    <div class="raffle-card" data-number="0003">
        <div class="card-inner">

            <div class="card-front">
                <span class="card-label">RAFFLE</span>
            </div>

            <div class="card-back red">
                <span class="card-symbol symbol-top">♦</span>
                <div class="card-number">0003</div>
                <span class="card-symbol symbol-bottom">♦</span>

                <button class="buy-btn">BUY</button>
            </div>

        </div>
    </div>


    <!-- CARD 4 -->
    <div class="raffle-card" data-number="0004">
        <div class="card-inner">

            <div class="card-front">
                <span class="card-label">RAFFLE</span>
            </div>

            <div class="card-back">
                <span class="card-symbol symbol-top">♣</span>
                <div class="card-number">0004</div>
                <span class="card-symbol symbol-bottom">♣</span>

                <button class="buy-btn">BUY</button>
            </div>

        </div>
    </div>


    <!-- CARD 5 -->
    <div class="raffle-card" data-number="0005">
        <div class="card-inner">

            <div class="card-front">
                <span class="card-label">RAFFLE</span>
            </div>

            <div class="card-back red">
                <span class="card-symbol symbol-top">♥</span>
                <div class="card-number">0005</div>
                <span class="card-symbol symbol-bottom">♥</span>

                <button class="buy-btn">BUY</button>
            </div>

        </div>
    </div>


    <!-- CARD 6 -->
    <div class="raffle-card" data-number="0006">
        <div class="card-inner">

            <div class="card-front">
                <span class="card-label">RAFFLE</span>
            </div>

            <div class="card-back">
                <span class="card-symbol symbol-top">♠</span>
                <div class="card-number">0006</div>
                <span class="card-symbol symbol-bottom">♠</span>

                <button class="buy-btn">BUY</button>
            </div>

        </div>
    </div>


    <!-- CARD 7 -->
    <div class="raffle-card" data-number="0007">
        <div class="card-inner">

            <div class="card-front">
                <span class="card-label">RAFFLE</span>
            </div>

            <div class="card-back red">
                <span class="card-symbol symbol-top">♦</span>
                <div class="card-number">0007</div>
                <span class="card-symbol symbol-bottom">♦</span>

                <button class="buy-btn">BUY</button>
            </div>

        </div>
    </div>


    <!-- CARD 8 -->
    <div class="raffle-card" data-number="0008">
        <div class="card-inner">

            <div class="card-front">
                <span class="card-label">RAFFLE</span>
            </div>

            <div class="card-back">
                <span class="card-symbol symbol-top">♣</span>
                <div class="card-number">0008</div>
                <span class="card-symbol symbol-bottom">♣</span>

                <button class="buy-btn">BUY</button>
            </div>

        </div>
    </div>


    <!-- CARD 9 -->
    <div class="raffle-card" data-number="0009">
        <div class="card-inner">

            <div class="card-front">
                <span class="card-label">RAFFLE</span>
            </div>

            <div class="card-back red">
                <span class="card-symbol symbol-top">♥</span>
                <div class="card-number">0009</div>
                <span class="card-symbol symbol-bottom">♥</span>

                <button class="buy-btn">BUY</button>
            </div>

        </div>
    </div>


    <!-- CARD 10 -->
    <div class="raffle-card" data-number="0010">
        <div class="card-inner">

            <div class="card-front">
                <span class="card-label">RAFFLE</span>
            </div>

            <div class="card-back">
                <span class="card-symbol symbol-top">♠</span>
                <div class="card-number">0010</div>
                <span class="card-symbol symbol-bottom">♠</span>

                <button class="buy-btn">BUY</button>
            </div>

        </div>
    </div>


    <!-- CARD 11 -->
    <div class="raffle-card" data-number="0011">
        <div class="card-inner">

            <div class="card-front">
                <span class="card-label">RAFFLE</span>
            </div>

            <div class="card-back red">
                <span class="card-symbol symbol-top">♦</span>
                <div class="card-number">0011</div>
                <span class="card-symbol symbol-bottom">♦</span>

                <button class="buy-btn">BUY</button>
            </div>

        </div>
    </div>


    <!-- CARD 12 -->
    <div class="raffle-card" data-number="0012">
        <div class="card-inner">

            <div class="card-front">
                <span class="card-label">RAFFLE</span>
            </div>

            <div class="card-back">
                <span class="card-symbol symbol-top">♣</span>
                <div class="card-number">0012</div>
                <span class="card-symbol symbol-bottom">♣</span>

                <button class="buy-btn">BUY</button>
            </div>

        </div>
    </div>

</div>


<!-- =========================
     BUY POPUP
========================= -->

<div class="buy-popup" id="buyPopup">

    <div class="popup-box">

        <h3>Raffle Card Selected</h3>

        <div class="popup-number" id="selectedNumber">
            0000
        </div>

        <p>
            You selected raffle number
            <strong id="selectedText">0000</strong>
        </p>
      <p > For Just <strong>UGX 20,000</strong> buy this Raffle Card To stand a chance to Win <div style="
        display:inline-block;
        padding:1px 2px;
        font-size:30px;
        font-weight:600;
        color:#00e676;

    ">200,000 /=</div></p>
        <button class="popup-buy" id="confirmBuy">
            BUY THIS CARD
        </button>

        <button class="close-popup" id="closePopup">
            Cancel
        </button>

    </div>

</div>









<div style="padding-bottom: 37px;"></div>


      <!-- ========= BOTTOM NAV ========= -->
`;
