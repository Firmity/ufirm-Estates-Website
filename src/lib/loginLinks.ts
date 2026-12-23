// src/lib/loginLinks.ts
//
// Single source of truth for the "Client Login" destination. It was previously
// hard-coded in four places (LoginDialog, NavBar mobile menu, Hamburger,
// Login dropdown), which is how they drift apart. Import this instead of
// pasting the URL. Pure constant: safe for server and client components.

export const CLIENT_LOGIN_URL = "https://admin.urest.in:8078/login/client";
