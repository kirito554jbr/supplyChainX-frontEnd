# Token Verification Test

Open your browser console and run these commands to check if the token is being sent:

## Step 1: Check if token exists
```javascript
const token = localStorage.getItem('access_token');
console.log('Token exists:', !!token);
console.log('Token:', token);
```

## Step 2: Check token payload
```javascript
if (token) {
  const parts = token.split('.');
  const payload = JSON.parse(atob(parts[1]));
  console.log('Payload:', payload);
  console.log('Role:', payload.role);
  console.log('Expires:', new Date(payload.exp * 1000));
  console.log('Is Expired:', Date.now() > payload.exp * 1000);
}
```

## Step 3: Test API call manually
```javascript
fetch('http://localhost:8080/api/rawMaterials', {
  headers: {
    'Authorization': `Bearer ${localStorage.getItem('access_token')}`
  }
})
.then(r => r.json())
.then(data => console.log('✅ Success:', data))
.catch(err => console.error('❌ Error:', err));
```

## Step 4: Check Network Tab
1. Open DevTools (F12)
2. Go to Network tab
3. Navigate to /procurement/raw-materials
4. Click on the "rawMaterials" request
5. Check Headers tab
6. Look for: `Authorization: Bearer eyJ...`

## Expected Output:
- ✅ Token should exist in localStorage
- ✅ Token should not be expired
- ✅ Authorization header should be in the request
- ✅ Backend should return 200 OK with materials list

## If Token Missing:
1. Login again at /login
2. Check if token is saved after login
3. Try accessing raw materials again

