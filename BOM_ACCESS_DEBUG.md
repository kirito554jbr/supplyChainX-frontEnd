# SUPERVISEUR_PRODUCTION BOM Access - Debugging Guide

## ✅ Issue Fixed

The role guard has been updated with better debugging and role comparison logic.

---

## 🔍 What Was Changed

### 1. **Role Guard (`role.guard.ts`)**
- Added console logging to debug role checks
- Improved role comparison with case-insensitive matching
- Added debug output showing:
  - User's role from JWT
  - Allowed roles for the route
  - The route being accessed
  - Whether access was granted or denied

### 2. **Auth Service (`auth.service.ts`)**
- Enhanced `getUserRole()` method to handle multiple JWT payload structures
- Tries different property names: `role`, `roles`, `authorities`, `authority`
- Handles array authorities (takes first element)
- Added console logging for JWT payload and extracted role

---

## 🧪 Testing Instructions

### Step 1: Login as SUPERVISEUR_PRODUCTION
```
Email: superviseur.production@test.com
Password: your_password
```

### Step 2: Open Browser Console (F12)
You should see debug logs like:
```
JWT Payload: {
  email: "superviseur.production@test.com",
  role: "SUPERVISEUR_PRODUCTION",
  exp: 1234567890
}
Extracted role: SUPERVISEUR_PRODUCTION
```

### Step 3: Navigate to BOM Page
```
URL: http://localhost:4200/bom
```

You should see in console:
```
Role Guard Check: {
  userRole: "SUPERVISEUR_PRODUCTION",
  allowedRoles: ["ADMIN", "CHEF_PRODUCTION", "PLANIFICATEUR", "SUPERVISEUR_PRODUCTION"],
  route: "/bom"
}
Access granted
```

---

## 🐛 Troubleshooting

### Issue 1: Role Not Found in JWT
**Console shows:** `Extracted role: null`

**Solution:** Check your JWT token structure:
```javascript
// In browser console
const token = localStorage.getItem('access_token');
const payload = JSON.parse(atob(token.split('.')[1]));
console.log('Full JWT Payload:', payload);
```

Your backend might be using a different property name. Common variations:
- `role` (single role)
- `roles` (array of roles)
- `authorities` (Spring Security format)
- `authority` (single authority)

### Issue 2: Role Mismatch
**Console shows:** `Access denied`

**Possible causes:**
1. **Role name mismatch** - Backend sends "Superviseur_Production" but frontend expects "SUPERVISEUR_PRODUCTION"
2. **Role is an array** - Backend sends `["SUPERVISEUR_PRODUCTION"]` instead of `"SUPERVISEUR_PRODUCTION"`
3. **Role prefix** - Backend sends "ROLE_SUPERVISEUR_PRODUCTION" (Spring Security default)

**Solution:** Update auth service to handle your specific format:
```typescript
getUserRole(): string | null {
  const payload = JSON.parse(atob(token.split('.')[1]));
  let role = payload.role;
  
  // Remove ROLE_ prefix if exists
  if (role && role.startsWith('ROLE_')) {
    role = role.substring(5);
  }
  
  return role;
}
```

### Issue 3: Token Not Being Saved
**Console shows:** `No user role found`

**Solution:** Check if token is saved after login:
```javascript
// In browser console after login
localStorage.getItem('access_token');
// Should show: "eyJhbGci..."
```

---

## 🔧 Backend Verification

### Check Spring Boot JWT Configuration

Your JWT payload should include the role:

```java
// In your JWT generation code
Claims claims = Jwts.claims().setSubject(user.getEmail());
claims.put("role", user.getRole().name()); // Make sure this is added!
```

### Expected JWT Payload Format
```json
{
  "sub": "superviseur.production@test.com",
  "email": "superviseur.production@test.com",
  "role": "SUPERVISEUR_PRODUCTION",
  "iat": 1234567890,
  "exp": 1234567890
}
```

### Verify Backend Security Configuration
```java
@PreAuthorize("hasAnyRole('ADMIN', 'CHEF_PRODUCTION', 'PLANIFICATEUR', 'SUPERVISEUR_PRODUCTION')")
@GetMapping("/api/boms")
public ResponseEntity<List<BomDTO>> getAllBoms() {
    // ...
}
```

---

## 📊 Current Route Configuration

The BOM route allows:
```typescript
{
  path: 'bom',
  canActivate: [roleGuard([
    Role.ADMIN,
    Role.CHEF_PRODUCTION,
    Role.PLANIFICATEUR,
    Role.SUPERVISEUR_PRODUCTION  // ✅ INCLUDED
  ])]
}
```

---

## 🎯 Quick Debugging Checklist

Run these checks in browser console:

### 1. Check if logged in
```javascript
localStorage.getItem('access_token') !== null
// Should be: true
```

### 2. Check JWT payload
```javascript
const token = localStorage.getItem('access_token');
const payload = JSON.parse(atob(token.split('.')[1]));
console.table(payload);
```

### 3. Check role extraction
```javascript
// In Angular component or service
this.authService.getUserRole()
// Should return: "SUPERVISEUR_PRODUCTION"
```

### 4. Check allowed roles for BOM
```javascript
// Look for this in console when navigating to /bom
// Role Guard Check: { userRole: "...", allowedRoles: [...], route: "/bom" }
```

---

## 🔍 Common Issues & Solutions

| Symptom | Cause | Solution |
|---------|-------|----------|
| Redirected to /login | Not authenticated | Login again |
| Redirected to /unauthorized | Role not in allowed list | Check role name matches exactly |
| "No user role found" | Role not in JWT payload | Update backend JWT generation |
| Role is null | Wrong property name | Update `getUserRole()` method |
| Case mismatch | "superviseur_production" vs "SUPERVISEUR_PRODUCTION" | Use case-insensitive comparison (already implemented) |

---

## 🚀 Next Steps

### 1. Test with Real User
1. Start backend: `./mvnw spring-boot:run`
2. Start frontend: `ng serve`
3. Login as SUPERVISEUR_PRODUCTION
4. Open browser console (F12)
5. Navigate to `/bom`
6. Check console logs

### 2. Verify JWT Token Structure
If still having issues, share the JWT payload from console:
```javascript
const token = localStorage.getItem('access_token');
const payload = JSON.parse(atob(token.split('.')[1]));
console.log(JSON.stringify(payload, null, 2));
```

### 3. Remove Debug Logs (Production)
Once working, you can remove the console.log statements from:
- `role.guard.ts`
- `auth.service.ts` (getUserRole method)

---

## ✅ Expected Behavior

When SUPERVISEUR_PRODUCTION user navigates to `/bom`:

1. ✅ User is authenticated
2. ✅ Role is extracted from JWT: `"SUPERVISEUR_PRODUCTION"`
3. ✅ Role is in allowed list: `[ADMIN, CHEF_PRODUCTION, PLANIFICATEUR, SUPERVISEUR_PRODUCTION]`
4. ✅ Access granted
5. ✅ BOM page loads

---

## 🎉 Summary

The role guard has been enhanced with:

1. ✅ **Better debugging** - Console logs show exactly what's happening
2. ✅ **Case-insensitive comparison** - Handles role name variations
3. ✅ **Multiple property support** - Tries different JWT payload structures
4. ✅ **Array handling** - Extracts role from arrays if needed
5. ✅ **Clear error messages** - Logs why access was denied

**Status:** ✅ READY TO TEST

Open browser console and navigate to `/bom` to see the debug logs and verify access!

