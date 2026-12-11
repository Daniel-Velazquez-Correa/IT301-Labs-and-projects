const firebaseConfig = {
    apiKey: "AIzaSyCdi7yoFDuKzWByMu6LPOLDGJBp7qI4Sck",
    authDomain: "final-project-54f9e.firebaseapp.com",
    projectId: "final-project-54f9e",
    storageBucket: "final-project-54f9e.firebasestorage.app",
    messagingSenderId: "16012391916",
    appId: "1:16012391916:web:4e1f665c4aff1729467cc9",
    measurementId: "G-3JFQT8J502"
};

firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();

const loginForm = document.getElementById('login-form');
const email = document.getElementById('login-email');
const password = document.getElementById('login-password');
const loginButton = document.getElementById('login-button');
const loginMessage = document.getElementById('login-message');

auth.signOut();

auth.onAuthStateChanged(function (user) {
    if (user) {
        window.location.href = 'application.html';
    }
});

function getErrorText(code) {
    if (code === 'auth/invalid-email') {
        return 'That email address is not valid.';
    } else if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
        return 'Incorrect email or password.';
    } else if (code === 'auth/too-many-requests') {
        return 'Too many attempts. Please wait a moment and try again.';
    } else {
        return 'Something went wrong. Please try again.';
    }
}

loginForm.addEventListener('submit', async function (event) {
    event.preventDefault();

    const emailValue = email.value.trim();
    const passwordValue = password.value;

    if (emailValue === '' || passwordValue === '') {
        loginMessage.className = 'error';
        loginMessage.textContent = 'Enter both an email and a password.';
        return;
    }

    loginButton.disabled = true;

    try {
        await auth.signInWithEmailAndPassword(emailValue, passwordValue);
        loginMessage.className = 'success';
        loginMessage.textContent = 'Success! Loading your applications...';
        window.location.href = 'application.html';
    } catch (error) {
        console.error('Firebase error:', error);
        loginMessage.className = 'error';
        loginMessage.textContent = getErrorText(error.code);
        loginButton.disabled = false;
    }
});
