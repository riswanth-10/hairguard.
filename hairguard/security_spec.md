# HAIRGUARD Security Specification & Dirty Dozen Audit

## Data Invariants
1. **Product Catalog (`/products/{productId}`)**: Publicly readable for browsing, strictly writable only by verified administrators (`isAdmin()`). Prices must be positive numbers (`> 0 && <= 500000`), stock non-negative (`>= 0 && <= 100000`), features bounded (`<= 12`).
2. **Pre-Order Reservations (`/orders/{orderId}`)**: Only signed-in, email-verified users may create an order with `userId == request.auth.uid`, initial `status == 'pending'`, and server-verified `createdAt == request.time`. Users may read only their own orders (`resource.data.userId == request.auth.uid`) and may only cancel a `pending` order. Only admins may confirm or manage arbitrary order statuses.
3. **Feedback (`/feedback/{feedbackId}`)**: Contains no PII (no email/phone/address). Publicly readable for display alongside clearly marked demo reviews. Creation requires verified auth, `userId == request.auth.uid`, ratings bounded `1..5`, and `createdAt == request.time`.
4. **Private Rider Profile (`/users/{userId}/private/{docId}`)**: Strictly isolated PII (emergency contact name, phone, relation). Only the owning user (`request.auth.uid == userId`) or an admin can read/write. `docId` must equal `'profile'`.
5. **Contact Inquiries (`/inquiries/{inquiryId}`)**: Contains email PII. Only the submitting user (`userId == request.auth.uid`) or admin can read. Creation requires verified auth and strict schema validation.

## Dirty Dozen Adversarial Payloads
1. **Shadow Product Price Override**: Non-admin user attempts `update` on `/products/smart` setting `price: 1`. Must fail (`isAdmin()`).
2. **Order Identity Spoofing**: Authenticated User A attempts `create` on `/orders/order_1` with `userId: "user_B"`. Must fail (`incoming().userId == request.auth.uid`).
3. **Order Status Shortcutting**: User creates an order with `status: "confirmed"`. Must fail (`incoming().status == 'pending'`).
4. **Order Shadow Field Injection**: User creates order including `isPaid: true` or `role: "admin"`. Must fail (`data.keys().hasOnly(...)`).
5. **Order Total Manipulation**: User creates order with `totalAmount: -500` or `items` size `> 10`. Must fail (`isValidOrder`).
6. **Terminal Order Tampering**: User attempts to re-open a `cancelled` or `confirmed` order back to `pending`. Must fail (`existing().status == 'pending'`).
7. **Unverified Admin Email Spoof**: User with `email: "rizzlyp85@gmail.com"` and `email_verified: false` attempts admin write. Must fail (`request.auth.token.email_verified == true`).
8. **PII Blanket Read on Orders**: User A calls `list` on `/orders` without filtering `where('userId', '==', uid)`. Must fail (`resource.data.userId == request.auth.uid`).
9. **PII Leak on Emergency Profile**: User A calls `get` on `/users/user_B/private/profile`. Must fail (`request.auth.uid == userId`).
10. **Rating Out-of-Bounds Poisoning**: User submits `/feedback/fb_1` with `hairComfortRating: 999`. Must fail (`>= 1 && <= 5`).
11. **ID Poisoning Attack**: Attacker passes a 500-character document ID with `/` or spaces to `/orders/{orderId}`. Must fail (`isValidId(orderId)`).
12. **Client Timestamp Forgery**: User submits `createdAt` set to a past timestamp instead of `request.time`. Must fail (`incoming().createdAt == request.time`).
