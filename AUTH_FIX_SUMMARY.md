# Quick Fix: 401 Unauthorized Error

## 🔍 Problem
Getting "User not authenticated" error when accessing `/api/rawMaterials`

## ✅ Solution Applied

### Enhanced Auth Interceptor with Debug Logging

I've added comprehensive logging to the auth interceptor to help diagnose the issue.

---

## 🧪 How to Test

### 1. Start the Application
```bash
ng serve
```

### 2. Open Browser Console (F12)
Press F12 to open DevTools and go to the Console tab

### 3. Login Fresh
1. Navigate to `http://localhost:4200/login`
2. Login with: `admin@test.com` / `0000`
3. Watch the console

### 4. Navigate to Raw Materials
1. Go to `/procurement/raw-materials`
2. Watch the console logs

---

## 📊 What to Look For

### ✅ If Working Correctly:
```
🔐 Auth Interceptor: {
  url: "http://localhost:8080/api/rawMaterials",
  hasToken: true,
  token: "eyJhbGci..."
}
✅ Authorization header added
```

### ❌ If Token Missing:
```
🔐 Auth Interceptor: {
  url: "http://localhost:8080/api/rawMaterials",
  hasToken: false,
  token: "No token"
}
⚠️ No token found, request sent without authentication
```

**Fix:** Login again

### ❌ If Token Expired:
```
✅ Authorization header added
❌ HTTP Error: {
  status: 401,
  message: "...",
  url: "http://localhost:8080/api/rawMaterials"
}
🔒 Authentication error, redirecting to login
```

**Fix:** Login again to get fresh token

---

## 🔧 Manual Token Check

Open browser console and run:

### Check if token exists:
```javascript
localStorage.getItem('access_token')
```

### Check token payload:
```javascript
const token = localStorage.getItem('access_token');
if (token) {
  const payload = JSON.parse(atob(token.split('.')[1]));
  console.log('Payload:', payload);
  console.log('Expires:', new Date(payload.exp * 1000));
  console.log('Expired?', Date.now() > payload.exp * 1000);
}
```

### Clear token and login again:
```javascript
localStorage.clear();
// Then navigate to /login
```

---

## 🎯 Most Likely Causes

1. **Not Logged In** - Token doesn't exist
   - Solution: Login at `/login`

2. **Token Expired** - Token exists but expired
   - Solution: Login again

3. **Wrong Token Key** - Token saved with different key
   - Solution: Check `environment.ts` → `tokenStorageKey`

4. **Backend Issue** - Backend not accepting token
   - Solution: Check backend logs and JWT configuration

---

## 📋 Quick Troubleshooting

| Symptom | Cause | Fix |
|---------|-------|-----|
| `hasToken: false` | No token in localStorage | Login again |
| `hasToken: true` + 401 | Token expired or invalid | Login again |
| `hasToken: true` + 400 | Backend issue | Check backend logs |
| No console logs | Interceptor not working | Check app.config.ts |

---

## 🚀 Next Steps

1. ✅ **Build complete** - New code is compiled
2. 🔄 **Run `ng serve`** - Start the dev server
3. 🔍 **Open console** - Press F12
4. 🔐 **Fresh login** - Login at `/login`
5. 📊 **Check logs** - Look for interceptor debug output
6. 🎯 **Navigate** - Go to raw materials page
7. 📝 **Report** - Share console output if still failing

---

**The interceptor now logs everything - you'll see exactly what's happening!** 🎯

