const accounts = {
  "123456": { pin: "1111", balance: 500000 },
  "654321": { pin: "2222", balance: 1000000 }
};

const currentSession = {
  accountNumber: null,
  isAuthenticated: false
};

const SESSION_TIMEOUT = 30 * 1000;
let sessionTimer = null;

function startSessionTimer() {
  clearTimeout(sessionTimer);

  sessionTimer = setTimeout(() => {
    logout("Session expired. Please login again.");
  }, SESSION_TIMEOUT);
}

// mock async
function login(accountNumber, pin, callback) {
  setTimeout(() => {
    const account = accounts[accountNumber];

    if (!account) {
      callback("Account not found", null);
      return;
    }

    if (account.pin !== pin) {
      callback("Invalid PIN", null);
      return;
    }

    showLogin(false);
    startSessionTimer();

    callback(null, "Login successfully");
  }, 1000);
}

function logout(reason = "Logged out") {
  clearTimeout(sessionTimer);

  currentSession.accountNumber = null;
  currentSession.isAuthenticated = false;

  document.getElementById("loginForm").reset();
  document.getElementById("result").textContent = reason;

  showLogin(true);
}

function showLogin(show = true) {
  document.getElementById("loginForm").style.display = show ? "block" : "none";
  document.getElementById("atmActions").style.display = show ? "none" : "block";
}

document.getElementById("loginForm").addEventListener("submit", function (e) {
  e.preventDefault();

  const accountNumber = document.getElementById("accountNumber").value;
  const pin = document.getElementById("pin").value;
  const result = document.getElementById("result");

  result.textContent = "Authenticating...";

  login(accountNumber, pin, (error, message) => {
    if (error) {
      result.textContent = error;
    } else {
      currentSession.accountNumber = accountNumber;
      currentSession.isAuthenticated = true;

      document.getElementById("atmActions").style.display = "block";
      result.textContent = message;
    }
  })
});

document.getElementById("logoutBtn").addEventListener("click", function (e) {
  e.preventDefault();

  logout("You have logged out");
})

document.getElementById("checkBalanceBtn").addEventListener("click", function (e) {
  e.preventDefault();

  if (!currentSession.isAuthenticated) return;

  startSessionTimer();
  const balance = accounts[currentSession.accountNumber].balance;
  document.getElementById("result").textContent = `Your balance is Rp ${balance.toLocaleString()}`;
});

document.getElementById("depositForm").addEventListener("submit", function (e) {
  e.preventDefault();

  if (!currentSession.isAuthenticated) return;

  startSessionTimer();
  const amount = Number(document.getElementById("depositAmount").value);
  const currentAccount = accounts[currentSession.accountNumber];
  const result = document.getElementById("result");

  if (amount < 0) {
    result.textContent = "Invalid amount";
    return;
  }

  currentAccount.balance += amount

  result.textContent = `Your balance is Rp ${currentAccount.balance.toLocaleString()}`;
});

document.getElementById("withdrawForm").addEventListener("submit", function (e) {
  e.preventDefault();

  if (!currentSession.isAuthenticated) return;

  startSessionTimer();
  const amount = Number(document.getElementById("withdrawAmount").value);
  const currentAccount = accounts[currentSession.accountNumber];
  const result = document.getElementById("result");

  if (amount < 0) {
    result.textContent = "Invalid amount";
    return;
  }

  if (currentAccount.balance < amount) {
    result.textContent = "Insufficient balance";
    return;
  }

  currentAccount.balance -= amount

  result.textContent = `Your balance is Rp ${currentAccount.balance.toLocaleString()}`;
});
