# Auth-Gated App Testing Playbook (Emergent Google Auth)

## Step 1 — Create Test User & Session (MongoDB)
```
mongosh --eval "
use('test_database');
var userId = 'test-user-' + Date.now();
var sessionToken = 'test_session_' + Date.now();
db.users.insertOne({user_id: userId, email: 'test.user.'+Date.now()+'@example.com', name: 'Test User', picture: 'https://via.placeholder.com/150', created_at: new Date()});
db.user_sessions.insertOne({user_id: userId, session_token: sessionToken, expires_at: new Date(Date.now()+7*24*60*60*1000), created_at: new Date()});
print('Session token: '+sessionToken); print('User ID: '+userId);"
```

## Step 2 — Backend
```
curl -X GET "$API/api/auth/me" -H "Authorization: Bearer <TOKEN>"
curl -X GET "$API/api/profile/me" -H "Authorization: Bearer <TOKEN>"
```

## Step 3 — Browser
Set httpOnly cookie `session_token`, then navigate to `/dashboard` — should NOT redirect to `/login`.

## Checklist
- [ ] users collection has `user_id` (custom UUID), not `_id`
- [ ] user_sessions.user_id matches users.user_id
- [ ] All queries use `{"_id": 0}` projection
- [ ] `/api/auth/me` returns user data with 200
- [ ] Dashboard loads without redirect
- [ ] Profiles are linked to user_id
