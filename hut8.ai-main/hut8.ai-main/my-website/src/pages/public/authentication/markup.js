export const authenticationMarkup = `<div id="authPage">


  <div class="auth-card">
    <h1 class="auth-title">Welcome</h1>
    <p class="auth-sub">Create an account or sign in.</p>

    <div class="auth-tabs">
      <button id="authTabSignup" class="auth-active" type="button">Sign Up</button>
      <button id="authTabLogin" type="button">Log In</button>
    </div>

    <!-- SIGNUP -->
    <form id="authSignupForm" class="auth-form">
      <div class="auth-field">
        <label for="authSName">Phone Number</label>
        <input type="text" id="authSName" placeholder="Your phone number is required" required>
      </div>

      <div class="auth-field">
        <label for="authSpass">Password</label>
        <input type="password" id="authSpass" placeholder="Type in your password" required>
      </div>

      <div class="auth-field">
        <label for="authSPass">Retype Password</label>
        <input type="password" id="authSPass" placeholder="Confirm your password" required>
      </div>

      <div class="auth-field">
        <label for="authSCaptcha">Verify you are not a robot</label>
        <div class="auth-captcha">
          <span class="auth-code" id="authSCode"></span>
          <input type="text" id="authSCaptcha" placeholder="Type the code" required>
          <button type="button" class="auth-refresh" title="New code" data-refresh-code="authSCode">↻</button>
        </div>
      </div>

      <button class="auth-btn" type="submit">Sign Up</button>
      <div class="auth-msg" id="authSMsg"></div>
    </form>

    <!-- LOGIN -->
<!-- LOGIN -->
<form id="authLoginForm" class="auth-form auth-hidden">

  <div class="auth-field">
    <label for="authLEmail">Phone Number</label>
    <input
      type="text"
      id="authLEmail"
      placeholder="Your phone number"
      required
    >
  </div>

  <div class="auth-field">
    <label for="authLPass">Password</label>
    <input
      type="password"
      id="authLPass"
      placeholder="Your password"
      required
    >
  </div>

  <div class="auth-field">
    <label for="authLCaptcha">Verify you are not a robot</label>

    <div class="auth-captcha">
      <span class="auth-code" id="authLCode"></span>

      <input
        type="text"
        id="authLCaptcha"
        placeholder="Type the code"
        required
      >

      <button
        type="button"
        class="auth-refresh"
        title="New code"
        data-refresh-code="authLCode"
      >↻</button>
    </div>
  </div>

  <button class="auth-btn" type="submit">
    Log In
  </button>

  <a class="auth-forgot" href="#">
    Forgot password?
  </a>

  <div class="auth-msg" id="authLMsg"></div>

</form>

    <div class="auth-switch" id="authSwitchText">
      Already have an account? <a id="authToLogin">Log in</a>
    </div>
  </div>
</div>`;
