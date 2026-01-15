# Authentication Issue - 401 Unauthorized

## 🔍 Problem Analysis

You're getting a 401 "User not authenticated" error wrapped in a 400 Bad Request when accessing `/api/rawMaterials`.

### Error Details:
```json
{
  "path": "/api/rawMaterials",
  "error": "Bad Request",
  "message": "401 UNAUTHORIZED \"User not authenticated\"",
  "timestamp": "2026-01-15T11:08:39.416166566",
  "status": 400
}
```

---

## 🎯 Root Causes (Possible)

### 1. **Token Not Present**
- User not logged in
- Token was never saved after login
- Token key mismatch

### 2. **Token Expired**
- JWT token has expired
- Backend rejects expired tokens

### 3. **Token Format Issue**
- Token not sent with "Bearer " prefix
- Wrong header name
- Token corrupted

### 4. **Backend Configuration**
- Backend expecting different header format
- CORS issue preventing header from being sent
- Backend JWT validation failing

---

## 🔧 Debugging Steps

### Step 1: Check if Token Exists

Open browser console and run:
```javascript
localStorage.getItem('access_token')
```

**Expected Result:**
- Should show a JWT token string (e.g., "eyJhbGci...")
- If `null`, user is not logged in

### Step 2: Check Token Payload

```javascript
const token = localStorage.getItem('access_token');
if (token) {
  const payload = JSON.parse(atob(token.split('.')[1]));
  console.log('Token Payload:', payload);
  console.log('Expires:', new Date(payload.exp * 1000));
  console.log('Is Expired:', Date.now() > payload.exp * 1000);
}
```

**Check:**
- ✅ Token should not be expired
- ✅ Token should have `exp` field
- ✅ Token should have `role` or `authorities` field

### Step 3: Check Network Tab

1. Open DevTools → Network tab
2. Try to access raw materials
3. Click on the `/api/rawMaterials` request
4. Check **Headers** tab

**Look for:**
```
Request Headers:
  Authorization: Bearer eyJhbGci...
```

**If missing:**
- Token not being sent
- Interceptor not working

**If present but still 401:**
- Token is invalid
- Backend JWT validation failing

### Step 4: Test Login Flow

1. Logout completely
2. Login again with valid credentials
3. Check console for logs from interceptor:
```
🔐 Auth Interceptor: { url: ..., hasToken: true, token: "..." }
✅ Authorization header added
```

---

## ✅ Fixes Applied

### 1. Enhanced Auth Interceptor with Debugging

Added console logging to track:
- Whether token exists
- If Authorization header is added
- HTTP errors with details

### 2. Console Logs to Watch

After rebuild, check console for:

**When accessing raw materials:**
```
🔐 Auth Interceptor: {
  url: "http://localhost:8080/api/rawMaterials",
  hasToken: true,  ← Should be true
  token: "eyJhbGci..."  ← Should show token
}
✅ Authorization header added  ← Should appear
```

**If error occurs:**
```
❌ HTTP Error: {
  status: 400,
  message: "...",
  url: "http://localhost:8080/api/rawMaterials"
}
```

---

## 🔍 Common Issues & Solutions

### Issue 1: Token Not Found
**Symptom:** `hasToken: false` in console

**Solution:**
1. Check if user is logged in
2. Verify login saves token:
```typescript
// In auth.service.ts login method
if (response && response.accessToken) {
  this.saveToken(response.accessToken); // ← Should be called
}
```

### Issue 2: Token Key Mismatch
**Symptom:** Token exists but not retrieved

**Check:**
```javascript
// Should match environment.ts
localStorage.getItem('access_token')  // ✅ Correct
localStorage.getItem('auth_token')    // ❌ Wrong key
```

### Issue 3: Token Expired
**Symptom:** Token exists but backend rejects it

**Solution:**
1. Login again to get fresh token
2. Implement token refresh logic
3. Check token expiration before requests

### Issue 4: Backend Expects Different Format
**Symptom:** Token sent but backend doesn't recognize it

**Check Backend:**
```java
// Spring Security expects:
Authorization: Bearer <token>

// If your backend expects different format:
Authorization: <token>
// or
X-Auth-Token: <token>
```

**Update interceptor if needed:**
```typescript
authReq = req.clone({
  setHeaders: {
    Authorization: `Bearer ${token}` // ← Standard format
  }
});
```

---

## 🧪 Testing Checklist

### ✅ Pre-Test Verification

1. **Backend is running**
   ```bash
   # Check if backend is accessible
   curl http://localhost:8080/api/auth/login
   ```

2. **User is logged in**
   ```javascript
   // In browser console
   console.log('Token:', localStorage.getItem('access_token'));
   ```

3. **Token is valid**
   ```javascript
   const token = localStorage.getItem('access_token');
   const payload = JSON.parse(atob(token.split('.')[1]));
   console.log('Expires:', new Date(payload.exp * 1000));
   console.log('Is Valid:', Date.now() < payload.exp * 1000);
   ```

### ✅ Test Procedure

1. **Clear all data**
   ```javascript
   localStorage.clear();
   ```

2. **Fresh login**
   - Navigate to `/login`
   - Enter credentials: `admin@test.com` / `0000`
   - Watch console for token save

3. **Check token saved**
   ```javascript
   localStorage.getItem('access_token')
   // Should return JWT string
   ```

4. **Navigate to raw materials**
   - Go to `/procurement/raw-materials`
   - Watch console for interceptor logs
   - Check Network tab for Authorization header

5. **Verify request**
   - Open DevTools → Network
   - Look for `/api/rawMaterials` request
   - Check Headers tab:
     ```
     Authorization: Bearer eyJhbGci...
     ```

---

## 🔒 Backend Verification

### Check Spring Security Configuration

Your backend should accept JWT tokens in Authorization header:

```java
@Configuration
@EnableWebSecurity
public class SecurityConfig {
    
    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            .addFilterBefore(
                jwtAuthenticationFilter(), 
                UsernamePasswordAuthenticationFilter.class
            );
        return http.build();
    }
}
```

### Verify JWT Filter

```java
public class JwtAuthenticationFilter extends OncePerRequestFilter {
    
    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain) throws ServletException, IOException {
        
        String authHeader = request.getHeader("Authorization");
        
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            String token = authHeader.substring(7);
            // Validate token
            // Set authentication
        }
        
        filterChain.doFilter(request, response);
    }
}
```

---

## 🎯 Quick Fix Commands

### Clear Cache and Restart
```bash
# Terminal 1: Stop backend, rebuild
cd <backend-project>
./mvnw clean
./mvnw spring-boot:run

# Terminal 2: Rebuild frontend
ng build --configuration development
ng serve

# Browser: Clear cache and login again
```

### Test with cURL
```bash
# 1. Login and get token
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@test.com","password":"0000"}'

# Response: {"accessToken":"eyJhbGci..."}

# 2. Use token to access raw materials
curl -X GET http://localhost:8080/api/rawMaterials \
  -H "Authorization: Bearer <paste-token-here>"

# Should return 200 OK with materials list
```

---

## 🎉 Next Steps

1. **Build the project**
   ```bash
   ng build --configuration development
   ng serve
   ```

2. **Open browser console**
   - Press F12
   - Go to Console tab

3. **Fresh login**
   - Navigate to `/login`
   - Login with valid credentials
   - Watch for token save confirmation

4. **Navigate to raw materials**
   - Go to `/procurement/raw-materials`
   - Watch console for interceptor logs

5. **Check the logs**
   ```
   🔐 Auth Interceptor: { url: ..., hasToken: true, ... }
   ✅ Authorization header added
   ```

6. **If still failing**
   - Share the console output
   - Check Network tab headers
   - Verify backend logs

---

## 📊 Status

**Changes Made:**
- ✅ Enhanced auth interceptor with debug logging
- ✅ Added token presence check
- ✅ Added authorization header confirmation
- ✅ Added HTTP error logging

**Next Action:**
- 🔍 Test with fresh login
- 🔍 Check console logs
- 🔍 Verify Authorization header in Network tab

---

**Build and test to see the debug logs!** 🚀

